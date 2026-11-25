/**
 * 手応えの演出（火花・衝撃波・発射の光・砂ぼこり・KO の煙）。
 *
 * 決まりごと:
 * - 記録（フレームと出来事）と再生位置だけから毎フレーム描き直す。粒の状態を持たないので、
 *   巻き戻し・早送り・スローでも同じ位置なら同じ絵になる（乱れは出来事の位置から作る決まった値）
 * - 粒は InstancedMesh で1回にまとめて描く（Deck で 60fps、ADR-095）。消え方は縮めて表す
 * - 色は陣営の色・溜めの黄・白だけを使う（ADR-055 の色の決まりを崩さない）
 */
import * as THREE from 'three';
import { GLOW } from './look';
import { Pool } from './props';

/** 決まった乱れ（0〜1）。同じ種なら同じ値 */
export function hash01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const SPARKS = 260;
const PUFFS = 140;
const STREAKS = 160;
const CHUNKS = 64;
const SCORCH = 24;
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const tmpE = new THREE.Euler();
const tmpC = new THREE.Color();

export class Effects {
  readonly group = new THREE.Group();
  private sparks: THREE.InstancedMesh;
  private puffs: THREE.InstancedMesh;
  private nSpark = 0;
  private nPuff = 0;
  private rings: Pool;
  private flashes: Pool;
  /** 細長い光（弾の尾・命中の星・溜めの集まり・回避の線）。加算で光らせる */
  private streaks: THREE.InstancedMesh;
  /** 破片（大きな命中・KO）。塗りの色で、跳ねて転がる */
  private chunks: THREE.InstancedMesh;
  /** 爆発の焦げ跡（しばらく床に残る） */
  private scorch: THREE.InstancedMesh;
  private nStreak = 0;
  private nChunk = 0;
  private nScorch = 0;

