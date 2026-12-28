/**
 * 始まりの場面（ADR-306・310）。初めて遊ぶ 1 回だけ、題名のあとに出す。
 * 夜の闘技場を最初の相手が荒らしまわり（opening-raid.ts）、机のスタンドがつき、箱から自分のマシンが出てくる。パーツを付けて（opening-build.ts）ぜんまいを巻くと
 * 目を覚まし、机の上の場へ走り出す。
 *
 * 作り:
 * - 試合の画面（BattleView）の描画器と、試合と同じ机・観客・明かりの数を使う。そのまま初戦のカメラへつながる
 * - ここは絵だけ。いつ何が起きるか（進み具合・操作）は app の opening-flow.ts が決め、OpeningPose で渡す
 * - スタンド・箱・壁（stay）は、初戦の間も机に残す（BattleView.receive）
 * - 動きを減らす設定（fxMotion.calm）では、カメラは寄らずに切り替え、身震い・跳ね・ほこりの動きを止める
 */
import * as THREE from 'three';
import type { Build, Stage } from '@toybot/types';
import { MOODS, applyMood, buildArena, buildLights, type Arena } from './arena';
import { BADGE_KEYS } from './badge';
import { ease } from './camera-track';
import { Crowd } from './crowd';
import { Headlights } from './headlights';
import { blobTex, disposeTree, SIDE } from './look';
import { fxMotion } from './motion';
import { FIT_TIME, LooseParts, PIECE_SIZE, type OpeningPiece } from './opening-build';
import { BOX_AT, BULB, LightShaft, ToyPackage, buildLamp, buildWalls } from './opening-props';
import { Raid, track } from './opening-raid';
import { DESK_Y } from './room';
import { StorySet } from './story-set';
import { RING_OPACITY, buildVehicle, lightUp, type VehicleRig } from './vehicle';
import type { BattleView } from './view';

/** 初戦の時間帯。スタンドの明かり（arena.ts の MOODS の「夜」） */
export const OPENING_MOOD = 2;
/** ぜんまいを巻く回数（1 回でひと刻み） */
export const OPENING_NOTCHES = 8;
/** それぞれの動きにかかる秒数。音と文字もこれに合わせる */
export const OPENING_TIME = { open: 1.5, wake: 2.1, go: 2.5, foe: 1.9 } as const;

export type OpeningShot = 'raid' | 'room' | 'box' | 'build' | 'key' | 'face' | 'plan' | 'chase' | 'foe';

/** 場面の今の姿。どれも「それが起きてからの秒」で、起きる前は負 */
export interface OpeningPose {
  /** 始まってからの秒 */
  t: number;
  lamp: number;
  open: number;
  /** パーツを付け始めてから（pieces の順。まだなら負） */
  fit: readonly number[];
  /** 巻いた刻みの数（小数で途中） */
  wind: number;
  /** 最後の刻みから */
  notch: number;
  wake: number;
  /** 作戦の札を見比べている間の前のめり（1）・引き気味（-1） */
  lean: number;
  go: number;
  foe: number;
  shot: OpeningShot;
}

/** カメラの寄りにかける秒 */
const GLIDE: Record<OpeningShot, number> = {
  raid: 1.7,
  room: 1.5,
  box: 2.5,
  build: 1.1,
  key: 1.25,
  face: 0.95,
  plan: 0.9,
  chase: 1.1,
  foe: 0.9,
};
const START = { a: -190, b: 190 } as const;
/** 箱の中での向き（右の少し手前を向く） */
const BOX_HEAD = 0.12;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ROAD_A = track([
  [BOX_AT.x, BOX_AT.z],
  [BOX_AT.x + 36, BOX_AT.z + 1],
  [-292, 384],
  [-286, 318],
  [-284, 200],
  [-276, 90],
  [-244, 14],
  [START.a, 0],
]);
const ROAD_B = track([
  [640, -74],
  [500, -48],
  [380, -26],
  [280, -8],
  [START.b, 0],
]);
/** 道筋の u の間だけ跳ぶ。柵（A）と、観客と柵（B）を越える */
const HOP_A = { from: 0.17, to: 0.36, high: 30 };
const HOP_B = { from: 0.3, to: 0.79, high: 74 };
/** 荒らしまわる間は跳ばない */
const FLAT = { from: -1, to: -0.5, high: 0 };
/** いちばんはじめのカメラ。題名の後ろの試合と同じ見下ろしから、場へ降りていく */
const ABOVE = { at: [-20, 470, 430], look: [0, 0, -20] } as const;

