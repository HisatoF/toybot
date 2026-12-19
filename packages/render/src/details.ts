/**
 * 車体ごとの外装。原点は車体中央の床、寸法は半径の割合。最後にまとめて body に焼き込む。
 * 大きな色面の境目に縁を立て、遠くからも鼻先・窓・タイヤの区別が付くようにする。
 */
import * as THREE from 'three';
import type { FrameSize, Paint } from '@toybot/types';
import type { LegBase } from './vehicle-legs';
import type { DefenseFamily } from './vehicle-arms';
import { GLASS, INK, LAMP, METAL, box, chamfer, chrome, cyl, mat, ownMat, rbox } from './look';
import { isMetalPaint } from './metal-paint';

const rubber = mat(INK, { rough: 0.75 });
const trim = mat('#374357');
const steel = chrome();
const glass = mat('#16304A', { rough: 0.18, metal: 0.3 });
const light = mat('#C6F5FF', { emissive: '#4695AF' });
const lamp = mat(LAMP, { emissive: '#B8A040' });
const red = mat('#D8433E', { emissive: '#701513' });

function put<T extends THREE.Object3D>(parent: THREE.Group, part: T, x: number, y: number, z = 0): T {
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

/** 正面から貼る成形板。小さな窓や灯りは四隅の輪郭だけを落とす。 */
function panel(d: number, h: number, w: number, m: THREE.Material, cut: number): THREE.Mesh {
  const x = w / 2,
    y = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + cut, -y);
  shape.lineTo(x - cut, -y);
  shape.lineTo(x, -y + cut);
  shape.lineTo(x, y - cut);
  shape.lineTo(x - cut, y);
  shape.lineTo(-x + cut, y);
  shape.lineTo(-x, y - cut);
  shape.lineTo(-x, -y + cut);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2).rotateY(Math.PI / 2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.castShadow = true;
  return mesh;
}

/** 窓枠の正面は +x。青いガラスの上に斜めの反射を2本、印刷したおもちゃのように置く。 */
function windowPanel(w: number, h: number): THREE.Group {
  const group = new THREE.Group();
  group.add(panel(0.09, h, w, rubber, 0.052));
  put(group, panel(0.065, h - 0.06, w - 0.08, glass, 0.041), 0.033, 0);
  for (const [z, width, color] of [
    [0.25, 0.062, '#538DAF'],
    [0.31, 0.02, GLASS],
  ] as const) {
    const shine = box(0.007, (h - 0.11) * 0.84, w * width, mat(color));
    shine.rotation.x = -0.42;
    put(group, shine, 0.066, 0, z * w);
  }
  return group;
}

/** 立ち上がったフェンダーは、側面の曲線をそのまま上の塗り分けにも使う。 */
function arch(g: THREE.Group, x: number, y: number, z: number, radius: number, paint: THREE.Material): void {
  const profile = new THREE.Shape();
  profile.absarc(0, 0, radius + 0.106, 0.5, Math.PI - 0.5, false);
  profile.absarc(0, 0, radius + 0.05, Math.PI - 0.5, 0.5, true);
  profile.closePath();
  put(g, chamfer(profile, 0.4, paint, 0.018), x, y, z);
}

/** 低いレーシングスクリーンとロールバー。羽は後ろへ出し、荷台の上を空ける。 */
function buggy(g: THREE.Group, paint: THREE.Material, accent: THREE.Material, base: LegBase): void {
  const screen = put(g, windowPanel(0.95, 0.296), 0.466, 0.904);
  screen.rotation.z = 0.57;
  for (const s of [-1, 1]) {
    put(screen, box(0.012, 0.059, 0.159, light), 0.071, 0, s * 0.147).rotation.x = -s * 0.27;
    if (base === 'wheels') {
      arch(g, -0.8, 0.38, s * 0.761, 0.38, paint);
      arch(g, 0.85, 0.3, s * 0.727, 0.3, paint);
      put(g, box(0.38, 0.09, 0.21, trim), 0.84, 0.617, s * 0.58);
      put(g, box(0.24, 0.027, 0.112, accent), 0.85, 0.714, s * 0.793);
    }
    put(g, cyl(0.041, 0.05, 0.5, 7, rubber), -0.12, 1.065, s * 0.41).rotation.z = 0.22;
    const bar = put(g, box(0.68, 0.06, 0.07, accent), 0.115, 0.96, s * 0.42);
    bar.rotation.z = -0.21;
    // 両側の足掛けはタイヤの間に置く。暗い下縁から2色目の帯だけを浮かせる。
    const sill = new THREE.Shape();
    sill.moveTo(-0.4, 0.36);
    sill.lineTo(0.45, 0.36);
    sill.lineTo(0.33, 0.62);
    sill.lineTo(-0.33, 0.62);
    sill.closePath();
    put(g, chamfer(sill, 0.16, trim, 0.025), 0.04, 0, s * 0.66);
    put(g, box(0.78, 0.075, 0.03, accent), 0.06, 0.44, s * 0.74);
    for (let j = 0; j < 3; j++)
      put(g, box(0.062, 0.105, 0.024, rubber), 0.1 + j * 0.095, 0.559, s * 0.745).rotation.z = -0.39;
  }
  put(g, cyl(0.047, 0.047, 0.91, 8, rubber), -0.175, 1.303).rotation.x = Math.PI / 2;
  if (base === 'hover') return;
  put(g, rbox(0.37, 0.081, 1.59, accent, 0.029), -1.42, 1.125).rotation.z = -0.14;
  put(g, box(0.05, 0.07, 1.58, paint), -1.593, 1.17).rotation.z = -0.14;
  for (const s of [-1, 1]) {
    put(g, box(0.085, 0.53, 0.052, rubber), -1.32, 0.86, s * 0.32).rotation.z = 0.23;
    put(g, box(0.39, 0.115, 0.042, trim), -1.42, 1.13, s * 0.785).rotation.z = -0.14;
  }
}

