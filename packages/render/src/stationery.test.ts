import * as THREE from 'three';
import { expect, it } from 'vitest';
import { bake } from './look';
import { OBSTACLE_LOOKS, obstacle } from './stationery';

// 回転や面取りのある形では外接箱の角が円の外に出るため、実際の頂点で測る。
it.each(Object.keys(OBSTACLE_LOOKS))('%s が床に接し、当たりの円と高さ 2r に収まる', (name) => {
  for (const [r, i] of [
    [16, 1],
    [45, 2],
  ]) {
    const root = obstacle(name, 0, 0, r, i);
    root.updateMatrixWorld(true);
    let bottom = Infinity,
      top = -Infinity,
      radius = 0;
    const p = new THREE.Vector3();
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const pos = o.geometry.getAttribute('position');
      for (let n = 0; n < pos.count; n++) {
        p.fromBufferAttribute(pos, n).applyMatrix4(o.matrixWorld);
        bottom = Math.min(bottom, p.y);
        top = Math.max(top, p.y);
        radius = Math.max(radius, Math.hypot(p.x, p.z));
      }
    });
    expect(bottom).toBeGreaterThanOrEqual(-0.0001);
    expect(bottom).toBeLessThan(r * 0.01);
    expect(top).toBeLessThanOrEqual(2 * r + 0.0001);
    expect(radius).toBeGreaterThan(r * 0.86);
    expect(radius).toBeLessThanOrEqual(r + 0.0001);
  }
});

it.each([
  ['tape', 0, 0, 0.78],
  ['palette', -0.52, -0.387, 0],
] as const)('%s の穴から床が見え、穴の脇には厚みがある', (name, x, z, edge) => {
  const root = obstacle(name, 0, 0, 1, 0);
  root.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 2, z), new THREE.Vector3(0, -1, 0));
  expect(ray.intersectObject(root)).toHaveLength(0);
  ray.ray.origin.x = edge;
  expect(ray.intersectObject(root).length).toBeGreaterThan(0);
});

it.each([
  ['house', 6],
  ['tower', 7],
  ['car', 3],
  ['eraser', 3],
] as const)('%s で段を保ち、結合後の描画回数が増えない', (name, limit) => {
  const root = obstacle(name, 0, 0, 30, 1);
  const layered = name === 'house' || name === 'tower';
  if (layered) {
    expect(root.userData.layered).toBe(true);
    expect(root.children).toHaveLength(4);
  }
  for (const part of layered ? root.children : [root]) {
    if (!(part instanceof THREE.Group)) throw new Error('独立した段が必要');
    bake(part, { preserveMaterial: true });
  }
  let draws = 0;
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) draws++;
  });
  expect(draws).toBeGreaterThanOrEqual(layered ? 4 : 1);
  expect(draws).toBeLessThanOrEqual(limit);
});
