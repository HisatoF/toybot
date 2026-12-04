import { CUP, GAME_DATA, SHOP } from '@toybot/data';
import { rngF } from '@toybot/engine';
import { describe, expect, it } from 'vitest';
import { cupOf, cupSpan, dayEnd, dayOf, dayRewardFor, grantPrize, nextRoundAt, rewardFor } from './cup';

describe('世界大会の時刻と報酬（ADR-183）', () => {
  it('開催は決まった長さで区切る。区切りちょうどから次の回', () => {
    const s2 = cupSpan(CUP, 2);
    expect(cupOf(CUP, s2.start - 1)).toBe(1);
    expect(cupOf(CUP, s2.start)).toBe(2);
    expect(s2.end - s2.start).toBe(CUP.days * 86_400_000);
    expect(nextRoundAt(15, 0)).toBe(15 * 60_000);
    expect(nextRoundAt(15, 15 * 60_000)).toBe(30 * 60_000);
  });
  it('順位の報酬: 1位・3位まで・10位まで・上位25%・全員。試合数が足りなければなし', () => {
    const g = CUP.minGames;
    expect(rewardFor(CUP, 1, 100, g)!.medal).toBe('gold');
    expect(rewardFor(CUP, 3, 100, g)!.medal).toBe('silver');
    expect(rewardFor(CUP, 10, 100, g)!.medal).toBe('bronze');
    expect(rewardFor(CUP, 25, 100, g)!.medal).toBe('star');
    expect(rewardFor(CUP, 26, 100, g)!.medal).toBe('entry');
    expect(rewardFor(CUP, 1, 100, g - 1)).toBeNull();
  });
  it('日ごとの報酬: 0 時で区切り、その日の試合数が届いた人へ順位で（回の終わりより小さい）', () => {
    const d = dayOf(CUP, CUP.epoch + 86_400_000 + 5);
    expect(d).toBe(1);
    expect(dayEnd(CUP, d)).toBe(CUP.epoch + 2 * 86_400_000);
    expect(dayRewardFor(CUP, 1, 10, CUP.daily.minGames - 1)).toBeNull();
    const top = dayRewardFor(CUP, 1, 10, CUP.daily.minGames)!;
    expect(top.coins).toBeLessThan(CUP.rewards[0]!.coins);
    expect(dayRewardFor(CUP, 10, 10, CUP.daily.minGames)).not.toBeNull();
  });
  it('報酬を財布に入れる（癖付きパーツは決まった種なら同じ物）', () => {
    const w = { money: 10, owned: [] };
    const p = { coins: 100, shards: 2, locks: 1, loot: 2 };
    const a = grantPrize(w, p, GAME_DATA, SHOP, 0, rngF(5));
    expect(a).toEqual(grantPrize(w, p, GAME_DATA, SHOP, 0, rngF(5)));
    expect(a.wallet.money).toBe(110);
    expect(a.wallet.locks).toBe(1);
    expect(a.loot.map((l) => l.id)).toEqual([1, 2]);
  });
});
