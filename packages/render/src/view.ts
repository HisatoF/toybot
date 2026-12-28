/**
 * 対戦の再生。記録（フレームと出来事）だけを見て描く。勝敗の計算はしない。
 * エンジンは 30 フレーム/秒で記録するので、描画は間を補って 60fps でなめらかに見せる。
 */
import * as THREE from 'three';
import type { BattleEvent } from '@toybot/types';
import type { MachineSnapshot } from '@toybot/record';
import { ROOM, applyMood, buildArena, buildLights, type Arena } from './arena';
import { Crowd } from './crowd';
import { Effects } from './fx';
import { fxMotion } from './motion';
import { drawEffects, type FxScene } from './fx-director';
import { SIDE, disposeTree, setupRenderer, yaw } from './look';
import { IntentMark } from './intent';
import { crushOf, meleeMove } from './melee-move';
import { indexedArmTrack, type IndexedArmTrack } from './melee-track';
import { AimGuide } from './aim-guide';
import type { Match } from './match';
import { BIG_HIT, RelayCam } from './relay-cam';
import { foeOf, nearFoe } from './team';
import { reactionAt } from './reaction';
import { PlaybackIndex, type ViewEvent } from './playback-index';
import { FALL_DROP, fallPose } from './fall';
import { Fence } from './fence';
import type { AfterView } from './first-win';
import { Props } from './props';
import { watched } from './boss-in';
import { StorySet } from './story-set';
import { FPS, lerpAngle } from './track';
import { bodyHeight, muzzleAt, ShotBatch } from './shots';
import { buildVehicle, lightUp, RING_OPACITY, type VehicleRig } from './vehicle';
import { poseGuard } from './vehicle-enamel';

export interface ViewOptions {
  /** 画面の細かさ。Deck では 1 を使う */
  pixelRatio?: number;
  shadows?: boolean;
}

/** 照り返しの光の強さ（演出の 1 がこの明るさ） */
const FLARE = 5200;

export { BIG_HIT, FPS };

export class BattleView {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(38, 16 / 9, 10, 3000);
  private world = new THREE.Group();
  private props!: Props;
  private fx!: Effects;
  private crowd!: Crowd;
  /** 客席の盛り上がり（0〜1） */
  private cheer = 0;
  private story: StorySet | null = null;
  private fence!: Fence;
  private arena: Arena | null = null;
  private readonly shots = new ShotBatch();
  private readonly cleanup: () => void;
  private index = new PlaybackIndex();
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
  private marks: IntentMark[] = [];
  private rigs: VehicleRig[] = [];
  private match: Match | null = null;
  /** 近接の武器の振りの並び（melee-track.ts。動きのある近接でなければ null） */
  private arms: (IndexedArmTrack | null)[] = [];
  private tmp = new THREE.Vector3();
  private readonly viewport = new THREE.Vector2();
  private cam = new RelayCam();
  private after: AfterView | null = null;
  private lights = buildLights();

