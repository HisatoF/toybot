/**
 * 手応えの演出（火花・命中の星・衝撃の輪・光のにじみ・砂ぼこり・焦げ跡）。飛び散る物は fx-toy.ts。
 *
 * 決まりごと:
 * - 記録（フレームと出来事）と再生位置だけから毎フレーム描き直す。粒の状態を持たないので、
 *   巻き戻し・早送り・スローでも同じ位置なら同じ絵になる（乱れは出来事の位置から作る決まった値）
 * - 粒は InstancedMesh で1回にまとめて描く（Deck で 60fps、ADR-095）。消え方は縮めるか、光を弱めて表す
 * - 重い後処理（にじみのフィルタ）は使わない。光のにじみは、ぼかした丸を加算で重ねて作る
 * - 色は陣営の色・溜めの黄・白だけを使う（ADR-055 の色の決まりを崩さない）
 */
import * as THREE from 'three';
import { makeAura, setAura, type AuraStyle } from './fx-aura';
import { makeIcon, setIcon } from './fx-icons';
import { fxMotion } from './motion';
import { ToyBits } from './fx-toy';
import { GLOW, flushInstances, hue } from './look';
import { Pool } from './props';
import { glowTex, hash01, ringTex, sootTex } from './tex';

export { hash01 } from './tex';

const SPARKS = 260;
const PUFFS = 140;
const STREAKS = 160;
const GLOWS = 96;
const STARS = 40;
// 爆発の焦げ跡と、クイックドリフトのタイヤ痕（ADR-216）で使う
const SCORCH = 120;
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpQ2 = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const tmpV = new THREE.Vector3();
const tmpE = new THREE.Euler();
const tmpC = new THREE.Color();
const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Z = new THREE.Vector3(0, 0, 1);
/** 床に寝かせる向き */
const FLAT = new THREE.Quaternion().setFromAxisAngle(AXIS_X, -Math.PI / 2);

/** 命中の星の形（とがりが 8 つ、長短を交互に。漫画の「バン！」の形） */
function burstGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2,
      r = k % 2 ? 0.44 : k % 4 ? 0.82 : 1;
    if (k) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(r, 0);
  }
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

/** そのフレームでいちばん強い光（発射・命中・爆発の照り返し。view.ts が点の光に移す） */
export interface FxLight {
  pos: THREE.Vector3;
  color: THREE.Color;
  power: number;
}

export class Effects {
  readonly group = new THREE.Group();
  readonly light: FxLight = { pos: new THREE.Vector3(), color: new THREE.Color(), power: 0 };
  private sparks: THREE.InstancedMesh;
  private puffs: THREE.InstancedMesh;
  /** 細長い光（弾の尾・溜めの集まり・回避の線）。加算で光らせる */
  private streaks: THREE.InstancedMesh;
  /** 光のにじみ（ぼかした丸。カメラを向くか、床に寝かせる）。加算 */
  private glows: THREE.InstancedMesh;
  /** 命中の星（カメラを向く） */
  private stars: THREE.InstancedMesh;
  /** 爆発の焦げ跡（しばらく床に残る） */
  private scorch: THREE.InstancedMesh;
  private bits = new ToyBits();
  private rings: Pool;
  /** 特殊チップが効いている間のオーラ（fx-aura.ts。多くても 1 台に 2 つ）と、浮かぶチップの絵（fx-icons.ts） */
  private auras: Pool;
  private icons: Pool;
  private n = { spark: 0, puff: 0, streak: 0, glow: 0, star: 0, scorch: 0 };
  /** まだ1度も描いていない（最初のフレームで層の球を決める） */
  private first = true;
  /** カメラの向き（カメラを向く絵に使う） */
  private camQ = new THREE.Quaternion();

