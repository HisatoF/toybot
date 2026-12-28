/**
 * 始まりの、いちばんはじめ（ADR-310）。夜の闘技場で遊んでいた人形たちと積み木の塔へ、最初の相手が突っ込んで荒らしまわる。
 * 旗を持った 1 体だけが起き上がり、机のすみの箱を叩いて助けを呼ぶ。だから自分のマシンが出ていく、という動機になる。
 *
 * 走る道筋から、だれに・いつ当たるかを先に決めておき（RAID）、絵は秒だけで決まる。音のきっかけも同じ表から取る。
 */
import * as THREE from 'three';
import { ease } from './camera-track';
import { Fans, flight, hopping, type Toss } from './fans';
import { hue, mat, rbox } from './look';
import { BOX_AT } from './opening-props';
import { DESK_Y } from './room';
import { TOY_COLORS } from './stationery';
import { hash01 } from './tex';

/** 床を走る道筋。最後は相手のほうを向いて止まる */
export const track = (points: [number, number][]) =>
  new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'centripetal',
  );
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** 右の奥から入り、塔をまっすぐ抜け、左を回って手前を横切り、右の奥へ去る */
const ROAD = track([
  [430, -150],
  [300, -122],
  [170, -92],
  [70, -66],
  [-10, -46],
  [-92, -30],
  [-146, 14],
  [-122, 66],
  [-52, 82],
  [40, 62],
  [130, 14],
  [230, -58],
  [330, -112],
  [460, -170],
]);
const FROM = 0.75;
const UNTIL = 4.7;
/** 相手の半径と、当たったことにするすき間 */
const REACH = 12 + 9;
/** 人形の場所。番号 0 が旗を持った 1 体（手前の左） */
const DOLLS: [number, number][] = [
  [-66, 76],
  [52, -80],
  [64, -46],
  [-40, -56],
  [-58, -22],
  [16, 4],
  [84, 30],
];
/** 積み木の塔: まん中からの x、段、向き */
const BLOCK = 17;
const BLOCKS: [number, number, number][] = [
  [-18.5, 0, 0.05],
  [0, 0, -0.04],
  [18.5, 0, 0.08],
  [-9.4, 1, -0.06],
  [9.6, 1, 0.05],
  [0.4, 2, 0.3],
];
const TOWER = { x: 6, z: -52 };

interface Hit {
  /** 当たる秒（当たらなければ無限） */
  t: number;
  v: Toss;
}
const at = (t: number) => clamp((t - FROM) / (UNTIL - FROM));

function meet(x: number, z: number, seed: number, light: number): Hit {
  const p = new THREE.Vector3();
  for (let t = FROM; t < UNTIL; t += 0.01) {
    ROAD.getPointAt(at(t), p);
    const dx = x - p.x,
      dz = z - p.z,
      far = Math.hypot(dx, dz);
    if (far > REACH) continue;
    const way = ROAD.getTangentAt(at(t));
    const speed = (105 + hash01(seed) * 60) * light;
    const vx = way.x * 0.8 + (dx / (far || 1)) * 0.75,
      vz = way.z * 0.8 + (dz / (far || 1)) * 0.75;
    const n = Math.hypot(vx, vz) || 1;
    return {
      t,
      v: { x: (vx / n) * speed, z: (vz / n) * speed, up: 150 + hash01(seed + 5) * 75, spins: seed % 3 === 1 ? 1 : 0 },
    };
  }
  return { t: Infinity, v: { x: 0, z: 0, up: 0, spins: 0 } };
}

const dolls = DOLLS.map(([x, z], i) => meet(x, z, i * 2.3 + 1, i ? 1 : 0.62));
const blocks = BLOCKS.map(([x, row], i) => {
  const h = meet(TOWER.x + x, TOWER.z, i * 1.7 + 20, 1.05);
  return { ...h, v: { ...h.v, up: h.v.up * (0.55 + row * 0.24), spins: 0 } };
});
/** 音のきっかけにする秒: 走り込む・塔に当たる・旗の人形に当たる・走り去る */
export const RAID = {
  from: FROM,
  crash: Math.min(...blocks.map((b) => b.t)),
  lead: dolls[0].t,
  off: UNTIL - 0.75,
  end: UNTIL,
} as const;
/** 人形それぞれが当たる秒（当たらなければ無限） */
export const hits = (): number[] => dolls.map((d) => d.t);
/** 旗の人形が起き上がり始めるまで（当たってからの秒）と、起き上がる長さ */
const RISE = 1.05;
const STAND = 0.4;

