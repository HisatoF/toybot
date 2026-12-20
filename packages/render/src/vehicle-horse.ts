/** ホップナイトの胸像。駒を削り出すように、縦は首、横は額から鼻先までの断面をつなぐ。 */
import * as THREE from 'three';
import { INK, chamfer, chrome, cyl, mat, turned } from './look';

type Finish = THREE.Material;
type Ring = [height: number, center: number, radiusX: number, radiusZ: number];

/** 上下の輪の間で中心と縦横比を変える。横顔・正面ともに首のくびれと頬の丸みを残す。 */
function sculpt(m: Finish, rings: Ring[], sides = 12) {
  const mesh = turned(
    1,
    1,
    rings.map(([h, , , r]) => [r, h]),
    sides,
    m,
  );
  const p = mesh.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [, x, rx, rz] = rings[i % rings.length];
    p.setX(i, x + (rz ? (p.getX(i) * rx) / rz : 0));
  }
  mesh.geometry.computeVertexNormals();
  return mesh;
}

function cut(m: Finish, width: number, bevel: number, outline: [number, number][]) {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  s.closePath();
  return chamfer(s, width, m, bevel);
}

function stud(
  group: THREE.Group,
  side: number,
  m: Finish,
  x: number,
  y: number,
  z: number,
  radius: number,
  thickness: number,
  n = 10,
) {
  const pin = cyl(radius, radius, thickness, n, m);
  pin.position.set(x, y, side * z);
  pin.rotation.x = (side * Math.PI) / 2;
  group.add(pin);
  return pin;
}

/** くつわの革ひも。顔に沿って奥行きの違う留め具をつなぐ。 */
function strap(group: THREE.Group, m: Finish, width: number, a: THREE.Vector3, b: THREE.Vector3) {
  const strip = cyl(width, width, a.distanceTo(b), 6, m);
  strip.position.lerpVectors(a, b, 0.5);
  strip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  group.add(strip);
}

export function horse(R: number, paint: Finish, accent: Finish) {
  const bust = new THREE.Group(),
    head = new THREE.Group();
  bust.scale.setScalar(R);
  const ink = mat(INK, { rough: 0.65 }),
    leather = mat('#343849'),
    steel = chrome(),
    white = mat('#FFFCED', { rough: 0.3 });
  bust.add(
    sculpt(paint, [
      [0.095, -0.02, 0.52, 0.5],
      [0.17, -0.055, 0.51, 0.47],
      [0.36, -0.105, 0.445, 0.41],
      [0.59, -0.145, 0.4, 0.337],
      [0.84, -0.106, 0.392, 0.315],
      [1.08, -0.04, 0.32, 0.275],
      [1.23, 0, 0.16, 0.16],
      [1.24, 0, 0, 0],
    ]),
  );
  // 重ねた三枚のたてがみ。根元は首に埋め、斜め後ろへ流れる先を一段ずつずらす。
  for (let i = 0; i < 3; i++) {
    const lock = cut(accent, 0.23 - i * 0.018, 0.029, [
      [0.07, 0],
      [-0.282, -0.09],
      [-0.186, 0.101],
      [-0.08, 0.25],
      [0.12, 0.36],
      [0.29, 0.26],
    ]);
    lock.position.set(-0.49 + i * 0.058, 0.49 + i * 0.245, 0);
    lock.rotation.z = i * 0.145;
    bust.add(lock);
  }
  // ほおと鼻は一続き。頭を少し引き、馬上試合の構えにする。
  head.position.set(0.058, 1.07, 0);
  head.rotation.z = -0.42;
  bust.add(head);
  const profile = (m: Finish, rings: Ring[], n = 12) => head.add(sculpt(m, rings, n).rotateZ(-Math.PI / 2));
  profile(paint, [
    [-0.315, 0.02, 0, 0],
    [-0.26, 0.02, 0.18, 0.21],
    [-0.14, 0, 0.29, 0.295],
    [0.08, 0, 0.335, 0.35],
    [0.25, -0.009, 0.302, 0.316],
    [0.46, -0.011, 0.219, 0.24],
    [0.64, 0.018, 0.192, 0.218],
    [0.75, 0.025, 0.18, 0.2],
    [0.842, 0.02, 0.125, 0.16],
    [0.875, 0.02, 0, 0],
  ]);
  // 鼻革を左右のくつわに留める。銀の縁と帯は断面を共有させる。
  profile(ink, [
    [0.505, -0.003, 0.215, 0.236],
    [0.632, 0.018, 0.204, 0.233],
  ]);
  profile(accent, [
    [0.527, 0, 0.222, 0.244],
    [0.558, 0.006, 0.219, 0.244],
    [0.602, 0.012, 0.211, 0.243],
  ]);
  for (const s of [-1, 1]) {
    const ear = cut(paint, 0.116, 0.02, [
      [-0.06, 1.28],
      [-0.058, 1.43],
      [0.03, 1.565],
      [0.12, 1.4],
      [0.106, 1.26],
    ]);
    ear.position.z = s * 0.16;
    bust.add(ear);
    const inside = cut(ink, 0.018, 0.004, [
      [-0.016, 1.36],
      [0.029, 1.506],
      [0.074, 1.36],
    ]);
    inside.position.z = s * 0.22;
    bust.add(inside);
    const buckle = new THREE.Vector3(0.057, -0.121, s * 0.338);
    strap(head, leather, 0.027, buckle, new THREE.Vector3(-0.105, 0.23, s * 0.208));
    strap(head, leather, 0.024, buckle, new THREE.Vector3(0.547, -0.031, s * 0.225));
    stud(head, s, ink, 0.057, -0.121, 0.326, 0.103, 0.063);
    stud(head, s, steel, 0.057, -0.121, 0.364, 0.081, 0.031);
    stud(head, s, accent, 0.057, -0.121, 0.386, 0.044, 0.016, 6);
    // 目尻の黒い縁と白い照りは、機体札の縮小時にも残る大きさにする。
    const eye = new THREE.Group();
    eye.position.set(0.251, 0.077, s * 0.289);
    eye.rotation.set(-s * 0.26, s * 0.37, 0);
    head.add(eye);
    stud(eye, s, ink, 0, 0, 0.001, 0.109, 0.047, 12).scale.x = 1.12;
    stud(eye, s, white, 0, 0, 0.025, 0.084, 0.01, 12).scale.x = 1.13;
    stud(eye, s, ink, 0.019, -0.006, 0.032, 0.071, 0.009);
    stud(eye, s, white, 0.038, 0.023, 0.038, 0.019, 0.006, 7);
    const nose = stud(head, s, ink, 0.767, 0.008, 0.19, 0.047, 0.031, 8);
    nose.scale.z = 0.73;
    nose.rotateZ(-0.39);
  }
  return bust;
}
