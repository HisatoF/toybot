/**
 * リーグの最後の相手の出てき方（ADR-312・313）。同じ筋のまま、マップの物と相手の武器に合わせて、道のり・小道具・カメラを変える。
 * - drop: 本の山から、ひと跳び（ドッカン）
 * - fire: 火の玉を投げ込み、煙の中から出てくる（庭のアチチ）
 * - wall: 色鉛筆の壁のうらを走り、山なりに跳び越える（通路のヤマナリ）
 * - edge: 机のはしを 1 周して速さを見せつけ、カップの前で止まる（机のはしの親分、ボウソウ）
 * - belt: 工場のベルトで運ばれてくる（工場で直されたドッカン改）
 *
 * ここは秒だけで決まる道のりと小道具。場面の組み立ては boss-in.ts・arrive.ts。
 */
import * as THREE from 'three';
import { clamp, lerp, turnTo, type Actor } from './actor';
import { ease } from './camera-track';
import { Effects } from './fx';
import { FireField } from './fx-fire';
import { mat } from './look';
import { fxMotion } from './motion';
import { CUP_AT } from './room-cup';
import { hash01 } from './tex';

export type Way = 'drop' | 'fire' | 'wall' | 'edge' | 'belt';
type Spot = [x: number, y: number, z: number];

/** 最後の試合の前の場面の区切り（秒）: 目が光る・動きだす・旗の人形が来る・話す・試合の所に着く・向かい合う・VS の札へ */
export interface BossMarks {
  glare: number;
  leap: number;
  doll: number;
  say: number;
  land: number;
  turn: number;
  end: number;
}
export const BOSS_IN: Record<Way, BossMarks> = {
  drop: { glare: 0.75, leap: 1.55, doll: 2, land: 2.35, say: 2.75, turn: 5, end: 7.2 },
  fire: { glare: 0.45, leap: 2.05, doll: 1.6, land: 2.75, say: 2.5, turn: 5, end: 7.2 },
  wall: { glare: 0.45, leap: 1, doll: 1.55, land: 3.9, say: 2.2, turn: 5.1, end: 7.3 },
  edge: { glare: 0.4, leap: 0.95, doll: 1.05, land: 3.55, say: 1.9, turn: 4.75, end: 6.95 },
  belt: { glare: 0.45, leap: 1.05, doll: 1.65, land: 3.9, say: 2.5, turn: 5.1, end: 7.3 },
};

/** 道のりの 1 区切り。high があれば跳び、なければ走る */
interface Leg {
  from: number;
  to: number;
  /** 着く所。なければ、試合の始まりの所 */
  at?: Spot;
  high?: number;
  /** 着いたときの向き（0 で右、π/2 で手前）。なければ、少しこちらへ開いた試合の向き */
  face?: number;
  /** 机のはしを 1 周する */
  lap?: boolean;
  /** 向きを変えずに運ばれる */
  ride?: boolean;
}
/** 場のふちを走る道: 四角の半分の幅と、角の丸み */
const LAP = { half: 262, round: 84 };
/** ベルトの上の高さ */
const BELT = 1.6;

const LEGS: Record<Way, readonly Leg[]> = {
  drop: [{ from: 1.55, to: 2.35, high: 78 }],
  // 煙のうしろに着き、前へ出てくる
  fire: [
    { from: 2.05, to: 2.75, at: [218, 0, -44], high: 80, face: Math.PI * 0.8 },
    { from: 3.05, to: 3.6 },
  ],
  wall: [
    { from: 1, to: 1.65, at: [-150, 0, -208], high: 66, face: 0 },
    { from: 1.8, to: 2.9, at: [96, 0, -208], face: 0 },
    { from: 3.2, to: 3.9, high: 96 },
  ],
  edge: [
    { from: 0.95, to: 1.5, at: [CUP_AT.x, 0, -LAP.half], high: 40, face: 0 },
    { from: 1.6, to: 3.55, at: [CUP_AT.x, 0, -LAP.half], face: Math.PI / 2 - 0.2, lap: true },
    // カメラが引いてから走りだす
    { from: 5.2, to: 6.1 },
  ],
  belt: [
    { from: 1.05, to: 1.7, at: [-196, BELT, -145], high: 60, face: Math.PI / 2 - 0.3 },
    { from: 1.8, to: 3.15, at: [128, BELT, -145], face: Math.PI / 2 - 0.3, ride: true },
    { from: 3.25, to: 3.9, high: 74 },
  ],
};
/** 着地する秒（音と、床の輪・カメラの揺れに使う）。最後が、試合の所に着く秒とは限らない */
export const landings = (way: Way): number[] => LEGS[way].filter((l) => l.high).map((l) => l.to);
/** 走り出す秒 */
export const drives = (way: Way): number[] => LEGS[way].filter((l) => !l.high && !l.ride).map((l) => l.from);