  constructor() {
    this.sparks = new THREE.InstancedMesh(
      new THREE.TetrahedronGeometry(1, 0),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }),
      SPARKS,
    );
    this.sparks.frustumCulled = false;
    this.sparks.setColorAt(0, new THREE.Color('#FFFFFF'));
    this.puffs = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        flatShading: true,
        roughness: 1,
        transparent: true,
        opacity: 0.85,
      }),
      PUFFS,
    );
    this.puffs.frustumCulled = false;
    this.puffs.setColorAt(0, new THREE.Color('#FFFFFF'));
    this.streaks = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({
        color: '#FFFFFF',
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
      STREAKS,
    );
    this.chunks = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 0.45 }),
      CHUNKS,
    );
    this.chunks.castShadow = true;
    const sg = new THREE.CircleGeometry(1, 18);
    sg.rotateX(-Math.PI / 2);
    this.scorch = new THREE.InstancedMesh(
      sg,
      new THREE.MeshBasicMaterial({ color: '#2B2620', transparent: true, opacity: 0.2, depthWrite: false }),
      SCORCH,
    );
    this.scorch.renderOrder = -1;
    for (const im of [this.streaks, this.chunks, this.scorch]) {
      im.frustumCulled = false;
      im.setColorAt(0, new THREE.Color('#FFFFFF'));
    }
    this.group.add(this.scorch, this.sparks, this.puffs, this.chunks, this.streaks);
    this.rings = new Pool(this.group, () => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 1, 40),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false, toneMapped: false }),
      );
      m.rotation.x = -Math.PI / 2;
      return m;
    });
    this.flashes = new Pool(this.group, () => {
      const m = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 2),
        new THREE.MeshBasicMaterial({
          color: '#FFF6C8',
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      return m;
    });
  }

  begin(): void {
    this.nSpark = 0;
    this.nPuff = 0;
    this.nStreak = 0;
    this.nChunk = 0;
    this.nScorch = 0;
    this.rings.begin();
    this.flashes.begin();
  }

  end(): void {
    this.sparks.count = this.nSpark;
    this.puffs.count = this.nPuff;
    this.sparks.instanceMatrix.needsUpdate = true;
    this.puffs.instanceMatrix.needsUpdate = true;
    if (this.sparks.instanceColor) this.sparks.instanceColor.needsUpdate = true;
    if (this.puffs.instanceColor) this.puffs.instanceColor.needsUpdate = true;
    for (const [im, n] of [
      [this.streaks, this.nStreak],
      [this.chunks, this.nChunk],
      [this.scorch, this.nScorch],
    ] as const) {
      im.count = n;
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    this.rings.end();
    this.flashes.end();
  }

  /**
   * 細長い光を1本。x, y, h は先端の位置、ang は向き（エンジンの角度）、len は後ろへの長さ、w は太さ。
   * up を付けると縦に立てる（浮かせたときの光の柱）
   */
  streak(x: number, y: number, h: number, ang: number, len: number, w: number, color: string, up = false): void {
    if (this.nStreak >= STREAKS || len <= 0.2 || w <= 0.05) return;
    if (up) {
      tmpP.set(x - 300, h + len / 2, y - 300);
      tmpQ.identity();
      tmpS.set(w, len, w);
    } else {
      tmpP.set(x - 300 - (Math.cos(ang) * len) / 2, h, y - 300 - (Math.sin(ang) * len) / 2);
      tmpE.set(0, -ang, 0);
      tmpQ.setFromEuler(tmpE);
      tmpS.set(len, w * 0.6, w);
    }
    tmpM.compose(tmpP, tmpQ, tmpS);
    this.streaks.setMatrixAt(this.nStreak, tmpM);
    this.streaks.setColorAt(this.nStreak, tmpC.set(color));
    this.nStreak++;
  }

  /**
   * 破片を飛ばす。床で1回跳ねて転がり、最後は縮んで消える。age 0〜1、life は飛ぶ秒数のめやす
   */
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
    for (let k = 0; k < n && this.nChunk < CHUNKS; k++) {
      const r1 = hash01(seed + k * 2.7),
        r2 = hash01(seed + k * 5.1),
        r3 = hash01(seed + k * 9.3);
      const a = r1 * Math.PI * 2;
      const sp = (50 + r2 * 90) * power;
      const vy = (90 + r3 * 110) * power;
      const T = age * 1.1;
      // 1回目の着地までは放物線、その後は小さく跳ねて止まる
      const tLand = (2 * vy) / 420 + h / vy;
      let yy: number, dist: number;
      if (T < tLand) {
        yy = h + vy * T - 210 * T * T;
        dist = sp * T;
      } else {
        const t2 = T - tLand,
          v2 = vy * 0.3;
        yy = Math.max(0, v2 * t2 - 210 * t2 * t2);
        dist = sp * tLand + sp * 0.35 * Math.min(t2, 0.5);
      }
      tmpP.set(x - 300 + Math.cos(a) * dist, Math.max(size * 0.4, yy + size * 0.4), y - 300 + Math.sin(a) * dist);
      const spin = T < tLand ? T * (8 + r2 * 10) : tLand * (8 + r2 * 10);
      tmpE.set(r1 * 6 + spin, r2 * 6 + spin * 0.7, r3 * 6);
      tmpQ.setFromEuler(tmpE);
      const s = size * (0.6 + r3 * 0.8) * (age > 0.8 ? (1 - age) / 0.2 : 1);
      tmpM.compose(tmpP, tmpQ, tmpS.set(s, s * 0.7, s));
      this.chunks.setMatrixAt(this.nChunk, tmpM);
      this.chunks.setColorAt(this.nChunk, tmpC.set(colors[k % colors.length]));
      this.nChunk++;
    }
  }

  /** 爆発の焦げ跡。age 0〜1 で、最後の3割で縮んで消える */
  scorchMark(x: number, y: number, r: number, age: number, seed: number): void {
    if (age >= 1 || this.nScorch >= SCORCH) return;
    const s = r * (age < 0.05 ? age / 0.05 : 1) * (age > 0.7 ? (1 - age) / 0.3 : 1);
    tmpP.set(x - 300, 0.35 + (this.nScorch % 8) * 0.02, y - 300);
    tmpE.set(0, hash01(seed) * 6, 0);
    tmpQ.setFromEuler(tmpE);
    tmpM.compose(tmpP, tmpQ, tmpS.set(s, 1, s * (0.8 + hash01(seed + 1) * 0.3)));
    this.scorch.setMatrixAt(this.nScorch, tmpM);
    this.scorch.setColorAt(this.nScorch, tmpC.set('#FFFFFF'));
    this.nScorch++;
  }

  /**
   * 火花を飛ばす。x, y は場の座標、h は高さ。dx, dy は飛ぶ向き（0 なら全方向）。
   * age は 0〜1 の経過、seed は出来事ごとの種、n は粒の数
   */
  sparkBurst(
    x: number,
    y: number,
    h: number,
    dx: number,
    dy: number,
    age: number,
    seed: number,
    n: number,
    color: string,
  ): void {
    if (age >= 1) return;
    const base = Math.atan2(dy, dx),
      spread = dx || dy ? 1.5 : Math.PI;
    tmpC.set(color);
    for (let k = 0; k < n && this.nSpark < SPARKS; k++) {
      const r1 = hash01(seed + k * 3.1),
        r2 = hash01(seed + k * 7.7),
        r3 = hash01(seed + k * 1.3);
      const a = base + (r1 - 0.5) * 2 * spread;
      const sp = 70 + r2 * 110;
      const t = age * 0.45;
      tmpP.set(x - 300 + Math.cos(a) * sp * t, h + (60 + r3 * 90) * t - 260 * t * t, y - 300 + Math.sin(a) * sp * t);
      if (tmpP.y < 0.5) tmpP.y = 0.5;
      const s = (3.2 + r3 * 3) * (1 - age * 0.8);
      tmpE.set(r1 * 6 + age * 9, r2 * 6, r3 * 6);
      tmpQ.setFromEuler(tmpE);
      tmpM.compose(tmpP, tmpQ, tmpS.set(s, s, s));
      this.sparks.setMatrixAt(this.nSpark, tmpM);
      this.sparks.setColorAt(this.nSpark, k % 3 === 0 ? tmpC.set('#FFFFFF') : tmpC.set(color));
      this.nSpark++;
    }
  }

  /** 床に広がる輪（衝撃波・読み勝ち）。r は広がりきった半径 */
  ring(x: number, y: number, r: number, age: number, color: string, h = 1.2): void {
    if (age >= 1) return;
    const m = this.rings.take() as THREE.Mesh;
    const e = 1 - (1 - age) ** 3;
    m.position.set(x - 300, h, y - 300);
    m.scale.setScalar(Math.max(0.01, r * (0.25 + 0.75 * e)));
    const mt = m.material as THREE.MeshBasicMaterial;
    mt.color.set(color);
    mt.opacity = 0.75 * (1 - age);
  }

  /** 発射の光（砲口の位置で一瞬ふくらむ） */
  flash(p: THREE.Vector3, size: number, age: number, color = '#FFF6C8'): void {
    if (age >= 1 || age < 0) return;
    const m = this.flashes.take() as THREE.Mesh;
    m.position.copy(p);
    m.scale.setScalar(size * (0.6 + age * 0.8));
    m.rotation.set(age * 3, age * 5, 0);
    const mt = m.material as THREE.MeshBasicMaterial;
    mt.color.set(color);
    mt.opacity = 0.95 * (1 - age);
  }

  /** ふわっと上がる煙・砂ぼこり。age 0〜1 */
  puff(x: number, y: number, h: number, size: number, age: number, seed: number, color: string, rise = 18): void {
    if (age >= 1 || this.nPuff >= PUFFS) return;
    const r1 = hash01(seed),
      r2 = hash01(seed + 5.3);
    tmpP.set(x - 300 + (r1 - 0.5) * 6 * age * 4, h + rise * age, y - 300 + (r2 - 0.5) * 6 * age * 4);
    const s = size * (0.5 + age * 0.9) * (1 - age * age);
    tmpE.set(r1 * 3, r2 * 3 + age, 0);
    tmpQ.setFromEuler(tmpE);
    tmpM.compose(tmpP, tmpQ, tmpS.set(s, s * 0.8, s));
    this.puffs.setMatrixAt(this.nPuff, tmpM);
    this.puffs.setColorAt(this.nPuff, tmpC.set(color));
    this.nPuff++;
  }
}

/** 火花の色: 普通の命中は溜めの黄、盾で受けたら紫、はね返した弾は水色 */
export const sparkColor = (guarded: boolean, reflected: boolean): string =>
  reflected ? '#8FD3E8' : guarded ? '#9B8CFF' : GLOW;
