/** 積み木の町（ADR-181）。白木に塗った屋根、つやのある車、白い鉢と水色の噴水。 */
import * as THREE from 'three';
import { GLASS, INK, box, chamfer, cyl, mat, rbox, turned } from './look';
import { type Maker, prop, put } from './stage-prop';

const ROOFS = ['#C95040', '#426EB8', '#429966', '#885DB8'];
const maple = mat('#F0D09B', { rough: 0.65 });
const birch = mat('#E0AE72', { rough: 0.65 });
const ivory = mat('#FFF5DC', { rough: 0.58 });
const pane = mat('#465276', { rough: 0.25 });

/** 屋根や壁を個別に隠せるよう、下から順に段を積む。段内の同じ材質の部品は arena.ts で結合する。 */
function stack(r: number) {
  const g = prop(r);
  g.userData.layered = true;
  let base = 0;
  function layer(height: number): THREE.Group {
    const part = new THREE.Group();
    part.position.y = base;
    g.add(part);
    base += height;
    return part;
  }
  return { g, layer };
}

/** 家。玄関、二階、切妻、煙突の4段。最上段を外すと棟と切妻だけになる。 */
export const house: Maker = (r, i) => {
  const { g, layer } = stack(r),
    paint = mat(ROOFS[i % 4], { rough: 0.45 });
  // 土台。戸とその両側の丸窓は木に焼き込んだ焦げ茶色。
  const base = layer(0.52),
    stain = mat('#854C37', { rough: 0.68 });
  put(base, rbox(1.36, 0.12, 1.03, maple, 0.038), 0, 0.06, 0);
  put(base, rbox(1.28, 0.4, 0.96, maple, 0.035), 0, 0.32, 0);
  put(base, rbox(0.29, 0.35, 0.052, stain, 0.026), 0, 0.29, 0.49, false);
  put(base, cyl(0.028, 0.028, 0.04, 8, maple), 0.08, 0.28, 0.52).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    put(base, cyl(0.089, 0.089, 0.04, 12, stain), side * 0.39, 0.32, 0.48, false).rotation.x = Math.PI / 2;
    put(base, box(0.2, 0.028, 0.035, maple), side * 0.39, 0.32, 0.5);
  }
  // 窓は建物の両端から少し奥へ。木の桟と庇が窓の上に影を作る。
  const upper = layer(0.39);
  put(upper, rbox(1.29, 0.39, 0.96, birch, 0.034), 0, 0.195, 0);
  put(upper, box(1.33, 0.044, 1, birch), 0, 0.06, 0);
  for (const x of [-0.38, 0, 0.38]) {
    put(upper, box(0.245, 0.195, 0.036, pane), x, 0.225, 0.48, false);
    put(upper, box(0.034, 0.22, 0.045, birch), x, 0.225, 0.5);
  }
  for (const side of [-1, 1]) put(upper, box(0.036, 0.18, 0.28, pane), side * 0.64, 0.225, 0, false);

  // 屋根。棟から軒まで、瓦を下から重ねた段差が見下ろしたときに光を拾う。
  const roof = layer(0.5);
  const sh = new THREE.Shape();
  sh.moveTo(-0.71, 0.018);
  sh.lineTo(0.71, 0.018);
  sh.lineTo(0, 0.46);
  sh.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0.19, 0.078, 0, Math.PI * 2, true);
  sh.holes.push(hole);
  put(roof, chamfer(sh, 1.045, paint, 0.018), 0, 0, 0);
  for (const side of [-1, 1]) {
    const angle = Math.atan2(0.45, 0.72);
    for (let k = 0; k < 3; k++) {
      const x = 0.13 + 0.235 * k;
      const y = 0.485 - 0.147 * k;
      put(roof, box(0.323, 0.048, 1.13, paint), side * x, y - 0.08, 0).rotation.z = -side * (angle + 0.05);
    }
  }
  put(roof, cyl(0.065, 0.065, 1.16, 8, paint), 0, 0.47, 0).rotation.x = Math.PI / 2;

  // 中が空いた煙突。台座の下端は屋根の勾配に埋める。
  const chimney = layer(0.21);
  const x = i % 2 ? -0.38 : 0.38;
  put(chimney, rbox(0.21, 0.38, 0.205, ivory, 0.018), x, -0.09, -0.18);
  for (const s of [-1, 1]) {
    put(chimney, box(0.27, 0.092, 0.064, ivory), x, 0.14, -0.18 + s * 0.1);
    put(chimney, box(0.064, 0.092, 0.136, ivory), x + s * 0.103, 0.14, -0.18);
  }
  g.rotation.y = (i % 2 ? 1 : -1) * 0.21;
  return g;
};

