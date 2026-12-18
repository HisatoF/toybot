import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, SHOP } from '@toybot/data';
import { buyLook, lookState, missingLook } from './looks';
import { votePoints } from './predict';
import { missingItem } from './solo';
import { GAME_DATA } from '@toybot/data';
import { sanitizeWallet, startWallet } from './wallet';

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
  it('順位の限定品（ADR-277）は、コインでも予想ポイントでも手に入らない', () => {
    const key = Object.entries(SHOP.looks!).find(([, v]) => v.rank !== undefined)![0];
    const w = { ...startWallet(SHOP, []), money: 99_999, points: 99_999 };
    expect(lookState(w, SHOP, key)).toBe('rank');
    expect(buyLook(w, SHOP, key)).toBeNull();
    const [kind, k] = key.split('.') as ['pat' | 'em', string];
    const paint = { c1: '#F1EDE2', c2: '#3A3F55', pat: 'none', em: 'none', [kind]: k };
    expect(missingLook(w, SHOP, paint)).toBe(key);
    expect(missingLook({ ...w, owned: [...w.owned, key] }, SHOP, paint)).toBeNull();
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
