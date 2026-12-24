/**
 * 応援の人形たち（ADR-310）。観客と同じ木の人形が場に出てきて、始まりでははね飛ばされ、初勝利の後にはお礼に来る。
 * 旗を持った 1 体（番号 0）が、箱を叩いて助けを呼び、勝った後に声をかける。
 * 動きは秒だけで決まる（同じ秒なら同じ姿）。形と材質は crowd.ts の人形をそのまま使う。
 */
import * as THREE from 'three';
import { dollLayers } from './crowd';
import { bake, cyl, hue, mat } from './look';
import { star } from './room-craft';
import { TOY_COLORS } from './stationery';

/** 人形の背の高さと、胴のまん中・寝たときの高さ（床から） */
export const FAN_TALL = 27;
const WAIST = 13;
const LYING = 7.4;
/** 旗を持った人形だけの色（ほかの人形・陣営・溜めの色とかぶらない） */
const LEAD = '#F08DB2';
const GRAVITY = 460;

/** はね飛ばす勢い。x・z は 1 秒に進む向きと速さ、up は上向き、spins は宙返りの数 */
export interface Toss {
  x: number;
  z: number;
  up: number;
  spins: number;
}
/** はね飛ばされて t 秒後: 進んだ割合（秒ぶん）・高さ・倒れた角度の割合（1 で寝る）。1 回弾んで止まる */
export function flight(v: Toss, t: number): { run: number; y: number; turn: number } {
  const a = (2 * v.up) / GRAVITY,
    up = v.up * 0.34,
    b = (2 * up) / GRAVITY;
  const s = Math.max(0, t);
  const bounce = Math.min(b, Math.max(0, s - a)),
    slide = Math.max(0, s - a - b);
  return {
    run: Math.min(s, a) + bounce * 0.45 + (1 - Math.exp(-slide * 7)) * 0.05,
    y: s < a ? v.up * s - (GRAVITY * s * s) / 2 : up * bounce - (GRAVITY * bounce * bounce) / 2,
    turn: s < a ? (s / a) * 0.88 : 0.88 + 0.12 * (bounce / b),
  };
}

const UP = new THREE.Vector3(0, 1, 0);

export class Fans {
  readonly group = new THREE.Group();
  private readonly layers: THREE.InstancedMesh[];
  private readonly flag = new THREE.Group();
  private readonly at = new THREE.Vector3();
  private readonly turn = new THREE.Quaternion();
  private readonly face = new THREE.Quaternion();
  private readonly axis = new THREE.Vector3();
  private readonly size = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();
  private readonly sink = new THREE.Matrix4().makeTranslation(0, -WAIST, 0);

  constructor(readonly count: number) {
    // 低いカメラで近くから見るので、顔はまっすぐ前へ向ける
    this.layers = dollLayers(count, 0.12);
    const colors = TOY_COLORS.filter((c) => c !== '#F1EDE2');
    for (let i = 0; i < count; i++) this.layers[0].setColorAt(i, hue(i ? colors[(i * 2) % colors.length] : LEAD));
    // 応援の旗: 棒と三角の布と星。右手の側に立てる
    const cloth = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 13), new THREE.Vector2(19, 6.5)]);
    const sheet = new THREE.Mesh(
      new THREE.ExtrudeGeometry(cloth, { depth: 0.7, bevelEnabled: false }),
      mat('#F6F1E4', { rough: 0.8, emissive: '#4A463C' }),
    );
    sheet.position.set(0.4, 24, -0.35);
    const pole = cyl(0.65, 0.65, 37, 6, mat('#A9764C'));
    pole.position.y = 18.5;
    const mark = star(3.6, LEAD);
    mark.rotation.x = 0;
    mark.position.set(6.4, 30.5, 0.5);
    const flag = new THREE.Group();
    flag.add(sheet, pole, mark);
    flag.position.set(8.6, 1, 2);
    flag.rotation.z = -0.16;
    this.flag.add(flag);
    bake(this.flag, { lean: true });
    this.flag.matrixAutoUpdate = false;
    this.group.add(...this.layers, this.flag);
    for (let i = 0; i < count; i++) this.hide(i);
  }

  /** 胴のまん中を at、向きを turn にして置く */
  private put(i: number, squash = 0): void {
    this.size.set(1 - squash * 0.4, 1 + squash, 1 - squash * 0.4);
    if (!i) this.size.multiplyScalar(1.12);
    this.m.compose(this.at, this.turn, this.size).multiply(this.sink);
    for (const l of this.layers) l.setMatrixAt(i, this.m);
    if (!i) {
      this.flag.matrix.copy(this.m);
      this.flag.visible = true;
    }
  }

  hide(i: number): void {
    this.m.makeScale(0, 0, 0);
    for (const l of this.layers) l.setMatrixAt(i, this.m);
    if (!i) this.flag.visible = false;
  }

  /** 立つ。y = 足もとの高さ、yaw = 顔の向き（0 が手前）、hop = 跳ねた高さ、tilt = 左右の傾き、bow = 前への傾き */
  stand(i: number, x: number, y: number, z: number, yaw: number, hop = 0, tilt = 0, bow = 0): void {
    this.at.set(x, y + WAIST + hop, z);
    this.turn.setFromEuler(this.e.set(bow, yaw, tilt, 'YXZ'));
    this.put(i, Math.min(1, hop / 12) * 0.1);
  }
  private readonly e = new THREE.Euler();

  /** はね飛ばされて t 秒。rise（0〜1）で起き上がる。返り値は、今の床の上の場所 */
  tumble(i: number, from: { x: number; z: number; yaw: number }, v: Toss, t: number, rise = 0): THREE.Vector3 {
    const f = flight(v, t);
    const speed = Math.hypot(v.x, v.z) || 1;
    // 頭から進む向きへ倒れる
    this.axis.set(v.z / speed, 0, -v.x / speed);
    this.face.setFromAxisAngle(UP, from.yaw);
    this.turn.setFromAxisAngle(this.axis, f.turn * (Math.PI / 2 + v.spins * Math.PI * 2)).multiply(this.face);
    if (rise > 0) this.turn.slerp(this.face, rise);
    const lie = f.turn * (1 - rise);
    this.at.set(
      from.x + v.x * f.run,
      WAIST + (LYING - WAIST) * lie + f.y + Math.sin(Math.min(1, rise) * Math.PI) * 12,
      from.z + v.z * f.run,
    );
    this.put(i);
    return this.at;
  }

  flush(): void {
    for (const l of this.layers) l.instanceMatrix.needsUpdate = true;
  }
}

/** 跳ねながら進む: 道のり（0〜1）と、そこでの跳ねの高さ。n = 跳ねる回数 */
export const hopping = (u: number, n: number, high = 9): number =>
  u <= 0 || u >= 1 ? 0 : Math.abs(Math.sin(u * n * Math.PI)) * high;
