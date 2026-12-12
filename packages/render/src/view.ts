/**
 * 対戦の再生。記録（フレームと出来事）だけを見て描く。勝敗の計算はしない。
 * エンジンは 30 フレーム/秒で記録するので、描画は間を補って 60fps でなめらかに見せる。
 */
import * as THREE from 'three';
import type { BattleEvent, Build, FrameRecord, ShrinkRule, Stage, Winner } from '@toybot/types';
import { readMachines, type MachineSnapshot } from '@toybot/record';
import { ROOM, applyMood, buildArena, buildLights, type Arena } from './arena';
import { Crowd } from './crowd';
import { Effects } from './fx';
import { drawEffects, type FxEvent, type FxScene } from './fx-director';
import { grinding, thrustOf } from './fx-melee';
import { SIDE, disposeTree, setupRenderer, yaw } from './look';
import { IntentMark } from './intent';
import { AimGuide, type AimGuideSpec } from './aim-guide';
import { BIG_HIT, RelayCam, koTarget } from './relay-cam';
import { foeOf, hitOf, nearFoe } from './team';
import { poses, type Pose } from './pose';
import { FALL_DROP, fallPose } from './fall';
import { Fence } from './fence';
import { Props } from './props';
import { headings, lerpAngle, rolls } from './track';
import { bodyHeight, muzzleAt, shotView, type ShotView } from './shots';
import { buildVehicle, lightUp, type VehicleRig } from './vehicle';
import { MAIN_LOOKS } from './vehicle-arms';

/** 再生に渡すもの */
export interface Match {
  /** マシンの番号の順（1 対 1 は 2 台。チーム戦は 4 台で、2 = A の相棒、3 = B の相棒。ADR-196） */
  builds: Build[];
  /** 体の半径（データの frames[大きさ].r）。builds と同じ並び */
  radii: number[];
  stage: Stage;
  /** ステージの種類（見た目の切り替えに使う。open=プレイマット、blocks=庭） */
  stageKey?: string;
  /** 机の上の時間帯（arena.ts の MOODS の番号。リーグが進むと変わる） */
  mood?: number;
  frames: FrameRecord[];
  events: BattleEvent[];
  win: Winner;
  /** 終盤に場が縮む規則（ステージの shrink、ADR-167）。無ければ柵を描かない */
  shrink?: ShrinkRule;
  /** 開発用の主武器の向きのガイドの形（builds と同じ並び、ADR-228）。無ければ出さない */
  guides?: AimGuideSpec[];
}

export interface ViewOptions {
  /** 画面の細かさ。Deck では 1 を使う */
  pixelRatio?: number;
  shadows?: boolean;
}

/** 記録のフレームの速さ（エンジンの 1 フレーム = 1/30 秒） */
export const FPS = 30;
/** 照り返しの光の強さ（演出の 1 がこの明るさ） */
const FLARE = 5200;

/** 描画が読む出来事の項目（エンジンの出来事の形） */
type Ev = BattleEvent & {
  fire?: boolean;
  hit?: boolean;
  beam?: boolean;
  boom?: boolean;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  tx: number;
  ty: number;
  rad: number;
  dmg?: number;
  g?: boolean;
  kind?: string;
  read?: boolean;
  launch?: boolean;
  finish?: boolean;
};

export { BIG_HIT };

