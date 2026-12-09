import { CUP, NPCS, SHOP } from '@toybot/data';
import { cupSpan, startWallet, type SoloState } from '@toybot/economy';
import { ENGINE_VERSION } from '@toybot/engine';
import { describe, expect, it } from 'vitest';
import { grantPredictTitles, MemoryStore, predictWeek } from '../src/index';
import type { Match } from '../src/store';

/** 決着した試合を 1 つ置く。hits の人は当て、ほかの票の人は外した */
function put(store: MemoryStore, id: string, at: number, votes: string[], hits: Record<string, number>): void {
  const m: Match = {
    id,
    owners: ['npc:a', 'npc:b'],
    builds: [NPCS[0]!, NPCS[1]!],
    stage: 'open',
    seed: 1,
    engineVersion: ENGINE_VERSION,
    closesAt: at,
    bets: votes.map((account) => ({ account, side: 0, amount: 1 })),
    result: { win: 0, t: 10, ko: true },
    payouts: hits,
  };
  store.putMatch(m);
}

describe('週の予想ランキングと称号（ADR-222）', () => {
  it('週に集めたポイントで並べ、票の足りない人は載せない。週が終わると上位に称号を 1 度だけ配る', () => {
    const store = new MemoryStore();
    const save = { wallet: startWallet(SHOP, []) } as unknown as SoloState;
    const ids = ['あ', 'い', 'う'].map((n, k) => store.createAccount(n, `t${k}`, save).id);
    const [a, b, c] = ids as [string, string, string];
    const { start, end } = cupSpan(CUP, 3);
    // あ: 5 票で 3 回当て 60、い: 5 票で 1 回当て 20、う: 2 票だけ（載らない）
    for (let k = 0; k < 5; k++)
      put(
        store,
        `m${k}`,
        start + 1000 * k,
        k < 2 ? [a, b, c] : [a, b],
        k < 3 ? { [a]: 20, ...(k === 0 ? { [b]: 20 } : {}) } : {},
      );
    const v = predictWeek(store, start + 10_000, a);
    expect(v.top.map((x) => [x.name, x.points, x.rank])).toEqual([
      ['あ', 60, 1],
      ['い', 20, 2],
    ]);
    expect(v.top[0]!.title).toBe('seer');
    expect(v.mine).toMatchObject({ rank: 1, me: true });
    expect(predictWeek(store, start + 10_000, c).mine).toMatchObject({ rank: 0, votes: 2 });
    // 週の間は称号を配らない
    expect(grantPredictTitles(store, start + 10_000)).toBe(0);
    // 次の週に入ると配る。2 度目は配らない
    expect(grantPredictTitles(store, end + 1)).toBe(1);
    expect(grantPredictTitles(store, end + 2)).toBe(0);
    expect(store.accountById(a)!.save.wallet.titles).toEqual([{ key: 'seer', week: 3 }]);
    expect(predictWeek(store, end + 3, a).myTitle).toBe('seer');
  });
});
