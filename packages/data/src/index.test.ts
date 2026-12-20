import { describe, expect, it } from 'vitest';
import { AIM_KEYS, AIM_MAX } from '@toybot/types';
import { AIMS, DEFAULT_BUILD, GAME_DATA, NPCS, validateBuild, validateData } from './index';

describe('データの整合性', () => {
  it('データ全体に矛盾がない', () => {
    expect(validateData()).toEqual([]);
  });
  it('武器の基礎クリティカル率を設定し忘れたり、割合とパーセントを取り違えたりしたら知らせる', () => {
    const data: typeof GAME_DATA = JSON.parse(JSON.stringify(GAME_DATA));
    delete data.parts.main.peagun.critChance;
    data.parts.sub.missile.critChance = 10;
    expect(validateData(data)).toEqual([
      expect.stringContaining('main.peagun'),
      expect.stringContaining('sub.missile'),
    ]);
  });
  it('すべての NPC と初期構成が正しい構成', () => {
    expect([DEFAULT_BUILD, ...NPCS].flatMap((b) => validateBuild(b))).toEqual([]);
  });
  it('壊れた構成を見つける', () => {
    const bad = { ...NPCS[0], main: 'nope', chips: { mv: [{ if: 'always', do: 'guard' }], at: [], df: [] } };
    expect(validateBuild(bad).length).toBe(2);
  });
  it('特殊チップとパーツのオプションで、同じ名前を使っていない（画面に同じ型の札で並ぶので、中身が別だと取り違える）', () => {
    const names = [...Object.values(GAME_DATA.specials ?? {}), ...Object.values(GAME_DATA.quirks ?? {})].map(
      (x) => x.name,
    );
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});

describe('狙いの札（チーム戦、ADR-201）', () => {
  it('無くても、空でも、正しい札でも通る', () => {
    const b = NPCS[0];
    expect(validateBuild(b)).toEqual([]);
    expect(validateBuild({ ...b, aims: [] })).toEqual([]);
    expect(validateBuild({ ...b, aims: [{ if: 'mhp50', to: 'cover' }] })).toEqual([]);
  });
  it('知らない条件・知らない狙い方・多すぎる札を見つける', () => {
    const b = NPCS[0],
      one = { if: 'always', to: 'weak' } as const;
    expect(validateBuild({ ...b, aims: [{ if: 'nope', to: 'weak' }] }).length).toBe(1);
    expect(validateBuild({ ...b, aims: [{ if: 'always', to: 'nope' as 'weak' }] }).length).toBe(1);
    expect(validateBuild({ ...b, aims: Array.from({ length: AIM_MAX + 1 }, () => one) }).length).toBe(1);
  });
  it('狙い方の名前が、型の一覧とそろっている', () => {
    expect(Object.keys(AIMS).sort()).toEqual([...AIM_KEYS].sort());
  });
});