export class BattleView {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(38, 16 / 9, 10, 3000);
  private world = new THREE.Group();
  private props = new Props();
  private fx = new Effects();
  private crowd = new Crowd();
  private fence = new Fence(undefined);
  private arena: Arena | null = null;
  private sv: ShotView = { x: 0, y: 0, h: 0, room: 0 };
  /** 全フレームの車体の記録（読み済み。毎フレーム読み直さない） */
  private snapAt: MachineSnapshot[][] = [[], []];
  /** 今のフレームと次のフレームの車体（入れ物を使い回す） */
  private cur: MachineSnapshot[] = [];
  private nxt: MachineSnapshot[] = [];
  /** 演出に渡す再生の状態（入れ物を使い回す） */
  private fxScene: FxScene | null = null;
  /** 前の試合の材質（次の描画のあとで捨てる） */
  private trash: THREE.Material[] = [];
  /** 発射・命中・爆発の照り返し（点の光1つを使い回す。影は落とさない） */
  private flare = new THREE.PointLight('#FFFFFF', 0, 330, 1.6);
  /** 画面の揺れ（0〜1）。大きな命中・爆発・KO で揺らす */
  private shake = 0;
  /** 揺れの強さの倍率（設定で 0 にすると揺れない） */
  shakeScale = 1;
  /** 足元に動きの向きの印を出すか（設定） */
  showIntent = true;
  /** 開発用: 主武器が向いている方向のガイドを出すか（設定・?dev=1、ADR-228） */
  showAimGuide = false;
  private guides: (AimGuide | null)[] = [];
  private pose: Pose[][] = [];
  private marks: IntentMark[] = [];
  private rigs: VehicleRig[] = [];
  private match: Match | null = null;
  private head: number[][] = [];
  private roll: number[][] = [];
  private evAt: Ev[][] = [];
  /** 場外に落ちたフレーム（マシンの番号の順。落ちていなければ -1） */
  private fell: number[] = [];
  /** チーム戦で、マシンが倒れたフレーム（まだなら Infinity）。1 対 1 は使わない（決着の後の秒数で動かす） */
  private down: number[] = [];
  /** 最初のフレームの耐久（マシンの番号の順） */
  private full: number[] = [];
  private recentCam = (at: number, span: number, fn: (e: Ev, age: number) => void) => this.recent(at, span, fn);
  private tmp = new THREE.Vector3();
  private cam = new RelayCam();
  private lights = buildLights();

  constructor(canvas: HTMLCanvasElement, opts: ViewOptions = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(opts.pixelRatio ?? 1);
    this.renderer.shadowMap.enabled = opts.shadows ?? true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    setupRenderer(this.renderer, this.scene);
    this.scene.background = new THREE.Color(ROOM);
    this.scene.fog = new THREE.Fog(ROOM, 900, 2200);
    this.scene.add(this.lights);
    this.scene.add(this.flare);
    this.scene.add(this.world);
    this.resize(16, 9);
  }

  load(match: Match): void {
    this.match = match;
    this.renderer.toneMappingExposure = applyMood(this.lights, this.scene, match.mood);
    // 前の試合の物を片付ける（GPU のメモリが試合ごとに溜まらないように）
    disposeTree(this.world, this.trash);
    this.world.clear();
    // 記録の最初のフレームにある「動く障害物」の番号を渡す（その物だけ、毎フレーム置き直す）
    // 壊れる障害物（記録の hp）も、試合ごとに作って削れ方を毎フレーム映す（ADR-181）
    const ob = match.frames[0]?.ob ?? [],
      hp = match.frames[0]?.hp ?? [];
    this.arena = buildArena(
      match.stage,
      match.stageKey,
      ob.filter((_, k) => k % 3 === 0),
      hp.filter((_, k) => k % 2 === 0),
    );
    this.world.add(this.arena.group);
    this.props = new Props();
    this.world.add(this.props.group);
    this.fence = new Fence(match.shrink);
    this.world.add(this.fence.group);
    this.fx = new Effects();
    this.fxScene = null;
    this.world.add(this.fx.group);
    this.crowd = new Crowd(match.stage.fall ? -FALL_DROP : 0);
    this.world.add(this.crowd.group);
    this.rigs = match.builds.map((b, k) => {
      const rig = buildVehicle(b, match.radii[k], SIDE[k & 1]);
      this.world.add(rig.root);
      return rig;
    });
    this.marks = this.rigs.map((rig, k) => {
      const mk = new IntentMark(SIDE[k & 1]);
      rig.root.add(mk.group);
      return mk;
    });
    this.guides = this.rigs.map((rig, k) => {
      const sp = match.guides?.[k];
      if (!sp) return null;
      const g = new AimGuide(sp);
      rig.root.add(g.group);
      return g;
    });
    this.cam.snap = true;
    this.reindex();
  }

