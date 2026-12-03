import { CUP, GAME_DATA, RANKED, SHOP } from '@toybot/data';
import { rngF } from '@toybot/engine';
import { describe, expect, it } from 'vitest';
import { bestOf, bracketSize, cupClose, cupReward, openCup, roundsOf, seedOrder } from './cup';
import { carryRating, grantPrize, nextRoundAt, seasonOf, seasonSpan, tierIndex, tierReward } from './ranked';

describe('ランクマッチの時刻・階級（ADR-183）', () => {
  it('シーズンは決まった長さで区切る。区切りちょうどから次のシーズン', () => {
    const s2 = seasonSpan(RANKED, 2);
    expect(seasonOf(RANKED, s2.start - 1)).toBe(1);
    expect(seasonOf(RANKED, s2.start)).toBe(2);
    expect(s2.end - s2.start).toBe(RANKED.seasonDays * 86_400_000);
    expect(nextRoundAt(15, 0)).toBe(15 * 60_000);
    expect(nextRoundAt(15, 15 * 60_000)).toBe(30 * 60_000);
  });
  it('階級は届いた一番上。試合数が足りなければ報酬なし。レートは半分戻る', () => {
    expect(tierIndex(RANKED, 0)).toBe(0);
    expect(RANKED.tiers[tierIndex(RANKED, 2000)]!.key).toBe('crown');
    expect(tierReward(RANKED, 2000, RANKED.minGames - 1)).toBeNull();
    expect(tierReward(RANKED, 1100, RANKED.minGames)!.key).toBe('gear');
    expect(carryRating(RANKED, 1400)).toBe(1200);
    expect(carryRating(RANKED, 800)).toBe(900);
  });
  it('報酬を財布に入れる（癖付きパーツは決まった種なら同じ物）', () => {
    const w = { money: 10, owned: [] };
    const p = { coins: 100, shards: 2, locks: 1, loot: 2 };
    const a = grantPrize(w, p, GAME_DATA, SHOP, 0, rngF(5));
    const b = grantPrize(w, p, GAME_DATA, SHOP, 0, rngF(5));
    expect(a).toEqual(b);
    expect(a.wallet.money).toBe(110);
    expect(a.wallet.locks).toBe(1);
    expect(a.loot).toHaveLength(2);
    expect(a.loot.map((l) => l.id)).toEqual([1, 2]);
  });
});

describe('世界大会の表と報酬（ADR-183）', () => {
  it('受付は締め切りまで。締めたら次の回の受付', () => {
    expect(openCup(CUP, cupClose(CUP, 1) - 1)).toBe(1);
    expect(openCup(CUP, cupClose(CUP, 1))).toBe(2);
    expect(openCup(CUP, cupClose(CUP, 3) - 1)).toBe(3);
  });
  it('表は 2 の累乗で NPC 込みで最低 fillTo、上位シードは決勝まで当たらない', () => {
    expect(bracketSize(CUP, 2)).toBe(CUP.fillTo);
    expect(bracketSize(CUP, 9)).toBe(16);
    expect(bracketSize(CUP, 99999)).toBe(CUP.maxSize);
    expect(roundsOf(16)).toBe(4);
    expect(seedOrder(8)).toEqual([0, 7, 3, 4, 1, 6, 2, 5]);
    expect(new Set(seedOrder(64)).size).toBe(64);
  });
  it('負けた回戦からベスト何か。報酬の段', () => {
    // 3回戦（8人）: 1回戦負け = ベスト8、決勝負け = 準優勝、優勝 = 1
    expect(bestOf(3, 1)).toBe(8);
    expect(bestOf(3, 3)).toBe(2);
    expect(bestOf(3, 4)).toBe(1);
    expect(cupReward(CUP, 1).medal).toBe('gold');
    expect(cupReward(CUP, 2).medal).toBe('silver');
    expect(cupReward(CUP, 16).medal).toBe('entry');
  });
});
