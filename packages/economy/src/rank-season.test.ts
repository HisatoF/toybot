import { describe, expect, it } from 'vitest';
import { SHOP } from '@toybot/data';
import { closeSeason, seasonMedal, seasonOf, seasonRule, seasonStep } from './rank-season';
import { sanitizeWallet, startWallet } from './wallet';

const R = seasonRule(SHOP);

describe('ランクマッチの季節と勲章（ADR-221）', () => {
  it('4 週で 1 季節', () => {
    expect([1, 4, 5, 8, 9].map((w) => seasonOf(R, w))).toEqual([1, 1, 2, 2, 3]);
  });
  it('季節の最高レートで勲章。試合が足りなければなし', () => {
    let s = seasonStep(undefined, 1, 1000);
    for (let k = 0; k < 9; k++) s = seasonStep(s, 1, 1160 - k);
    expect(s).toEqual({ id: 1, games: 10, peak: 1160 });
    expect(seasonMedal(R, s)).toBe('silver');
    expect(seasonMedal(R, { ...s, games: 9 })).toBeUndefined();
    expect(seasonMedal(R, { ...s, peak: 1000 })).toBeUndefined();
    // 季節が変わったら数え直す
    expect(seasonStep(s, 2, 1100)).toEqual({ id: 2, games: 1, peak: 1100 });
  });
  it('季節が終わってから 1 度だけ財布に入る。保存の読み直しでも残る', () => {
    const w = startWallet(SHOP, []);
    const s = { id: 1, games: 12, peak: 1320 };
    expect(closeSeason(w, R, s, 1).stat).toBe(s);
    const x = closeSeason(w, R, s, 2);
    expect(x.medal).toBe('gold');
    expect(x.stat).toBeUndefined();
    expect(x.wallet.rankMedals).toEqual([{ season: 1, medal: 'gold', peak: 1320 }]);
    expect(closeSeason(x.wallet, R, s, 3).wallet.rankMedals).toHaveLength(1);
    expect(sanitizeWallet(x.wallet, SHOP, []).rankMedals).toEqual(x.wallet.rankMedals);
  });
});
