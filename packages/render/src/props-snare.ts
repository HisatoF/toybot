/**
 * からめ取る弾の見せ方: とりもちネット・ふたまたネット（shape "net"）と引き寄せワイヤー（shape "hook"）。
 *
 * - ネット: 飛んでいる間は、四隅におもり（撃った側の色）の付いた網が回りながら開く。
 *   当たると網が相手にかぶさって縮み、足止めの間ずっと体にかかったまま。足止めが切れる前にほどけて消える
 * - ワイヤー: 鉤爪が飛ぶ間、撃った背負い物の口から綱がのびる（たるみ付き）。
 *   当たると鉤爪が相手に刺さり、ぴんと張った綱で引かれる。引き終わると鉤爪は綱ごと口へ巻き戻る
 *
 * どれも記録（弾・出来事・足止めの印）と再生位置だけから毎フレーム置き直す（巻き戻しても同じ絵）。
 * 試合の結果には関係しない。
 */
import * as THREE from 'three';
import type { MachineSnapshot } from '@toybot/record';
import { CHROME, METAL, SIDE, chrome, cyl, mat } from './look';
import { Pool } from './pool';
import { hitOf } from './team';
import { bodyHeight, portAt, shotView, type ShotView } from './shots';
import type { VehicleRig } from './vehicle';

const CORD = '#F6F0DC';
const ROPE = '#3A3F55';
const cordMat = mat(CORD, { emissive: '#4A4536', rough: 0.9 });
const sideMats = SIDE.map((c) => mat(c, { emissive: c === SIDE[0] ? '#0C3A36' : '#4A1A14' }));
/** 引き終わってから鉤爪が口へ戻るまで（フレーム） */
const PULL_FRAMES = 9,
  REEL_FRAMES = 7;
/** 当たってから網が体に縮むまで（フレーム）と、ほどけ始める残り（フレーム） */
const CATCH_FRAMES = 5,
  UNRAVEL_FRAMES = 6;
/** 網の当たりを遡って探す長さ（フレーム。足止めの最長 2 秒＋オプションの伸び） */
const NET_LOOKBACK = 120;

/** おもりの材質を撃った側の色にする（userData.side に並べた物） */
function paintSide(o: THREE.Object3D, side: number): void {
  for (const w of o.userData.side as THREE.Mesh[]) w.material = sideMats[side & 1];
}

/** 飛ぶ網（大きさ 1 = 当たり判定の半径）。格子の糸と、四隅のおもり。おもりは少し下がって網がたわむ */
export function netLook(): THREE.Group {
  const g = new THREE.Group();
  const n = 5;
  for (let k = 0; k < n; k++) {
    const t = -0.9 + (1.8 * k) / (n - 1);
    for (const along of [0, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.09), cordMat);
      if (along) {
        c.rotation.y = Math.PI / 2;
        c.position.x = t;
      } else c.position.z = t;
      c.position.y = 0.12 * (1 - t * t);
      g.add(c);
    }
  }
  const side: THREE.Mesh[] = [];
  for (const [x, z] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const w = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), sideMats[0]);
    w.position.set(x * 0.98, -0.12, z * 0.98);
    g.add(w);
    side.push(w);
  }
  g.userData.side = side;
  return g;
}

/** 鉤爪（+x が進む向き）。銀の軸に 3 本の爪、根元に撃った側の色の輪 */
export function hookLook(): THREE.Group {
  const g = new THREE.Group();
  const shank = cyl(0.13, 0.13, 1.5, 6, chrome(CHROME, 0.3));
  shank.rotation.z = -Math.PI / 2;
  g.add(shank);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 6), chrome(CHROME, 0.3));
  tip.rotation.z = -Math.PI / 2;
  tip.position.x = 0.95;
  g.add(tip);
  for (let k = 0; k < 3; k++) {
    // 爪: 先から後ろへ反り返る弧（半円の 0.6）
    const prong = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 4, 8, Math.PI * 0.6), chrome(METAL, 0.35));
    const holder = new THREE.Group();
    prong.rotation.z = Math.PI * 0.5;
    prong.position.set(0.55, 0.42, 0);
    holder.add(prong);
    holder.rotation.x = (k * Math.PI * 2) / 3;
    g.add(holder);
  }
  const collar = cyl(0.24, 0.24, 0.22, 8, sideMats[0]);
  collar.rotation.z = -Math.PI / 2;
  collar.position.x = -0.7;
  g.add(collar);
  g.userData.side = [collar];
  return g;
}

