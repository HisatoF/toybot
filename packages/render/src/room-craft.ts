/** マットの右の、小さな工作台。色の付いた台紙の上にステージごとの工作を置く。 */
import * as THREE from 'three';
import { INK, box, cyl, mat, rbox, turned } from './look';

const PAPER = '#F8EED8';
const WOOD = '#E5C188';

/** 上向きに貼る星の印。コインや表紙の箔押しにも使う。 */
export function star(r: number, color: string): THREE.Mesh {
  const shape = new THREE.Shape();
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5 + Math.PI / 2,
      reach = j % 2 ? r * 0.47 : r;
    if (j) shape.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
    else shape.moveTo(0, r);
  }
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat(color));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function at(g: THREE.Group, m: THREE.Object3D, x: number, y: number, z: number) {
  m.position.set(x, y, z);
  g.add(m);
}

/** フェルトの花飾り。葉と花びらを板に沿わせ、真ん中に木のボタンを置く。 */
function daisy(r: number, color: string): THREE.Group {
  const g = new THREE.Group();
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    const petal = cyl(r * 0.34, r * 0.34, 3, 8, mat(color, { rough: 0.86 }));
    petal.scale.x = 1.44;
    petal.rotation.y = a;
    at(g, petal, Math.cos(a) * r * 0.56, 2, -Math.sin(a) * r * 0.56);
  }
  at(g, cyl(r * 0.34, r * 0.38, 4, 10, mat(WOOD)), 0, 4.2, 0);
  for (const side of [-1, 1]) at(g, cyl(r * 0.07, r * 0.07, 0.4, 6, mat('#91583E')), side * r * 0.14, 6.25, 0);
  return g;
}

/** 工場の組み立て用歯車。台紙の色が穴から透ける。 */
function cog(r: number, color: string, n: number): THREE.Group {
  const g = new THREE.Group(),
    paint = mat(color);
  const ring = turned(
    r,
    1,
    [
      [0.29, 0],
      [0.8, 0],
      [0.8, 6],
      [0.29, 6],
      [0.29, 0],
    ],
    n * 2,
    paint,
  );
  at(g, ring, 0, 0.25, 0);
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI * 2) / n;
    const tooth = box(r * 0.3, 5.8, (r * 2.6) / n, paint);
    tooth.rotation.y = a;
    at(g, tooth, Math.cos(a) * r * 0.87, 3.25, -Math.sin(a) * r * 0.87);
  }
  at(
    g,
    turned(
      r,
      1,
      [
        [0.29, 6],
        [0.42, 6],
        [0.4, 7],
        [0.29, 7],
        [0.29, 6],
      ],
      12,
      mat(WOOD),
    ),
    0,
    0.25,
    0,
  );
  return g;
}

/** 先を削った色鉛筆を、長さと向きを少しずつ変えてケースに並べる。 */
function coloredPencils(g: THREE.Group): void {
  const colors = ['#B9495B', '#F48653', '#59A354', '#427FC4', '#9160A8'];
  colors.forEach((color, i) => {
    const pencil = new THREE.Group();
    const axis = mat(color);
    const len = 74 + (i % 3) * 8;
    at(pencil, cyl(5.9, 5.9, len, 6, axis), 0, len / 2, 0);
    at(pencil, cyl(2.1, 5.9, 13, 6, mat(WOOD)), 0, len + 6.5, 0);
    at(pencil, cyl(0.5, 2.1, 5, 6, axis), 0, len + 15.5, 0);
    at(pencil, cyl(6.1, 6.1, 3, 6, mat(PAPER)), 0, 9, 0);
    pencil.rotation.x = -Math.PI / 2;
    at(g, pencil, (i - 2) * 14, 6, 53);
  });
}

/** 町の木製の機関車。屋根と煙突、前後の連結板、色の違う小さな車輪。 */
function train(g: THREE.Group): void {
  const cab = mat('#BA4749'),
    base = mat('#295281');
  at(g, rbox(36, 7, 92, base, 2.5), 0, 11, 0);
  at(g, rbox(37, 26, 34, cab, 3), 0, 26, -22);
  at(g, rbox(44, 6, 42, base, 2), 0, 40, -22);
  const barrel = cyl(15, 15, 46, 12, mat('#488B69'));
  barrel.rotation.x = Math.PI / 2;
  at(g, barrel, 0, 24, 17);
  at(g, cyl(9, 6, 15, 10, mat(INK)), 0, 42, 25);
  at(g, cyl(5, 5, 1, 8, mat('#5A6175')), 0, 49.5, 25);
  for (const side of [-1, 1]) {
    for (const z of [-24, 22]) {
      const wheel = cyl(10, 10, 5, 10, cab);
      wheel.rotation.z = Math.PI / 2;
      at(g, wheel, side * 20, 10, z);
      const axle = cyl(4, 4, 1, 8, mat(WOOD));
      axle.rotation.z = Math.PI / 2;
      at(g, axle, side * 23, 10, z);
    }
    at(g, box(1, 11, 15, mat('#ABD8E2')), side * 18.6, 28, -20);
  }
}

/** 机のはしに置いた紙飛行機。折り線で 4 面に分ける。 */
function glider(g: THREE.Group): void {
  const tip = [0, 4, -54];
  for (const side of [-1, 1]) {
    const fold = [side * 4, 14, 50],
      tail = [0, 0.5, 48];
    for (const outer of [false, true]) {
      const a = outer ? fold : tail,
        b = outer ? [side * 38, 18, 44] : fold;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([...tip, ...(side > 0 ? a : b), ...(side > 0 ? b : a)], 3),
      );
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat(outer ? PAPER : '#B2CDDE', { rough: 0.9 }));
      g.add(m);
    }
  }
}

/** 広場のメダル。二股のリボンと、星形の金の箔押し。 */
function rosette(g: THREE.Group): void {
  for (const side of [-1, 1]) {
    const tail = box(18, 1.5, 56, mat('#AF394C'));
    tail.rotation.y = side * 0.31;
    at(g, tail, 1.2 * side * 10, 1.2, 21);
  }
  at(g, cyl(32, 32, 4, 16, mat('#CD5155')), 0, 4, -16);
  at(g, cyl(25, 26, 3, 16, mat(PAPER)), 0, 7.5, -16);
  at(g, cyl(22, 22, 1, 16, mat('#2F5593')), 0, 9.5, -16);
  at(g, star(18, '#F5D18A'), 0, 10.25, -16);
}

export function craft(key: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  at(g, rbox(88, 2.6, 126, mat(accent, { rough: 0.8 }), 1.2), 0, 1.3, 0);
  at(g, box(81, 0.8, 119, mat(key === 'desk' || key === 'blocks' ? '#87A4BE' : '#E4DAC3', { rough: 0.85 })), 0, 2.8, 0);
  const model = new THREE.Group();
  at(g, model, 0, 3.2, 0);
  switch (key) {
    case 'blocks':
      at(model, daisy(28, PAPER), -9, 0, -24);
      at(model, daisy(22, '#ED94AE'), 13, 0, 22);
      at(model, daisy(12, PAPER), -21, 0, 40);
      break;
    case 'corridor':
      coloredPencils(model);
      break;
    case 'factory':
      at(model, cog(30, '#517492', 10), -5, 0, -23);
      at(model, cog(20, '#C6583B', 8), 13, 0, 25);
      at(model, cog(13, '#598669', 6), -23, 0, 38);
      break;
    case 'town':
      train(model);
      break;
    case 'desk':
      glider(model);
      break;
    default:
      rosette(model);
  }
  return g;
}