/** はしの道の、始めから d だけ進んだ所と向き（奥の辺の x = start から右へ回る） */
export function lapAt(d: number, start: number): { x: number; z: number; head: number } {
  const { half, round } = LAP;
  const flat = 2 * (half - round),
    curve = (Math.PI / 2) * round;
  const side = flat + curve;
  let run = (d + start + half - round) % (4 * side);
  if (run < 0) run += 4 * side;
  const k = Math.floor(run / side),
    u = run - k * side;
  // 奥の辺を左から右へ走り、右の角を曲がるところまでを求めて、90 度ずつ回す
  let x = -(half - round) + Math.min(u, flat),
    z = -half,
    turn = 0;
  if (u > flat) {
    turn = (u - flat) / round;
    x = half - round + Math.sin(turn) * round;
    z = -half + round - Math.cos(turn) * round;
  }
  const a = (k * Math.PI) / 2;
  return { x: x * Math.cos(a) - z * Math.sin(a), z: x * Math.sin(a) + z * Math.cos(a), head: turn + a };
}
export const LAP_LONG = 4 * (2 * (LAP.half - LAP.round) + (Math.PI / 2) * LAP.round);

/** 道のりの上の、いまの姿 */
export interface Pose {
  x: number;
  y: number;
  z: number;
  head: number;
  h: number;
  pitch: number;
  squash: number;
  /** 走った道のり（車輪を回す） */
  run: number;
  /** 走っている速さの目安（0〜1。土ぼこりに使う） */
  rush: number;
  /** 最後に着地してからの秒と、着地した所 */
  since: number;
  hit: { x: number; z: number };
}
/** 居すわっていた所 seat から、試合の始まりの所 goal まで。watch = 居すわる向き、heads = 試合の始まりの向き */
export function walk(
  way: Way,
  t: number,
  seat: THREE.Vector3,
  goal: THREE.Vector3,
  watch: number,
  ahead: number,
): Pose {
  const calm = fxMotion.calm;
  const { turn } = BOSS_IN[way];
  const p: Pose = {
    x: seat.x,
    y: seat.y,
    z: seat.z,
    head: watch,
    h: 0,
    pitch: 0,
    squash: 0,
    run: 0,
    rush: 0,
    since: -1,
    hit: { x: goal.x, z: goal.z },
  };
  for (const leg of LEGS[way]) {
    const [x, y, z] = leg.at ?? [goal.x, goal.y, goal.z];
    const u = calm ? Number(t >= leg.from) : clamp((t - leg.from) / (leg.to - leg.from));
    // 跳ぶ前に沈む
    if (leg.high && !calm && u <= 0) p.squash += ease((t - leg.from + 0.4) / 0.28) * 0.2;
    if (u <= 0) break;
    const face = leg.face ?? ahead - 0.62;
    const v = leg.high || leg.ride ? u : ease(u);
    const far = Math.hypot(x - p.x, z - p.z);
    p.rush = 0;
    p.squash = 0;
    if (leg.lap && u < 1) {
      const at = lapAt(v * LAP_LONG, CUP_AT.x);
      p.x = at.x;
      p.z = at.z;
      // 終わりは横すべりで、こちらを向いて止まる
      p.head = turnTo(at.head, face, ease((u - 0.86) / 0.14));
      p.run += v * LAP_LONG;
    } else {
      const go = Math.atan2(z - p.z, x - p.x);
      // 走るときは、まず進む向きへ、終わりに着く向きへ
      p.head =
        leg.high || leg.ride || far < 1
          ? turnTo(p.head, face, ease(u))
          : turnTo(p.head, turnTo(go, face, ease((u - 0.6) / 0.4)), ease(u * 4));
      p.x = lerp(p.x, x, v);
      p.y = lerp(p.y, y, v);
      p.z = lerp(p.z, z, v);
      if (!leg.ride) p.run += far * v;
    }
    if (!leg.high && !leg.ride && !calm) p.rush = Math.sin(u * Math.PI);
    const arc = leg.high ? Math.sin(u * Math.PI) : 0;
    p.h = arc * (leg.high ?? 0);
    p.pitch = calm || !leg.high ? 0 : Math.cos(u * Math.PI) * 0.4 * Math.min(1, arc * 3);
    if (leg.high) {
      p.since = t - leg.to;
      p.hit = { x, z };
      if (!calm && p.since > 0) p.squash = Math.exp(-p.since * 8) * Math.cos(p.since * 20) * 0.26;
    }
  }
  p.head = turnTo(p.head, ahead, calm ? Number(t >= turn) : ease((t - turn) / 0.8));
  return p;
}

/** 走った道のりだけ車輪を回す */
export const roll = (a: Actor, run: number): void => {
  for (const w of a.rig.wheels) w.rotation.y = -run / w.radius;
};

