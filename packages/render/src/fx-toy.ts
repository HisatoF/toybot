/**
 * おもちゃらしい飛び散る物（塗りの破片・歯車・ばね・紙吹雪）。fx.ts の Effects から使う。
 *
 * 決まりごと（fx.ts と同じ）:
 * - 出来事の位置と経過だけから毎フレーム置き直す。状態を持たないので、巻き戻し・スローでも同じ絵
 * - 種類ごとに InstancedMesh で1回にまとめて描く（ADR-095）。消え方は縮めて表す
 * - 壊れても火や血は出さず、歯車とばねが飛び出す（ぜんまいのおもちゃが壊れた絵。世界観の決まり）
 */
import * as THREE from 'three';
import { chrome, flushInstances, hue } from './look';
import { hash01 } from './tex';

const CHUNKS = 64;
const PARTS = 22;
const CONFETTI = 150;
const TAU = Math.PI * 2;
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const tmpE = new THREE.Euler();

/** 片側が斜めに欠けた塗装のかけら。歯車と同じ向き（XY 面）に抜く */
function chipGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.58, -0.35);
  s.lineTo(0.36, -0.41);
  s.lineTo(0.61, 0.06);
  s.lineTo(-0.08, 0.48);
  s.lineTo(-0.52, 0.33);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.15);
}

/** 山折りの色紙。ひらめいた時に両面で少しずれて光を拾う */
function paperGeo(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1, 1, 2, 1);
  g.attributes.position.setZ(1, 0.11);
  g.attributes.position.setZ(4, 0.11);
  return g;
}

/** 歯車の形（歯 8 枚、半径 1、厚み 0.3） */
function gearGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU,
      r = k % 2 ? 1 : 0.68;
    for (const da of [-0.12, 0.12]) {
      const x = Math.cos(a + da) * r,
        y = Math.sin(a + da) * r;
      if (k === 0 && da < 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.36, 0, TAU, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -0.15);
  return g;
}

/** らせん（ばねの芯の線。遠くからも巻き目に隙間が出るよう、太い線で 3 巻き） */
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }
  override getPoint(t: number, out = new THREE.Vector3()): THREE.Vector3 {
    const a = t * TAU * 3;
    return out.set(Math.cos(a) * 0.52, t * 1.8 - 0.9, Math.sin(a) * 0.52);
  }
}
/** ばねの形 */
const springGeo = (): THREE.BufferGeometry => new THREE.TubeGeometry(new Helix(), 27, 0.135, 5, false);

/**
 * 塗装と金属片は飛ぶ向きを少しずつずらし、空いた扇形を残さない。床で最大 3 回跳ねる。
 * どの時刻でも同じ放物線をたどれるよう、着地までの時間を順に引く。結果は tmpM に書く。
 */