/** かぶさった網（半径 1・高さ 1 の半球）。経線 6 本・緯線 3 本と、すそのおもり */
function wrapLook(): THREE.Group {
  const g = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 4, 18, Math.PI), cordMat);
    arc.rotation.y = (k * Math.PI) / 6;
    g.add(arc);
  }
  for (const phi of [0.3, 0.75, 1.15]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.cos(phi), 0.045, 4, 24), cordMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = Math.sin(phi);
    g.add(ring);
  }
  const side: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const w = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), sideMats[0]);
    w.position.set(Math.cos(a), 0.05, Math.sin(a));
    g.add(w);
    side.push(w);
  }
  g.userData.side = side;
  return g;
}

/** 毎フレームの描き込みに要る物（view.ts が渡す） */
export interface SnareScene {
  /** 今のフレームの弾 */
  shots: readonly unknown[];
  /** フレームごとの出来事 */
  evAt: readonly (readonly { hit?: boolean; kind?: string; from?: number; to?: number; f: number }[])[];
  /** マシンごと・フレームごとの姿（足止めが切れるまでの残りを見る） */
  snapAt: readonly (readonly MachineSnapshot[])[];
  snaps: readonly MachineSnapshot[];
  rigs: readonly VehicleRig[];
  /** 今のフレームと、その小数の位置 */
  i: number;
  pos: number;
  t: number;
}

const tmpA = new THREE.Vector3(),
  tmpC = new THREE.Vector3(),
  tmpD = new THREE.Vector3(),
  AXIS_X = new THREE.Vector3(1, 0, 0);

