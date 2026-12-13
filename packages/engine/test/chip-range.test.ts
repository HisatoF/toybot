import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import { cond, updateRangeConds } from '../src/chips';

const still: Build = {
  ...DEFAULT_BUILD,
  sub: 'none',
  chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] },
};
const duel = (me: Partial<Build> = {}, en: Partial<Build> = {}) =>
  createBattle(GAME_DATA, { ...still, ...me }, { ...still, ...en }, 'open', 1, false);

describe('作戦チップの射程と距離（ADR-142・187）', () => {
  it('実戦でドリルが届いたら接近をやめ、当てながら「届かない」で集中しない', () => {
    const b = duel({
      main: 'drill',
      chips: {
        mv: [
          { if: 'far', do: 'approach' },
          { if: 'always', do: 'strafe' },
        ],
        at: [{ if: 'noreach', do: 'focus' }],
        df: [],
      },
    });
    const [me, en] = b.ctx.M;
    while (b.ctx.t < 3.5 && stepBattle(b));
    expect(en.hp).toBeLessThan(en.s.hp);
    expect(me.fired.mv[0]).toBeGreaterThan(0);
    expect(me.fired.mv[1]).toBeGreaterThan(0);
    expect(me.fired.at[0]).toBe(0);
  });

  it.each(['drill', 'hammer', 'pile', 'upper'])(
    '%s は相手の半径を含めて届き、どのサイズでも密着前に射程外が解除される',
    (main) => {
      for (const frame of ['S', 'M', 'L'] as const) {
        const { ctx } = duel({ main, frame });
        const [me, en] = ctx.M;
        const reach = me.s.p.main.range + en.s.r;
        expect(cond(ctx, 'far', me, en, reach)).toBe(false);
        updateRangeConds(ctx, me, reach + 1);
        expect(me.farOn).toBe(true);
        ctx.t = 3;
        updateRangeConds(ctx, me, reach);
        expect(me.farOn).toBe(true); // 移動には遊び幅がある
        expect(cond(ctx, 'noreach', me, en, reach)).toBe(false);
        expect(me.farSince).toBeUndefined();
        updateRangeConds(ctx, me, me.s.r + en.s.r + 1);
        expect(me.farOn).toBe(false);
      }
    },
  );

  it('射撃の射程外は従来の遊び幅を保ち、射程に入ると「届かない」の連続時間は切れる', () => {
    const { ctx } = duel();
    const [me, en] = ctx.M;
    const range = me.s.p.main.range;
    updateRangeConds(ctx, me, range + 1);
    ctx.t = 3;
    updateRangeConds(ctx, me, range);
    expect(me.farOn).toBe(true);
    expect(cond(ctx, 'noreach', me, en, range)).toBe(false);
    updateRangeConds(ctx, me, range - ctx.motion.condBand!);
    expect(me.farOn).toBe(false);
    ctx.t = 4;
    updateRangeConds(ctx, me, range + 1);
    expect(me.farSince).toBe(4);
  });

  it('「近い」は120ちょうどから成立し、遊び幅ぶん戻ると解除される', () => {
    const { ctx } = duel();
    const [me, en] = ctx.M;
    expect(cond(ctx, 'near', me, en, 120)).toBe(true);
    updateRangeConds(ctx, me, 121);
    expect(me.nearOn).toBe(false);
    updateRangeConds(ctx, me, 120);
    expect(me.nearOn).toBe(true);
    updateRangeConds(ctx, me, 121);
    expect(me.nearOn).toBe(true);
    updateRangeConds(ctx, me, 120 + ctx.motion.condBand!);
    expect(me.nearOn).toBe(false);
  });

  it('チーム戦では狙う相手の半径を使い、もう1台はその場の距離で判定する', () => {
    const { ctx } = createBattle(GAME_DATA, { ...still, main: 'drill' }, { ...still, frame: 'S' }, 'open', 1, false, [
      still,
      { ...still, frame: 'L' },
    ]);
    const [me, small, , large] = ctx.M;
    const d = me.s.p.main.range + small.s.r + 1;
    me.tg = large.i;
    updateRangeConds(ctx, me, d);
    expect(me.farOn).toBe(false);
    expect(cond(ctx, 'far', me, small, d, true)).toBe(true);
    expect(cond(ctx, 'near', me, small, 121, true)).toBe(false);
    // フレーム冒頭の狙いの札は、前のフレームより離れた相手を今の距離で見る
    expect(cond(ctx, 'far', me, large, 200)).toBe(true);
    expect(cond(ctx, 'near', me, large, 200)).toBe(false);
    updateRangeConds(ctx, me, 200);
    expect(cond(ctx, 'near', me, small, 120, true)).toBe(true);
    ctx.t = 3;
    expect(cond(ctx, 'noreach', me, large, 200)).toBe(true);
    expect(cond(ctx, 'noreach', me, large, d)).toBe(false);
    expect(cond(ctx, 'noreach', me, small, 200, true)).toBe(false);
  });
});

describe('試合の流れの境界（ADR-187・188）', () => {
  it.each(['ahead', 'behind'] as const)('%s は耐久の割合の差が15％ちょうどで成立し、遊び幅の境目も含む', (key) => {
    const { ctx } = duel();
    const [me, en] = ctx.M;
    const [high, low] = key === 'ahead' ? [me, en] : [en, me];
    high.hp = high.s.hp * 0.6;
    low.hp = low.s.hp * 0.45 + 1;
    expect(cond(ctx, key, me, en, 100)).toBe(false);
    low.hp--;
    expect(cond(ctx, key, me, en, 100)).toBe(true);
    low.hp = low.s.hp * 0.5;
    expect(cond(ctx, key, me, en, 100)).toBe(true);
    low.hp++;
    expect(cond(ctx, key, me, en, 100)).toBe(false);
  });

  it('毎フレームの時刻を足し合わせても、射程外3秒・試合開始12秒のフレームで成立する', () => {
    const { ctx } = duel();
    const [me, en] = ctx.M;
    const d = me.s.p.main.range + 1;
    for (let f = 0; f <= 360; f++) {
      updateRangeConds(ctx, me, d);
      expect(cond(ctx, 'noreach', me, en, d)).toBe(f >= 90);
      expect(cond(ctx, 'late', me, en, d)).toBe(f >= 360);
      ctx.t += ctx.dt;
    }
  });
});