  constructor(canvas: HTMLCanvasElement, opts: ViewOptions = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(opts.pixelRatio ?? 1);
    this.renderer.shadowMap.enabled = opts.shadows ?? true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.cleanup = setupRenderer(this.renderer, this.scene);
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
    this.act(null);
    // 前の試合の物を片付ける（GPU のメモリが試合ごとに溜まらないように）
    this.story?.dispose(this.trash);
    disposeTree(this.world, this.trash);
    this.arena?.dispose();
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
      match.builds.length > 2,
    );
    this.world.add(this.arena.group);
    this.props = new Props();
    this.world.add(this.props.group);
    this.fence = new Fence(match.shrink);
    this.world.add(this.fence.group);
    this.fx = new Effects();
    this.fxScene = null;
    this.world.add(this.fx.group);
    this.rigs = match.builds.map((b, k) => {
      const rig = buildVehicle(b, match.radii[k], SIDE[k & 1]);
      this.world.add(rig.root);
      return rig;
    });
    const { story, stage } = match;
    this.story = new StorySet(story, this.arena, this.rigs, stage);
    this.cam.enter(story?.boss ? watched(this.camera, story.way) : null);
    this.crowd = new Crowd(stage.fall ? -FALL_DROP : 0, {
      share: story?.crowd,
      back: story?.back,
      taken: !this.story.books,
    });
    this.world.add(this.story.group, this.crowd.group);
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
    this.reindex();
  }

  /** 前の場面を引き継ぐ（始まりの場面・試合の前の場面）。guest = この試合の間だけ机に残す物。カメラは今の場所から寄る */
  receive(guest?: THREE.Object3D): void {
    if (guest) this.world.add(guest);
    this.cam.enter(this.camera);
  }

  /** 試合の前と、決着の後に挟む場面（AfterView）。null で片付ける */
  act(scene: AfterView | null): void {
    this.after?.dispose(this.trash);
    this.after = scene;
    if (!scene) return;
    this.world.add(scene.group);
    if (this.arena && this.story) scene.enter?.({ cup: this.arena.cup, crowd: this.crowd, story: this.story });
  }

  /** 記録を丸ごと差し替えた時は、台数・状態も含めて作り直す。 */
  reindex(): void {
    this.index = new PlaybackIndex();
    this.arms = [];
    this.fxScene = null;
    this.appendFrames();
  }

  /** 補助操作でフレームが増えたとき、索引と近接の振りを一緒に伸ばす。 */
  appendFrames(): void {
    const m = this.match;
    if (!m) return;
    this.index.extend(m.frames, m.events);
    if (!this.arms.length && this.index.frames.length) {
      this.arms = m.builds.map((b, k) =>
        indexedArmTrack(b.main, b.frame, k, this.index.snapAt, this.index.evAt, this.rigs, m.frames),
      );
    } else {
      for (const arm of this.arms) arm?.extend();
    }
  }

  get frameCount(): number {
    return this.match?.frames.length ?? 0;
  }

  resize(width: number, height: number): void {
    this.renderer.setSize(width, height, false);
    // HUD を書き換える途中で命中の数字ごとに CSS のレイアウトを測り直さない。
    // getBoundingClientRect の寸法には CSS zoom が掛かる。札の基準は倍率を掛ける前の大きさ。
    const el = this.renderer.domElement;
    this.viewport.set(el.clientWidth || Math.round(width), el.clientHeight || Math.round(height));
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  /** 場の座標（x, y）と高さを、canvas の CSS ピクセルに移す（名前・数字の重ね表示に使う） */
  project(x: number, y: number, h = 0): { x: number; y: number } {
    const v = this.tmp.set(x - 300, h, y - 300).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.viewport.x, y: ((1 - v.y) / 2) * this.viewport.y };
  }

  /** 効果音の左右に使う画面内の横位置。中央が 0、右端が 1。 */
  screenX(x: number, y: number): number {
    return this.tmp.set(x - 300, 0, y - 300).project(this.camera).x;
  }

  /** 頭上の札は車体の奥に置き、背の高いマシンでも塗装とオーラを隠さない。 */
  overhead(k: number): { x: number; y: number } {
    const { root, body, R } = this.rigs[k];
    const r = Math.max(15, R);
    return this.project(
      root.position.x + 300,
      root.position.z + 300 - r * 1.5,
      root.position.y + body.position.y + r * 2.4,
    );
  }

  /** 命中の数字が車体の中心にかぶらないよう、補間後の位置と現在のズームから画面上の範囲を出す。 */
  bodyBounds(k: number) {
    const { root, body, R } = this.rigs[k];
    const cx = root.position.x + 300,
      cy = root.position.z + 300;
    const h = root.position.y + body.position.y + R * 0.8;
    const { x, y } = this.project(cx, cy, h);
    const r = Math.abs(this.project(cx + R, cy, h).x - x);
    return { l: x - r, r: x + r, t: y - r, b: y + r };
  }

  /** i までの最近の出来事を、古さ（0〜1）つきで返す */
  private recent(pos: number, span: number, fn: (e: ViewEvent, age: number) => void): void {
    const i = Math.floor(pos);
    for (let f = Math.max(0, i - span + 1); f <= Math.min(i, this.index.evAt.length - 1); f++)
      for (const e of this.index.evAt[f] ?? []) fn(e, (pos - f) / span);
  }

  /**
   * pos フレーム目を描く（小数可）。post は試合後の経過秒（勝ち負けの動き）。
   * intro は試合前の寄りの残り（1 で始まり 0 で通常の中継カメラ）。
   */
  draw(pos: number, post = 0, intro = 0): void {
    const m = this.match;
    if (!m || !m.frames.length) {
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
    const clock = pos + post * FPS;
    const snaps = this.index.frames[i],
      nexts = this.index.frames[j];
    const { head: headings, roll, pose, down, fell, snapAt, evAt } = this.index;
    const N = this.rigs.length,
      team = N > 2;

    for (let k = 0; k < N; k++) {
      const rig = this.rigs[k],
        s = snaps[k],
        n = nexts[k],
        fo = foeOf(snaps, k),
        o = snaps[fo],
        R = rig.R;
      const x = s.x + (n.x - s.x) * u,
        y = s.y + (n.y - s.y) * u;
      const hgt = s.height + (n.height - s.height) * u;
      // 倒れてからの秒数。1 対 1 は決着の後の秒数。チーム戦は、倒れたその時から数える（試合は続く。ADR-196）
      const gone = team && down[k] <= pos,
        out = gone ? (pos - down[k]) / FPS + post : post,
        still = Math.min(pos, down[k]) / FPS;
      // 場外に落ちた側は、箱の外へ滑って机に落ちる（fall.ts）
      const fp = out > 0 && fell[k] >= 0 ? fallPose(out, x, y, R) : null;
      rig.root.position.set((fp?.x ?? x) - 300, fp?.h ?? 0, (fp?.y ?? y) - 300);
      let head = lerpAngle(headings[k][i], headings[k][j], u);
      const speed = Math.hypot(n.x - s.x, n.y - s.y) * FPS;
      // 試合後: 勝った方は回って跳ね、負けた方は傾いて止まる
      const won = post > 0 && m.win === (k & 1) && !gone,
        lost = out > 0 && (gone || m.win === 1 - (k & 1));
      let bounce = speed > 5 ? Math.abs(Math.sin(t * 28)) * 0.6 : Math.sin(t * 4) * 0.3 + 0.3;
      // ホバーは車輪のがたつきの代わりに、浮いてゆっくり上下する（チーム戦で倒れたら、床に落ちて止まる）
      if (gone || lost) bounce = 0;
      else if (rig.hover) bounce = R * 0.1 + Math.sin(t * 2.7 + k * 1.3) * R * 0.05;
      if (won && !fxMotion.calm) {
        head += Math.min(1, post / 1.2) * Math.PI * 2;
        bounce += Math.abs(Math.sin(post * 6)) * R * 0.5;
      }
      // 走行と溜めは補間する。反動は命中や発射の時刻から始め、決着後も戻し切る。
      const reaction = reactionAt(this.index, k, clock, head, R, m.builds[k].main, fxMotion.calm);
      const p0 = pose[k].poses[i],
        p1 = pose[k].poses[j];
      // ハンマーの押しつぶしと被弾の沈みは重ねず、大きい方だけを使う。
      const crush = fxMotion.calm ? 0 : crushOf(this.arms, k, clock);
      const squash = crush > 0 ? Math.max(crush, reaction.squash) : reaction.squash;
      const pitch = p0.pitch + (p1.pitch - p0.pitch) * u,
        lean = p0.roll + (p1.roll - p0.roll) * u,
        sq = Math.min(1, (post > 0 ? 0 : p0.squat + (p1.squat - p0.squat) * u) + squash);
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
      // ブースターは進路へ旋回するので、車体の傾きは走行と同じ。テレポだけ横に揺らす。
      if (post === 0 && !gone) {
        // 長いランスは水平に近く構えて、突進中に穂先や小旗が床を突き抜けないようにする。
        if (s.lunging) rig.body.rotation.z = m.builds[k].main === 'lance' ? pitch * 0.3 - 0.045 : pitch - 0.18;
        else if (s.dodging && m.builds[k].legs === 'blink' && !fxMotion.calm)
          rig.body.rotation.x = 0.3 * Math.sin(t * 20);
      }
      rig.body.rotation.z += reaction.pitch;
      rig.body.rotation.x += reaction.roll;
      const rollV = roll[k][i] + (roll[k][j] - roll[k][i]) * u;
      for (const w of rig.wheels) w.rotation.y = -rollV / w.radius;
      // ホバーの送風機: いつも回り、進むと速く回る（負けると止まる）
      for (const fan of rig.fans) fan.rotation.x = (lost ? still : t) * 21 + rollV / (R * 0.16);
      // 履帯の爪は走った分だけ前へ流す（間隔ごとにくり返す）
      for (const tr of rig.treads) tr.cleats.position.x = tr.x + (((rollV % tr.pitch) + tr.pitch) % tr.pitch);
      // ぜんまいの鍵: 走った分とゆっくりした時計の動きで回り、溜めの間は速く巻く。負けた方は止まる
      rig.key.rotation.x = rollV / (R * 0.6) + (lost ? still : t) * 1.6 + (s.windingUp && !post ? t * 34 : 0);
      // アンテナ: 少し前の姿勢の逆へしなる（遅れて付いてくる揺れ）
      if (rig.antenna) {
        const lag = pose[k].poses[Math.max(0, i - 3)];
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
      this.guides[k]?.set(
        this.showAimGuide && !gone && post <= 0 && intro <= 0,
        s.face !== null ? aimAng : null,
        Math.atan2(o.y - y, o.x - x),
        Math.hypot(o.x - x, o.y - y),
        m.radii[fo],
        R,
      );
      // 撃った反動・被弾の光り。近接の武器の動き（振る腕・杭・ドリルの刃。負けた方の刃は止まる）は melee-move.ts
      const melee = meleeMove(this.arms[k], this.rigs, snapAt, evAt, k, fo, clock, lost ? still : t);
      rig.barrel.position.x = -(melee + reaction.barrel) * R * 0.3;
      rig.body.rotation.z += melee * 0.05;
      // 足元の動きの向き（作戦の移動）。大きな動きの最中と試合後は出さない
      const busy = s.dodging || s.defensePose === 'dodge' || s.lunging || s.height > 0 || post > 0 || intro > 0 || gone;
      if (this.showIntent && !busy) this.marks[k].set(snapAt[k], evAt, k, pos, Math.atan2(o.y - y, o.x - x), R, m.hand);
      else this.marks[k].group.visible = false;
      const wind = s.windingUp && !post ? (fxMotion.calm ? 0.65 : 0.55 + 0.45 * Math.sin(t * 30)) : 0;
      lightUp(rig, reaction.flash * (fxMotion.calm ? 0.28 : 0.78), wind);
      // 盾: 構えで前に出す。もんしょうシールドは、踏み込み（溜めと突進）の間に前へ出す
      if (rig.guardPart && rig.guardSpots) {
        const out = rig.guardOnLunge ? s.attackPose === 'lunge' : s.guard;
        poseGuard(rig.guardPart, rig.guardSpots[out ? 1 : 0], R);
      }
      (rig.ring.material as THREE.MeshBasicMaterial).opacity = gone ? 0.2 : s.dodging ? 0.35 : RING_OPACITY;
    }

    // 小物（弾・照準・光線は車体の今の姿勢を使うので、先に位置を確定する）
    for (const rig of this.rigs) rig.root.updateMatrixWorld(true);
    this.arena?.tick(t, F[i].ob, F[j].ob, u, F[i].hp);
    const f = F[i];
    this.fence.update(pos / FPS);
    const P = this.props;
    P.beginFrame();
    this.shots.update(post > 0 ? [] : f.pr, snaps, this.rigs);
    for (const v of this.shots.visible) P.shot(v.q, v);
    for (const q of f.m) P.mine(q as unknown[], i);
    for (const q of f.tu) {
      const tu = q as number[];
      const tgt = nearFoe(snaps, tu[2], tu[0], tu[1]);
      P.turret(tu, tu[3] ?? Math.atan2(tgt.y - tu[1], tgt.x - tu[0]));
    }
    // 決着の後の場面では、投げたまま宙で止まっている爆弾を片付ける（カメラの前をふさぐ）
    if (!this.after) for (const q of f.bo) P.bomb(q as unknown[], i);
    for (const q of f.cf) P.chaff(q as unknown[], i);
    for (const q of f.md ?? []) P.mud(q as unknown[], i);
    P.fire(f.fr, t);
    for (const q of f.mg) P.magnet(q as unknown[], i);
    for (const q of f.dc ?? []) P.decoy(q as unknown[], i);
    for (let k = 0; k < N; k++) {
      const s = snaps[k],
        fo = foeOf(snaps, k),
        o = snaps[fo];
      // 予測線は砲の向きに付いて動き、狙いが止まる（もうすぐ撃つ）と太く濃くなって点滅する
      if (s.aim && post === 0)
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
    if (post === 0) P.snares.draw({ shots: this.shots.visible, evAt, snapAt, snaps, rigs: this.rigs, i, pos, t });
    this.recent(clock, 8, (e, age) => {
      if (e.beam && this.rigs[e.from]) {
        const foe = foeOf(snaps, e.from);
        P.beam(muzzleAt(this.rigs[e.from], 0, this.tmp), e.ex, e.ey, bodyHeight(this.rigs[foe], snaps[foe]), age);
      }
    });
    P.endFrame();

    // 星と帯の向きにはこのフレームのカメラを使う。揺れの量は演出を積むと決まる。
    this.cam.aim(this.camera, this.index, m.radii, pos, post, intro);
    this.drawFx(i, pos, snaps, post, t);
    // 戻ってくる観客は、VS の札の低いカメラのうちから跳ねてくる
    this.crowd.update(t + (1 - intro) * 1.9, this.cheer);
    this.story?.update(t, this.rigs[0].root.position);
    this.cam.shake(this.camera, clock, this.shake * this.shakeScale);
    this.after?.frame(this.camera, this.rigs, this.flare);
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
      shots: this.shots.visible,
      builds: m.builds,
      win: m.win,
      rigs: this.rigs,
      head: this.index.head,
      evAt: this.index.evAt,
      arms: this.arms,
      snaps,
      snapAt: this.index.snapAt,
      down: this.index.down,
      fell: this.index.fell,
      i,
      pos,
      post,
      t,
      camera: this.camera,
    });
    S.snaps = snaps;
    S.win = m.win;
    S.i = i;
    S.pos = pos;
    S.post = post;
    S.t = t;
    const out = drawEffects(S);
    this.shake = out.shake;
    this.cheer = out.cheer;
    // 照り返し: そのフレームでいちばん強い光を、点の光1つに移す
    const L = this.fx.light;
    this.flare.intensity = L.power * FLARE;
    if (L.power > 0) {
      this.flare.position.copy(L.pos);
      this.flare.color.copy(L.color);
    }
  }

  /** 重ね表示の出来事。小数のフレームと決着後の経過も含めて古さを返す。 */
  eventsAround(pos: number, span: number): Array<{ e: BattleEvent; age: number }> {
    const out: Array<{ e: BattleEvent; age: number }> = [];
    this.recent(pos, span, (e, age) => out.push({ e, age }));
    return out;
  }

  dispose(): void {
    for (const mt of disposeTree(this.world, this.trash)) mt.dispose();
    this.arena?.dispose();
    this.cleanup();
  }
}
