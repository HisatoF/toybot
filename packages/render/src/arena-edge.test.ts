import * as THREE from 'three';
import { expect, it } from 'vitest';
import type { EdgeSide } from '@toybot/types';
import { buildEdge } from './arena-edge';
import { ARENA, bake } from './look';

const half = ARENA / 2;
const sides: EdgeSide[] = ['bottom', 'right', 'top', 'left'];

/** 外周を机と同じ要領で焼き、各辺に立っている形の高さと、場に最も近い頂点を調べる。 */
function inspect(edge: THREE.Group) {
  const g = bake(edge, { lean: true });
  const heights: Record<EdgeSide, number> = { top: 0, bottom: 0, left: 0, right: 0 };
  const p = new THREE.Vector3();
  let nearest = Infinity,
    rows = 0;
  for (const child of g.children) {
    const m = child as THREE.Mesh;
    const pos = m.geometry.getAttribute('position');
    const matrix = new THREE.Matrix4();
    const count = m instanceof THREE.InstancedMesh ? m.count : 1;
    if (m instanceof THREE.InstancedMesh) rows++;
    for (let k = 0; k < count; k++) {
      if (m instanceof THREE.InstancedMesh) m.getMatrixAt(k, matrix);
      for (let j = 0; j < pos.count; j++) {
        p.fromBufferAttribute(pos, j).applyMatrix4(matrix);
        const dx = Math.abs(p.x),
          dz = Math.abs(p.z);
        nearest = Math.min(nearest, Math.max(dx, dz));
        const side = dx > dz ? (p.x > 0 ? 'right' : 'left') : p.z > 0 ? 'bottom' : 'top';
        heights[side] = Math.max(heights[side], p.y);
      }
    }
  }
  return { rows, nearest, heights };
}

it.each(['open', 'blocks', 'corridor', 'factory', 'town', 'unknown'])(
  '%s の繰り返しは4辺まとめて1回。高さを抑え、場の中には出ない',
  (key) => {
    const { rows, nearest, heights } = inspect(buildEdge({ name: key, obs: [] }, key));
    expect(rows).toBe(1);
    expect(nearest).toBeGreaterThanOrEqual(half);
    for (const side of sides) {
      expect(heights[side]).toBeGreaterThan(0);
      expect(heights[side]).toBeLessThan(22);
    }
  },
);

it('場外の箱の飾りは側面だけ。指定した辺だけにガードレールが立つ', () => {
  const options: EdgeSide[][] = [[], ['left', 'right'], ['top'], ['left', 'bottom']];
  for (const rails of options) {
    const { nearest, heights } = inspect(buildEdge({ name: '箱', obs: [], fall: 50, rails }, 'desk'));
    expect(nearest).toBeGreaterThanOrEqual(half);
    expect(sides.filter((side) => heights[side] > 0).sort()).toEqual([...rails].sort());
  }
});