const hop = (u: number, h: typeof HOP_A) => {
  const v = (u - h.from) / (h.to - h.from);
  return v > 0 && v < 1 ? { y: 4 * v * (1 - v) * h.high, tilt: (0.5 - v) * 0.7 } : { y: 0, tilt: 0 };
};

interface Actor {
  rig: VehicleRig;
  road: THREE.CatmullRomCurve3;
  length: number;
  shadow: THREE.Mesh;
}

export class OpeningView {
  private readonly scene = new THREE.Scene();
  private readonly lights = buildLights();
  private readonly glow = new THREE.PointLight('#FFDCA6', 0, 900, 1.25);
  private readonly arena: Arena;
  private readonly crowd = new Crowd();
  /** いたずら団が来る前なので、ケースにはバッジが 4 つともある（ADR-314） */
  private readonly story: StorySet;
  private readonly lamp = buildLamp();
  private readonly box = new ToyPackage();
  private readonly shaft = new LightShaft();
  /** 初戦の机にも残す物 */
  private readonly stay = new THREE.Group();
  private readonly me: Actor;
  private readonly parts: LooseParts;
  private readonly foe: Actor;
  private readonly raid = new Raid();
  private readonly raider: Actor;
  private readonly heads: [Headlights, Headlights];
  private readonly exposure: number;
  private readonly at = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly from = { at: new THREE.Vector3(), look: new THREE.Vector3() };
  private readonly spot = new THREE.Vector3();
  private shot: OpeningShot | null = null;
  private since = 0;
  private handed = false;

  /**
   * view = 続けて初戦を流す試合の画面（描画器・部屋の映り込み・カメラを借りる）。
   * me・foe は自分と最初の相手、radii は体の半径、stage は初戦のステージ
   */
  constructor(
    private readonly view: BattleView,
    me: Build,
    foe: Build,
    radii: readonly [number, number],
    stage: Stage,
    stageKey: string,
  ) {
    const s = this.scene;
    s.background = new THREE.Color();
    s.fog = new THREE.Fog('#000000', 900, 2400);
    s.environment = view.scene.environment;
    s.add(this.lights, this.glow);
    this.exposure = applyMood(this.lights, s, OPENING_MOOD);
    this.sun.target = new THREE.Object3D();
    s.add(this.sun.target);
    this.arena = buildArena(stage, stageKey);
    this.story = new StorySet({ badges: BADGE_KEYS }, this.arena, [], stage);
    s.add(this.arena.group, this.crowd.group, this.story.group);
    this.box.group.position.set(BOX_AT.x, DESK_Y, BOX_AT.z);
    this.box.group.rotation.y = -BOX_HEAD;
    this.stay.add(buildWalls(), this.lamp.group, this.box.group);
    s.add(this.stay, this.shaft.group);
    this.me = this.actor(me, radii[0], SIDE[0], ROAD_A);
    this.foe = this.actor(foe, radii[1], SIDE[1], ROAD_B);
    this.parts = new LooseParts(this.me.rig, new THREE.Vector3(BOX_AT.x, DESK_Y + 1.6, BOX_AT.z));
    this.raider = { ...this.foe, road: this.raid.road, length: this.raid.length };
    s.add(this.raid.group);
    this.heads = [new Headlights(this.me.rig), new Headlights(this.foe.rig)];
  }