  /** 記録から、向き・姿勢・出来事の索引を作る。手で動かす試合は記録が伸びていくので、進めるたびに呼ぶ */
  reindex(): void {
    const match = this.match;
    if (!match) return;
    const F = match.frames;
    this.fxScene = null;
    const all = F.map(readMachines),
      first = all[0],
      evs = match.events as (Ev & { out?: boolean })[];
    this.snapAt = first.map((_, k) => all.map((r) => r[k]));
    // 最初は、狙う相手の方を向いて始める
    this.head = first.map((s, k) => {
      const o = first[foeOf(first, k)];
      return headings(F, k, Math.atan2(o.y - s.y, o.x - s.x));
    });
    // 車体の向きがエンジンの記録にあるときは、バックの間だけ車輪を逆に転がす（ADR-205）
    this.roll = first.map((s, k) => rolls(F, k, s.head !== null ? this.head[k] : undefined));
    this.pose = first.map((_, k) => poses(F, k, this.head[k], evs, first.length));
    this.evAt = F.map(() => []);
    for (const e of evs) if (e.f >= 0 && e.f < F.length) this.evAt[e.f].push(e);
    this.fell = first.map((_, k) => evs.find((e) => e.out && e.from === k)?.f ?? -1);
    this.full = first.map((q) => q.hp);
    this.down = this.snapAt.map((at) => {
      const f = first.length > 2 ? at.findIndex((q) => q.hp <= 0) : -1;
      return f < 0 ? Infinity : f;
    });
  }

  get frameCount(): number {
    return this.match?.frames.length ?? 0;
  }

  resize(width: number, height: number): void {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // 縦長の画面でも場が収まるように引く
    this.cam.fit = Math.max(1, 1.45 / this.camera.aspect);
    this.cam.snap = true;
    this.camera.updateProjectionMatrix();
  }

  /** 場の座標（x, y）と高さを、canvas の CSS ピクセルに移す（名前・数字の重ね表示に使う） */
  project(x: number, y: number, h = 0): { x: number; y: number } {
    const v = this.tmp.set(x - 300, h, y - 300).project(this.camera);
    const el = this.renderer.domElement;
    return { x: ((v.x + 1) / 2) * el.clientWidth, y: ((1 - v.y) / 2) * el.clientHeight };
  }

  /** i までの最近の出来事を、古さ（0〜1）つきで返す */
  private recent(i: number, span: number, fn: (e: Ev, age: number) => void): void {
    for (let f = Math.max(0, i - span + 1); f <= i; f++) for (const e of this.evAt[f] ?? []) fn(e, (i - f) / span);
  }