/** 装甲車の広い両肩と、中央のシールの左右に並ぶのぞき窓。 */
function cruiser(g: THREE.Group, paint: THREE.Material, accent: THREE.Material, clearSides: boolean): void {
  for (const s of [-1, 1]) {
    const eye = put(g, windowPanel(0.478, 0.33), 1.019, 0.944, s * 0.514);
    eye.rotation.z = Math.atan2(0.38, 0.35);
    put(eye, panel(0.03, 0.154, 0.091, light, 0.018), 0.066, 0, -s * 0.046);
    if (!clearSides) continue;
    // 包み込む肩を左右に一対。端の濃い色を挟んで、前後のカバーに分ける。
    const shoulder = new THREE.Shape();
    shoulder.moveTo(-1.06, 0.642);
    shoulder.lineTo(1.078, 0.642);
    shoulder.lineTo(0.754, 0.975);
    shoulder.lineTo(-0.775, 0.975);
    shoulder.lineTo(-1.06, 0.812);
    shoulder.closePath();
    put(g, chamfer(shoulder, 0.37, paint, 0.052), 0, 0, s * 0.905);
    for (const x of [-0.465, 0.465]) put(g, box(0.084, 0.065, 0.282, accent), x, 1.016, s * 0.872);
    const cover = new THREE.Shape();
    cover.moveTo(-0.98, 0.62);
    cover.lineTo(0.99, 0.62);
    cover.lineTo(0.78, 0.9);
    cover.lineTo(-0.76, 0.9);
    cover.closePath();
    put(g, chamfer(cover, 0.14, trim, 0.03), 0, 0, s * 1.047);
    put(g, box(1.66, 0.082, 0.055, accent), 0.02, 0.7, s * 1.12);
    for (let j = 0; j < 4; j++)
      put(g, box(0.088, 0.15, 0.036, rubber), -0.62 + j * 0.13, 0.83, s * 1.117).rotation.z = -0.38;
    put(g, box(0.26, 0.072, 0.046, steel), 0.54, 0.831, s * 1.117);
  }
}

/** 重機は窓が三方に回り込む運転台と、角を立ち上げた幅広の排土板。 */
function loader(g: THREE.Group, base: THREE.Material, accent: THREE.Material): void {
  put(g, rbox(0.75, 0.727, 1.38, base, 0.09), -0.666, 1.46);
  const windscreen = put(g, windowPanel(1.21, 0.47), -0.292, 1.49);
  put(g, rbox(0.94, 0.145, 1.55, base, 0.068), -0.66, 1.835);
  put(g, box(0.852, 0.051, 1.421, accent), -0.66, 1.752);
  // 後ろは窓の代わりに、厚みのあるルーバーを入れた点検扉。
  put(g, panel(0.063, 0.426, 1.036, rubber, 0.076), -1.043, 1.456);
  for (const y of [1.35, 1.454, 1.558]) put(g, box(0.075, 0.052, 0.89, trim), -1.068, y).rotation.z = 0.3;
  for (const s of [-1, 1]) {
    put(windscreen, panel(0.036, 0.188, 0.108, light, 0.028), 0.067, -0.012, s * 0.186);
    const window = put(g, windowPanel(0.592, 0.436), -0.66, 1.49, s * 0.688);
    window.rotation.y = (-s * Math.PI) / 2;
    put(g, box(0.67, 0.079, 0.068, trim), -0.665, 1.209, s * 0.689);
    put(g, box(0.61, 0.11, 0.12, trim), 0.85, 0.535, s * 0.849).rotation.z = -0.28;
  }
  put(g, cyl(0.118, 0.137, 0.08, 10, rubber), -0.91, 1.931, 0.461);
  put(g, cyl(0.086, 0.105, 0.135, 10, red), -0.91, 2.031, 0.461);
  const blade = put(g, new THREE.Group(), 1.09, 0.47);
  blade.rotation.z = 0.11;
  const side = new THREE.Shape();
  side.moveTo(-0.09, -0.36);
  side.lineTo(0.11, -0.36);
  side.lineTo(0.047, -0.065);
  side.lineTo(0.085, 0.37);
  side.lineTo(-0.09, 0.37);
  side.closePath();
  blade.add(chamfer(side, 2.39, mat(METAL), 0.026));
  put(blade, rbox(0.23, 0.1, 2.43, base, 0.025), -0.005, 0.39);
  put(blade, box(0.22, 0.096, 2.43, steel), 0.032, -0.351);
  for (const z of [-0.254, 0, 0.254]) put(blade, box(0.082, 0.495, 0.072, trim), 0.045, -0.039, z);
  for (const s of [-1, 1]) {
    put(blade, rbox(0.285, 0.8, 0.09, trim, 0.042), 0.042, 0.015, s * 1.185);
    put(blade, box(0.119, 0.33, 0.58, rubber), 0.048, 0.12, s * 0.76);
    for (let j = -1; j <= 1; j++)
      put(blade, box(0.015, 0.31, 0.084, accent), 0.11, 0.12, s * (0.76 + j * 0.17)).rotation.x = s * 0.39;
    for (const y of [-0.23, 0.23])
      put(blade, cyl(0.051, 0.051, 0.04, 6, steel), 0.042, y, s * 1.23).rotation.x = Math.PI / 2;
  }
}