  private get sun(): THREE.DirectionalLight {
    return (this.lights.userData.lights as { sun: THREE.DirectionalLight }).sun;
  }

  private actor(b: Build, R: number, color: string, road: THREE.CatmullRomCurve3): Actor {
    const rig = buildVehicle(b, R, color, true);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(R * 3.6, R * 2.7),
      new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: 0, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.5;
    shadow.renderOrder = -1;
    rig.root.add(shadow);
    this.scene.add(rig.root);
    return { rig, road, length: road.getLength(), shadow };
  }

  /** 付けられるパーツ（車体にないものは出ない） */
  get pieces(): readonly OpeningPiece[] {
    return this.parts.keys;
  }

  /** パーツの、画面での場所と大きさ（触れる場所・名札） */
  pieceSpot(key: OpeningPiece): { x: number; y: number; r: number } {
    const at = this.parts.where(key, this.spot);
    return { r: this.pixels(at, this.me.rig.R * PIECE_SIZE[key]), ...this.toScreen(at) };
  }

  /** 車体の、画面での場所と大きさ（ここへ運ぶと付く） */
  bodySpot(): { x: number; y: number; r: number } {
    const { rig } = this.me;
    const at = rig.root.getWorldPosition(this.spot);
    at.y += rig.R * 0.7;
    return { r: this.pixels(at, rig.R * 2), ...this.toScreen(at) };
  }

  /** パーツをつかんで、画面の (x, y) へ運ぶ。null で放す */
  carry(key: OpeningPiece | null, x = 0, y = 0): void {
    const { clientWidth: w, clientHeight: h } = this.view.renderer.domElement;
    const cam = this.view.camera;
    const to = this.spot.set((x / w) * 2 - 1, 1 - (y / h) * 2, 0.5).unproject(cam);
    const way = to.sub(cam.position);
    const high = DESK_Y + this.me.rig.R * 1.25;
    way.multiplyScalar(Math.min(4e3, (high - cam.position.y) / Math.min(-1e-3, way.y))).add(cam.position);
    this.parts.hold(key, way);
  }

  private toScreen(p: THREE.Vector3): { x: number; y: number } {
    return this.view.project(p.x + 300, p.z + 300, p.y);
  }
  /** 世界の長さ size が、p の所で何 px に見えるか */
  private pixels(p: THREE.Vector3, size: number): number {
    const cam = this.view.camera;
    const scale = cam.projectionMatrix.elements[5] / p.distanceTo(cam.position);
    return (size * scale * this.view.renderer.domElement.clientHeight) / 2;
  }

  /** ぜんまいの鍵の、画面での場所と大きさ（CSS の px）。巻く輪を重ねるのに使う */
  keySpot(): { x: number; y: number; r: number } {
    const key = this.me.rig.key.getWorldPosition(this.spot);
    return { r: this.pixels(key, this.me.rig.R * 0.62), ...this.toScreen(key) };
  }

  draw(p: OpeningPose, dt: number): void {
    const calm = fxMotion.calm;
    this.light(p, calm);
    // 箱: 開く少し前から身震いする
    const knock = calm || p.open > -1.1 ? 0 : this.raid.knock(p.lamp);
    const shake = calm || p.open > 0.1 ? 0 : p.open < -1.1 ? -knock : Math.sin(p.t * 46) * clamp((p.open + 1.1) * 1.3);
    this.raid.pose(p.t, p.lamp, p.open, clamp(p.wake * 2), calm);
    const lid = calm ? Number(p.open >= 0) : clamp(p.open / 0.85),
      walls = calm ? Number(p.open >= 0) : clamp((p.open - 0.32) / 0.8);
    this.box.pose(shake, lid, walls);
    this.box.group.position.y = DESK_Y + Math.abs(shake) * 1.4;
    this.mine(p, calm);
    this.parts.pose(p.open, p.fit, p.t, dt, calm);
    this.rival(p, calm);
    const landed = p.foe - OPENING_TIME.foe * 0.72;
    this.crowd.update(p.t, landed > 0 ? Math.max(0.25, 0.95 - landed * 0.4) : p.go > 0.8 ? 0.3 : 0);
    // 始まりの位置の合図（はじめの 1.4 秒だけ光る）は、試合が始まってから
    this.arena.tick(p.t + 2);
    this.frame(p, dt, calm);
    const r = this.view.renderer;
    r.toneMappingExposure = this.exposure;
    r.render(this.scene, this.view.camera);
  }

