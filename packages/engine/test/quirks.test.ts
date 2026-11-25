// 追加オプションの癖（ADR-119・120）: 付けると結果が変わり、同じ入力なら同じ結果。上限と出力も確かめる
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS, validateBuild } from '@toybot/data';
import type { Build } from '@toybot/types';
import { comboOf, quirkList, sim, stats } from '../src';

const opp = NPCS[0];
const withOpts = (opts: Build['opts']): Build => ({ ...DEFAULT_BUILD, opts });

describe('追加オプションの癖', () => {
  it('癖を付けると結果が変わり、同じ入力なら同じ結果になる', () => {
    const a = sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', 7, false);
    const q = withOpts({ main: ['nebari', 'kiai'], defense: ['kokoroe'] });
    const b1 = sim(GAME_DATA, q, opp, 'open', 7, false);
    const b2 = sim(GAME_DATA, q, opp, 'open', 7, false);
    expect(b1).toEqual(b2);
    expect(b1.M[0].dealt === a.M[0].dealt && b1.M[1].dealt === a.M[1].dealt).toBe(false);
  });
  it('空の opts は付けていないのと同じ結果', () => {
    const a = sim(GAME_DATA, DEFAULT_BUILD, opp, 'blocks', 3, true);
    const b = sim(GAME_DATA, withOpts({}), opp, 'blocks', 3, true);
    expect(b.F).toEqual(a.F);
  });
  it('癖は出力を使い、枠ごとに2つまで・知っている癖だけ', () => {
    expect(stats(GAME_DATA, withOpts({ main: ['mikiri'] })).output).toBe(stats(GAME_DATA, DEFAULT_BUILD).output + 3);
    expect(validateBuild(withOpts({ main: ['mikiri', 'renda'] }))).toEqual([]);
    expect(validateBuild(withOpts({ main: ['mikiri', 'renda', 'kiai'] })).length).toBe(1);
    expect(validateBuild(withOpts({ sub: ['nope'] })).length).toBe(1);
  });
  it('化ける組が同じパーツに揃うと効き目が倍になり、別のパーツなら倍にならない', () => {
    const same = quirkList(GAME_DATA, withOpts({ sub: ['nagamochi', 'oiuchi'] }));
    const apart = quirkList(GAME_DATA, withOpts({ sub: ['nagamochi'], main: ['oiuchi'] }));
    expect(comboOf(GAME_DATA, ['nagamochi', 'oiuchi'])?.name).toBe('狩人');
    expect(same.map((q) => Math.round(q.v * 100) / 100)).toEqual([2.2, 1.8]);
    expect(apart.map((q) => q.v).sort()).toEqual([1.4, 1.6]);
  });
  it('データの癖はすべて形が正しい', () => {
    for (const c of GAME_DATA.quirkCombos ?? [])
      expect(!!GAME_DATA.quirks?.[c.a] && !!GAME_DATA.quirks?.[c.b], c.name).toBe(true);
    for (const [k, q] of Object.entries(GAME_DATA.quirks ?? {})) {
      expect(q.v, k).toBeGreaterThan(0);
      expect(q.o, k).toBeGreaterThanOrEqual(0);
    }
  });
});
