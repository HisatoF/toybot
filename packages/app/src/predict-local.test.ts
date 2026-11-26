import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { estimateOdds, oddsFor, payoutOf } from './predict-local';

describe('ひとりで遊ぶ勝敗予想の倍率', () => {
  const take = GAME_DATA.rules.betTake;
  it('どちらに賭けても、期待値は取り分を引いた額（増やす抜け道にならない）', () => {
    for (const p of [0.2, 0.35, 0.5, 0.65, 0.8]) {
      // 倍率は小数1桁に丸めるので、その分のずれだけ許す
      expect(p * oddsFor(p, take)).toBeCloseTo(1 - take, 1);
      expect(p * oddsFor(p, take)).toBeLessThan(1);
    }
  });
  it('倍率は 1.1〜9.9 に収まる（まず勝つ側でも少しは増える・まず負ける側でも上限がある）', () => {
    expect(oddsFor(1, take)).toBe(1.1);
    expect(oddsFor(0.001, take)).toBe(9.9);
  });
  it('強い方の倍率が低い（NPC の総当たりで勝率の高いピョンタと、低いハネカエシ）', () => {
    const strong = NPCS.find((n) => n.name === 'ピョンタ')!,
      weak = NPCS.find((n) => n.name === 'ハネカエシ')!;
    const [oa, ob] = estimateOdds(strong, weak, 'open');
    expect(oa).toBeLessThan(ob);
  });
  it('払い戻しは賭けた額を含み、端数は切り捨て', () => {
    expect(payoutOf(50, 1.8)).toBe(90);
    expect(payoutOf(10, 2.55)).toBe(25);
  });
});
