/**
 * 対戦場（床・壁・障害物）と光。おもちゃのプレイマットの上で遊んでいる見た目にする。
 */
import * as THREE from 'three';
import type { Stage } from '@toybot/types';
import { ARENA, box, cyl, mat } from './look';

export function buildArena(stage: Stage): THREE.Group {
  const g = new THREE.Group();
  const half = ARENA / 2;

  // 机（場の外）とマット
  const table = new THREE.Mesh(new THREE.PlaneGeometry(ARENA * 4, ARENA * 4), mat('#2E5D4B', { rough: 0.9 }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -6;
  table.receiveShadow = true;
  g.add(table);
  const mat0 = box(ARENA, 6, ARENA, mat('#3B7A61', { rough: 0.85 }));
  mat0.position.y = -3;
  mat0.castShadow = false;
  mat0.receiveShadow = true;
  g.add(mat0);

  // マス目（60ごと）
  const lines: number[] = [];
  for (let v = 60; v < ARENA; v += 60) {
    lines.push(v - half, 0.2, -half, v - half, 0.2, half, -half, 0.2, v - half, half, 0.2, v - half);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  g.add(
    new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.08 })),
  );

  // 縁（おもちゃのブロックの柵）
  const rim = mat('#2A4A3D');
  for (const s of [-1, 1]) {
    const a = box(ARENA + 16, 14, 8, rim);
    a.position.set(0, 1, s * (half + 4));
    g.add(a);
    const b = box(8, 14, ARENA + 16, rim);
    b.position.set(s * (half + 4), 1, 0);
    g.add(b);
  }

  // 障害物 [x, y, 半径]: 積み木の円柱
  const wood = mat('#C9A66B', { rough: 0.7 });
  const woodTop = mat('#E0C08A', { rough: 0.7 });
  for (const [x, y, r] of stage.obs) {
    const h = Math.max(14, r * 0.45);
    const c = cyl(r, r, h, 10, wood);
    c.position.set(x - half, h / 2, y - half);
    c.receiveShadow = true;
    g.add(c);
    const t = cyl(r * 0.92, r, 3, 10, woodTop);
    t.position.set(x - half, h + 1.5, y - half);
    g.add(t);
  }
  return g;
}

/** 光: 空の明るさ＋上から斜めの日差し1つ（影はこれだけ。Deck の負荷を抑える） */
export function buildLights(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight('#EAF2FF', '#3B5A4A', 1.6));
  const sun = new THREE.DirectionalLight('#FFF4E0', 2.2);
  sun.position.set(-180, 420, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const c = sun.shadow.camera;
  c.left = -340;
  c.right = 340;
  c.top = 340;
  c.bottom = -340;
  c.near = 50;
  c.far = 900;
  sun.shadow.bias = -0.002;
  g.add(sun);
  return g;
}
