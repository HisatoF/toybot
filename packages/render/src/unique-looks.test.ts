import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Build, FrameSize } from '@toybot/types';
import { BODY, buildVehicle } from './vehicle';
import { MAIN_LOOKS, barrelFor } from './vehicle-arms';
import { LEG_LOOKS } from './vehicle-legs';
import { PACK_LOOKS, backPack } from './vehicle-packs';

/**
 * 異なるパーツは同じ見た目を使わない（ADR-182）。形と色の指紋（部品ごとの形の種類・頂点の数・位置・向き・色）を
 * 比べて、同じ指紋のパーツがあれば止める。色だけ違う形の使い回しも、形の指紋が同じなので止める
 */
function print(root: THREE.Object3D, color: boolean): string {
  root.updateMatrixWorld(true);
  const out: string[] = [];
  const r = (v: number) => Math.round(v * 100) / 100;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const e = m.matrixWorld.elements.map(r).join(',');
    const col = color ? '#' + (m.material as THREE.MeshStandardMaterial).color.getHexString() : '';
    out.push(`${m.geometry.type}:${m.geometry.attributes.position.count}:${e}${col}`);
  });
  return out.sort().join('|');
}
/** 同じ指紋を持つ名前の組（なければ空） */
function twins(prints: Record<string, string>): string[][] {
  const by = new Map<string, string[]>();
  for (const [k, p] of Object.entries(prints)) by.set(p, [...(by.get(p) ?? []), k]);
  return [...by.values()].filter((ks) => ks.length > 1);
}
const R = 17;
const base = (frame: FrameSize, over: Partial<Build>): Build => ({
  name: 't',
  frame,
  main: 'blaster',
  sub: 'none',
  device: 'none',
  legs: 'dash',
  defense: 'none',
  chips: { df: [], at: [], mv: [] } as unknown as Build['chips'],
  paint: { c1: '#3C7BD9', c2: '#F1EDE2', pat: 'none', em: 'none' },
  ...over,
});

describe('異なるパーツは同じ見た目を使わない', () => {
  it('サブ武器・装置: 形が1つずつ違う（色を除いても違う）', () => {
    const P = Object.fromEntries(Object.keys(PACK_LOOKS).map((k) => [k, print(backPack(k, R)!, false)]));
    expect(twins(P)).toEqual([]);
  });
  it('主武器: 形が1つずつ違う', () => {
    const P = Object.fromEntries(Object.keys(MAIN_LOOKS).map((k) => [k, print(barrelFor(k, R), false)]));
    expect(twins(P)).toEqual([]);
  });
  it('足回り: どの大きさの車体でも1つずつ違う（重機は車輪でも履帯で描くので、後ろの飾りで見分ける）', () => {
    for (const f of Object.keys(BODY) as FrameSize[]) {
      const P = Object.fromEntries(
        Object.keys(LEG_LOOKS).map((legs) => [legs, print(buildVehicle(base(f, { legs }), R, '#4FD1C5').root, true)]),
      );
      expect([f, twins(P)]).toEqual([f, []]);
    }
  });
});
