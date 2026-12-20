/**
 * ワンオフ機体「ホップナイト」のそろいの武装の形（ADR-281）: いっきうちランス（主武器）と、もんしょうシールド（防御）。
 * 車体の形は vehicle-knight.ts。ほかの武装と同じく、色は決まった成形色（塗りで変わるのは盾の面だけ）
 */
import * as THREE from 'three';
import { INK, box, chamfer, chrome, cyl, mat, ownMat } from './look';
import { turned } from './vehicle-enamel';

const IVORY = '#F1EDE2';
const POP = '#DE5149';

/** 柄と同じ角数で一周ずつ赤い帯を巻く。面の角で折ると、円すいの途中で帯が沈まない。 */
function ribbon(R: number, start: number, end: number, radius: (x: number) => number) {
  const points: number[] = [],
    indices: number[] = [];
  const steps = 36;
  const width = (end - start) * 0.12;
  for (let k = 0; k <= steps; k++) {
    const a = (2 * Math.PI * (k % 12)) / 12;
    for (const offset of [0, width]) {
      const x = start + ((end - start - width) * k) / steps + offset;
      const r = radius(x) + 0.004;
      points.push(x * R, -Math.sin(a) * r * R, Math.cos(a) * r * R);
    }
    const i = k * 2;
    if (k) indices.push(i - 2, i, i - 1, i - 1, i, i + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setIndex(indices);
  const strip = new THREE.Mesh(geo, mat(POP));
  strip.castShadow = true;
  return strip;
}

/** 赤い二つ尾の小旗。両側に象牙色のひし形を入れ、根元は槍の留め輪の中まで伸ばす。 */
function pennant(R: number, x: number) {
  const flag = new THREE.Group();
  flag.position.x = x * R;
  flag.scale.setScalar(R);
  const face = new THREE.Shape();
  face.moveTo(0, 0);
  face.lineTo(-0.09, 0);
  face.lineTo(-0.12, -0.115);
  face.lineTo(-0.59, -0.19);
  face.lineTo(-0.426, -0.293);
  face.lineTo(-0.64, -0.47);
  face.lineTo(-0.4, -0.42);
  face.lineTo(-0.085, -0.46);
  face.lineTo(0, -0.13);
  face.closePath();
  const cloth = chamfer(face, 0.034, mat(POP), 0.009);
  // 面全体を少しひねる。折り目で紋が布に埋まらないよう、紋と布は一緒に傾ける。
  flag.rotation.y = 0.16;
  flag.add(cloth);
  const mark = box(0.137, 0.137, 0.041, mat(IVORY));
  mark.rotation.z = Math.PI / 4;
  mark.position.set(-0.226, -0.282, 0);
  flag.add(mark);
  return flag;
}

/** いっきうちランス。つばから先を絞り、銀の穂先を判定の届く長さ tip に合わせる。 */
export function buildLance(R: number, g: THREE.Group, ink: THREE.Material, steel: THREE.Material, tip: number): void {
  const add = (m: THREE.Material, ...profile: [number, number][]) => g.add(turned(R, m, profile, 12));
  const head = tip - 0.36,
    start = 1.02;
  const radius = (x: number) => 0.148 - ((x - start) / (head - start)) * 0.095;
  add(ink, [0.26, 0.134], [0.53, 0.134], [0.61, 0.117], [0.66, 0.117]);
  add(steel, [0.46, 0.134], [0.475, 0.167], [0.527, 0.167], [0.55, 0.122]);
  // つばの裏は暗く、縁だけに銀の反射を残す。
  add(ink, [0.62, 0.115], [0.62, 0.292], [0.655, 0.341]);
  add(steel, [0.655, 0.341], [0.72, 0.341], [0.756, 0.292], [0.88, 0.201], [0.931, 0.182]);
  add(mat(POP), [0.931, 0.182], [0.985, 0.182], [start, 0.148]);
  add(mat(IVORY, { rough: 0.28 }), [start, 0.148], [head, 0.053]);
  g.add(ribbon(R, start + 0.06, head - 0.17, radius));
  add(ink, [head - 0.108, radius(head - 0.108)], [head - 0.09, 0.079], [head, 0.079], [head + 0.014, 0.067]);
  g.add(pennant(R, head));
  // 穂先の面が光を拾うよう、軸より少ない六面で仕上げる。
  g.add(
    turned(
      R,
      steel,
      [
        [head, 0.068],
        [head + 0.046, 0.105],
        [head + 0.121, 0.105],
        [tip, 0],
      ],
      6,
    ),
  );
}

/** もんしょうシールド。へりは紺、折り返したブリキ、塗り面の順。印がなければ立体の十字を付ける。 */
export function crestShield(R: number, c1: string, c2: string, sticker: THREE.Object3D | null): THREE.Group {
  const g = new THREE.Group(),
    face = new THREE.Group();
  face.rotation.y = Math.PI / 2;
  face.scale.setScalar(R);
  g.add(face);
  const s = new THREE.Shape();
  s.moveTo(0, 0.498);
  for (const [x, y] of [
    [0.377, 0.414],
    [0.415, 0.34],
    [0.37, -0.077],
    [0.257, -0.298],
    [0, -0.525],
    [-0.257, -0.298],
    [-0.37, -0.077],
    [-0.415, 0.34],
    [-0.377, 0.414],
  ])
    s.lineTo(x, y);
  s.closePath();
  const ink = mat(INK, { rough: 0.62 }),
    steel = chrome(),
    accent = mat(c2, { rough: 0.35 });
  const layer = (m: THREE.Material, size: number, z: number, depth: number, bevel: number) => {
    const plate = chamfer(s, depth, m, bevel);
    plate.scale.set(size, size, 1);
    plate.position.z = z;
    face.add(plate);
  };
  layer(ink, 1, -0.023, 0.093, 0.024);
  layer(steel, 0.99, 0.036, 0.069, 0.023);
  layer(ink, 0.87, 0.069, 0.022, 0.008);
  layer(ownMat(c1), 0.804, 0.097, 0.044, 0.017);
  const grip = box(0.32, 0.124, 0.12, steel);
  grip.position.set(0, 0.04, -0.12);
  face.add(grip);
  const stud = (x: number, y: number, r: number, z: number) => {
    const screw = cyl(r * 0.78, r, 0.032, 6, steel);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(x, y, z);
    face.add(screw);
  };
  for (const side of [-1, 1]) stud(side * 0.357, 0.337, 0.03, 0.077);
  stud(0, -0.476, 0.027, 0.076);
  if (sticker) {
    sticker.rotation.z = -Math.PI / 2;
    sticker.position.set(0.122 * R, 0.046 * R, 0);
    g.add(sticker);
  } else {
    const v = box(0.115, 0.792, 0.041, accent),
      h = box(0.648, 0.119, 0.04, accent);
    v.position.set(0, -0.013, 0.123);
    h.position.set(0, 0.126, 0.122);
    face.add(v, h);
    stud(0, 0.126, 0.087, 0.155);
  }
  return g;
}
