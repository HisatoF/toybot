import * as THREE from 'three';
import { expect, it } from 'vitest';
import { readMachine } from '@toybot/record';
import type { BattleEvent } from '@toybot/types';
import { IntentMark } from './intent';
import { SIDE } from './look';
import { sideRing } from './vehicle';

it('足元の輪は同じ大きさで陣営色を保ち、B 側にだけ色によらず分かる切れ目がある', () => {
  const [a, b] = SIDE.map((color) => sideRing(17, color));
  expect(a.geometry.attributes.position.array).toEqual(b.geometry.attributes.position.array);
  const gaps = [a, b].map(({ material, geometry }, k) => {
    expect(material.vertexColors).toBe(true);
    expect(material.depthWrite).toBe(false);
    const color = geometry.attributes.color;
    const { thetaSegments, phiSegments } = geometry.parameters;
    const middle = Math.floor(phiSegments / 2) * (thetaSegments + 1);
    const alphas = Array.from({ length: thetaSegments }, (_, j) => color.getW(middle + j));
    const i = middle + alphas.indexOf(1);
    expect(i).toBeGreaterThanOrEqual(middle);
    const core = new THREE.Color(color.getX(i), color.getY(i), color.getZ(i));
    expect(core.getHex()).toBe(new THREE.Color(SIDE[k]).getHex());
    return alphas.filter((a) => a === 0).length;
  });
  expect(gaps).toEqual([0, 4]);
});

function sample() {
  const track = Array.from({ length: 60 }, (_, i) => readMachine([2 * i, 100, 10, 'approach']));
  const events = Array.from({ length: track.length }, (): BattleEvent[] => []);
  const mark = new IntentMark(SIDE[0]);
  const mesh = mark.group.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  const show = (pos: number, hand?: number[], k = 0) => {
    mark.set(track, events, k, pos, Math.PI, 17, hand);
    return mark.group.visible;
  };
  // 表示される部分の頂点を読む。平行線なら前後の端の 2 座標だけで、山形の頂点がない。
  const symbol = () => {
    const { groups, drawRange, index, attributes } = mesh.geometry;
    return groups
      .filter(({ start }) => start >= drawRange.start && start < drawRange.start + drawRange.count)
      .map(({ start, count }) => {
        const xs = new Set<number>();
        for (let i = start; i < start + count; i++) xs.add(attributes.position.getX(index!.getX(i)));
        return xs.size === 2 ? '|' : '>';
      })
      .join('');
  };
  return { track, events, mark, mesh, show, symbol };
}

it('初動・移動の作戦や狙う相手の変更だけを短く示し、巻き戻しても同じ濃さに戻る', () => {
  const { track, mark, mesh, show, symbol } = sample();
  expect(show(0)).toBe(false);
  expect(show(10)).toBe(true);
  expect(mark.group.children).toHaveLength(1);
  expect(symbol()).toBe('>>');
  expect(show(18)).toBe(false);
  for (const m of track.slice(24)) m.move = 'keep';
  expect(show(24)).toBe(true);
  expect(symbol()).toBe('||');
  expect(mesh.position.x).toBeLessThan(0);
  expect(show(37.5)).toBe(true);
  const fading = mesh.material.opacity;
  expect(show(44)).toBe(false);
  track[45].target = 3;
  expect(show(45)).toBe(true);
  expect(mesh.material.opacity).toBeGreaterThan(fading);
  expect(show(10)).toBe(true);
  expect(symbol()).toBe('>>');
  expect(show(37.5)).toBe(true);
  expect(symbol()).toBe('||');
  expect(mesh.material.opacity).toBe(fading);
});

it('隠れるときは実際の進路に山形と遮蔽物の線を出す。止まったら矢印を残さない', () => {
  const { track, mesh, show, symbol } = sample();
  for (const m of track.slice(25)) Object.assign(m, { x: 48, y: 102, move: 'hide' });
  expect(show(25)).toBe(true);
  expect(symbol()).toBe('>|');
  expect(mesh.position.x).toBeCloseTo(0);
  expect(mesh.position.z).toBeGreaterThan(0);
  expect(show(27)).toBe(false);
  track[28].move = 'keep';
  expect(show(28)).toBe(true);
  expect(symbol()).toBe('||');
  track[29].move = 'hold';
  expect(show(29)).toBe(false);
});

it('回避・踏み込み・空中から戻った直後は、直前の勢いを離脱の向きや折り返しに混ぜない', () => {
  for (const state of [{ dodging: true }, { lunging: true }, { height: 0.3 }]) {
    const { track, mesh, show, symbol } = sample();
    for (const m of track) m.move = 'retreat';
    for (let i = 20; i < 31; i++) Object.assign(track[i], state, { x: 40, y: 100 + 12 * (i - 20) });
    for (let i = 31; i < track.length; i++) Object.assign(track[i], { x: 40 + 2 * (i - 31), y: 232 });
    expect(show(31)).toBe(false);
    expect(show(32)).toBe(true);
    expect(symbol()).toBe('>>');
    expect(mesh.position.x).toBeGreaterThan(0);
    expect(mesh.position.z).toBeCloseTo(0);
    expect(show(49)).toBe(false);
    expect(show(32)).toBe(true);
    expect(mesh.position.z).toBeCloseTo(0);
  }
});

it('同じ作戦でも曲がり角では実際に進む方向を示す', () => {
  const { track, mesh, show } = sample();
  for (let i = 25; i < track.length; i++) {
    track[i].x = 48;
    track[i].y += 2 * (i - 24);
  }
  expect(show(24)).toBe(false);
  expect(show(27)).toBe(true);
  expect(mesh.position.z).toBeGreaterThan(0);
  expect(mesh.position.x).toBeCloseTo(0);
  expect(show(50)).toBe(false);
});

it('チップの発動光が出る機体だけ、矢印を遅らせる', () => {
  const { track, events, show, symbol } = sample();
  for (const m of track.slice(25)) m.move = 'strafe';
  events[25].push({ f: 25, from: 0, special: 'guts' });
  expect(show(26)).toBe(false);
  expect(show(26, undefined, 1)).toBe(true);
  expect(show(36)).toBe(true);
  expect(symbol()).toBe('>');
  events[25][0].quiet = true;
  expect(show(26)).toBe(true);
});

it('手動では操作する機体だけに入力方向を示し、停止指示で消す', () => {
  const { track, mesh, show, symbol } = sample();
  for (const m of track) m.move = 'keep';
  const hand = Array(80).fill(0);
  expect(show(30, hand)).toBe(false);
  hand[61] = -100;
  expect(show(30, hand)).toBe(true);
  expect(mesh.position.z).toBeLessThan(0);
  expect(symbol()).toBe('>');
  expect(show(30, hand, 1)).toBe(false);
  hand[61] = 1;
  expect(show(30, hand)).toBe(false);
});
