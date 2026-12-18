/** ブリキのおもちゃの縁と飾り。横からの輪郭を回し、面取りで光を拾う細い帯を作る。 */
import * as THREE from 'three';
import { GLASS, INK, METAL, box, chamfer, chrome, mat, turned as lathe } from './look';

/** +x を正面に、[前後, 半径] の順に並べた断面。寸法は車体の半径 R を基準にする。 */
export function turned(R: number, material: THREE.Material, profile: [number, number][], sides = 10): THREE.Mesh {
  return lathe(
    R,
    R,
    profile.map(([x, r]) => [r, x]),
    sides,
    material,
  ).rotateZ(-Math.PI / 2);
}

/** 成形した帯。両端の細い面だけ明るさが変わる。 */
export function band(R: number, material: THREE.Material, r: number, w: number, sides = 10): THREE.Mesh {
  const d = w / 2,
    b = Math.min(r * 0.15, w * 0.22);
  return turned(
    R,
    material,
    [
      [-d, r - b],
      [b - d, r],
      [d - b, r],
      [d, r - b],
    ],
    sides,
  );
}

/** 車体と同じ面取りのある八角の台座。上面を低くし、左右に広い輪郭を保つ。 */
export function plinth(R: number): THREE.Mesh {
  const base = turned(
    R,
    mat(METAL),
    [
      [0.13, 0],
      [0.13, 0.2],
      [0.18, 0.25],
      [0.4, 0.25],
      [0.47, 0.19],
      [0.47, 0],
    ],
    8,
  );
  base.scale.x = 0.6;
  return base;
}

/** おもちゃのメダルのような八角の縁と、中心が高くなった星の浮き彫り。 */
function medal(g: THREE.Group, R: number): void {
  const enamel = mat('#B1A5F5', { emissive: '#2A2260' });
  const steel = chrome();
  g.add(
    turned(
      R,
      enamel,
      [
        [-0.06, 0],
        [-0.06, 0.56],
        [-0.025, 0.68],
        [0.04, 0.68],
        [0.05, 0.52],
        [0.025, 0.48],
        [0.1, 0.21],
        [0.1, 0],
      ],
      8,
    ),
  );
  g.add(
    turned(
      R,
      steel,
      [
        [-0.06, 0.61],
        [-0.06, 0.69],
        [-0.025, 0.73],
        [0.04, 0.73],
        [0.085, 0.68],
        [0.085, 0.61],
        [0.04, 0.57],
      ],
      8,
    ),
  );
  // 隣り合う面が別々に光るよう、一周を10枚の三角形に分ける。星の側面は紫の地まで下ろす。
  const star = new THREE.BufferGeometry();
  const points = [0.17 * R, 0, 0];
  const faces: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5;
    const r = (i % 2 ? 0.2 : 0.46) * R;
    const y = r * Math.cos(a),
      z = r * Math.sin(a);
    points.push((i % 2 ? 0.115 : 0.06) * R, y, z, 0.02 * R, y, z);
    const from = i * 2 + 1,
      to = ((i + 1) % 10) * 2 + 1;
    faces.push(0, from, to, from, from + 1, to, to, from + 1, to + 1);
  }
  star.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  star.setIndex(faces);
  star.computeVertexNormals();
  const badge = new THREE.Mesh(star, steel);
  badge.castShadow = true;
  g.add(badge);
}

/** 切り落とした角を持つ鏡。縁と鏡面の間に紺の細い線を残す。 */
function mirror(g: THREE.Group, R: number): void {
  const panel = (w: number, h: number, d: number, cut: number, x: number, m: THREE.Material) => {
    const shape = new THREE.Shape();
    const b = Math.min(d * 0.35, 0.035);
    const a = (w / 2 - b) * R,
      c = (h / 2 - b) * R,
      k = cut * R;
    shape.moveTo(-a + k, -c);
    shape.lineTo(a - k, -c);
    shape.lineTo(a, k - c);
    shape.lineTo(a, c - k);
    shape.lineTo(a - k, c);
    shape.lineTo(k - a, c);
    shape.lineTo(-a, c - k);
    shape.lineTo(-a, k - c);
    shape.closePath();
    const plate = chamfer(shape, d * R, m, b * R);
    plate.rotation.y = Math.PI / 2;
    plate.position.x = x * R;
    g.add(plate);
  };
  panel(1.46, 0.96, 0.115, 0.135, 0, mat(METAL));
  panel(1.34, 0.84, 0.045, 0.1, 0.046, mat(INK));
  panel(1.27, 0.77, 0.045, 0.082, 0.064, mat(GLASS, { rough: 0.15, metal: 0.2, emissive: '#3A7E96' }));
  const white = mat('#FFFFFF', { emissive: '#8FB8C4' });
  for (const [z, len, width] of [
    [-0.15, 0.82, 0.14],
    [0.11, 0.58, 0.055],
  ]) {
    const shine = box(0.012 * R, len * R, width * R, white);
    shine.castShadow = false;
    shine.rotation.x = 0.7;
    shine.position.set(0.088 * R, 0, z * R);
    g.add(shine);
  }
}

/** 盾の置き方: 位置（R に対する割合）・上から見た向き・後ろへの傾き・倍率 */
export interface GuardSpot {
  at: readonly [number, number, number];
  turn: number;
  lean?: number;
  size: number;
}
/** 盾を spot の姿にする（畳んだ姿と前に出した姿の切り替え。view.ts が毎フレーム呼ぶ） */
export function poseGuard(part: THREE.Object3D, spot: GuardSpot, R: number): void {
  part.position.set(spot.at[0] * R, spot.at[1] * R, spot.at[2] * R);
  part.rotation.set(0, spot.turn, spot.lean ?? 0);
  part.scale.setScalar(spot.size);
}

/** 構えの板（面は +x 向き。畳んだ時も車体の横で印を見せる）。 */
export function guardPlate(defense: string, R: number): THREE.Group {
  const g = new THREE.Group();
  if (defense === 'shield') medal(g, R);
  else mirror(g, R);
  return g;
}
