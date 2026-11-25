import { describe, expect, it } from 'vitest';
import type { Shop } from '@toybot/types';
import { buy, grantRewards, itemState, prize, sanitizeWallet, startWallet } from './wallet';

const S: Shop = {
  startMoney: 100,
  prize: { league: [50, 80], free: [30, 40] },
  items: { 'main.a': { price: 0, league: 0 }, 'main.b': { price: 60, league: 0 }, 'main.c': { price: 30, league: 1 } },
};

describe('お金と店', () => {
  it('最初は値段0の品物と、今使っている品物を持つ', () => {
    expect(startWallet(S, ['main.c'])).toEqual({ money: 100, owned: ['main.a', 'main.c'] });
  });
  it('並んでいる品物だけ、お金が足りれば買える', () => {
    const w = startWallet(S, []);
    expect(itemState(w, S, 'main.c', 0)).toBe('locked');
    expect(buy(w, S, 'main.c', 0)).toBeNull();
    const w2 = buy(w, S, 'main.b', 0)!;
    expect(w2).toEqual({ money: 40, owned: ['main.a', 'main.b'] });
    expect(itemState(w2, S, 'main.b', 0)).toBe('owned');
    expect(buy({ ...w, money: 10 }, S, 'main.b', 0)).toBeNull();
  });
  it('勝ったときだけ賞金。フリー対戦は少なめ。制覇後は最後のリーグの額', () => {
    expect(prize(S, 0, 0, 'league')).toBe(50);
    expect(prize(S, 0, 0, 'free')).toBe(30);
    expect(prize(S, 1, 1, 'league')).toBe(0);
    expect(prize(S, 1, -1, 'free')).toBe(0);
    expect(prize(S, 2, 0, 'free')).toBe(40);
  });
  it('壊れた保存は最初から、知らない品物は捨てる', () => {
    expect(sanitizeWallet(null, S, []).money).toBe(100);
    expect(sanitizeWallet({ money: 5.7, owned: ['main.b', 'x'] }, S, [])).toEqual({
      money: 5,
      owned: ['main.b', 'main.a'],
    });
  });
  it('癖パーツは店に並ばず、そのリーグを勝ち抜くともらえる（ADR-109）', () => {
    const R: Shop = { ...S, items: { ...S.items, 'sub.q': { price: 0, league: 1, reward: 1 } } };
    const w = startWallet(R, []);
    expect(w.owned).not.toContain('sub.q');
    expect(itemState(w, R, 'sub.q', 3)).toBe('reward');
    expect(buy({ ...w, money: 999 }, R, 'sub.q', 3)).toBeNull();
    expect(grantRewards(w, R, [0]).got).toEqual([]);
    const g = grantRewards(w, R, [1]);
    expect(g.got).toEqual(['sub.q']);
    expect(itemState(g.wallet, R, 'sub.q', 1)).toBe('owned');
    expect(grantRewards(g.wallet, R, [1]).got).toEqual([]);
  });
});