function toss(
  x: number,
  y: number,
  h: number,
  t: number,
  a: number,
  speed: number,
  vy: number,
  bounce: number,
  size: number,
  spring = false,
): void {
  const g = 420;
  let hit = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g,
    dist = 0,
    spin = 0,
    drag = 1,
    last = Infinity;
  for (let k = 0; t >= hit; k++) {
    t -= hit;
    dist += speed * hit;
    spin += drag * hit;
    last = t;
    h = 0;
    vy = (g * hit - vy) * bounce;
    speed *= 0.55;
    drag *= 0.6;
    if (k === 3 || vy < 26) {
      // 最後の着地の後だけ少し滑って止まる。
      const slide = Math.min(0.2, t);
      dist += speed * slide * (1 - slide / 0.4);
      hit = Infinity;
      t = 0;
      break;
    }
    hit = (2 * vy) / g;
  }
  dist += speed * t;
  spin += drag * t;
  const lift = h + vy * t - (g * t * t) / 2,
    air = THREE.MathUtils.smoothstep(lift, 0, size * 2.5);
  // 着地の前後だけ圧縮。最後の跳ね返りでも、ばねは元の長さに戻る。
  const squash = Math.max(0, 1 - Math.min(last, hit - t) / 0.08),
    stretch = spring ? 1 + Math.min(0.36, lift / 120) - 0.32 * squash : 1;
  const support = size * (spring ? 1.03 * stretch : 0.15);
  tmpP.set(x - 300 + Math.cos(a) * dist, lift + support + 0.08, y - 300 + Math.sin(a) * dist);

  // ローカルの傾きを先に戻し、最後は床の垂直軸だけで回す。歯車の穴は真上、ばねは直立。
  const tilt = air * Math.sin(a + spin * 12) * 1.42;
  tmpE.set((spring ? 0 : -Math.PI / 2) + tilt, a + spin * 6, spring ? 0 : a - spin * 9, 'YXZ');
  tmpM.compose(tmpP, tmpQ.setFromEuler(tmpE), tmpS.set(size, size * stretch, size));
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
      chipGeo(),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 0.4 }),
      CHUNKS,
    );
    const steel = chrome();
    this.gears = new THREE.InstancedMesh(gearGeo(), steel, PARTS);
    this.springs = new THREE.InstancedMesh(springGeo(), steel, PARTS);
    this.confettis = new THREE.InstancedMesh(
      paperGeo(),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 0.6, side: THREE.DoubleSide }),
      CONFETTI,
    );
    // 色が変わるのは塗装と紙だけ。銀の部品にはインスタンスごとの色バッファを持たせない。
    for (const im of [this.chunks, this.confettis]) im.setColorAt(0, hue('#FFFFFF'));
    for (const im of [this.chunks, this.gears, this.springs, this.confettis]) {
      im.frustumCulled = false;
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
    if (age < 0 || age >= 1) return;
    const phase = hash01(seed + 14.2);
    for (let k = 0; k < n && this.n.chunk < CHUNKS; k++) {
      const r1 = hash01(seed + k * 2.7),
        r2 = hash01(seed + k * 5.1 + 1.9),
        r3 = hash01(seed + k * 9.3 + 3.1);
      const a = (phase + (k + 0.75 * r1) / n) * TAU,
        s = size * (0.65 + r3 * 0.8) * Math.min(1, (1 - age) / 0.2);
      toss(x, y, h, age * 1.2, a, (65 + r2 * 95) * power, (85 + r3 * 100) * power, 0.31, s);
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
    const phase = hash01(seed + 5.9);
    for (let k = 0; k < n; k++) {
      const spring = k % 2 === 1;
      const im = spring ? this.springs : this.gears;
      const i = spring ? this.n.spring : this.n.gear;
      if (i >= PARTS) continue;
      const r1 = hash01(seed + k * 3.9),
        r2 = hash01(seed + k * 6.3 + 1.2),
        r3 = hash01(seed + k * 8.1 + 2.8);
      const a = (phase + (k + 0.66 * r1) / n) * TAU,
        s = size * (0.78 + r3 * 0.52) * Math.min(1, (1 - age) / 0.18);
      const speed = (55 + r2 * 54) * power,
        vy = (135 + r3 * 86) * power;
      toss(x, y, h, t, a, speed, vy, spring ? 0.58 : 0.32, s, spring);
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
    const phase = hash01(seed + 5.3),
      fade = Math.min(1, (life - t) / 0.6);
    for (let k = 0; k < n && this.n.confetti < CONFETTI; k++) {
      const r1 = hash01(seed + k * 1.7),
        r2 = hash01(seed + k * 4.3 + 0.7),
        r3 = hash01(seed + k * 7.9 + 2.2);
      const time = t - 0.11 * r1;
      if (time < 0) continue;
      // 頂点まで勢いよく上がり、落下の最初の 0.5 秒で終端速度へ。
      // 結果画面で再生が止まるまでにすべて落とす。着地時刻で横風も止める。
      const peak = 0.36 + 0.19 * r2,
        rise = 47 + 42 * r3,
        land = 1.82 + 0.7 * r1,
        speed = (h + rise) / (land - peak - 0.25),
        down = Math.max(0, time - peak),
        fall = speed * (down < 0.5 ? down * down : down - 0.25),
        lift = Math.max(0, h + rise * (1 - Math.max(0, 1 - time / peak) ** 3) - fall);
      const a = (phase + (k + r1) / n) * TAU,
        drift = Math.min(time, land),
        out = (22 + 82 * r2) * spread * (1 - Math.exp(-2.8 * drift)),
        air = THREE.MathUtils.smoothstep(lift, 0, 11),
        sway = Math.min(1, time * 3) * air,
        wave = time * (6 + r1 * 4) + a;
      tmpP.set(
        x - 300 + Math.cos(a) * out + Math.sin(wave) * 5 * sway,
        lift + 0.46 + r3 * 0.18,
        y - 300 + Math.sin(a) * out + Math.cos(wave * 0.75) * 4 * sway,
      );
      // 着地前に風でひるがえる量を絞り、折り目を上に寝かせる。
      tmpE.set(-Math.PI / 2 + air * Math.sin(wave) * 1.36, a + drift * 2.3, r2 * TAU, 'YXZ');
      const s = (4.1 + r3 * 2.3) * fade;
      tmpM.compose(tmpP, tmpQ.setFromEuler(tmpE), tmpS.set(s, s * (k % 3 ? 0.46 : 0.75), s));
      this.confettis.setMatrixAt(this.n.confetti, tmpM);
      this.confettis.setColorAt(this.n.confetti, hue(colors[k % colors.length]));
      this.n.confetti++;
    }
  }
}
