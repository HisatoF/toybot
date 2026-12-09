import { describe, expect, it } from 'vitest';
import { SHOP } from '@toybot/data';
import { bestTitle, grantTitle, predictRanks, titleOf } from './predict-week';
import { sanitizeWallet, startWallet } from './wallet';

const row = (account: string, points: number, hits: number, votes: number) => ({ account, points, hits, votes });

describe('週の予想ランキング（ADR-222）', () => {
  it('ポイント → 当てた数 → 票の少なさの順。票が足りない人は外す', () => {
    const r = predictRanks(SHOP, [row('a', 50, 3, 9), row('b', 50, 3, 6), row('c', 80, 2, 5), row('d', 999, 9, 2)]);
    expect(r.map((x) => x.account)).toEqual(['c', 'b', 'a']);
  });
  it('称号の段: 1 位・上位 10%・上位 30%（最低 1 人）', () => {
    const T = SHOP.predict!.titles!;
    expect(titleOf(T, 1, 100)).toBe('seer');
    expect(titleOf(T, 10, 100)).toBe('sharp');
    expect(titleOf(T, 30, 100)).toBe('reader');
    expect(titleOf(T, 31, 100)).toBeUndefined();
    expect(titleOf(T, 2, 3)).toBeUndefined();
  });
  it('同じ週に 2 度は付かず、見せるのはいちばん上の段。保存の読み直しでも残る', () => {
    let w = startWallet(SHOP, []);
    w = grantTitle(w, 'reader', 1);
    w = grantTitle(w, 'seer', 1);
    w = grantTitle(w, 'sharp', 2);
    expect(w.titles).toEqual([
      { key: 'reader', week: 1 },
      { key: 'sharp', week: 2 },
    ]);
    expect(bestTitle(SHOP, w)?.key).toBe('sharp');
    const back = sanitizeWallet({ ...w, titles: [...w.titles!, { key: 'nope', week: 3 }] }, SHOP, []);
    expect(back.titles).toEqual(w.titles);
  });
});

describe('予想専用の品（ADR-222）', () => {
  it('予想ポイントで交換し、店や最初の持ち物には入らない', async () => {
    const { pointItems, tradePoints } = await import('./predict');
    const { itemState } = await import('./wallet');
    const keys = pointItems(SHOP);
    expect(keys.length).toBeGreaterThan(0);
    const k = keys[0]!;
    const w = startWallet(SHOP, []);
    expect(w.owned).not.toContain(k);
    expect(itemState(w, SHOP, k, 99)).toBe('reward');
    const cost = SHOP.items[k]!.points!;
    expect(tradePoints({ ...w, points: cost - 1 }, SHOP, k)).toBeNull();
    const got = tradePoints({ ...w, points: cost + 5 }, SHOP, k)!;
    expect(got.owned).toContain(k);
    expect(got.points).toBe(5);
    expect(tradePoints(got, SHOP, k)).toBeNull();
    expect(tradePoints({ ...w, points: 9999 }, SHOP, 'main.blaster')).toBeNull();
  });
});
