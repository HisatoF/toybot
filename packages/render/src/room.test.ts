import * as THREE from 'three';
import { expect, it } from 'vitest';
import { Crowd } from './crowd';
import { bake, disposeTree } from './look';
import { fxMotion } from './motion';
import { buildRoom, DESK_Y } from './room';

it('各机の小物はマットと着地場所を空け、手前を低く保ち、少ない描画回数でまとめる', () => {
  for (const key of ['open', 'blocks', 'corridor', 'factory', 'town', 'desk']) {
    const g = bake(buildRoom(key), { lean: true });
    let edge = Infinity,
      height = -Infinity,
      meshes = 0;
    g.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      meshes++;
      if (o.material.transparent) return;
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = Math.abs(p.getX(i)),
          z = p.getZ(i);
        edge = Math.min(edge, Math.max(x, Math.abs(z)));
        if (x < 320 && z > 320) height = Math.max(height, p.getY(i));
      }
    });
    expect(meshes, key).toBeLessThanOrEqual(9);
    expect(edge, key).toBeGreaterThan(key === 'desk' ? 400 : 320);
    expect(height - DESK_Y, key).toBeLessThan(14);
    for (const material of disposeTree(g)) material.dispose();
  }
});

it('観客の形は共通、座席と動きは試合ごと。巻き戻しと動きを減らす設定に従う', () => {
  const a = new Crowd(),
    b = new Crowd(-44);
  const prior = fxMotion.calm;
  try {
    const layers = (crowd: Crowd) =>
      crowd.group.children.filter((o): o is THREE.InstancedMesh => o instanceof THREE.InstancedMesh);
    const left = layers(a),
      right = layers(b);
    // 人形の 2 層と、足もとの影
    expect(left).toHaveLength(3);
    for (const [i, layer] of left.slice(0, 2).entries()) {
      expect(layer.geometry).toBe(right[i].geometry);
      expect(layer.instanceMatrix).not.toBe(right[i].instanceMatrix);
    }
    const seat = new THREE.Matrix4();
    for (let i = 0; i < right[0].count; i++) {
      right[0].getMatrixAt(i, seat);
      expect(Math.max(Math.abs(seat.elements[12]), Math.abs(seat.elements[14]))).toBeGreaterThan(400);
    }
    fxMotion.calm = false;
    a.update(2, 1);
    const jumping = left[0].instanceMatrix.array.slice();
    a.update(3, 0);
    expect(left[0].instanceMatrix.array).not.toEqual(jumping);
    a.update(2, 1);
    expect(left[1].instanceMatrix.array).toEqual(jumping);
    fxMotion.calm = true;
    a.update(2, 1);
    const still = left[0].instanceMatrix.array.slice();
    a.update(3, 0);
    expect(left[0].instanceMatrix.array).toEqual(still);
  } finally {
    fxMotion.calm = prior;
    for (const crowd of [a, b]) for (const m of disposeTree(crowd.group)) m.dispose();
  }
});
