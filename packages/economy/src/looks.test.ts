import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, SHOP } from '@toybot/data';
import { buyLook, honorMet, lookState, missingLook } from './looks';
import { votePoints } from './predict';
import { missingItem } from './solo';
import { GAME_DATA } from '@toybot/data';
import { grantRewards, sanitizeWallet, startWallet } from './wallet';

describe('見た目の品（ADR-222・223）', () => {
  const coinKey = Object.entries(SHOP.looks!).find(([, v]) => v.price !== undefined)![0];
  const ptKey = Object.entries(SHOP.looks!).find(([, v]) => v.points !== undefined)![0];
  it('表にない模様は最初から使える。表の品はコインで買うか、予想ポイントと交換する', () => {
    const w = { ...startWallet(SHOP, []), money: 10_000, points: 0 };
    expect(lookState(w, SHOP, 'pat.stripe')).toBe('free');
    expect(lookState(w, SHOP, coinKey)).toBe('coins');
    const a = buyLook(w, SHOP, coinKey)!;
    expect(a.money).toBe(10_000 - SHOP.looks![coinKey]!.price!);
    expect(lookState(a, SHOP, coinKey)).toBe('owned');
    // 予想ポイントの品はコインでは買えない
    expect(buyLook(a, SHOP, ptKey)).toBeNull();
    const b = buyLook({ ...a, points: 1000 }, SHOP, ptKey)!;
    expect(b.points).toBe(1000 - SHOP.looks![ptKey]!.points!);
    // 保存を読み直しても持っている
    expect(sanitizeWallet(b, SHOP, []).owned).toContain(ptKey);
  });
  it('持っていない見た目の品を使った構成は通らない', () => {
    const w = startWallet(SHOP, []);
    const [kind, k] = coinKey.split('.') as ['pat' | 'em', string];
    const paint = { c1: '#F1EDE2', c2: '#3A3F55', pat: 'none', em: 'none', [kind]: k };
    expect(missingLook(w, SHOP, paint)).toBe(coinKey);
    expect(missingItem(w, SHOP, GAME_DATA, { ...DEFAULT_BUILD, paint })).toBe(coinKey);
  });
  it('予想ポイントは人気の薄い側ほど多い（base〜max）', () => {
    const { base, max } = SHOP.predict!;
    expect(votePoints(SHOP, [5, 5], 0)).toBe(base * 2);
    expect(votePoints(SHOP, [1, 9], 0)).toBe(Math.min(max, base * 10));
    expect(votePoints(SHOP, [9, 1], 0)).toBeLessThan(base * 2);
    expect(votePoints(SHOP, [3, 0], 0)).toBe(base);
  });
});

describe('限定の見た目の品（ADR-281）', () => {
  const gold = Object.entries(SHOP.looks!).find(([k]) => k === 'col.gold')!;
  it('限定の色は買えず、そのリーグを勝ち抜くともらえる。持つまでは塗った構成が通らない', () => {
    const w = { ...startWallet(SHOP, []), money: 1_000_000, points: 1_000_000 };
    expect(lookState(w, SHOP, gold[0])).toBe('earn');
    expect(buyLook(w, SHOP, gold[0])).toBeNull();
    const paint = { c1: gold[1].color!, c2: '#3A3F55', pat: 'none', em: 'none' };
    expect(missingItem(w, SHOP, GAME_DATA, { ...DEFAULT_BUILD, paint })).toBe(gold[0]);
    // 手前のリーグでは来ない
    expect(grantRewards(w, SHOP, [gold[1].reward! - 1]).got).not.toContain(gold[0]);
    const g = grantRewards(w, SHOP, [gold[1].reward!]);
    expect(g.got).toContain(gold[0]);
    expect(lookState(g.wallet, SHOP, gold[0])).toBe('owned');
    expect(missingLook(g.wallet, SHOP, paint)).toBeNull();
    expect(sanitizeWallet(g.wallet, SHOP, []).owned).toContain(gold[0]);
  });
  it('名誉の品は、財布に残る季節の勲章・飾り・予想の称号から決まる（上の段でも使える）', () => {
    const w = startWallet(SHOP, []);
    expect(honorMet(w, SHOP, 'rank:medal')).toBe(false);
    const top50 = { ...w, rankMedals: [{ season: 1, peak: 1200, place: 30, ribbon: 'top50' }] };
    expect(honorMet(top50, SHOP, 'rank:top100')).toBe(true);
    expect(honorMet(top50, SHOP, 'rank:top10')).toBe(false);
    expect(honorMet(top50, SHOP, 'rank:medal')).toBe(false);
    const gold1 = { ...w, rankMedals: [{ season: 2, peak: 1500, place: 1, medal: 'gold' as const }] };
    expect(honorMet(gold1, SHOP, 'rank:medal')).toBe(true);
    expect(honorMet(gold1, SHOP, 'rank:top100')).toBe(true);
    const reader = { ...w, titles: [{ key: 'reader', week: 3 }] };
    expect(honorMet(reader, SHOP, 'title:sharp')).toBe(false);
    expect(honorMet({ ...w, titles: [{ key: 'seer', week: 3 }] }, SHOP, 'title:sharp')).toBe(true);
    // 表の名誉の品は、条件を満たすと持っている扱いになる
    const laurel = Object.entries(SHOP.looks!).find(([, it]) => it.honor === 'rank:top100')![0];
    expect(lookState(w, SHOP, laurel)).toBe('earn');
    expect(lookState(top50, SHOP, laurel)).toBe('owned');
  });
});
