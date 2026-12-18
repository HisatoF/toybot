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
  it('報酬は順位だけで決まる（1・2・3 位は勲章、5・10・50・100・500 位までは飾り）', () => {
    expect([1, 2, 3, 4].map((p) => seasonMedal(R, p, 1000))).toEqual(['gold', 'silver', 'bronze', undefined]);
    const rows = Array.from({ length: 600 }, (_, i) => ({
      account: `p${String(i).padStart(3, '0')}`,
      stat: { id: 1, games: 10, peak: 2000 - i },
    }));
    const all = seasonPlaces(R, rows);
    const at = (place: number) => [...all.values()].find((v) => v.place === place);
    expect(
      [1, 3, 4, 5, 6, 10, 11, 50, 51, 100, 101, 500, 501].map((p) => at(p)?.medal ?? at(p)?.ribbon ?? '-'),
    ).toEqual([
      'gold',
      'bronze',
      'top5',
      'top5',
      'top10',
      'top10',
      'top50',
      'top50',
      'top100',
      'top100',
      'top500',
      'top500',
      '-',
    ]);
    // レートが低くても順位が高ければ勲章。試合が足りない人は順位に載らない
    const pl = seasonPlaces(R, [
      { account: 'a', stat: { id: 1, games: 10, peak: 990 } },
      { account: 'b', stat: { id: 1, games: 9, peak: 1500 } },
    ]);
    expect(pl.get('a')).toEqual({ place: 1, medal: 'gold' });
    expect(pl.has('b')).toBe(false);
  });
  it('季節が終わってから 1 度だけ財布に入る。保存の読み直しでも残る', () => {
    const w = startWallet(SHOP, []);
    const s = { id: 1, games: 12, peak: 1320 };
    const st = { place: 1, medal: 'gold' as const };
    expect(closeSeason(w, s, 1, st).stat).toBe(s);
    const x = closeSeason(w, s, 2, st);
    expect(x.medal).toBe('gold');
    expect(x.stat).toBeUndefined();
    expect(x.wallet.rankMedals).toEqual([{ season: 1, medal: 'gold', peak: 1320, place: 1 }]);
    // 順位に載らなければ何も入らない
    expect(closeSeason(w, s, 2).wallet.rankMedals).toBeUndefined();
    expect(closeSeason(x.wallet, s, 3, st).wallet.rankMedals).toHaveLength(1);
    expect(sanitizeWallet(x.wallet, SHOP, []).rankMedals).toEqual(x.wallet.rankMedals);
  });
  it('順位の限定の見た目（ADR-277）は、その順位以内で季節を終えたときに 1 回だけもらう', () => {
    const w = startWallet(SHOP, []);
    const s = { id: 1, games: 12, peak: 1200 };
    const limited = Object.entries(SHOP.looks!).filter(([, v]) => v.rank !== undefined);
    expect(limited.length).toBeGreaterThan(0);
    const loosest = Math.max(...limited.map(([, v]) => v.rank!));
    // いちばんゆるい順位ちょうど: その品だけもらう
    const a = closeSeason(w, s, 2, { place: loosest, ribbon: `top${loosest}` }, SHOP);
    expect(a.looks).toEqual(limited.filter(([, v]) => v.rank === loosest).map(([k]) => k));
    for (const k of a.looks!) expect(a.wallet.owned).toContain(k);
    // 1 位: 全部もらう。もう持っている物は 2 度入らない
    const b = closeSeason(a.wallet, { ...s, id: 2 }, 3, { place: 1, medal: 'gold' }, SHOP);
    for (const [k] of limited) expect(b.wallet.owned.filter((o) => o === k)).toHaveLength(1);
    // 順位の外: もらえない
    expect(closeSeason(w, s, 2, { place: loosest + 1 }, SHOP).looks).toBeUndefined();
    // 保存を読み直しても持っている
    expect(sanitizeWallet(b.wallet, SHOP, []).owned).toEqual(expect.arrayContaining(limited.map(([k]) => k)));
  });
});