  constructor() {
    const basic = (o: THREE.MeshBasicMaterialParameters) =>
      new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false, ...o });
    const add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false };
    this.sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), basic({}), SPARKS);
    this.puffs = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        flatShading: true,
        roughness: 1,
        transparent: true,
        opacity: 0.86,
      }),
      PUFFS,
    );
    this.streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), basic({ ...add, opacity: 0.9 }), STREAKS);
    this.glows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), basic({ ...add, map: glowTex() }), GLOWS);
    this.stars = new THREE.InstancedMesh(burstGeo(), basic({ side: THREE.DoubleSide }), STARS);
    this.scorch = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({ map: sootTex(), transparent: true, depthWrite: false }),
      SCORCH,
    );
    this.scorch.renderOrder = -1;
    this.glows.renderOrder = 3;
    this.stars.renderOrder = 4;
    for (const im of this.layers()) {
      im.frustumCulled = false;
      im.setColorAt(0, new THREE.Color('#FFFFFF'));
      im.count = 0;
    }
    this.group.add(this.scorch, this.sparks, this.puffs, this.bits.group, this.streaks, this.glows, this.stars);
    this.rings = new Pool(this.group, () => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        basic({ map: ringTex(), transparent: true, depthWrite: false }),
      );
      m.rotation.x = -Math.PI / 2;
      return m;
    });
    this.auras = new Pool(this.group, makeAura);
    this.icons = new Pool(this.group, makeIcon);
  }

  private layers(): THREE.InstancedMesh[] {
    return [this.sparks, this.puffs, this.streaks, this.glows, this.stars, this.scorch];
  }

  /** camera を渡すと、光のにじみと星がそのカメラを向く */
  begin(camera?: THREE.Camera): void {
    if (camera) this.camQ.copy(camera.quaternion);
    this.n.spark = this.n.puff = this.n.streak = this.n.glow = this.n.star = this.n.scorch = 0;
    this.light.power = 0;
    this.bits.begin();
    this.rings.begin();
    this.auras.begin();
    this.icons.begin();
  }

  end(): void {
    const counts = [this.n.spark, this.n.puff, this.n.streak, this.n.glow, this.n.star, this.n.scorch];
    this.layers().forEach((im, k) => flushInstances(im, counts[k]));
    // 半透明の物を描く順番は、層ごとの球（boundingSphere）の中心で決まる。three は球を「最初に描くとき」の粒から
    // 1度だけ決めるので、0 個の層を描かなくしても順番が今までと変わらないよう、最初のフレームでここで決めておく
    if (this.first) {
      this.first = false;
      for (const im of this.layers()) im.computeBoundingSphere();
    }
    this.bits.end();
    this.rings.end();
    this.auras.end();
    this.icons.end();
  }

  /**
   * マシンを包むオーラを 1 つ（種類は fx-aura.ts: 炎・風・守りの殻）。x, y は床の位置、h は底の高さ、r は底の半径、
   * tall は高さ、power は強さ（0〜1）、t は時刻、seed は模様のずらし
   */
  aura(
    style: AuraStyle,
    x: number,
    y: number,
    h: number,
    r: number,
    tall: number,
    color: string,
    power: number,
    t: number,
    seed = 0,
  ): void {
    if (power <= 0.01) return;
    setAura(this.auras.take() as THREE.Mesh, style, x - 300, h, y - 300, r, tall, hue(color), power, t, seed);
  }

  /** 特殊チップの絵を、(x, y) の高さ h に浮かべる（いつもカメラを向く）。size は大きさ、tilt は傾き */
  icon(key: string, x: number, y: number, h: number, size: number, alpha = 1, tilt = 0): void {
    setIcon(this.icons.take() as THREE.Sprite, key, x - 300, h, y - 300, size, alpha, tilt);
  }

  /** 照り返しの光を申し出る（そのフレームでいちばん強い物だけが点の光になる）。動きを減らす設定では出さない */
  flare(x: number, y: number, h: number, color: string, power: number): void {
    if (fxMotion.calm || power <= this.light.power) return;
    this.light.power = power;
    this.light.pos.set(x - 300, h, y - 300);
    this.light.color.copy(hue(color));
  }

  /**
   * 光のにじみを1つ。k は明るさ（0〜1。加算なので暗くすると消える）。
   * flat を付けると床に寝かせる（爆発が床を照らす光）
   */
  glow(x: number, y: number, h: number, size: number, color: string, k = 1, flat = false): void {
    if (this.n.glow >= GLOWS || k <= 0.01 || size <= 0.1) return;
    tmpM.compose(tmpP.set(x - 300, h, y - 300), flat ? FLAT : this.camQ, tmpS.set(size, size, 1));
    this.glows.setMatrixAt(this.n.glow, tmpM);
    this.glows.setColorAt(this.n.glow, tmpC.copy(hue(color)).multiplyScalar(Math.min(1, k)));
    this.n.glow++;
  }

  /**
   * 命中の星（漫画の「バン！」）。ぽんと開いて、すぐ縮む。色の星の上に白い星を重ねる。age 0〜1
   */
  star(x: number, y: number, h: number, size: number, age: number, seed: number, color: string): void {
    if (age >= 1 || age < 0) return;
    // 開くときに少し行きすぎてから戻る
    const a = Math.min(1, age * 3.2);
    const pop = 1 + 2.4 * (a - 1) ** 3 + 1.4 * (a - 1) ** 2;
    const s = size * pop * (age > 0.55 ? (1 - age) / 0.45 : 1);
    const rot = hash01(seed) * 6.28 + age * 0.7;
    for (let k = 0; k < 2 && this.n.star < STARS; k++) {
      tmpQ2.setFromAxisAngle(AXIS_Z, rot + k * 0.39);
      tmpQ.copy(this.camQ).multiply(tmpQ2);
      const sk = s * (k ? 0.56 : 1);
      // 白い星は少しカメラ寄りに置いて、色の星に埋もれないように
      tmpV.set(0, 0, k * 0.6).applyQuaternion(this.camQ);
      tmpM.compose(tmpP.set(x - 300, h, y - 300).add(tmpV), tmpQ, tmpS.set(sk, sk, 1));
      this.stars.setMatrixAt(this.n.star, tmpM);
      this.stars.setColorAt(this.n.star, hue(k ? '#FFFFFF' : color));
      this.n.star++;
    }
  }

  /**
   * 細長い光を1本。x, y, h は先端の位置、ang は向き（エンジンの角度）、len は後ろへの長さ、w は太さ。
   * up を付けると縦に立てる（浮かせたときの光の柱）
   */
  streak(x: number, y: number, h: number, ang: number, len: number, w: number, color: string, up = false): void {
    if (this.n.streak >= STREAKS || len <= 0.2 || w <= 0.05) return;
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
    this.streaks.setMatrixAt(this.n.streak, tmpM);
    this.streaks.setColorAt(this.n.streak, hue(color));
    this.n.streak++;
  }

  /** 塗りの破片（fx-toy.ts） */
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
    this.bits.debris(x, y, h, age, seed, n, colors, size, power);
  }
  /** 歯車とばね（fx-toy.ts）。t は秒 */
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
    this.bits.parts(x, y, h, t, life, seed, n, size, power);
  }
  /** 紙吹雪（fx-toy.ts）。t は秒 */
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
    this.bits.confetti(x, y, h, t, life, seed, n, colors, spread);
  }

  /** 爆発の焦げ跡。age 0〜1 で、最後の3割で縮んで消える */
  scorchMark(x: number, y: number, r: number, age: number, seed: number): void {
    if (age >= 1 || this.n.scorch >= SCORCH) return;
    const s = r * 1.35 * (age < 0.05 ? age / 0.05 : 1) * (age > 0.7 ? (1 - age) / 0.3 : 1);
    tmpP.set(x - 300, 0.35 + (this.n.scorch % 8) * 0.02, y - 300);
    tmpQ2.setFromAxisAngle(AXIS_Z, hash01(seed) * 6.28);
    tmpQ.copy(FLAT).multiply(tmpQ2);
    tmpM.compose(tmpP, tmpQ, tmpS.set(s, s * (0.8 + hash01(seed + 1) * 0.3), 1));
    this.scorch.setMatrixAt(this.n.scorch, tmpM);
    this.scorch.setColorAt(this.n.scorch, hue('#FFFFFF'));
    this.n.scorch++;
  }

  /**
   * 火花を飛ばす。x, y は場の座標、h は高さ。dx, dy は飛ぶ向き（0 なら全方向）。
   * age は 0〜1 の経過、seed は出来事ごとの種、n は粒の数。粒は飛ぶ向きへ細長くのびる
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
    for (let k = 0; k < n && this.n.spark < SPARKS; k++) {
      const r1 = hash01(seed + k * 3.1),
        r2 = hash01(seed + k * 7.7),
        r3 = hash01(seed + k * 1.3);
      const a = base + (r1 - 0.5) * 2 * spread;
      const sp = 70 + r2 * 110,
        vy = 60 + r3 * 90;
      const t = age * 0.45;
      tmpP.set(x - 300 + Math.cos(a) * sp * t, h + vy * t - 260 * t * t, y - 300 + Math.sin(a) * sp * t);
      tmpV.set(Math.cos(a) * sp, vy - 520 * t, Math.sin(a) * sp);
      if (tmpP.y < 0.6) {
        tmpP.y = 0.6;
        tmpV.y = 0;
      }
      tmpQ.setFromUnitVectors(AXIS_X, tmpV.normalize());
      const s = (2.6 + r3 * 2.6) * (1 - age * 0.85);
      tmpM.compose(tmpP, tmpQ, tmpS.set(s * 2.4, s * 0.5, s * 0.5));
      this.sparks.setMatrixAt(this.n.spark, tmpM);
      this.sparks.setColorAt(this.n.spark, hue(k % 3 === 0 ? '#FFFFFF' : color));
      this.n.spark++;
    }
  }

  /** 床に広がる輪（衝撃波・読み勝ち）。r は広がりきった半径。縁はくっきり、内側は尾を引く。k は濃さ */
  ring(x: number, y: number, r: number, age: number, color: string, h = 1.2, k = 1): void {
    if (age >= 1) return;
    const m = this.rings.take() as THREE.Mesh;
    const e = 1 - (1 - age) ** 3;
    m.position.set(x - 300, h, y - 300);
    m.scale.setScalar(Math.max(0.01, r * (0.25 + 0.75 * e)));
    const mt = m.material as THREE.MeshBasicMaterial;
    mt.color.copy(hue(color));
    mt.opacity = 0.85 * (1 - age) * k;
  }

  /** 光の玉（発射・命中・爆発の芯）。白い芯と、まわりへにじむ色の光を重ねる */
  flash(p: THREE.Vector3, size: number, age: number, color = '#FFF6C8'): void {
    if (age >= 1 || age < 0) return;
    const k = 1 - age,
      s = size * (0.8 + age * 0.9);
    this.glow(p.x + 300, p.z + 300, p.y, s * 5.2, color, k * 0.85);
    this.glow(p.x + 300, p.z + 300, p.y, s * 2.2, '#FFFFFF', k);
  }

  /** ふわっと上がる煙・砂ぼこり。age 0〜1 */
  puff(x: number, y: number, h: number, size: number, age: number, seed: number, color: string, rise = 18): void {
    if (age >= 1 || this.n.puff >= PUFFS) return;
    const r1 = hash01(seed),
      r2 = hash01(seed + 5.3);
    tmpP.set(x - 300 + (r1 - 0.5) * 6 * age * 4, h + rise * age, y - 300 + (r2 - 0.5) * 6 * age * 4);
    const s = size * (0.5 + age * 0.9) * (1 - age * age);
    tmpE.set(r1 * 3, r2 * 3 + age, 0);
    tmpQ.setFromEuler(tmpE);
    tmpM.compose(tmpP, tmpQ, tmpS.set(s, s * 0.8, s));
    this.puffs.setMatrixAt(this.n.puff, tmpM);
    this.puffs.setColorAt(this.n.puff, hue(color));
    this.n.puff++;
  }
}

/** 火花の色: 普通の命中は溜めの黄、盾で受けたら紫、はね返した弾は水色 */
export const sparkColor = (guarded: boolean, reflected: boolean): string =>
  reflected ? '#8FD3E8' : guarded ? '#9B8CFF' : GLOW;
