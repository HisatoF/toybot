import * as THREE from 'three';
import { expect, it } from 'vitest';
import { bake, box, cyl, mat, turnedSurface } from './look';

it('法線を省いた形も三角形の順・色・位置が変わらず、影を受ける部分は法線を残す', () => {
  const group = new THREE.Group();
  const a = box(2, 3, 4, mat('#336699'));
  a.position.set(-0.2, 0.35, 0.1);
  a.rotation.z = 0.32;
  const b = cyl(0.4, 0.6, 2, 9, mat('#CB6B30'));
  b.receiveShadow = true;
  group.add(a, b);
  const full = bake(group.clone());
  const lean = bake(group, { lean: true });
  for (const [i, child] of lean.children.entries()) {
    const actual = (child as THREE.Mesh).geometry.toNonIndexed().attributes;
    const prev = (full.children[i] as THREE.Mesh).geometry.toNonIndexed().attributes;
    expect(actual.position.array).toEqual(prev.position.array);
    expect(actual.color.array).toEqual(prev.color.array);
    expect(!!actual.normal).toBe((child as THREE.Mesh).receiveShadow);
  }
});

it('結合した頂点は位置・法線・色が同じ時だけ共有し、面を元の順で復元できる', () => {
  const red = mat('#ff0000'),
    blue = mat('#0000ff');
  const g = new THREE.Group();
  // 同じ場所の箱を重ね、角の法線や別の箱の色を取り違えないか調べる。
  g.add(box(2, 2, 2, red), box(2, 2, 2, blue));
  const geo = (bake(g).children[0] as THREE.Mesh).geometry;
  expect(geo.attributes.position.count).toBe(2 * 24);
  expect(geo.index?.count).toBe(2 * 36);
  const expanded = geo.toNonIndexed();
  const src = new THREE.BoxGeometry(2, 2, 2).toNonIndexed();
  for (const key of ['position', 'normal']) {
    const original = Array.from(src.attributes[key].array);
    expect(Array.from(expanded.attributes[key].array)).toEqual([...original, ...original]);
  }
  const colors = expanded.attributes.color;
  for (let i = 0; i < colors.count; i++) {
    const color = i < 36 ? red.color : blue.color;
    expect([colors.getX(i), colors.getY(i), colors.getZ(i)]).toEqual(color.toArray());
  }
});

it('鉛筆の断面は外に向く両端にだけ残す', () => {
  const g = new THREE.Group();
  for (const [i, cap] of (['bottom', 'none', 'top'] as const).entries()) {
    const m = cyl(1, 1, 2, 6, mat('#ffcc00'), cap);
    m.position.y = (i - 1) * 2;
    g.add(m);
  }
  const geo = (bake(g).children[0] as THREE.Mesh).geometry.toNonIndexed();
  const p = geo.attributes.position;
  expect(p.count / 3).toBe(3 * 12 + 2 * 6);
  const caps: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    const y = p.getY(i);
    if (y === p.getY(i + 1) && y === p.getY(i + 2)) caps.push(y);
  }
  expect(caps).toEqual([...Array(6).fill(-3), ...Array(6).fill(3)]);
});

it('火花の両端で面積ゼロの面だけを取り除く', () => {
  const points = [new THREE.Vector2(0, -0.5), new THREE.Vector2(0.5, 0.31), new THREE.Vector2(0, 0.5)];
  const g = turnedSurface(points, 6);
  const ref = new THREE.LatheGeometry(points, 6);
  expect(g.attributes.position.array).toEqual(ref.attributes.position.array);
  expect(g.index?.count).toBe(12 * 3);
  const p = g.toNonIndexed().attributes.position;
  const at = (i: number) => new THREE.Vector3().fromBufferAttribute(p, i);
  for (let i = 0; i < p.count; i += 3) {
    expect(new THREE.Triangle(at(i), at(i + 1), at(i + 2)).getArea()).toBeGreaterThan(0);
  }
});