  /**
   * pos フレーム目を描く（小数可）。post は試合後の経過秒（勝ち負けの動き）。
   * intro は試合前の寄りの残り（1 で始まり 0 で通常の中継カメラ）。
   */
  draw(pos: number, post = 0, intro = 0): void {
    const m = this.match;
    if (!m) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    const F = m.frames;
    const last = F.length - 1;
    pos = Math.min(Math.max(0, pos), last);
    const i = Math.floor(pos),
      j = Math.min(last, i + 1),
      u = pos - i;
    const t = pos / FPS + post;
    const snaps = this.cur,
      nexts = this.nxt;
    const N = this.rigs.length,
      team = N > 2;
    for (let k = 0; k < N; k++) {
      snaps[k] = this.snapAt[k][i];
      nexts[k] = this.snapAt[k][j];
    }

    for (let k = 0; k < N; k++) {
      const rig = this.rigs[k],
        s = snaps[k],
        n = nexts[k],
        o = snaps[foeOf(snaps, k)],
        R = rig.R;
      const x = s.x + (n.x - s.x) * u,
        y = s.y + (n.y - s.y) * u;
      const hgt = s.height + (n.height - s.height) * u;
      // 倒れてからの秒数。1 対 1 は決着の後の秒数。チーム戦は、倒れたその時から数える（試合は続く。ADR-196）
      const gone = team && this.down[k] <= pos,
        out = gone ? (pos - this.down[k]) / FPS + post : post,
        still = Math.min(pos, this.down[k]) / FPS;
      // 場外に落ちた側は、箱の外へ滑って机に落ちる（fall.ts）
      const fp = out > 0 && this.fell[k] >= 0 ? fallPose(out, x, y, R) : null;
      rig.root.position.set((fp?.x ?? x) - 300, fp?.h ?? 0, (fp?.y ?? y) - 300);
      let head = lerpAngle(this.head[k][i], this.head[k][j], u);
      const speed = Math.hypot(n.x - s.x, n.y - s.y) * FPS;
      // 試合後: 勝った方は回って跳ね、負けた方は傾いて止まる
      const won = post > 0 && m.win === (k & 1) && !gone,
        lost = out > 0 && (gone || m.win === 1 - (k & 1));
      let bounce = speed > 5 ? Math.abs(Math.sin(t * 28)) * 0.6 : Math.sin(t * 4) * 0.3 + 0.3;
      // ホバーは車輪のがたつきの代わりに、浮いてゆっくり上下する（チーム戦で倒れたら、床に落ちて止まる）
      if (gone) bounce = 0;
      else if (rig.hover) bounce = R * 0.1 + Math.sin(t * 2.7 + k * 1.3) * R * 0.05;
      if (won) {
        head += Math.min(1, post / 1.2) * Math.PI * 2;
        bounce += Math.abs(Math.sin(post * 6)) * R * 0.5;
      }
      // 姿勢（pose.ts）: 走り出しののけぞり・止まる前のめり・曲がりの傾き・溜めのしゃがみ・被弾ののけぞり
      const p0 = this.pose[k][i],
        p1 = this.pose[k][j];
      const pitch = p0.pitch + (p1.pitch - p0.pitch) * u,
        lean = p0.roll + (p1.roll - p0.roll) * u,
        sq = post > 0 ? 0 : p0.squat + (p1.squat - p0.squat) * u;
      rig.body.position.y = hgt * R * 3 + bounce - Math.max(0, sq) * R * 0.22;
      rig.body.scale.set(1 + 0.07 * sq, 1 - 0.16 * sq, 1 + 0.07 * sq);
      // 向き → 前後の傾き（z）→ 左右の傾き（x）の順に、車体から見た軸で回す
      rig.body.rotation.order = 'YZX';
      // ホバーは横すべりするので、曲がりで大きく傾き、止まっていてもゆらゆら揺れる
      const sway = rig.hover && !lost ? Math.sin(t * 1.9 + k) * 0.03 : 0;
      rig.body.rotation.set(
        fp ? fp.tilt : lost ? Math.min(0.35, out * 0.4) : lean * (rig.hover ? 1.8 : 1) + sway,
        yaw(head),
        pitch * (rig.hover ? 1.4 : 1),
      );
      // 突進は前に傾け、回避は横に揺らす
      if (s.lunging) rig.body.rotation.z = pitch - 0.18;
      else if (s.dodging) rig.body.rotation.x = 0.3 * Math.sin(t * 20);
      const rollV = this.roll[k][i] + (this.roll[k][j] - this.roll[k][i]) * u;
      for (const w of rig.wheels) w.rotation.y = -rollV / (R * 0.3);
      // ホバーの送風機: いつも回り、進むと速く回る（負けると止まる）
      for (const fan of rig.fans) fan.rotation.x = (lost ? still : t) * 21 + rollV / (R * 0.16);
      // 履帯の爪は走った分だけ前へ流す（間隔ごとにくり返す）
      for (const tr of rig.treads) tr.cleats.position.x = tr.x + (((rollV % tr.pitch) + tr.pitch) % tr.pitch);
      // ぜんまいの鍵: 走った分とゆっくりした時計の動きで回り、溜めの間は速く巻く。負けた方は止まる
      rig.key.rotation.x = rollV / (R * 0.6) + (lost ? still : t) * 1.6 + (s.windingUp && !post ? t * 34 : 0);
      // アンテナ: 少し前の姿勢の逆へしなる（遅れて付いてくる揺れ）
      if (rig.antenna) {
        const lag = this.pose[k][Math.max(0, i - 3)];
        rig.antenna.rotation.set(-lag.roll * 2.4, 0, -lag.pitch * 2.4 + (speed > 5 ? Math.sin(t * 17) * 0.04 : 0));
      }
      // 砲塔は相手を向く（照準レーザー中は狙い先）
      const ax = s.aim ? s.aim[0] : o.x,
        ay = s.aim ? s.aim[1] : o.y;
      // 向きの規則（ADR-169）がある記録では、砲はエンジンの向きのとおりにゆっくり向き直る（背後を取られると遅れが見える）
      let aimAng = Math.atan2(ay - y, ax - x);
      if (!s.aim && s.face !== null) {
        const f1 = n.face ?? s.face;
        aimAng = s.face + Math.atan2(Math.sin(f1 - s.face), Math.cos(f1 - s.face)) * u;
      }
      rig.turret.rotation.y = yaw(aimAng) - yaw(head);
      if (rig.subPack && s.sface !== null)
        rig.subPack.rotation.y = yaw(lerpAngle(s.sface, n.sface ?? s.sface, u)) - yaw(head);
      const fo = foeOf(snaps, k);
      this.guides[k]?.set(
        this.showAimGuide && !gone && post <= 0 && intro <= 0,
        s.face !== null ? aimAng : null,
        Math.atan2(o.y - y, o.x - x),
        Math.hypot(o.x - x, o.y - y),
        this.match!.radii[fo],
        R,
      );
      // 撃った反動・被弾の光り。近接の武器（見た目の表の strike）は振った瞬間に砲身ごと前へ突き出す（thrustOf）
      let recoil = 0,
        flash = 0;
      const strike = !!MAIN_LOOKS[this.match!.builds[k].main]?.strike,
        reachOut = thrustOf(rig, Math.hypot(o.x - x, o.y - y), this.match!.radii[fo]);
      this.recent(i, 6, (e, age) => {
        if (e.from === k && e.fire && (e.kind === 'main' || !e.kind)) recoil = Math.max(recoil, 1 - age);
        if (strike && e.from === k && e.kind === 'main' && !e.fire && !e.boom)
          recoil = Math.min(recoil, -(1 - age) * reachOut);
        if (e.hit && hitOf(e, N) === k) flash = Math.max(flash, 1 - age);
      });
      rig.barrel.position.x = -recoil * R * 0.3;
      // ドリルの刃: ふだんはゆっくり、打ち込んでいる間は速く回る（負けた方は止まる）
      if (rig.spin) rig.spin.rotation.x = (lost ? still : t) * (grinding(this.evAt, i, k) ? 38 : 3);
      rig.body.rotation.z += recoil * 0.05;
      // 足元の動きの向き（作戦の移動）。大きな動きの最中と試合後は出さない
      const busy = s.dodging || s.lunging || s.height > 0 || post > 0 || intro > 0 || gone;
      const vx = n.x - s.x,
        vy = n.y - s.y;
      this.marks[k].set(
        this.showIntent && !busy ? s.move : null,
        Math.atan2(o.y - y, o.x - x),
        Math.hypot(vx, vy) > 0.3 ? Math.atan2(vy, vx) : null,
        R,
        1,
      );
      const wind = s.windingUp ? 0.55 + 0.45 * Math.sin(t * 30) : 0;
      lightUp(rig, flash, wind);
      if (rig.guardPart) {
        const g = s.guard ? 1 : 0;
        rig.guardPart.position.set(R * (0.1 + 1.1 * g), rig.guardPart.position.y, R * 0.85 * (1 - g));
        rig.guardPart.rotation.y = g ? 0 : -Math.PI / 2;
        rig.guardPart.scale.setScalar(g ? 1 : 0.75);
      }
      (rig.ring.material as THREE.MeshBasicMaterial).opacity = gone ? 0.2 : s.dodging ? 0.35 : 0.9;
      rig.ring.position.y = 0.6;
    }

    // 小物（弾・照準・光線は車体の今の姿勢を使うので、先に位置を確定する）
    for (const rig of this.rigs) rig.root.updateMatrixWorld(true);
    this.arena?.tick(t, F[i].ob, F[j].ob, u, F[i].hp);
    const f = F[i];
    this.fence.update(pos / FPS);
    const P = this.props;
    P.beginFrame();
    for (const q of f.pr) {
      const v = shotView(q as unknown[], snaps, this.rigs, this.sv);
      if (v) P.shot(q as unknown[], v);
    }
    for (const q of f.m) P.mine(q as unknown[], i);
    for (const q of f.tu) {
      const tu = q as number[];
      const tgt = nearFoe(snaps, tu[2], tu[0], tu[1]);
      P.turret(tu, tu[3] ?? Math.atan2(tgt.y - tu[1], tgt.x - tu[0]));
    }
    for (const q of f.bo) P.bomb(q as unknown[], i);
    for (const q of f.cf) P.chaff(q as unknown[], i);
    for (const q of f.md ?? []) P.mud(q as unknown[], i);
    for (const q of f.fr ?? []) P.fire(q as unknown[], i);
    for (const q of f.mg) P.magnet(q as unknown[], i);
    for (const q of f.dc ?? []) P.decoy(q as unknown[], i);
    for (let k = 0; k < N; k++) {
      const s = snaps[k],
        fo = foeOf(snaps, k),
        o = snaps[fo];
      // 予測線は砲の向きに付いて動き、狙いが止まる（もうすぐ撃つ）と太く濃くなって点滅する
      if (s.aim)
        P.aim(
          muzzleAt(this.rigs[k], 0, this.tmp),
          s.aim[0],
          s.aim[1],
          bodyHeight(this.rigs[fo], o),
          s.aimLocked ? '#FF3A3A' : '#FF7A7A',
          s.aimLocked ? 1.8 + Math.sin(t * 40) * 0.5 : 1.1,
          s.aimLocked ? 0.95 : 0.75,
        );
    }
    P.snares.draw({ shots: f.pr, evAt: this.evAt, snapAt: this.snapAt, snaps, rigs: this.rigs, i, pos, t });
    this.recent(i, 8, (e, age) => {
      if (e.beam && this.rigs[e.from]) {
        const foe = foeOf(snaps, e.from);
        P.beam(muzzleAt(this.rigs[e.from], 0, this.tmp), e.ex, e.ey, bodyHeight(this.rigs[foe], snaps[foe]), age);
      }
      if (e.boom) P.boom(e.tx, e.ty, e.rad, age);
    });
    P.endFrame();

    this.drawFx(i, pos, snaps, post, t);
    const ko = koTarget(snaps, this.down, post),
      shake = this.shake * this.shakeScale;
    this.cam.aim(this.camera, snaps, this.full, ko, this.recentCam, i, post, intro, pos + post * FPS, shake);
    this.renderer.render(this.scene, this.camera);
    if (this.trash.length) {
      for (const mt of this.trash) mt.dispose();
      this.trash.length = 0;
    }
  }

