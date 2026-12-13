import * as THREE from 'three';
import { expect, it } from 'vitest';
import { Fence } from './fence';
import { disposeTree } from './look';
import { fxMotion } from './motion';

const rule = { t: 15, ramp: 5, inset: 180 };

it('4本をまとめて描き、縮小する場の境界に定規の内面が合う', () => {
  const { group } = new Fence(undefined);
  expect(group.children).toHaveLength(0);
  const fence = new Fence(rule);
  expect(fence.group.children).toHaveLength(1);
  const bars = fence.group.children[0] as THREE.InstancedMesh;
  expect(bars.count).toBe(4);
  const model = new THREE.Box3().setFromBufferAttribute(
    bars.geometry.getAttribute('position') as THREE.BufferAttribute,
  );
  for (const [time, edge] of [
    [15, 300],
    [17.5, 210],
    [22, 120],
    [16, 264],
  ]) {
    fence.update(time);
    const extents = Array.from({ length: 4 }, (_, i) => {
      const matrix = new THREE.Matrix4();
      bars.getMatrixAt(i, matrix);
      return model.clone().applyMatrix4(matrix);
    });
    const [top, right, bottom, left] = extents;
    for (const face of [-top.max.z, right.min.x, bottom.min.z, -left.max.x]) expect(face).toBeCloseTo(edge);
    expect(right.min.z).toBeCloseTo(top.max.z);
    expect(bottom.min.z).toBeCloseTo(left.max.z);
  }
  for (const m of disposeTree(fence.group)) m.dispose();
});

it('巻き戻すと予告前の柵が消え、動きを減らす設定では予告中に跳ねない', () => {
  const fence = new Fence(rule);
  const bars = fence.group.children[0] as THREE.InstancedMesh;
  const previous = fxMotion.calm;
  try {
    fxMotion.calm = true;
    const height = (t: number) => {
      fence.update(t);
      expect(bars.visible).toBe(true);
      const m = new THREE.Matrix4();
      bars.getMatrixAt(0, m);
      return m.elements[13];
    };
    expect(height(13.5)).toBe(height(14));
    // 開始0.3秒後はまだ定規の奥が外柵の上。抜けてから床まで下りる。
    expect(height(15.3)).toBe(height(15));
    expect(height(16)).toBeLessThan(1);
    fence.update(12);
    expect(bars.visible).toBe(false);
  } finally {
    fxMotion.calm = previous;
    for (const m of disposeTree(fence.group)) m.dispose();
  }
});
