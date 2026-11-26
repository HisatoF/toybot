/**
 * おもちゃらしい飛び散る物（塗りの破片・歯車・ばね・紙吹雪）。fx.ts の Effects から使う。
 *
 * 決まりごと（fx.ts と同じ）:
 * - 出来事の位置と経過だけから毎フレーム置き直す。状態を持たないので、巻き戻し・スローでも同じ絵
 * - 種類ごとに InstancedMesh で1回にまとめて描く（ADR-095）。消え方は縮めて表す
 * - 壊れても火や血は出さず、歯車とばねが飛び出す（ぜんまいのおもちゃが壊れた絵。世界観の決まり）
 */
import * as THREE from 'three';
import { CHROME, flushInstances, hue } from './look';
import { hash01 } from './tex';

const CHUNKS = 64;
const PARTS = 22;
const CONFETTI = 150;
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const tmpE = new THREE.Euler();

/** 歯車の形（歯 8 枚、半径 1、厚み 0.3） */
function gearGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2,
      r = k % 2 ? 1 : 0.72;
    for (const da of [-0.12, 0.12]) {
      const x = Math.cos(a + da) * r,
        y = Math.sin(a + da) * r;
      if (k === 0 && da < 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.3, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -0.15);
  return g;
}

/** らせん（ばねの芯の線。高さ 1.6、半径 0.5、3 巻き半） */
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }
  override getPoint(t: number, out = new THREE.Vector3()): THREE.Vector3 {
    const a = t * Math.PI * 2 * 3.5;
    return out.set(Math.cos(a) * 0.5, t * 1.6 - 0.8, Math.sin(a) * 0.5);
  }
}
/** ばねの形 */
const springGeo = (): THREE.BufferGeometry => new THREE.TubeGeometry(new Helix(), 30, 0.1, 5, false);

/**
 * 投げ上げた物の位置（床で跳ねて止まる）。T は秒、bounce は跳ね返りの強さ（0〜1）。
 * 返り値は [水平に進んだ距離, 高さ, 回った量]
 */
function toss(T: number, h: number, sp: number, vy: number, bounce: number): [number, number, number] {
  const G = 420;
  // 1回目の着地まで（高さ h から）
  const t1 = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G;
  if (T < t1) return [sp * T, h + vy * T - (G / 2) * T * T, T];
  let t = T - t1,
    v = (G * t1 - vy) * bounce,
    dist = sp * t1,
    s = sp * 0.55,
    spin = t1;
  for (let k = 0; k < 3 && v > 26; k++) {
    const tb = (2 * v) / G;
    if (t < tb) return [dist + s * t, v * t - (G / 2) * t * t, spin + t * 0.6];
    t -= tb;
    dist += s * tb;
    spin += tb * 0.6;
    v *= bounce;
    s *= 0.55;
  }
  return [dist + s * Math.min(t, 0.25), 0, spin];
}

export class ToyBits {
  readonly group = new THREE.Group();
  /** 破片（大きな命中・KO）。塗りの色で、跳ねて転がる */
  private chunks: THREE.InstancedMesh;
  private gears: THREE.InstancedMesh;
  private springs: THREE.InstancedMesh;
  private confettis: THREE.InstancedMesh;
  private n = { chunk: 0, gear: 0, spring: 0, confetti: 0 };
  private first = true;