  /** 明かり: 月明かりだけ → スタンドがちらついて点く → 走り出すと場ぜんたいが初戦の明るさになる */
  private light(p: OpeningPose, calm: boolean): void {
    const m = MOODS[OPENING_MOOD];
    const { hemi, sun, fill } = this.lights.userData.lights as {
      hemi: THREE.HemisphereLight;
      sun: THREE.DirectionalLight;
      fill: THREE.DirectionalLight;
    };
    const flicker = calm || p.lamp > 0.42 ? 1 : p.lamp < 0.08 || (p.lamp > 0.17 && p.lamp < 0.3) ? 0.9 : 0.12;
    const on = p.lamp < 0 ? 0 : flicker;
    // 荒らされている間だけ、何が起きたか分かるだけの月明かり
    const moon = p.lamp < 0 ? 1 : 0;
    const full = ease(p.go / 1.9);
    sun.intensity = m.sun[1] * lerp(0, lerp(0.5, 1, full), on);
    hemi.intensity = m.hemi[2] * lerp(0.13 + moon * 0.72, lerp(0.34, 1, full), on);
    fill.intensity = m.fill[1] * lerp(0.95 + moon * 1.5, 1, on);
    this.scene.environmentIntensity = m.env * lerp(0.2, lerp(0.75, 1, full), on);
    const lamp = on * (1 - full);
    // スタンドの光。ついていない間は、窓からの月の光として場の手前を照らす
    this.glow.intensity = moon ? 5200 : 7600 * lamp;
    this.glow.color.set(moon ? '#A9BEFF' : '#FFDCA6');
    if (moon) this.glow.position.set(-170, 190, 210);
    else this.glow.position.set(BULB.x, BULB.y - 24, BULB.z);
    this.lamp.bulb.color.set('#59606E').lerp(this.tint.set('#FFF3D2'), on);
    this.shaft.update(calm ? lamp * 0.8 : lamp, calm ? 0 : p.t);
    // 影は、はじめは箱のまわりだけを細かく、走り出したら場ぜんたいへ広げる
    const wide = ease((p.go - 0.2) / 1.2),
      half = lerp(130, 360, wide);
    sun.target.position.set(lerp(BOX_AT.x, 0, wide), 0, lerp(BOX_AT.z - 20, 0, wide));
    sun.position.set(...m.sun[2]).add(sun.target.position);
    const c = sun.shadow.camera;
    if (c.right !== half) {
      Object.assign(c, { left: -half, right: half, top: half, bottom: -half });
      c.updateProjectionMatrix();
    }
    const sky = this.tint.set(m.room).multiplyScalar(lerp(0.42, 1, Math.max(on * 0.6, full)));
    (this.scene.background as THREE.Color).copy(sky);
    // 明かりの届かない奥は闇に沈める。初戦では試合と同じ霧に戻す
    const fog = this.scene.fog as THREE.Fog;
    fog.color.copy(sky);
    fog.near = lerp(420, 900, full);
    fog.far = lerp(1500, 2200, full);
  }
  private readonly tint = new THREE.Color();