/** 箱を叩く所・開くときによける所（箱からの x・z）と、明かりがついてからの秒 */
const KNOCK = { x: BOX_AT.x + 50, z: BOX_AT.z - 8 };
const ASIDE = { x: BOX_AT.x - 116, z: BOX_AT.z - 38 };
/** マシンが目を覚ましたら、跳ねて出てくる所（作戦を選ぶ絵で、マシンの横に全身が見える） */
const CHEER = { x: BOX_AT.x - 104, z: BOX_AT.z + 12 };
const RUN = { from: 0.25, to: 2.05 };
export const KNOCKS = [2.25, 2.6, 2.95] as const;

export class Raid {
  readonly fans = new Fans(DOLLS.length);
  readonly group = new THREE.Group();
  private readonly tower: THREE.InstancedMesh;
  private readonly spot = new THREE.Vector3();
  /** 明かりがついたときの、旗の人形の場所 */
  private start: THREE.Vector3 | null = null;
  private readonly o = new THREE.Object3D();
  private readonly axis = new THREE.Vector3();
  readonly road = ROAD;
  readonly length = ROAD.getLength();

  constructor() {
    const block = rbox(BLOCK, BLOCK, BLOCK, mat('#FFFFFF', { rough: 0.6 }), 1.6);
    this.tower = new THREE.InstancedMesh(block.geometry, block.material, BLOCKS.length);
    this.tower.castShadow = true;
    this.tower.frustumCulled = false;
    for (let i = 0; i < BLOCKS.length; i++) this.tower.setColorAt(i, hue(TOY_COLORS[(i * 2) % TOY_COLORS.length]));
    this.group.add(this.fans.group, this.tower);
  }

  /** 相手が走っている間の道のり（0〜1）。いなければ負 */
  drive(t: number): number {
    return t > FROM && t < UNTIL ? at(t) : -1;
  }

  /** ぶつかった手ごたえ（0〜1）。カメラを揺らす */
  jolt(t: number): number {
    let k = 0;
    for (const h of [...dolls, ...blocks]) if (t >= h.t) k = Math.max(k, Math.exp(-(t - h.t) * 6));
    return k;
  }

  /** 箱を叩いた手ごたえ（0〜1）。箱が小さく揺れる */
  knock(lamp: number): number {
    return KNOCKS.reduce((k, at) => (lamp >= at ? Math.max(k, Math.exp(-(lamp - at) * 13)) : k), 0);
  }

  /**
   * t = 始まってからの秒、lamp = 明かりがついてから、open = 箱が開いてから、joy = 自分のマシンが動き出した喜び（0〜1）。
   * calm（動きを減らす設定）では、荒らされた後の姿で止め、旗の人形は箱のそばに立たせる
   */
  pose(t: number, lamp: number, open: number, joy: number, calm: boolean): void {
    const s = calm ? RAID.end + 2 : t;
    // 箱へ寄った後は、場に倒れた物を片付ける（走り出すまでに、いつもの場へ戻す）
    const messy = open < 0.4;
    this.tower.visible = messy;
    for (let i = 1; i < DOLLS.length; i++) {
      if (messy) this.play(i, s, calm);
      else this.fans.hide(i);
    }
    if (messy) this.scatter(s);
    this.lead(s, lamp, open, joy, calm);
    this.fans.flush();
  }

  /** 当たるまでは塔のまわりで跳ねて遊び、当たったら飛んで倒れる */
  private play(i: number, t: number, calm: boolean): void {
    const [x, z] = DOLLS[i],
      { t: hit, v } = dolls[i];
    const yaw = Math.atan2(TOWER.x - x, TOWER.z - z);
    if (t >= hit) return void this.fans.tumble(i, { x, z, yaw }, v, t - hit);
    // 走り込んでくると、跳ねるのをやめて震える
    const scare = calm ? 1 : clamp((t - FROM) / 0.3);
    const hop = calm ? 0 : Math.abs(Math.sin(t * 7 + i * 1.9)) * 8 * (1 - scare);
    const shiver = calm ? 0 : Math.sin(t * 52 + i) * 0.045 * scare;
    this.fans.stand(i, x, 0, z, yaw, hop, shiver, -0.1 * scare);
  }