  constructor() {
    this.chunks = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 0.4 }),
      CHUNKS,
    );
    const steel = new THREE.MeshStandardMaterial({ color: CHROME, flatShading: true, roughness: 0.3, metalness: 0.85 });
    steel.envMapIntensity = 2.4;
    this.gears = new THREE.InstancedMesh(gearGeo(), steel, PARTS);
    this.springs = new THREE.InstancedMesh(springGeo(), steel, PARTS);
    this.confettis = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 0.6, side: THREE.DoubleSide }),
      CONFETTI,
    );
    for (const im of [this.chunks, this.gears, this.springs, this.confettis]) {
      im.frustumCulled = false;
      im.setColorAt(0, new THREE.Color('#FFFFFF'));
      im.count = 0;
      this.group.add(im);
    }
    for (const im of [this.chunks, this.gears, this.springs]) im.castShadow = true;
  }

  begin(): void {
    this.n.chunk = this.n.gear = this.n.spring = this.n.confetti = 0;
  }

  end(): void {
    flushInstances(this.chunks, this.n.chunk);
    flushInstances(this.gears, this.n.gear);
    flushInstances(this.springs, this.n.spring);
    flushInstances(this.confettis, this.n.confetti);
    // 描く順番の基準は、最初のフレームの粒から決める（fx.ts の end と同じ理由）
    if (this.first) {
      this.first = false;
      for (const im of [this.chunks, this.gears, this.springs, this.confettis]) im.computeBoundingSphere();
    }
  }

  /** 塗りの破片を飛ばす。床で跳ねて転がり、最後は縮んで消える。age 0〜1 */
  debris(
    x: number,
    y: number,
    h: number,
    age: number,
    seed: number,
    n: number,
    colors: string[],
    size: number,
    power = 1,
  ): void {
    if (age >= 1) return;
    for (let k = 0; k < n && this.n.chunk < CHUNKS; k++) {
      const r1 = hash01(seed + k * 2.7),
        r2 = hash01(seed + k * 5.1),
        r3 = hash01(seed + k * 9.3);
      const a = r1 * Math.PI * 2;
      const [dist, yy, spin] = toss(age * 1.1, h, (50 + r2 * 90) * power, (90 + r3 * 110) * power, 0.3);
      tmpP.set(x - 300 + Math.cos(a) * dist, yy + size * 0.4, y - 300 + Math.sin(a) * dist);
      tmpE.set(r1 * 6 + spin * (8 + r2 * 10), r2 * 6 + spin * (6 + r2 * 7), r3 * 6);
      tmpQ.setFromEuler(tmpE);
      const s = size * (0.6 + r3 * 0.8) * (age > 0.8 ? (1 - age) / 0.2 : 1);
      tmpM.compose(tmpP, tmpQ, tmpS.set(s, s * 0.7, s));
      this.chunks.setMatrixAt(this.n.chunk, tmpM);
      this.chunks.setColorAt(this.n.chunk, hue(colors[k % colors.length]));
      this.n.chunk++;
    }
  }

  /** 歯車とばねを飛ばす（中身が飛び出す）。ばねはよく跳ねる。life は消えるまでの秒数 */
  parts(
    x: number,
    y: number,
    h: number,
    t: number,
    life: number,
    seed: number,
    n: number,
    size: number,
    power = 1,
  ): void {
    const age = t / life;
    if (age >= 1 || t < 0) return;
    for (let k = 0; k < n; k++) {
      const spring = k % 2 === 1;
      const im = spring ? this.springs : this.gears;
      const i = spring ? this.n.spring : this.n.gear;
      if (i >= PARTS) continue;
      const r1 = hash01(seed + k * 3.9),
        r2 = hash01(seed + k * 6.3),
        r3 = hash01(seed + k * 8.1);
      const a = r1 * Math.PI * 2;
      const [dist, yy, spin] = toss(t, h, (40 + r2 * 80) * power, (120 + r3 * 120) * power, spring ? 0.62 : 0.35);
      const s = size * (0.75 + r3 * 0.6) * (age > 0.82 ? (1 - age) / 0.18 : 1);
      tmpP.set(x - 300 + Math.cos(a) * dist, yy + s * (spring ? 0.8 : 0.2), y - 300 + Math.sin(a) * dist);
      // 飛んでいる間は回り、止まると歯車は寝て、ばねは立つ
      const rest = yy <= 0.01 && spin > 0 ? 0 : 1;
      tmpE.set(
        spring ? rest * spin * 9 : Math.PI / 2 + rest * spin * 11,
        r1 * 6 + spin * 5,
        rest * (r3 * 6 + spin * 7),
      );
      tmpQ.setFromEuler(tmpE);
      // ばねは跳ねた瞬間に縮み、宙でのびる
      const stretch = spring ? 1 + Math.min(0.5, yy / 60) - (yy < 2 ? 0.25 : 0) : 1;
      tmpM.compose(tmpP, tmpQ, tmpS.set(s, s * stretch, s));
      im.setMatrixAt(i, tmpM);
      if (spring) this.n.spring++;
      else this.n.gear++;
    }
  }

  /**
   * 紙吹雪（決着の祝い）。上へ噴き出して、ひらひら落ちて床に積もる。t は秒、life は消えるまでの秒数
   */
  confetti(
    x: number,
    y: number,
    h: number,
    t: number,
    life: number,
    seed: number,
    n: number,
    colors: string[],
    spread = 1,
  ): void {
    if (t < 0 || t >= life) return;
    for (let k = 0; k < n && this.n.confetti < CONFETTI; k++) {
      const r1 = hash01(seed + k * 1.7),
        r2 = hash01(seed + k * 4.3),
        r3 = hash01(seed + k * 7.9);
      const a = r1 * Math.PI * 2;
      const out = ((30 + r2 * 95) * spread * (1 - Math.exp(-2.2 * t))) / 2.2;
      const up = ((210 + r3 * 190) * (1 - Math.exp(-3 * t))) / 3;
      const yy = h + up - (24 + r2 * 16) * t;
      const land = yy <= 0.8;
      tmpP.set(
        x - 300 + Math.cos(a) * out * 2.2 + (land ? 0 : Math.sin(t * 5 + r1 * 9) * 3),
        land ? 0.8 + r3 * 0.6 : yy,
        y - 300 + Math.sin(a) * out * 2.2 + (land ? 0 : Math.cos(t * 4 + r2 * 9) * 3),
      );
      if (land) tmpE.set(-Math.PI / 2, 0, r1 * 6);
      else tmpE.set(t * (5 + r1 * 6), t * (3 + r2 * 5), r3 * 6);
      tmpQ.setFromEuler(tmpE);
      const fade = t > life - 0.6 ? (life - t) / 0.6 : 1;
      const s = (3.4 + r3 * 2.2) * fade;
      tmpM.compose(tmpP, tmpQ, tmpS.set(s, s * 0.55, 1));
      this.confettis.setMatrixAt(this.n.confetti, tmpM);
      this.confettis.setColorAt(this.n.confetti, hue(colors[k % colors.length]));
      this.n.confetti++;
    }
  }
}
