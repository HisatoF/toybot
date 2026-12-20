import { afterEach, expect, it, vi } from 'vitest';
import { FireField } from './fx-fire';
import { fxMotion } from './motion';

afterEach(() => {
  fxMotion.calm = false;
});

it('同じ持ち主・同じ半径で続く円だけ縁をつなぎ、敵の範囲と最後の半秒の薄れ方を保つ', () => {
  const field = new FireField();
  const rows = [
    [250, 310, 0, 0.25, 20],
    [290, 310, 1, 2, 20],
    [280, 310, 0, 1, 20],
    [290, 310, 0, 1, 30],
    [480, 310, 0, 1, 30],
  ];
  field.draw(rows, 2);
  const { spot, joins } = field.mesh.geometry.attributes;
  expect(Array.from(spot.array.slice(0, 8))).toEqual([-50, 10, 20, 0.5, -10, 10, 20, -1]);
  expect(Array.from(joins.array.slice(0, 12))).toEqual([4, 4, 1.5, 0, 4, 4, 4, 4, -1.5, -0, 4, 4]);
  expect(Array.from(joins.array.slice(12, 20))).toEqual(Array(8).fill(4));
  field.draw(undefined, 3);
  expect(field.mesh.visible).toBe(false);
  expect(field.mesh.geometry.instanceCount).toBe(0);
  field.draw(rows.slice(2), 0);
  expect(joins.getX(0)).toBe(4);
});

it('火が増えても全地点を一つのメッシュで描き、広げた領域を巻き戻しでも使う', () => {
  const field = new FireField(),
    mesh = field.mesh;
  const dispose = vi.spyOn(mesh.geometry, 'dispose');
  const rows = Array.from({ length: 80 }, (_, i) => [i * 6, 300, 0, 1, 15]);
  field.draw(rows, 5.25);
  expect(dispose).toHaveBeenCalledOnce();
  const g = mesh.geometry;
  expect(g.instanceCount).toBe(80);
  expect(mesh.material.forceSinglePass).toBe(true);
  expect(mesh.material.uniforms.time.value).toBe(5.25);
  fxMotion.calm = true;
  field.draw(rows.slice(0, 2), 3);
  expect(mesh.geometry).toBe(g);
  expect(g.instanceCount).toBe(2);
  expect(mesh.material.uniforms.time.value).toBe(0);
  expect(mesh.material.uniforms.motion.value).toBe(0);
});