  private scatter(t: number): void {
    const o = this.o;
    BLOCKS.forEach(([x, row, yaw], i) => {
      const { t: hit, v } = blocks[i];
      const f = flight(v, t - hit),
        s = Math.max(0, t - hit);
      const high = BLOCK * (row + 0.5);
      // 上の段は、飛びながら床まで落ちる
      const drop = Math.max(BLOCK / 2, high - 230 * s * s);
      o.position.set(TOWER.x + x + v.x * f.run, (s ? drop : high) + f.y, TOWER.z + v.z * f.run);
      const speed = Math.hypot(v.x, v.z) || 1;
      this.axis.set(v.z / speed, 0, -v.x / speed);
      o.quaternion.setFromAxisAngle(this.axis, s ? f.turn * Math.PI * (1 + (i % 2) * 0.5) : 0);
      o.rotateY(yaw + (s ? f.turn * (i - 2.5) * 0.4 : 0));
      o.updateMatrix();
      this.tower.setMatrixAt(i, o.matrix);
    });
    this.tower.instanceMatrix.needsUpdate = true;
  }

  /** 旗の人形: はね飛ばされ、起き上がり、明かりのつく箱へ跳ねていって叩く。開くときは後ろへよけて見守る */
  private lead(t: number, lamp: number, open: number, joy: number, calm: boolean): void {
    const [x, z] = DOLLS[0],
      { t: hit, v } = dolls[0];
    const fans = this.fans;
    if (lamp < 0 && !calm) {
      const yaw = 0.5;
      if (t < hit) return this.play(0, t, calm);
      const s = t - hit;
      this.spot.copy(fans.tumble(0, { x, z, yaw }, v, s, clamp((s - RISE) / STAND)));
      return;
    }
    this.start ??= lamp >= 0 && t >= hit ? this.spot.clone().setY(0) : new THREE.Vector3(x, 0, z);
    const from = this.start;
    const k = calm ? 1 : clamp((lamp - RUN.from) / (RUN.to - RUN.from));
    const aside = calm ? Number(open > -1.1) : clamp((open + 1.05) / 1);
    if (aside <= 0) {
      // 柵を越えて箱の横へ。着いたら体ごと叩く
      const u = ease(k) * 0.35 + k * 0.65;
      const px = from.x + (KNOCK.x - from.x) * u,
        pz = from.z + (KNOCK.z - from.z) * u;
      const push = calm ? 0 : this.knock(lamp);
      const way = k < 1 ? Math.atan2(KNOCK.x - from.x, KNOCK.z - from.z) : -Math.PI / 2;
      const floor = pz > 300 || px < -300 ? DESK_Y : 0;
      fans.stand(0, px - push * 9, floor, pz, way, k < 1 ? hopping(k, 9, 13) : push * 2, 0, k < 1 ? 0.16 : push * 0.34);
      return;
    }
    // 箱の後ろを回って、左の奥へ
    const u = aside,
      bend = Math.sin(u * Math.PI);
    const out = calm ? Number(joy > 0) : ease(joy);
    const px = KNOCK.x + (THREE.MathUtils.lerp(ASIDE.x, CHEER.x, out) - KNOCK.x) * u + bend * 14,
      pz = KNOCK.z + (THREE.MathUtils.lerp(ASIDE.z, CHEER.z, out) - KNOCK.z) * u - bend * 34;
    const yaw = u < 1 ? -Math.PI / 2 - 0.4 : Math.atan2(BOX_AT.x - px, BOX_AT.z - pz);
    const idle = calm ? 0 : Math.abs(Math.sin(t * (4 + joy * 5))) * (0.8 + joy * 10);
    fans.stand(0, px, DESK_Y, pz, yaw, u < 1 && !calm ? hopping(u, 5) : idle, calm ? 0 : Math.sin(t * 2.1) * 0.04);
  }
}