  /** 手応えの演出（fx-director.ts）。記録と再生位置だけから描くので、巻き戻しても同じ絵になる */
  private drawFx(i: number, pos: number, snaps: MachineSnapshot[], post: number, t: number): void {
    const m = this.match!;
    const S = (this.fxScene ??= {
      fx: this.fx,
      frames: m.frames,
      builds: m.builds,
      win: m.win,
      rigs: this.rigs,
      head: this.head,
      evAt: this.evAt as unknown as FxEvent[][],
      snaps,
      snapAt: this.snapAt,
      down: this.down,
      fell: this.fell,
      i,
      pos,
      post,
      t,
      camera: this.camera,
    });
    S.i = i;
    S.pos = pos;
    S.post = post;
    S.t = t;
    const out = drawEffects(S);
    this.shake = out.shake;
    this.crowd.update(t, out.cheer);
    // 照り返し: そのフレームでいちばん強い光を、点の光1つに移す
    const L = this.fx.light;
    this.flare.intensity = L.power * FLARE;
    if (L.power > 0) {
      this.flare.position.copy(L.pos);
      this.flare.color.copy(L.color);
    }
  }

  /** i フレームまでの、重ね表示に使う出来事（命中の数字・読み勝ちなど） */
  eventsAround(i: number, span: number): Array<{ e: BattleEvent; age: number }> {
    const out: Array<{ e: BattleEvent; age: number }> = [];
    this.recent(Math.floor(i), span, (e, age) => out.push({ e, age }));
    return out;
  }

  dispose(): void {
    for (const mt of disposeTree(this.world, this.trash)) mt.dispose();
    this.renderer.dispose();
  }
}
