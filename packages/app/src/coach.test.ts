import { describe, expect, it } from 'vitest';
import { COACH, DEFAULT_BUILD, GAME_DATA, PRESETS, presetChips } from '@toybot/data';
import { applyFix, coachView, missingFor } from './coach';
import { COACH_HINTS } from './i18n-coach';

describe('リーグ前半の案内（ADR-178）', () => {
  it('案内のある相手には日英の一言がそろっている', () => {
    expect(Object.keys(COACH_HINTS).sort()).toEqual(Object.keys(COACH).sort());
    for (const h of Object.values(COACH_HINTS)) expect(h.ja && h.en).toBeTruthy();
  });

  it('チップを足す直し方は一番上に足し、もう付いていれば増やさない', () => {
    const fix = { add: [{ role: 'df' as const, if: 'ewind', do: 'guard' }] };
    const once = applyFix(DEFAULT_BUILD, fix);
    expect(once.chips.df[0]).toEqual({ if: 'ewind', do: 'guard' });
    expect(applyFix(once, fix).chips.df).toHaveLength(once.chips.df.length);
  });

  it('枚数の上限を超えるときは、ほかの役割の一番下を外す', () => {
    const full = { ...DEFAULT_BUILD, chips: presetChips(PRESETS.find((p) => p.name === '撃ち合い')!)! };
    const many = { ...full, chips: { ...full.chips, mv: [...full.chips.mv, { if: 'far', do: 'approach' }] } };
    const out = applyFix(many, { add: [{ role: 'at', if: 'ewind', do: 'jump' }] });
    const n = out.chips.mv.length + out.chips.at.length + out.chips.df.length;
    expect(n).toBeLessThanOrEqual(GAME_DATA.rules.maxChips);
    expect(out.chips.at[0]).toEqual({ if: 'ewind', do: 'jump' });
  });

  it('パーツが要る直し方は、持っていなければ店へ、持っていれば持ち替えて再戦', () => {
    const fix = COACH['ドッカン']!.fix!;
    expect(missingFor(fix, [])).toBe('main.rifle');
    const visits: string[] = [];
    let got: string | undefined;
    const go = { retry: (b: { main: string }) => void (got = b.main), shop: (item: string) => visits.push(item) };
    const hint = coachView('ドッカン', false, DEFAULT_BUILD, [], go)!;
    expect(visits).toEqual([]);
    hint.btn!.run();
    expect(visits).toEqual(['main.rifle']);
    expect(got).toBeUndefined();
    coachView('ドッカン', false, DEFAULT_BUILD, ['main.rifle'], go)!.btn!.run();
    expect(got).toBe('rifle');
    expect(visits).toHaveLength(1);
  });

  it('勝ったとき・案内のない相手には出さない。ゼンマイの相手は一言だけ', () => {
    const go = { retry: () => {}, shop: () => {} };
    expect(coachView('ネライ', true, DEFAULT_BUILD, [], go)).toBeUndefined();
    expect(coachView('ドスコイ', false, DEFAULT_BUILD, [], go)).toBeUndefined();
    expect(coachView('ハネカエシ', false, DEFAULT_BUILD, [], go)?.btn).toBeUndefined();
  });
});
