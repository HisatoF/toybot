/**
 * ホバーの足回り（ホバークラフトの作り）。車輪の代わりに、空気でふくらんだ黒いゴムの裾で浮き、
 * 後ろの2つの送風機で進む。浮いて揺れる動きと風の演出は view.ts と fx-machines.ts。
 *
 * - 裾は車体の形に沿った角の丸い形。ゴムの袋自体にひだとふくらみを付ける
 * - 送風機は輪の中で羽根が回る（羽根だけを動かせる部品として返す）。後ろにかじの板
 * - ぜんまいの鍵は後ろの真ん中に付くので、送風機は左右に分けて鍵をよける
 */
import * as THREE from 'three';
import { INK, METAL, bake, box, chamfer, chrome, cyl, mat, rbox, turned } from './look';

const RUBBER = '#262A38';

/** 角の丸い四角（x が前後、y が左右）。中心が原点 */
function roundRect(len: number, wid: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hx = len / 2 - r,
    hy = wid / 2 - r;
  s.absarc(hx, hy, r, 0, Math.PI / 2, false);
  s.absarc(-hx, hy, r, Math.PI / 2, Math.PI, false);
  s.absarc(-hx, -hy, r, Math.PI, Math.PI * 1.5, false);
  s.absarc(hx, -hy, r, Math.PI * 1.5, Math.PI * 2, false);
  s.closePath();
  return s;
}

/** 角の丸い板を寝かせる。底が y=0 */
function slab(len: number, wid: number, r: number, t: number, m: THREE.Material): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(roundRect(len, wid, r), {
    depth: t,
    bevelEnabled: false,
    curveSegments: 3,
  });
  g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, m);
}