/** 投げ込む火の玉: 着く所（場のまん中から）・投げる秒・着くまでの秒・燃える半径 */
export interface Throw {
  at: [x: number, z: number];
  from: number;
  long: number;
  r: number;
}
export const THROWS: readonly Throw[] = [
  { at: [44, -76], from: 0.75, long: 0.6, r: 24 },
  { at: [188, 52], from: 1.05, long: 0.62, r: 28 },
  { at: [196, -26], from: 1.4, long: 0.6, r: 34 },
];
const SMOKE = ['#8D7F78', '#A99B92', '#C9BCB0'];

/**
 * 出てくるときの小道具: 火の玉と燃える地面・煙・土ぼこり。形は試合の演出と同じ物を使う。
 * 座標は場のまん中から（描く所で、試合の座標に直す）
 */
export class Trail {
  readonly group = new THREE.Group();
  private readonly fx = new Effects();
  private readonly fire = new FireField();
  private readonly balls: THREE.Mesh[] = [];

  constructor(private readonly throws: readonly Throw[] = []) {
    this.group.add(this.fx.group, this.fire.mesh);
    for (const _ of throws) {
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat('#FF8A3D', { emissive: '#C8501A' }));
      this.balls.push(ball);
      this.group.add(ball);
    }
  }

  begin(camera: THREE.Camera): void {
    this.fx.begin(camera);
  }

  /** 火の玉が from から山なりに飛び、着いた所が out の秒まで燃える */
  toss(t: number, from: THREE.Vector3, out: number): void {
    const calm = fxMotion.calm;
    const rows: number[][] = [];
    this.throws.forEach((f, i) => {
      const u = calm ? Number(t >= f.from + f.long) : (t - f.from) / f.long;
      const ball = this.balls[i];
      const [x, z] = f.at;
      ball.visible = u > 0 && u < 1;
      if (ball.visible) {
        ball.position.set(lerp(from.x, x, u), lerp(from.y, 5, u) + Math.sin(u * Math.PI) * 96, lerp(from.z, z, u));
        ball.scale.setScalar(9);
        const { x: bx, y: by, z: bz } = ball.position;
        this.fx.glow(bx + 300, bz + 300, by, 52, '#FF8A3D', 0.8);
        for (let k = 1; k < 5; k++) {
          const b = Math.max(0, u - k * 0.035);
          this.fx.puff(
            lerp(from.x, x, b) + 300,
            lerp(from.z, z, b) + 300,
            lerp(from.y, 5, b) + Math.sin(b * Math.PI) * 96,
            8,
            k * 0.17,
            i * 9 + k,
            '#E8A06A',
            6,
          );
        }
      }
      const s = t - f.from - f.long;
      if (s >= 0 && t < out)
        rows.push([x + 300, z + 300, 1, calm ? 1 : out - t, f.r * (calm ? 1 : Math.min(1, 0.35 + s * 5))]);
      if (s >= 0 && s < 0.5) {
        this.fx.star(x + 300, z + 300, 14, f.r * 0.95, s / 0.28, i * 7 + 3, '#FF8A3D');
        this.fx.ring(x + 300, z + 300, f.r * 1.7, s / 0.4, '#FFB27A');
        this.fx.sparkBurst(x + 300, z + 300, 8, 0, 0, s / 0.5, i * 13 + 1, 10, '#FF9A4A');
      }
    });
    this.fire.draw(rows, t);
  }

  /** もくもくと上がる煙。s = 出はじめてからの秒、long = 消えるまで */
  smoke(s: number, long: number, x: number, z: number, wide: number): void {
    if (fxMotion.calm || s <= 0 || s >= long + 0.6) return;
    for (let i = 0; i < 22; i++) {
      const born = hash01(i * 3.3) * long * 0.45;
      const a = hash01(i * 7.7) * Math.PI * 2,
        far = Math.sqrt(hash01(i * 5.1)) * wide;
      const age = (s - born) / (long * 0.62);
      if (age <= 0) continue;
      this.fx.puff(
        x + 300 + Math.cos(a) * far,
        z + 300 + Math.sin(a) * far * 0.7,
        10 + hash01(i * 2.9) * 26,
        22 + hash01(i * 1.7) * 14,
        age,
        i * 2.3,
        SMOKE[i % SMOKE.length],
        34,
      );
    }
  }

  /** 走る車輪の土ぼこり。back(k) = k 粒ぶん前にいた所 */
  dust(rush: number, back: (k: number) => { x: number; z: number }, color = '#E9DCC6'): void {
    if (fxMotion.calm || rush <= 0.02) return;
    for (let k = 1; k < 9; k++) {
      const p = back(k);
      this.fx.puff(p.x + 300, p.z + 300, 4, 11 * rush, k / 9, k * 3.7, color, 12);
    }
  }

  end(): void {
    this.fx.end();
  }
}
