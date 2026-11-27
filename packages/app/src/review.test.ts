import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import { reviewOf } from './review';

describe('試合の振り返り', () => {
  const a = NPCS.find((n) => n.name === 'カタメ')!,
    b = NPCS.find((n) => n.name === 'ドスコイ')!;
  const r = sim(GAME_DATA, a, b, 'open', 7, true);
  const rv = [reviewOf(r.F, r.E, a, 0), reviewOf(r.F, r.E, b, 1)];

  it('受けたダメージの内訳は、エンジンが数えた与えたダメージの合計と合う', () => {
    for (const side of [0, 1] as const) {
      const got = rv[side].hurt.reduce((n, h) => n + h.dmg, 0);
      // 出来事の傷は整数に丸めて記録される（装甲で端数が出る）ので、命中の数ぶんの丸めの差だけ許す
      const hits = r.E.filter((e) => e.from === 1 - side && (e as { hit?: boolean }).hit).length;
      expect(Math.abs(got - r.M[1 - side].dealt)).toBeLessThanOrEqual(0.5 * hits);
      expect(Math.abs(got - r.M[1 - side].dealt) / Math.max(1, got)).toBeLessThan(0.05);
      expect(rv[side].hurt.reduce((n, h) => n + h.share, 0)).toBeCloseTo(got ? 1 : 0, 5);
    }
  });
  it('チップは構成の枚数ぶん並び、役割ごとの割合の合計は 1 を超えない', () => {
    for (const [side, me] of [a, b].entries()) {
      const chips = rv[side].chips;
      expect(chips.length).toBe(me.chips.mv.length + me.chips.at.length + me.chips.df.length);
      for (const role of ['mv', 'at', 'df'] as const)
        expect(chips.filter((c) => c.role === role).reduce((n, c) => n + c.share, 0)).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
  it('「常に」のチップが移動の最後にあれば、移動の割合の合計はほぼ 1（どれかが必ず選ばれる）', () => {
    const me = b; // ドスコイ: 移動は「常に → 接近する」1枚
    expect(me.chips.mv.at(-1)?.if).toBe('always');
    expect(rv[1].chips.filter((c) => c.role === 'mv').reduce((n, c) => n + c.share, 0)).toBeGreaterThan(0.95);
  });
  it('結果だけの記録（フレームなし）でも落ちない', () => {
    expect(reviewOf(undefined, undefined, a, 0).hurt).toEqual([]);
  });
});