interface Exterior {
  rear: number;
  top: number;
  base: LegBase;
  defense: DefenseFamily;
  paint: Paint;
}

/** ライトを面から手前へ出す。スポンジや前板があるときも表に残す。 */
export function bodyDetails(body: THREE.Group, frame: FrameSize, R: number, exterior: Exterior): void {
  const {
    rear,
    top,
    paint: { c1, c2 },
    base,
    defense,
  } = exterior;
  const g = new THREE.Group();
  g.scale.setScalar(R);
  body.add(g);
  const isS = frame === 'S',
    isL = frame === 'L';
  const accent = mat(c2);
  // 金属の塗り（限定の色）は、泥よけや運転台も車体と同じ金属にする
  const coat = isMetalPaint(c1) ? ownMat(c1) : mat(c1);
  if (isS) buggy(g, coat, accent, base);
  else if (isL) loader(g, coat, accent);
  else cruiser(g, coat, accent, defense === 'none' || defense === 'guard');
  const front = defense === 'plate' ? 0.25 : defense === 'sponge' ? 0.27 : 0.068;
  const x = isL ? 1.066 : (isS ? 1.25 : 1.2) + front;
  const y = isL ? 0.99 : isS ? 0.47 : 0.57;
  if (!isL) {
    put(g, rbox(0.14, 0.185, isS ? 1.36 : 1.8, rubber, 0.05), x - 0.032, y - 0.119);
    put(g, box(0.089, 0.044, isS ? 0.83 : 1.08, steel), x + 0.018, y - 0.16);
    put(g, box(0.07, 0.12, isS ? 0.52 : 0.77, trim), x, y);
    for (let j = -1; j <= 1; j++) put(g, box(0.014, 0.079, 0.037, rubber), x + 0.036, y, j * 0.106);
  }
  const tailX = rear / R - (isL ? 0.025 : 0.089);
  put(g, rbox(0.125, 0.123, isS ? 1.2 : 1.57, trim, 0.031), tailX + 0.026, isS ? 0.42 : 0.46);
  for (const s of [-1, 1]) {
    const z = s * (isL ? 0.85 : isS ? 0.423 : 0.564);
    if (isS) {
      put(g, cyl(0.143, 0.16, 0.107, 10, rubber), x, y, z).rotation.z = -Math.PI / 2;
      put(g, cyl(0.117, 0.135, 0.047, 10, steel), x + 0.058, y, z).rotation.z = -Math.PI / 2;
      put(g, cyl(0.085, 0.106, 0.032, 10, lamp), x + 0.089, y, z).rotation.z = -Math.PI / 2;
    } else {
      put(g, panel(0.18, 0.235, 0.36, rubber, 0.048), x - 0.018, y, z);
      put(g, box(0.04, 0.123, 0.24, lamp), x + 0.07, y, z);
      put(g, box(0.036, 0.15, 0.031, trim), x + 0.083, y, z + s * 0.043);
    }
    put(g, box(0.087, 0.138, 0.28, rubber), tailX, top / R - 0.225, s * (isS ? 0.398 : 0.58));
    put(g, box(0.04, 0.088, 0.21, red), tailX - 0.045, top / R - 0.225, s * (isS ? 0.398 : 0.58));
  }
}