export class SnarePools {
  private ropes: Pool;
  private wraps: Pool;
  private claws: Pool;
  private sv: ShotView = { x: 0, y: 0, h: 0, room: 0 };
  constructor(g: THREE.Group) {
    const ropeMat = mat(ROPE, { rough: 0.8 });
    this.ropes = new Pool(g, () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ropeMat));
    this.wraps = new Pool(g, wrapLook);
    this.claws = new Pool(g, hookLook);
  }
  begin(): void {
    this.ropes.begin();
    this.wraps.begin();
    this.claws.begin();
  }
  end(): void {
    this.ropes.end();
    this.wraps.end();
    this.claws.end();
  }

  /** 飛ぶ網の開き方と回り方。room は口から出てからの距離（Props.shot から呼ぶ） */
  static flyingNet(m: THREE.Object3D, side: number, size: number, room: number, ang: number): void {
    const open = Math.min(1, room / 45);
    m.scale.set(size * (0.35 + 0.65 * open), size, size * (0.35 + 0.65 * open));
    m.rotation.set(0, -ang + Math.min(room, 400) * 0.02, 0);
    paintSide(m, side);
  }
  static flyingHook(m: THREE.Object3D, side: number): void {
    paintSide(m, side);
  }

  draw(S: SnareScene): void {
    const { snaps, rigs } = S;
    const frac = S.pos - S.i;
    // 飛んでいる鉤爪: 口から綱がのびる（少したるむ）
    for (const q of S.shots as unknown[][]) {
      if (q[4] !== 'hook') continue;
      const o = q[2] as number;
      const v = shotView(q, snaps as MachineSnapshot[], rigs as VehicleRig[], this.sv);
      if (!v || !rigs[o]) continue;
      this.rope(portAt(rigs[o], tmpA), v.x, v.y, v.h, 0.08);
    }
    // 当たった鉤爪と網
    const lastNet = snaps.map(() => -1),
      netFrom = snaps.map(() => 0);
    for (let f = Math.max(0, S.i - NET_LOOKBACK); f <= S.i; f++)
      for (const e of S.evAt[f] ?? []) {
        if (!e.hit) continue;
        const to = hitOf(e, snaps.length);
        if (to < 0 || !snaps[to]) continue;
        if (e.kind === 'net') {
          lastNet[to] = f;
          netFrom[to] = e.from ?? 0;
        } else if (e.kind === 'wire' && S.i - f < PULL_FRAMES + REEL_FRAMES)
          this.wire(S, e.from ?? 0, to, S.i - f + frac);
      }
    for (let k = 0; k < snaps.length; k++) if (lastNet[k] >= 0) this.netOn(S, k, netFrom[k], lastNet[k], frac);
  }

  /** 引き寄せワイヤーが刺さった後: 張った綱で引き、引き終わると鉤爪が口へ巻き戻る */
  private wire(S: SnareScene, from: number, to: number, age: number): void {
    const rig = S.rigs[from],
      foe = S.rigs[to],
      s = S.snaps[to];
    if (!rig || !foe || !s) return;
    const port = portAt(rig, tmpA);
    const px = port.x + 300,
      py = port.z + 300;
    const h = bodyHeight(foe, s);
    // 刺さる所: 相手の体の、口に向いた側の面
    const d = Math.max(1, Math.hypot(px - s.x, py - s.y));
    const ux = (px - s.x) / d,
      uy = (py - s.y) / d;
    let hx = s.x + ux * foe.R * 1.05,
      hy = s.y + uy * foe.R * 1.05,
      hh = h;
    if (age >= PULL_FRAMES) {
      // 巻き戻し: 刺さった所から口へ戻る
      const k = Math.min(1, (age - PULL_FRAMES) / REEL_FRAMES),
        e = k * k;
      hx += (px - hx) * e;
      hy += (py - hy) * e;
      hh += (port.y - hh) * e;
      if (k >= 1) return;
    }
    this.rope(port, hx, hy, hh, age >= PULL_FRAMES ? 0.05 : 0);
    const c = this.claws.take();
    c.position.set(hx - 300, hh, hy - 300);
    // 爪は口と反対の向き（相手の体へ食い込む向き）
    c.rotation.set(0, -Math.atan2(-uy, -ux), 0);
    c.scale.setScalar(Math.max(7, foe.R * 0.42));
    paintSide(c, from);
  }

  /** 網が k 番にかぶさっている間（当たってから足止めが切れるまで） */
  private netOn(S: SnareScene, k: number, from: number, hitF: number, frac: number): void {
    const s = S.snaps[k],
      rig = S.rigs[k],
      at = S.snapAt[k];
    if (!s || !rig || !at) return;
    const age = S.i - hitF + frac;
    // 足止めが切れるまでの残り（記録の先を見る。巻き戻しても同じ）
    let left = 0;
    while (left < UNRAVEL_FRAMES + 1 && at[S.i + left + 1]?.slowed) left++;
    if (age > CATCH_FRAMES && !s.slowed) return;
    const R = rig.R;
    const catchK = Math.min(1, age / CATCH_FRAMES),
      ease = 1 - (1 - catchK) ** 3;
    const undo = age > CATCH_FRAMES && left < UNRAVEL_FRAMES ? 1 - (left + 1 - frac) / (UNRAVEL_FRAMES + 1) : 0;
    const w = this.wraps.take();
    // かぶさる: 大きく広がった網が体へ縮む。ほどける: 少しふくらみながら下へずり落ちる
    const spread = 2.2 - 1.2 * ease + undo * 0.4;
    const wob = 1 + 0.04 * Math.sin(S.t * 18 + k);
    w.position.set(s.x - 300, R * (0.15 - undo * 0.5) + s.height * R * 3, s.y - 300);
    w.scale.set(R * 1.35 * spread * wob, R * (1.7 - undo * 0.9) * (0.6 + 0.4 * ease), (R * 1.35 * spread) / wob);
    w.rotation.set(0, hitF * 0.7 + age * 0.01, 0);
    w.visible = undo < 1;
    paintSide(w, from);
  }

  /** 綱を from から (ex, ey, eh) まで。sag は長さに対するたるみ（0 でぴんと張る）。4 つに分けて弧にする */
  private rope(from: THREE.Vector3, ex: number, ey: number, eh: number, sag: number): void {
    const N = sag ? 4 : 1;
    const bx = ex - 300,
      bz = ey - 300;
    const fx = from.x,
      fy = from.y,
      fz = from.z;
    const len = Math.hypot(bx - fx, bz - fz, eh - fy);
    let ax = fx,
      ay = fy,
      az = fz;
    for (let n = 1; n <= N; n++) {
      const u = n / N;
      const cx = fx + (bx - fx) * u,
        cz = fz + (bz - fz) * u,
        cy = fy + (eh - fy) * u - len * sag * 4 * u * (1 - u);
      const m = this.ropes.take() as THREE.Mesh;
      tmpD.set(cx, cy, cz);
      tmpC.set(ax, ay, az);
      const l = tmpD.distanceTo(tmpC);
      m.position.copy(tmpC).add(tmpD).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(AXIS_X, tmpD.sub(tmpC).normalize());
      m.scale.set(Math.max(0.01, l), 1.3, 1.3);
      ax = cx;
      ay = cy;
      az = cz;
    }
  }
}