/** 裾の外周を上下に延ばす。2点に1点を内側へ絞り、縫い目から次の縫い目までを1つのふくらみにする。 */
function airBag(len: number, wid: number, rr: number, R: number): THREE.Mesh {
  const n = 40;
  const edge = roundRect(len, wid, rr).getSpacedPoints(n);
  const points: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = edge[i];
    const t = edge[i + 1]
      .clone()
      .sub(edge[(i + n - 1) % n])
      .normalize();
    const seam = i % 2 === 0 ? 0.055 : 0;
    const section = [
      [0, 0.125],
      [0.105, 0.015 + seam],
      [0.24, seam],
      [0.335, 0.035 + seam],
      [0.4, 0.11],
    ];
    for (const [y, inset] of section) points.push(p.x - t.y * inset * R, y * R, -p.y - t.x * inset * R);
    for (let k = 0; k < section.length - 1; k++) {
      const a = i * section.length + k;
      const b = ((i + 1) % n) * section.length + k;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const bag = new THREE.Mesh(geo, mat(RUBBER, { rough: 0.85 }));
  bag.castShadow = true;
  return bag;
}

/** 送風機1つ（軸は x。羽根は fan に入れて返す） */
function blower(R: number, rad: number, c2: string): { duct: THREE.Group; fan: THREE.Group } {
  const duct = new THREE.Group();
  // 角を落とした胴、奥が暗い筒、前縁に塗りの2色目の帯。
  const ring = (m: THREE.Material, ...section: [number, number][]) =>
    duct.add(turned(rad, rad, section, 14, m).rotateZ(-Math.PI / 2));
  ring(mat(METAL), [0.97, -0.44], [1.17, -0.3], [1.17, 0.14]);
  ring(mat(c2), [1.17, 0.14], [1.17, 0.3], [0.97, 0.44]);
  ring(mat(INK), [0.97, 0.44], [0.86, 0.36], [0.86, -0.36], [0.97, -0.44]);
  // 前の守りの棒（十字）と、後ろのかじの板（2色目）
  for (const a of [0, Math.PI / 2]) {
    const bar = box(0.03 * R, rad * 1.9, 0.03 * R, chrome());
    bar.rotation.x = a;
    bar.position.x = rad * 0.34;
    duct.add(bar);
  }
  const vane = new THREE.Shape();
  vane.moveTo(-0.4 * rad, -0.82 * rad);
  vane.lineTo(0.32 * rad, -0.82 * rad);
  vane.lineTo(0.32 * rad, 0.9 * rad);
  vane.lineTo(-0.12 * rad, 0.9 * rad);
  vane.closePath();
  const rudder = chamfer(vane, 0.04 * R, mat(c2), 0.012 * R);
  rudder.position.x = -rad * 0.65;
  duct.add(rudder);
  const fan = new THREE.Group();
  fan.add(cyl(rad * 0.22, rad * 0.22, rad * 0.4, 8, mat('#B4BED0')).rotateZ(Math.PI / 2));
  const cap = cyl(rad * 0.1, rad * 0.14, rad * 0.08, 6, mat(INK)).rotateZ(-Math.PI / 2);
  cap.position.x = rad * 0.23;
  fan.add(cap);
  // 羽根の先を広げて後ろへ流す。傾けた状態でも、羽根先は筒の内側に収まる。
  const outline = new THREE.Shape();
  outline.moveTo(-0.08 * rad, 0.12 * rad);
  outline.lineTo(0.08 * rad, 0.12 * rad);
  outline.lineTo(0.32 * rad, 0.71 * rad);
  outline.lineTo(-0.08 * rad, 0.8 * rad);
  outline.closePath();
  for (let k = 0; k < 4; k++) {
    const geo = new THREE.ExtrudeGeometry(outline, { depth: rad * 0.08, bevelEnabled: false });
    geo.translate(0, 0, -rad * 0.04);
    const blade = new THREE.Mesh(geo, mat('#F1EDE2'));
    blade.rotation.set((k / 4) * Math.PI * 2, Math.PI / 2 + 0.45, 0);
    fan.add(blade);
  }
  bake(fan, { oneRough: 0.4 });
  duct.add(fan);
  return { duct, fan };
}

/**
 * ホバーの裾と送風機を body に付ける。len・wid は車体の長さと幅、x0 は車体の前後のずれ、
 * deck は車体の上の面の高さ、rear は車体の後ろの端。返り値は回す羽根
 */
export function buildHover(
  body: THREE.Group,
  R: number,
  len: number,
  wid: number,
  x0: number,
  deck: number,
  rear: number,
  c2: string,
): THREE.Object3D[] {
  const SL = len + 0.56 * R,
    SW = wid + 0.62 * R,
    rr = Math.min(SL, SW) * 0.34;
  // 下から漏れる空気の光（裾より少し小さい板）
  const air = slab(SL - 0.2 * R, SW - 0.2 * R, rr - 0.1 * R, 0.05 * R, mat('#8FD3E8', { emissive: '#2A6A80' }));
  air.position.set(x0, 0.02 * R, 0);
  air.castShadow = false;
  body.add(air);
  // ゴムの裾（ふくらんだ袋）と、上の縁の金属の輪、その上の台
  const skirt = airBag(SL, SW, rr, R);
  skirt.position.set(x0, 0.07 * R, 0);
  body.add(skirt);
  const lip = slab(SL - 0.16 * R, SW - 0.16 * R, rr - 0.08 * R, 0.035 * R, chrome());
  lip.position.set(x0, 0.46 * R, 0);
  lip.castShadow = false;
  body.add(lip);
  const top = slab(SL - 0.26 * R, SW - 0.26 * R, rr - 0.13 * R, 0.05 * R, mat('#8A91AD', { rough: 0.5 }));
  top.position.set(x0, 0.49 * R, 0);
  top.castShadow = false;
  body.add(top);
  // 後ろの送風機（左右に1つずつ。台から柱で持ち上げる）
  const fans: THREE.Object3D[] = [];
  const rad = Math.min(0.36 * R, wid * 0.24),
    fz = wid * 0.5 - rad * 0.55,
    fx = rear - 0.16 * R,
    fy = Math.max(deck + 0.06 * R, 0.54 * R + rad * 1.2);
  for (const s of [-1, 1]) {
    const { duct, fan } = blower(R, rad, c2);
    duct.position.set(fx, fy, s * fz);
    body.add(duct);
    const post = rbox(0.14 * R, fy - rad - 0.5 * R, 0.1 * R, mat(METAL, { rough: 0.5 }), 0.03 * R);
    post.position.set(fx, (fy - rad + 0.52 * R) / 2, s * fz);
    body.add(post);
    fans.push(fan);
  }
  return fans;
}
