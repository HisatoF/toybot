import { CUP, SHOP } from '@toybot/data';
import { cupSpan, startWallet } from '@toybot/economy';
import { describe, expect, it } from 'vitest';
import { closeRankSeasons, MemoryStore, rankedHome, seasonNow } from '../src/index';
import type { SoloState } from '../src/store';

describe('ランクマッチの季節（ADR-221）', () => {
  it('季節が変わると全員まとめて締め、順位だけで勲章と飾りを 1 度だけ渡す', () => {
    const store = new MemoryStore();
    const save = { wallet: startWallet(SHOP, []), progress: { league: 0 } } as unknown as SoloState;
    const t1 = cupSpan(CUP, 2).start;
    const s1 = seasonNow(t1);
    // あ: 最高 1210（1位＝金）、い: 1000（2位＝2人の60%の1人に入らず勲章なし）、う: 9 試合（順位に載らない）
    const ids = (
      [
        ['あ', 1210, 12],
        ['い', 1000, 10],
        ['う', 1400, 9],
      ] as const
    ).map(([n, peak, games], k) => {
      const id = store.createAccount(n, `t${k}`, save).id;
      store.putRank({ account: id, rating: peak, wins: games, losses: 0, draws: 0, season: { id: s1, games, peak } });
      return id;
    });
    const [a, b, c] = ids as [string, string, string];
    // 同じ季節の間は締めない
    expect(closeRankSeasons(store, t1)).toBe(0);
    expect(rankedHome(store, a, t1).season).toMatchObject({ id: s1, games: 12, peak: 1210, medal: 'gold', place: 1 });
    // 次の季節: 窓を開いた 1 人のときに、全員まとめて締まる
    const t2 = cupSpan(CUP, 2 + 4).start;
    const home = rankedHome(store, b, t2);
    expect(home.season.medals).toEqual([{ season: s1, peak: 1000, place: 2, ribbon: 'top10' }]);
    const w = (id: string) => store.accountById(id)!.save.wallet.rankMedals;
    expect(w(a)).toEqual([{ season: s1, medal: 'gold', peak: 1210, place: 1, ribbon: 'champ' }]);
    // 9 試合は順位に載らず、勲章もない
    expect(w(c)).toBeUndefined();
    expect(closeRankSeasons(store, t2)).toBe(0);
    expect(w(a)).toHaveLength(1);
  });
});
