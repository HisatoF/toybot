import { CUP } from '@toybot/data';
import { cupSpan } from '@toybot/economy';
import { describe, expect, it } from 'vitest';
import { MemoryStore, rankedHome, seasonNow, settleRankSeason } from '../src/index';
import type { SoloState } from '../src/store';
import { SHOP } from '@toybot/data';
import { startWallet } from '@toybot/economy';

describe('ランクマッチの季節（ADR-221）', () => {
  it('季節が変わってから窓を開くと、前の季節の勲章が 1 度だけ入る', () => {
    const store = new MemoryStore();
    const save = { wallet: startWallet(SHOP, []), progress: { league: 0 } } as unknown as SoloState;
    const id = store.createAccount('あ', 't', save).id;
    const t1 = cupSpan(CUP, 2).start;
    const s1 = seasonNow(t1);
    store.putRank({
      account: id,
      rating: 1200,
      wins: 10,
      losses: 2,
      draws: 0,
      season: { id: s1, games: 12, peak: 1210 },
    });
    // 同じ季節の間は締めない
    expect(settleRankSeason(store, id, t1)).toBeUndefined();
    const home = rankedHome(store, id, t1);
    expect(home.season).toMatchObject({ id: s1, games: 12, peak: 1210, medal: 'silver' });
    // 次の季節
    const t2 = cupSpan(CUP, 2 + 4).start;
    expect(seasonNow(t2)).toBe(s1 + 1);
    const next = rankedHome(store, id, t2);
    expect(next.season.medals).toEqual([{ season: s1, medal: 'silver', peak: 1210 }]);
    expect(next.season.games).toBe(0);
    expect(settleRankSeason(store, id, t2)).toBeUndefined();
    expect(store.accountById(id)!.save.wallet.rankMedals).toHaveLength(1);
  });
});