  /** 走る: u = 道のり（0〜1）。向き・車輪・前後の傾きまで決める */
  private drive(a: Actor, u: number, jump: typeof HOP_A, turned: number, calm: boolean): void {
    const { rig, road } = a;
    const at = road.getPointAt(u, this.spot),
      way = road.getTangentAt(clamp(u, 0.001, 0.999));
    const up = hop(u, jump);
    rig.root.position.set(at.x, up.y + lerp(DESK_Y + 2, 0, clamp((u - jump.from) * 9)), at.z);
    const head = Math.atan2(way.z, way.x);
    rig.body.rotation.order = 'YZX';
    rig.body.rotation.set(0, -(head * turned + BOX_HEAD * (1 - turned)), calm ? 0 : up.tilt);
    for (const w of rig.wheels) w.rotation.y = -(u * a.length) / w.radius;
    a.shadow.position.y = 0.5 - up.y;
    (a.shadow.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - clamp(up.y / 90));
    a.shadow.rotation.z = -head;
  }

  /** 自分のマシン: 眠っている → 巻くたびに震える → 目を覚まして跳ね、こちらを向く → 走り出す */
  private mine(p: OpeningPose, calm: boolean): void {
    const { rig } = this.me,
      R = rig.R;
    const T = OPENING_TIME;
    const u = calm ? Number(p.go > 0) : ease(p.go / T.go);
    this.drive(this.me, u, HOP_A, clamp(u * 14), calm);
    rig.root.visible = p.open > -0.4;
    const body = rig.body;
    // パーツがはまった・巻いた刻みの手ごたえ: 沈んで横へ揺れる
    const last = p.fit.reduce((a, f) => (f >= FIT_TIME ? Math.min(a, f - FIT_TIME) : a), Infinity);
    const jolt = calm ? 0 : Math.max(p.notch < 0 ? 0 : Math.exp(-p.notch * 13), Math.exp(-last * 11) * 1.5);
    const w = p.wake;
    const up = clamp(w / 0.35);
    let y = lerp(-0.05 * R, 0, up) - jolt * 0.05 * R;
    let squash = jolt * 0.05 + (1 - up) * 0.035;
    if (!calm && w > 0) {
      if (w < 0.42) body.rotation.x = Math.sin(w * 78) * 0.05 * (1 - w / 0.42);
      const j = (w - 0.42) / 0.46;
      if (j > 0 && j < 1) y += 4 * j * (1 - j) * R * 1.05;
      const land = w - 0.88;
      if (land > 0) squash += Math.exp(-land * 7) * Math.cos(land * 19) * 0.12;
      // 待っている間の小さな息づかい
      y += Math.sin(p.t * 3) * 0.02 * R + 0.02 * R;
    } else if (jolt) body.rotation.x = Math.sin(Math.min(last, p.notch < 0 ? 9 : p.notch) * 60) * jolt * 0.05;
    // 前のめり・引き気味: 札を見比べている間のそぶり
    const lean = p.lean * (1 - clamp(p.go * 4));
    body.rotation.z += -lean * 0.09;
    rig.root.position.x += lean * 5;
    // 走り出しは後ろへ沈み、止まり際は前へつんのめる
    if (!calm && p.go > 0) {
      const v = p.go / T.go;
      body.rotation.z += v < 0.35 ? Math.sin((v / 0.35) * Math.PI) * 0.12 : -Math.exp(-((v - 0.93) ** 2) * 260) * 0.11;
    }
    body.position.y = y;
    body.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
    // ぜんまいの鍵: 巻いた分だけ逆に回り、目を覚ますとほどけて回り続ける
    rig.key.rotation.x = (-p.wind * Math.PI) / 2.6 + (w > 0 ? w * 3 + u * 26 : 0);
    // 眠っている間は砲が下がり、起きると持ち上げてこちらを見る
    const barrel = up * (calm ? 1 : 1 + Math.sin(clamp(w / 0.7) * Math.PI) * 0.25);
    rig.barrel.rotation.z = lerp(-0.17, 0, barrel);
    const see = ease((w - 1) / 0.45) * (1 - ease(p.go / 0.7));
    const nod = !calm && w > 1.45 && w < 2 ? Math.sin(((w - 1.45) / 0.55) * Math.PI * 2) * 0.09 : 0;
    const cam = this.view.camera.position;
    const toCam = Math.atan2(cam.z - rig.root.position.z, cam.x - rig.root.position.x);
    const head = -body.rotation.y;
    rig.turret.rotation.y = -(Math.atan2(Math.sin(toCam - head), Math.cos(toCam - head)) - lean * 0.5) * see;
    rig.barrel.rotation.z += nod;
    if (rig.antenna)
      rig.antenna.rotation.z = calm ? 0 : lerp(0.5, Math.sin(p.t * 17) * 0.05 * clamp(1 - w), up) + jolt * 0.3;
    // 明かりと光: 巻くほど溜まって光り、起きるとライトが点く
    lightUp(rig, 0, w < 0 ? clamp(p.wind / OPENING_NOTCHES) * 0.22 + jolt * 0.2 : Math.max(0, 0.5 - w));
    const eye = clamp((w - 0.05) / 0.12) * (w > 0.12 && w < 0.2 && !calm ? 0.2 : 1);
    const dim = 1 - ease((p.go - 0.4) / 1.6);
    this.heads[0].set(eye * dim, head);
    this.ring(rig, clamp((p.go - T.go * 0.8) / 0.5));
  }

