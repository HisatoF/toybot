/**
 * ホバーの足回り（ホバークラフトの作り）。車輪の代わりに、空気でふくらんだ黒いゴムの裾で浮き、
 * 後ろの2つの送風機で進む。浮いて揺れる動きと風の演出は view.ts と fx-machines.ts。
 *
 * - 裾は車体の形に沿った角の丸い形（ふくらみは面取りで出す）。ひだを並べて、ゴムの袋に見せる
 * - 送風機は輪の中で羽根が回る（羽根だけを動かせる部品として返す）。後ろにかじの板
 * - ぜんまいの鍵は後ろの真ん中に付くので、送風機は左右に分けて鍵をよける
 */
import * as THREE from 'three';
import { INK, METAL, bake, box, chrome, cyl, mat, rbox } from './look';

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

/** 角の丸い板を寝かせる（厚み t、ふくらみ bevel）。底が y=0 */
function slab(len: number, wid: number, r: number, t: number, bevel: number, m: THREE.Material): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(roundRect(len - bevel * 2, wid - bevel * 2, Math.max(0.1, r - bevel)), {
    depth: t - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 5,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  return mesh;
}

/** 送風機1つ（軸は x。羽根は fan に入れて返す） */
function blower(R: number, rad: number, c2: string): { duct: THREE.Group; fan: THREE.Group } {
  const duct = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, rad * 0.2, 6, 14), mat(METAL, { rough: 0.45 }));
  ring.rotation.y = Math.PI / 2;
  ring.scale.z = 2.2;
  ring.castShadow = true;
  duct.add(ring);
  // 前の守りの棒（十字）と、後ろのかじの板（2色目）
  for (const a of [0, Math.PI / 2]) {
    const bar = box(0.03 * R, rad * 1.9, 0.03 * R, chrome());
    bar.rotation.x = a;
    bar.position.x = rad * 0.34;
    duct.add(bar);
  }
  const rudder = rbox(rad * 0.7, rad * 1.7, 0.04 * R, mat(c2, { rough: 0.4 }), 0.015 * R);
  rudder.position.x = -rad * 0.75;
  duct.add(rudder);
  const fan = new THREE.Group();
  fan.add(cyl(rad * 0.22, rad * 0.22, rad * 0.3, 8, chrome()).rotateZ(Math.PI / 2));
  for (let k = 0; k < 4; k++) {
    const blade = box(0.03 * R, rad * 0.78, rad * 0.34, mat('#E8E4DA', { rough: 0.4 }));
    blade.position.y = rad * 0.5;
    const arm = new THREE.Group();
    arm.rotation.x = (k / 4) * Math.PI * 2;
    blade.rotation.y = 0.5;
    arm.add(blade);
    fan.add(arm);
  }
  bake(fan, [], 0.4);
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
  const air = slab(SL - 0.2 * R, SW - 0.2 * R, rr, 0.05 * R, 0, mat('#8FD3E8', { emissive: '#2A6A80' }));
  air.position.set(x0, 0.02 * R, 0);
  air.castShadow = false;
  body.add(air);
  // ゴムの裾（ふくらんだ袋）と、上の縁の金属の輪、その上の台
  const skirt = slab(SL, SW, rr, 0.4 * R, 0.13 * R, mat(RUBBER, { rough: 0.85 }));
  skirt.position.set(x0, 0.07 * R, 0);
  body.add(skirt);
  const lip = slab(SL - 0.16 * R, SW - 0.16 * R, rr - 0.08 * R, 0.035 * R, 0, chrome());
  lip.position.set(x0, 0.46 * R, 0);
  lip.castShadow = false;
  body.add(lip);
  const top = slab(SL - 0.26 * R, SW - 0.26 * R, rr - 0.13 * R, 0.05 * R, 0, mat('#8A91AD', { rough: 0.5 }));
  top.position.set(x0, 0.49 * R, 0);
  top.castShadow = false;
  body.add(top);
  // 裾のひだ（まわりに並ぶ縦のすじ）
  const pts = roundRect(SL, SW, rr).getSpacedPoints(30);
  for (let k = 0; k < 30; k++) {
    const p = pts[k],
      q = pts[(k + 1) % 30];
    const rib = box(0.05 * R, 0.3 * R, 0.07 * R, mat(INK, { rough: 0.9 }));
    rib.castShadow = false;
    rib.position.set(x0 + p.x, 0.25 * R, -p.y);
    rib.rotation.y = Math.atan2(q.y - p.y, q.x - p.x);
    body.add(rib);
  }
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
