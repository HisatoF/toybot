import { describe, expect, it } from 'vitest';
import { SHOP } from '@toybot/data';
import { closeSeason, seasonMedal, seasonOf, seasonPlaces, seasonRule, seasonStep } from './rank-season';
import { sanitizeWallet, startWallet } from './wallet';

const R = seasonRule(SHOP);

describe('ランクマッチの季節と勲章（ADR-221）', () => {
  it('4 週で 1 季節', () => {
    expect([1, 4, 5, 8, 9].map((w) => seasonOf(R, w))).toEqual([1, 1, 2, 2, 3]);
  });
  it('季節の最高レートを数える。季節が変わったら数え直す', () => {
    let s = seasonStep(undefined, 1, 1000);
    for (let k = 0; k < 9; k++) s = seasonStep(s, 1, 1160 - k);
    expect(s).toEqual({ id: 1, games: 10, peak: 1160 });
    expect(seasonStep(s, 2, 1100)).toEqual({ id: 2, games: 1, peak: 1100 });
  });
  it('勲章は順位だけで決まる（上位10%金・30%銀・60%銅、最低1人）', () => {
    expect([1, 10, 11, 30, 31, 60, 61].map((p) => seasonMedal(R, p, 100))).toEqual([
      'gold',
      'gold',
      'silver',
      'silver',
      'bronze',
      'bronze',
      undefined,
    ]);
    // 人が少なくても 1 位は金
    expect(seasonMedal(R, 1, 3)).toBe('gold');
    // レートが低くても順位が高ければ勲章。試合が足りない人は順位に載らない
    const pl = seasonPlaces(R, [
      { account: 'a', stat: { id: 1, games: 10, peak: 990 } },
      { account: 'b', stat: { id: 1, games: 9, peak: 1500 } },
    ]);
    expect(pl.get('a')).toEqual({ place: 1, medal: 'gold', ribbon: 'champ' });
    expect(pl.has('b')).toBe(false);
  });
  it('季節が終わってから 1 度だけ財布に入る。保存の読み直しでも残る', () => {
    const w = startWallet(SHOP, []);
    const s = { id: 1, games: 12, peak: 1320 };
    const st = { place: 1, medal: 'gold' as const, ribbon: 'champ' };
    expect(closeSeason(w, s, 1, st).stat).toBe(s);
    const x = closeSeason(w, s, 2, st);
    expect(x.medal).toBe('gold');
    expect(x.stat).toBeUndefined();
    expect(x.wallet.rankMedals).toEqual([{ season: 1, medal: 'gold', peak: 1320, place: 1, ribbon: 'champ' }]);
    // 順位に載らなければ何も入らない
    expect(closeSeason(w, s, 2).wallet.rankMedals).toBeUndefined();
    expect(closeSeason(x.wallet, s, 3, st).wallet.rankMedals).toHaveLength(1);
    expect(sanitizeWallet(x.wallet, SHOP, []).rankMedals).toEqual(x.wallet.rankMedals);
  });
});
