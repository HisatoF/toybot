import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS, validateBuild, validateData } from './index';

describe('データの整合性', () => {
  it('データ全体に矛盾がない', () => {
    expect(validateData()).toEqual([]);
  });
  it('すべての NPC と初期構成が正しい構成', () => {
    expect([DEFAULT_BUILD, ...NPCS].flatMap((b) => validateBuild(b))).toEqual([]);
  });
  it('壊れた構成を見つける', () => {
    const bad = { ...NPCS[0], main: 'nope', chips: { mv: [{ if: 'always', do: 'guard' }], at: [], df: [] } };
    expect(validateBuild(bad).length).toBe(2);
  });
  it('特殊チップと癖で、同じ名前を使っていない（画面に同じ型の札で並ぶので、中身が別だと取り違える）', () => {
    const names = [...Object.values(GAME_DATA.specials ?? {}), ...Object.values(GAME_DATA.quirks ?? {})].map(
      (x) => x.name,
    );
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});