  /** 最初の相手: はじめに場を荒らしまわり、自分のマシンが場に着くと、机の向こうから観客を跳び越えて戻ってくる */
  private rival(p: OpeningPose, calm: boolean): void {
    const { rig } = this.foe,
      T = OPENING_TIME.foe;
    const wild = p.foe > 0 ? -1 : calm ? (p.lamp < 0 ? 0.36 : -1) : this.raid.drive(p.t);
    rig.root.visible = p.foe > 0 || wild >= 0;
    if (wild >= 0) {
      this.drive(this.raider, wild, FLAT, 1, calm);
      const head = -rig.body.rotation.y;
      // 曲がるときは外へ傾き、車体を小刻みに揺らして暴れる
      const next = this.raid.road.getTangentAt(clamp(wild + 0.02));
      const bend = Math.sin(Math.atan2(next.z, next.x) - head);
      if (!calm) rig.body.rotation.x = -clamp(bend * 0.9, -0.3, 0.3) + Math.sin(p.t * 31) * 0.03;
      rig.key.rotation.x = p.t * 14;
      this.heads[1].set(calm ? 1 : clamp((p.t - 0.7) / 0.2), head);
      return this.ring(rig, 0);
    }
    this.heads[1].set(0, 0);
    const u = calm ? 1 : clamp(p.foe / T) ** 0.82;
    const v = u * (2 - u) * 0.35 + u * 0.65;
    this.drive(this.foe, clamp(v), HOP_B, 1, calm);
    if (!calm) {
      const land = p.foe - T * 0.72;
      const s = land > 0 ? Math.exp(-land * 7) * Math.cos(land * 20) * 0.16 : 0;
      rig.body.scale.set(1 + s * 0.6, 1 - s, 1 + s * 0.6);
    }
    rig.key.rotation.x = p.foe * 9;
    this.ring(rig, clamp((p.foe - T * 0.85) / 0.3));
  }

  /** 足もとの陣営の輪は、場に着いてから出す */
  private ring(rig: VehicleRig, k: number): void {
    rig.ring.visible = k > 0;
    (rig.ring.material as THREE.MeshBasicMaterial).opacity = RING_OPACITY * k;
  }