/** 塔。厚い台座、窓のある丸い胴、城壁、旗のついたとんがり屋根の4段。 */
export const tower: Maker = (r, i) => {
  const { g, layer } = stack(r),
    paint = mat(ROOFS[(i + 1) % 4], { rough: 0.45 });
  const base = layer(0.49);
  put(
    base,
    turned(
      1,
      1,
      [
        [0, 0],
        [0.86, 0],
        [0.94, 0.055],
        [0.94, 0.18],
        [0.87, 0.23],
        [0.8, 0.23],
        [0.8, 0.44],
        [0.74, 0.49],
        [0, 0.49],
      ],
      12,
      maple,
    ),
    0,
    0,
    0,
  );
  const wall = layer(0.5);
  put(wall, cyl(0.65, 0.67, 0.5, 12, birch), 0, 0.25, 0);
  put(wall, cyl(0.68, 0.72, 0.085, 12, birch), 0, 0.043, 0);
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI * k) / 3 + Math.PI / 12;
    put(wall, rbox(0.17, 0.265, 0.07, pane, 0.032), Math.sin(a) * 0.635, 0.28, Math.cos(a) * 0.635, false).rotation.y =
      a;
  }
  const crown = layer(0.23);
  put(crown, cyl(0.83, 0.73, 0.13, 12, paint), 0, 0.065, 0);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    put(crown, box(0.235, 0.14, 0.2, paint), Math.sin(a) * 0.71, 0.2, Math.cos(a) * 0.71).rotation.y = a;
  }
  const roof = layer(0.76);
  put(
    roof,
    turned(
      1,
      1,
      [
        [0, -0.1],
        [0.6, -0.1],
        [0.6, -0.04],
        [0.54, 0],
        [0.12, 0.43],
        [0, 0.43],
      ],
      12,
      paint,
    ),
    0,
    0,
    0,
  );
  put(roof, cyl(0.04, 0.04, 0.36, 6, pane), 0, 0.555, 0, false);
  const flag = new THREE.Shape();
  flag.moveTo(0, 0);
  flag.lineTo(0.42, 0.1);
  flag.lineTo(0, 0.22);
  flag.closePath();
  put(roof, chamfer(flag, 0.045, ivory, 0.008), 0, 0.5, 0, false);
  g.rotation.y = i % 2 ? -0.35 : 0.35;
  return g;
};

/** 道路を走るミニカー。丸屋根のキャビン、窓枠、ライト、タイヤの白いハブ。 */
export const car: Maker = (r, i) => {
  const g = prop(r),
    paint = mat(ROOFS[(i + 2) % 4], { rough: 0.28 }),
    rubber = mat(INK, { rough: 0.68 }),
    trim = mat('#E7F3FA', { rough: 0.2 });
  put(g, rbox(1.71, 0.415, 0.95, paint, 0.145), 0, 0.365, 0);
  put(g, rbox(1.08, 0.37, 0.84, rubber, 0.16), -0.09, 0.65, 0);
  put(g, rbox(0.8, 0.11, 0.77, paint, 0.055), -0.115, 0.846, 0);
  for (const side of [-1, 1]) {
    put(g, box(0.09, 0.255, 0.06, paint), -0.1, 0.68, side * 0.41);
    put(g, cyl(0.075, 0.075, 0.048, 10, trim), 0.837, 0.412, side * 0.275).rotation.z = Math.PI / 2;
    put(g, box(0.86, 0.015, 0.08, trim), 0.33, 0.571, side * 0.105);
    put(g, rbox(0.105, 0.084, 0.74, trim, 0.038), side * 0.832, 0.261, 0);
    for (const x of [-0.51, 0.51]) {
      put(g, cyl(0.22, 0.22, 0.158, 12, rubber), x, 0.22, side * 0.45).rotation.x = Math.PI / 2;
      put(g, cyl(0.112, 0.112, 0.04, 10, trim), x, 0.22, side * 0.53).rotation.x = Math.PI / 2;
    }
  }
  g.rotation.y = i % 2 === 1 ? Math.PI / 2 : 0;
  return g;
};

/** ロータリーの噴水。二段の白い鉢と、透明感を色で表した成形プラスチックの水。 */
export const fountain: Maker = (r) => {
  const g = prop(r),
    china = mat('#FFF9E9', { rough: 0.34 }),
    water = mat('#4085C9', { rough: 0.16 }),
    foam = mat(GLASS, { rough: 0.14 });
  put(
    g,
    turned(
      1,
      1,
      [
        [0, 0],
        [0.91, 0],
        [0.98, 0.045],
        [0.98, 0.122],
        [0.92, 0.15],
        [0.92, 0.25],
        [1, 0.3],
        [1, 0.36],
        [0.95, 0.4],
        [0.84, 0.4],
        [0.8, 0.32],
        [0, 0.32],
      ],
      24,
      china,
    ),
    0,
    0,
    0,
  );
  put(g, cyl(0.83, 0.81, 0.045, 24, water), 0, 0.33, 0, false);
  put(
    g,
    turned(
      1,
      1,
      [
        [0, 0.34],
        [0.3, 0.34],
        [0.23, 0.44],
        [0.17, 0.45],
        [0.17, 0.61],
        [0.38, 0.7],
        [0.41, 0.81],
        [0.34, 0.81],
        [0.32, 0.76],
        [0, 0.76],
      ],
      16,
      china,
    ),
    0,
    0,
    0,
  );
  put(g, cyl(0.34, 0.34, 0.025, 16, water), 0, 0.783, 0, false);
  put(
    g,
    turned(
      1,
      1,
      [
        [0, 0.79],
        [0.18, 0.79],
        [0.08, 0.91],
        [0.145, 0.99],
        [0.115, 1.1],
        [0, 1.18],
      ],
      10,
      foam,
    ),
    0,
    0,
    0,
    false,
  );
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const path = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.27, 0.78, 0),
      new THREE.Vector3(0.58, 1.05, 0),
      new THREE.Vector3(0.68, 0.35, 0),
    );
    const stream = new THREE.Mesh(new THREE.TubeGeometry(path, 6, 0.042, 5), foam);
    put(g, stream, 0, 0, 0, false).rotation.y = -a;
    put(g, cyl(0.105, 0.145, 0.035, 10, foam), Math.cos(a) * 0.68, 0.37, Math.sin(a) * 0.68, false);
  }
  return g;
};
