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

const SPARKS = 220;
const PUFFS = 90;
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
    this.group.add(this.sparks, this.puffs);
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
        new THREE.IcosahedronGeometry(1, 0),
        new THREE.MeshBasicMaterial({ color: '#FFF6C8', transparent: true, depthWrite: false, toneMapped: false }),
      );
      return m;
    });
  }

  begin(): void {
    this.nSpark = 0;
    this.nPuff = 0;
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
    this.rings.end();
    this.flashes.end();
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
    if (age >= 1) return;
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