  /** 決まったカメラの置き場所。at = カメラ、look = 見る所 */
  private place(shot: OpeningShot, p: OpeningPose, at: THREE.Vector3, look: THREE.Vector3): void {
    const { x, z } = BOX_AT;
    const me = this.me.rig.root.position;
    // 縦長・横に細い画面では、少し引いて両脇を切らない
    const far = Math.max(1, 1.5 / this.view.camera.aspect);
    if (shot === 'raid') {
      // 床すれすれから、荒らされる塔のほうを見る。走る相手を少しだけ目で追う
      const u = this.raid.drive(p.t);
      const run = u < 0 ? 0 : (this.raid.road.getPointAt(u, this.spot).x - 0) * 0.12;
      at.set(-34, 50 * far, 226 * far);
      look.set(4 + clamp(run, -16, 16), 20, -60);
    } else if (shot === 'room') {
      at.set(-150, 190, 860);
      look.set(-262, 104, 200);
    } else if (shot === 'box') {
      at.set(x + 96 * far, 74 * far, z + 132 * far);
      look.set(x + 4, 20, z - 14);
    } else if (shot === 'build') {
      at.set(x + 44 * far, 104 * far, z + 122 * far);
      look.set(x + 10, 0, z + 25);
    } else if (shot === 'key') {
      at.set(x - 74 * far, 50 * far, z + 54 * far);
      look.set(x - 4, 9, z - 5);
    } else if (shot === 'face') {
      at.set(x + 98 * far, 34 * far, z + 65 * far);
      look.set(x + 2, 16, z - 2);
    } else if (shot === 'plan') {
      at.set(x + 104 * far, 46 * far, z + 95 * far);
      look.set(x + 5, -5, z - 3);
    } else if (shot === 'chase') {
      at.set(me.x - 70, 74, me.z + 168);
      look.set(me.x + 46, 6, me.z - 60);
    } else {
      const go = ease((p.foe - 0.2) / 1.4);
      at.set(lerp(20, 34, go), 46, lerp(118, 104, go));
      look.set(lerp(330, 196, go), lerp(50, 14, go), -12);
    }
  }

  private frame(p: OpeningPose, dt: number, calm: boolean): void {
    if (p.shot !== this.shot) {
      // 動いている途中でも、今の場所から次へ寄り始める
      this.from.at.copy(this.at);
      this.from.look.copy(this.look);
      if (this.shot === null) {
        this.from.at.set(...ABOVE.at);
        this.from.look.set(...ABOVE.look);
      }
      this.since = 0;
      this.shot = p.shot;
    } else this.since += dt;
    this.place(p.shot, p, this.at, this.look);
    const u = calm ? 1 : ease(this.since / Math.max(1e-3, GLIDE[p.shot]));
    if (u < 1) {
      this.at.lerpVectors(this.from.at, this.at, u);
      this.look.lerpVectors(this.from.look, this.look, u);
    }
    const cam = this.view.camera;
    cam.position.copy(this.at);
    // 手で持って見ているくらいの、ごく小さな揺らぎ
    if (!calm) cam.position.add(this.spot.set(Math.sin(p.t * 0.7) * 1.1, Math.sin(p.t * 0.9 + 1) * 0.8, 0));
    cam.lookAt(this.look);
    const jolt = calm || p.lamp >= 0 ? 0 : this.raid.jolt(p.t);
    if (jolt > 0.02) cam.translateY(Math.sin(p.t * 70) * jolt * 1.6);
    cam.updateMatrixWorld();
  }

  /** 初戦の試合を読み込んだ後に呼ぶ: 机に残す物と、今のカメラの場所を渡す */
  handOver(): void {
    this.handed = true;
    this.view.receive(this.stay);
  }

  dispose(): void {
    const { shaft, raid, me, foe, crowd, story } = this;
    const mine = [shaft.group, raid.group, me.rig.root, foe.rig.root, crowd.group, story.group];
    for (const o of this.handed ? mine : [this.scene]) for (const m of disposeTree(o)) m.dispose();
    this.arena.dispose();
    this.sun.dispose();
  }
}
