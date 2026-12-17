// 総当たりの保存（bal-cache.ts）の鍵: 変えた物を含む組だけ測り直し、他の組は保存を使う
import { GAME_DATA, NPCS } from '@toybot/data';
import { describe, expect, it } from 'vitest';
import { pairKeys } from '../src/bal-cache';

const pairs: [number, number][] = [
  [0, 1],
  [1, 0],
  [2, 3],
  [3, 4],
];

describe('総当たりの保存の鍵', () => {
  it('同じ条件なら同じ鍵、組・試合数・数え方が違えば違う鍵', () => {
    const a = pairKeys(pairs, 2, 'x');
    expect(pairKeys(pairs, 2, 'x')).toEqual(a);
    expect(new Set(a).size).toBe(pairs.length);
    expect(pairKeys(pairs, 3, 'x')[0]).not.toBe(a[0]);
    expect(pairKeys(pairs, 2, 'y')[0]).not.toBe(a[0]);
  });

  it('パーツの数値を変えると、そのパーツを積んだ NPC を含む組の鍵だけ変わる', () => {
    const part = GAME_DATA.parts.main[NPCS[0].main] as unknown as Record<string, number>;
    const uses = (k: number) => NPCS[k].main === NPCS[0].main;
    const before = pairKeys(pairs, 2, 'x');
    const dmg = part.dmg;
    part.dmg = dmg + 1;
    try {
      const after = pairKeys(pairs, 2, 'x');
      pairs.forEach(([i, j], x) => expect(after[x] !== before[x]).toBe(uses(i) || uses(j)));
    } finally {
      part.dmg = dmg;
    }
    expect(pairKeys(pairs, 2, 'x')).toEqual(before);
  });

  it('ステージなどパーツ以外のデータを変えると、全部の鍵が変わる', () => {
    const before = pairKeys(pairs, 2, 'x');
    const rules = GAME_DATA.rules as unknown as Record<string, unknown>;
    rules.__test = 1;
    try {
      const after = pairKeys(pairs, 2, 'x');
      after.forEach((k, x) => expect(k).not.toBe(before[x]));
    } finally {
      delete rules.__test;
    }
  });
});
