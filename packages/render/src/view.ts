/**
 * 対戦の再生。記録（フレームと出来事）だけを見て描く。勝敗の計算はしない。
 * エンジンは 30 フレーム/秒で記録するので、描画は間を補って 60fps でなめらかに見せる。
 */
import * as THREE from 'three';
import type { BattleEvent, Build, FrameRecord, ShrinkRule, Stage, Winner } from '@toybot/types';
import { readMachine, type MachineSnapshot } from '@toybot/record';
import { ROOM, applyMood, buildArena, buildLights, type Arena } from './arena';
import { Crowd } from './crowd';
import { Effects } from './fx';
import { drawEffects, type FxEvent, type FxScene } from './fx-director';
import { SIDE, disposeTree, setupRenderer, yaw } from './look';
import { IntentMark } from './intent';
import { poses, type Pose } from './pose';
import { FALL_DROP, fallPose } from './fall';
import { Fence } from './fence';
import { Props } from './props';
import { headings, lerpAngle, rolls } from './track';
import { bodyHeight, muzzleAt, shotView, type ShotView } from './shots';
import { buildVehicle, lightUp, type VehicleRig } from './vehicle';

/** 再生に渡すもの */
export interface Match {
  builds: [Build, Build];
  /** 2台の体の半径（データの frames[大きさ].r） */
  radii: [number, number];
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

/** 寄りとスローの合図にする大きな一撃の傷（耐久のおよそ 8%。ADR-175） */
export const BIG_HIT = 35;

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
  private pose: Pose[][] = [];
  private marks: IntentMark[] = [];
  private rigs: VehicleRig[] = [];
  private match: Match | null = null;
  private head: number[][] = [];
  private roll: number[][] = [];
  private evAt: Ev[][] = [];
  /** 場外に落ちた側（なければ -1） */
  private fell = -1;
  private tmp = new THREE.Vector3();
  /** 中継のカメラ: 2台の真ん中を見て、離れるほど引く。急に動かないようになめらかに追う */
  private camLook = new THREE.Vector3(0, 0, 40);
  private lights = buildLights();
  private camDist = 1;
  private camSnap = true;
  private fit = 1;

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
      const rig = buildVehicle(b, match.radii[k], SIDE[k]);
      this.world.add(rig.root);
      return rig;
    });
    this.marks = this.rigs.map((rig, k) => {
      const mk = new IntentMark(SIDE[k]);
      rig.root.add(mk.group);
      return mk;
    });
    this.camSnap = true;
    this.reindex();
  }

  /** 記録から、向き・姿勢・出来事の索引を作る。手で動かす試合は記録が伸びていくので、進めるたびに呼ぶ */
  reindex(): void {
    const match = this.match;
    if (!match) return;
    const F = match.frames;
    this.fxScene = null;
    this.snapAt = [F.map((f) => readMachine(f.a as unknown[])), F.map((f) => readMachine(f.b as unknown[]))];
    const a0 = F[0].a as number[],
      b0 = F[0].b as number[];
    const toB = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]);
    this.head = [headings(F, 'a', toB), headings(F, 'b', toB + Math.PI)];
    this.roll = [rolls(F, 'a'), rolls(F, 'b')];
    const evs = match.events as Ev[];
    this.pose = [poses(F, 'a', this.head[0], evs, 0), poses(F, 'b', this.head[1], evs, 1)];
    this.evAt = F.map(() => []);
    for (const e of match.events as Ev[]) if (e.f >= 0 && e.f < F.length) this.evAt[e.f].push(e);
    this.fell = (match.events as (Ev & { out?: boolean })[]).find((e) => e.out)?.from ?? -1;
  }

  get frameCount(): number {
    return this.match?.frames.length ?? 0;
  }

  resize(width: number, height: number): void {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // 縦長の画面でも場が収まるように引く
    this.fit = Math.max(1, 1.45 / this.camera.aspect);
    this.camSnap = true;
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
    for (let k = 0; k < 2; k++) {
      snaps[k] = this.snapAt[k][i];
      nexts[k] = this.snapAt[k][j];
    }

    for (let k = 0; k < 2; k++) {
      const rig = this.rigs[k],
        s = snaps[k],
        n = nexts[k],
        o = snaps[1 - k],
        R = rig.R;
      const x = s.x + (n.x - s.x) * u,
        y = s.y + (n.y - s.y) * u;
      const hgt = s.height + (n.height - s.height) * u;
      // 場外に落ちた側は、箱の外へ滑って机に落ちる（fall.ts）
      const fp = post > 0 && this.fell === k ? fallPose(post, x, y, R) : null;
      rig.root.position.set((fp?.x ?? x) - 300, fp?.h ?? 0, (fp?.y ?? y) - 300);
      let head = lerpAngle(this.head[k][i], this.head[k][j], u);
      const speed = Math.hypot(n.x - s.x, n.y - s.y) * FPS;
      // 試合後: 勝った方は回って跳ね、負けた方は傾いて止まる
      const won = post > 0 && m.win === k,
        lost = post > 0 && m.win === 1 - k;
      let bounce = speed > 5 ? Math.abs(Math.sin(t * 28)) * 0.6 : Math.sin(t * 4) * 0.3 + 0.3;
      // ホバーは車輪のがたつきの代わりに、浮いてゆっくり上下する
      if (rig.hover) bounce = R * 0.1 + Math.sin(t * 2.7 + k * 1.3) * R * 0.05;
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
        fp ? fp.tilt : lost ? Math.min(0.35, post * 0.4) : lean * (rig.hover ? 1.8 : 1) + sway,
        yaw(head),
        pitch * (rig.hover ? 1.4 : 1),
      );
      // 突進は前に傾け、回避は横に揺らす
      if (s.lunging) rig.body.rotation.z = pitch - 0.18;
      else if (s.dodging) rig.body.rotation.x = 0.3 * Math.sin(t * 20);
      const rollV = this.roll[k][i] + (this.roll[k][j] - this.roll[k][i]) * u;
      for (const w of rig.wheels) w.rotation.y = -rollV / (R * 0.3);
      // ホバーの送風機: いつも回り、進むと速く回る（負けると止まる）
      for (const fan of rig.fans) fan.rotation.x = (lost ? pos / FPS : t) * 21 + rollV / (R * 0.16);
      // 履帯の爪は走った分だけ前へ流す（間隔ごとにくり返す）
      for (const tr of rig.treads) tr.cleats.position.x = tr.x + (((rollV % tr.pitch) + tr.pitch) % tr.pitch);
      // ぜんまいの鍵: 走った分とゆっくりした時計の動きで回り、溜めの間は速く巻く。負けた方は止まる
      rig.key.rotation.x = rollV / (R * 0.6) + (lost ? pos / FPS : t) * 1.6 + (s.windingUp && !post ? t * 34 : 0);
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
      // 撃った反動・被弾の光り
      let recoil = 0,
        flash = 0;
      this.recent(i, 6, (e, age) => {
        if (e.from === k && e.fire && (e.kind === 'main' || !e.kind)) recoil = Math.max(recoil, 1 - age);
        if (e.hit && e.from === 1 - k) flash = Math.max(flash, 1 - age);
      });
      rig.barrel.position.x = -recoil * R * 0.3;
      rig.body.rotation.z += recoil * 0.05;
      // 足元の動きの向き（作戦の移動）。大きな動きの最中と試合後は出さない
      const busy = s.dodging || s.lunging || s.height > 0 || post > 0 || intro > 0;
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
      (rig.ring.material as THREE.MeshBasicMaterial).opacity = s.dodging ? 0.35 : 0.9;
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
      const tgt = tu[2] === 0 ? snaps[1] : snaps[0];
      P.turret(tu, Math.atan2(tgt.y - tu[1], tgt.x - tu[0]));
    }
    for (const q of f.bo) P.bomb(q as unknown[], i);
    for (const q of f.cf) P.chaff(q as unknown[], i);
    for (const q of f.mg) P.magnet(q as unknown[], i);
    for (const q of f.dc ?? []) P.decoy(q as unknown[], i);
    for (let k = 0; k < 2; k++) {
      const s = snaps[k],
        o = snaps[1 - k];
      if (s.aim)
        P.aim(muzzleAt(this.rigs[k], 0, this.tmp), s.aim[0], s.aim[1], bodyHeight(this.rigs[1 - k], o), '#FF5A5A');
      if (s.pulled) P.line(o.x, o.y, s.x, s.y, '#F3F1EA');
    }
    this.recent(i, 8, (e, age) => {
      if (e.beam && (e.from === 0 || e.from === 1)) {
        const foe = 1 - e.from;
        P.beam(muzzleAt(this.rigs[e.from], 0, this.tmp), e.ex, e.ey, bodyHeight(this.rigs[foe], snaps[foe]), age);
      }
      if (e.boom) P.boom(e.tx, e.ty, e.rad, age);
    });
    P.endFrame();

    this.drawFx(i, pos, snaps, post, t);
    this.aimCamera(snaps[0], snaps[1], post, intro, pos + post * FPS, i);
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

  private aimCamera(a: MachineSnapshot, b: MachineSnapshot, post: number, intro: number, pos: number, i: number): void {
    const sep = Math.hypot(a.x - b.x, a.y - b.y);
    // 場の全体（距離 1）から、近づいたときの寄り（0.42）まで。離れていても少し寄せて車体を大きく見せる
    let want = Math.min(0.95, Math.max(0.42, (sep + 200) / 720)) * (post > 0 ? 0.85 : 1);
    const w = Math.min(1, (1 - want) * 2.4);
    let lx = ((a.x + b.x) / 2 - 300) * w,
      lz = ((a.y + b.y) / 2 - 300) * w + 10;
    // 山場の寄り: 読み勝ち・撃ち返し・締めの一発・浮かせ・大きな一撃の直後は、その場所へ寄る（すぐ戻る。ADR-175）
    let punch = 0;
    if (post === 0) {
      let px = 0,
        pz = 0;
      this.recent(i, 24, (e, age) => {
        const big = !!e.hit && ((e.dmg as number | undefined) ?? 0) >= BIG_HIT;
        if (!(e.read || e.counter || e.finish || e.launch || big)) return;
        const v = Math.sin(Math.PI * Math.min(1, age * 1.4)) * (e.finish ? 1 : big ? 0.75 : 0.85);
        if (v > punch) {
          punch = v;
          px = e.tx - 300;
          pz = e.ty - 300 + 10;
        }
      });
      if (punch > 0) {
        want *= 1 - 0.24 * punch;
        lx += (px - lx) * 0.35 * punch;
        lz += (pz - lz) * 0.35 * punch;
      }
    }
    // 終盤: 両方が残り3割を切ったら少し寄る（どちらが先に倒れるかの場面を大きく見せる）
    const f0 = this.match!.frames[0];
    const low = (hp: number, full: unknown[]) => hp < ((full[2] as number) || 1) * 0.3;
    if (post === 0 && low(a.hp, f0.a) && low(b.hp, f0.b)) want *= 0.9;
    // KO の決着: 倒れた方へぐっと寄る
    const ko = post > 0 ? (a.hp <= 0 ? a : b.hp <= 0 ? b : null) : null;
    if (ko) {
      want = 0.5;
      lx = ko.x - 300;
      lz = ko.y - 300 + 10;
    }
    // 寄るときは速く、戻るときはゆっくり（寄りが見えるように）
    const k = this.camSnap ? 1 : punch > 0.2 ? 0.14 : 0.06;
    this.camSnap = false;
    this.camDist += (want - this.camDist) * k;
    this.camLook.x += (lx - this.camLook.x) * k;
    this.camLook.z += (lz - this.camLook.z) * k;
    const d = this.camDist * this.fit;
    // 試合前の寄り: 横から低く回り込んで、いつもの中継の位置に収まる
    const e = intro * intro * (3 - 2 * intro);
    const orbit = e * 0.95,
      lift = 1 - e * 0.45,
      far = 1 + e * 0.15;
    const ox = Math.sin(orbit) * 560 * d * far,
      oz = Math.cos(orbit) * 560 * d * far;
    this.camera.position.set(this.camLook.x + ox, 760 * d * lift, this.camLook.z - 40 + oz);
    this.camera.lookAt(this.camLook);
    // 揺れ: 再生位置から決まる揺れ方なので、止めると揺れも止まる
    if (this.shake * this.shakeScale > 0.01) {
      const amp = this.shake * this.shakeScale * 7 * d;
      this.camera.position.x += Math.sin(pos * 2.9) * amp;
      this.camera.position.y += Math.cos(pos * 3.7) * amp * 0.6;
      this.camera.position.z += Math.sin(pos * 2.3 + 1) * amp * 0.5;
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
