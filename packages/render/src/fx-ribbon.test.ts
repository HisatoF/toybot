import * as THREE from 'three';
import { expect, it } from 'vitest';
import { CRIT, READ } from './fx-event';
import { Ribbons } from './fx-ribbon';

it('帯は反射を挟んでも断面が連続し、次のフレームに頂点を持ち越さない', () => {
  const batch = new Ribbons(),
    q = new THREE.Quaternion();
  const g = batch.mesh.geometry;
  batch.begin(q);
  batch.segment(300, 300, 0, 310, 300, 0, 2, READ, 0.4);
  batch.segment(300, 300, 1, 310, 300, 1, 1, CRIT, 0.5);
  batch.segment(310, 300, 0, 320, 300, 7, 4, READ, 0.8);
  batch.segment(310, 300, 0, 310, 300, 0, 1, READ, 1);
  batch.end();
  expect(g.drawRange.count).toBe(18);
  for (const key of ['position', 'color']) {
    const a = g.getAttribute(key);
    const pair = (i: number) => Array.from(a.array.slice(i * a.itemSize, (i + 2) * a.itemSize));
    expect(pair(2)).toEqual(pair(8));
    expect(a.array.every(Number.isFinite)).toBe(true);
  }
  batch.begin(q);
  batch.end();
  expect(batch.mesh.visible).toBe(false);
  expect(g.drawRange.count).toBe(0);
});
