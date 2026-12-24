import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import { recordOf, type MatchInput } from './match-record';
import { keepReview, lastUse, percent, reviewForMatch, reviewOf, reviewView, stopRows } from './review';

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
  it('結果だけの記録（フレームなし）に「出番なし」の札を作らない', () => {
    expect(reviewOf(undefined, undefined, a, 0)).toEqual({ hurt: [], chips: [] });
    expect(reviewOf([], [], a, 0).chips).toEqual([]);
  });
  it('覚えた振り返りから、同じ条件・同じ行動の札の出番が引ける（作戦タブの札に出す）', () => {
    expect(lastUse('mv', a.chips.mv[0])).toBeUndefined();
    expect(keepReview(rv[0])).toBe(rv[0]);
    for (const c of rv[0].chips)
      expect(lastUse(c.role, c)).toBe(
        rv[0].chips.find((x) => x.role === c.role && x.if === c.if && x.do === c.do)!.share,
      );
    // 前の試合になかった札は、出番を出さない
    expect(lastUse('mv', { if: 'shrink', do: 'hide' })).toBeUndefined();
    // 結果だけの記録には出番の情報がない
    keepReview(reviewOf(undefined, undefined, a, 0));
    expect(lastUse('mv', a.chips.mv[0])).toBeUndefined();
  });
  it('1 枚も選ばれなかった試合でも、記録があれば全札の出番は 0 と分かる', () => {
    const c = { if: 'shrink', do: 'keep' };
    const me = { ...DEFAULT_BUILD, chips: { mv: [c], at: [], df: [] } };
    const setup = { a: me, b, stage: 'open', seed: 7 };
    const { rec } = recordOf(sim(GAME_DATA, me, b, setup.stage, setup.seed, true), setup);
    expect(reviewForMatch(rec, true)?.chips.map((x) => x.share)).toEqual([0]);
    expect(lastUse('mv', c)).toBe(0);
    expect(reviewForMatch({ ...rec, frames: [] }, true)).toBeNull();
    expect(lastUse('mv', c)).toBeUndefined();
  });
  it('観戦では出番を保ち、自分のチーム戦の後は直前の 1 対 1 の出番を消す', () => {
    const { rec } = recordOf(r, { a, b, stage: 'open', seed: 7 });
    const chip = a.chips.mv[0];
    expect(reviewForMatch(rec, true)).toEqual(rv[0]);
    const before = lastUse('mv', chip);
    expect(before).toBeDefined();
    const setup: MatchInput = { a, b, stage: 'open', seed: 7, mates: [b, a] };
    const { rec: team } = recordOf(sim(GAME_DATA, a, b, setup.stage, setup.seed, true, undefined, setup.mates), setup);
    expect(reviewForMatch(team, false)).toBeNull();
    expect(lastUse('mv', chip)).toBe(before);
    expect(reviewForMatch(team, true)).toBeNull();
    expect(lastUse('mv', chip)).toBeUndefined();
  });
  it('条件を満たしても上の札が選ばれたら 0%。集中は効果が続いた時間と選ばれた時間を分ける', () => {
    const mv = [
      { if: 'always', do: 'keep' },
      { if: 'always', do: 'retreat' },
    ];
    const me = { ...DEFAULT_BUILD, chips: { mv, at: [{ if: 'always', do: 'focus' }], df: [] } };
    const { F } = sim(GAME_DATA, me, b, 'open', 7, true);
    const [top, lower, focus] = reviewOf(F, [], me, 0).chips;
    expect(top.share).toBeGreaterThan(0);
    expect(lower.share).toBe(0);
    const selected = F.filter((f) => f.a[7] === 0).length;
    expect(selected).toBeGreaterThan(0);
    expect(F.filter((f) => f.a[4] === 'focus').length).toBeGreaterThan(selected);
    expect(focus.share).toBe(selected / F.length);
  });
  it('出番なしと、60秒の試合で1コマだけ選ばれた札を区別する', () => {
    expect([0, 1 / (30 * 60), 0.005, 0.426, 1].map(percent)).toEqual(['0%', '<1%', '1%', '43%', '100%']);
  });
  it('同じ条件・行動の2枚目が出番なしなら、ガレージでも1枚目の割合を写さない', () => {
    const chip = { if: 'always', do: 'keep' };
    const other = { if: 'near', do: 'retreat' };
    keepReview({
      hurt: [],
      chips: [
        { role: 'mv', n: 0, ...chip, share: 1 },
        { role: 'mv', n: 1, ...chip, share: 0 },
      ],
    });
    expect(lastUse('mv', chip, [other])).toBe(1);
    expect(lastUse('mv', chip, [other, chip])).toBe(0);
    expect(lastUse('mv', chip, [chip, chip])).toBeUndefined();
    keepReview({ hurt: [], chips: [] });
  });
  it('画面に出す形には、どの札か（役割と上から何枚目か）が入る（押すと作戦タブのその札へ）', () => {
    const v = reviewView(rv[0], b);
    expect(v.chips.map((c) => [c.key, c.n])).toEqual(rv[0].chips.map((c) => [c.role, c.n]));
  });
});

describe('攻撃が止められた所（ADR-237）', () => {
  it('当たり・多い外れ 2 つ・減った傷・いちばん長く撃てなかった理由を出す', () => {
    const rows = stopRows(
      {
        shot: { hit: 40, range: 30, out: 20, wall: 8, dodge: 2 },
        cut: { guard: 50, armor: 50 },
        idle: { far: 9, turn: 3 },
      },
      300,
      30,
    );
    expect(rows.map((r) => r.key)).toEqual(['hit', 'range', 'out', 'cut', 'far']);
    expect(rows[0].share).toBeCloseTo(0.4);
    expect(rows[3].share).toBeCloseTo(0.25);
    expect(rows[4].share).toBeCloseTo(0.3);
  });

  it('小さい割合（5% 未満）は出さない', () => {
    const rows = stopRows({ shot: { hit: 99, aim: 1 }, cut: { guard: 1, armor: 0 }, idle: { los: 0.5 } }, 500, 30);
    expect(rows.map((r) => r.key)).toEqual(['hit']);
  });
});
