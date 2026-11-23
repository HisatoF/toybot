/**
 * 対戦場（床・壁・障害物）と光。子ども部屋の木の机に広げたプレイマットの上で遊んでいる見た目にする。
 * 場の外の机・柵は動かないので、同じ形はまとめて1回で描く（描画回数を抑える、ADR-095）。
 */
import * as THREE from 'three';
import type { Stage } from '@toybot/types';
import { ARENA, cyl, mat, rbox } from './look';

/** 部屋の空気の色（背景と霧）。机の端は霧に溶かして見せない */
export const ROOM = '#E8DCC6';
/** 柵の積み木の色（陣営の青緑・赤橙と、溜めの黄は避ける） */
const BLOCKS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];

export function buildArena(stage: Stage): THREE.Group {
  const g = new THREE.Group();
  const half = ARENA / 2;

  // 木の机（板の継ぎ目つき）
  const table = new THREE.Mesh(new THREE.PlaneGeometry(ARENA * 5, ARENA * 5), mat('#C9A27C', { rough: 0.7 }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -6;
  table.receiveShadow = true;
  g.add(table);
  const seams: number[] = [];
  for (let z = -ARENA * 2.5; z <= ARENA * 2.5; z += 90) seams.push(-ARENA * 2.5, -5.8, z, ARENA * 2.5, -5.8, z);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(seams, 3));
  g.add(
    new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: '#8A6444', transparent: true, opacity: 0.45 })),
  );

  // プレイマット（少し厚みのある布）
  const mat0 = rbox(ARENA + 40, 4, ARENA + 40, mat('#4E9E7E', { rough: 0.9 }), 1.5);
  mat0.position.y = -4;
  mat0.castShadow = false;
  mat0.receiveShadow = true;
  g.add(mat0);

  // マットの印刷: マス目・外枠・真ん中の円
  const lines: number[] = [];
  const seg = (x1: number, z1: number, x2: number, z2: number) => lines.push(x1, 0.2, z1, x2, 0.2, z2);
  for (let v = 60; v < ARENA; v += 60) {
    seg(v - half, -half, v - half, half);
    seg(-half, v - half, half, v - half);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.1 })));
  const ink = new THREE.MeshBasicMaterial({ color: '#F4EEDC', transparent: true, opacity: 0.55 });
  const frame = new THREE.Mesh(new THREE.RingGeometry(half * 1.385, half * 1.41, 4, 1, Math.PI / 4), ink);
  frame.rotation.x = -Math.PI / 2;
  frame.position.y = 0.25;
  g.add(frame);
  // 真ん中の円は、真ん中に障害物があるステージでは描かない
  if (!stage.obs.some(([x, y, r]) => Math.hypot(x - half, y - half) < r + 60)) {
    const circle = new THREE.Mesh(new THREE.RingGeometry(52, 58, 40), ink);
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.25;
    g.add(circle);
  }

  // 柵: 色とりどりの積み木を並べる（1回で描く）
  const unit = 40;
  const n = Math.ceil((ARENA + 24) / unit);
  const blockGeo = rbox(unit - 2, 16, 12, mat('#FFFFFF'), 2.5).geometry;
  const fence = new THREE.InstancedMesh(blockGeo, mat('#FFFFFF', { rough: 0.4 }), n * 4);
  fence.castShadow = true;
  fence.receiveShadow = true;
  const o = new THREE.Object3D();
  const color = new THREE.Color();
  let k = 0;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++) {
      const t = -((n - 1) * unit) / 2 + i * unit;
      const edge = half + 8;
      o.position.set(side < 2 ? t : (side === 2 ? -1 : 1) * edge, 2, side < 2 ? (side === 0 ? -1 : 1) * edge : t);
      o.rotation.y = side < 2 ? 0 : Math.PI / 2;
      o.updateMatrix();
      fence.setMatrixAt(k, o.matrix);
      fence.setColorAt(k, color.set(BLOCKS[(i + side * 2) % BLOCKS.length]));
      k++;
    }
  g.add(fence);

  // 障害物 [x, y, 半径]: 積み木の円柱（木目の色＋上面の面取り＋色の帯）
  const wood = mat('#C98F55', { rough: 0.6 });
  const woodTop = mat('#EBCB95', { rough: 0.6 });
  for (const [x, y, r] of stage.obs) {
    const h = Math.max(22, r * 0.7);
    const c = cyl(r, r, h - 3, 14, wood);
    c.position.set(x - half, (h - 3) / 2, y - half);
    c.receiveShadow = true;
    g.add(c);
    const t = cyl(r * 0.9, r, 3, 14, woodTop);
    t.position.set(x - half, h - 1.5, y - half);
    t.receiveShadow = true;
    g.add(t);
    const band = cyl(r + 0.6, r + 0.6, Math.min(7, h * 0.2), 14, mat(BLOCKS[Math.round(x + y) % BLOCKS.length]));
    band.position.set(x - half, h * 0.55, y - half);
    band.castShadow = false;
    g.add(band);
  }
  return g;
}

/** 光: 空の明るさ＋上から斜めの日差し1つ（影はこれだけ。Deck の負荷を抑える） */
export function buildLights(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight('#FFF6E8', '#6A7F6E', 1.35));
  const sun = new THREE.DirectionalLight('#FFF1DA', 2.4);
  sun.position.set(-180, 420, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 3;
  const c = sun.shadow.camera;
  c.left = -360;
  c.right = 360;
  c.top = 360;
  c.bottom = -360;
  c.near = 50;
  c.far = 900;
  sun.shadow.bias = -0.002;
  sun.shadow.normalBias = 0.6;
  g.add(sun);
  return g;
}
