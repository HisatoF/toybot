import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build, ChipSet } from '@toybot/types';
import { createBattle, sim, simWithChipReview, stepBattle } from '../src';
import { watchChips } from '../src/chip-review';

const chip = (act: string, condition = 'always') => ({ if: condition, do: act });
const build = (chips: Partial<ChipSet>, parts: Partial<Build> = {}): Build => ({
  ...DEFAULT_BUILD,
  ...parts,
  chips: { mv: [], at: [], df: [], ...chips },
});
function setup(chips: Partial<ChipSet>, parts?: Partial<Build>) {
  const battle = createBattle(GAME_DATA, build(chips, parts), DEFAULT_BUILD, 'open', 2, true);
  const ctx = battle.ctx,
    [me, en] = ctx.M;
  const report = watchChips(ctx);
  const step = () => {
    stepBattle(battle);
    return report();
  };
  return { me, en, ctx, step };
}

describe('一度も選ばれなかった作戦の振り返り', () => {
  it('自分の札だけを調べ、実際の対戦の全フレーム・出来事・最終状態を変えない', () => {
    const a = build({
      mv: [chip('approach'), chip('retreat', 'behind'), chip('strafe', 'ahead')],
      at: [chip('sub'), chip('focus', 'shrink')],
      df: [chip('guard', 'ewind')],
    });
    const { result, unused } = simWithChipReview(GAME_DATA, a, NPCS[1], 'open', 17);
    expect(result).toEqual(sim(GAME_DATA, a, NPCS[1], 'open', 17, true));
    expect(unused).toContainEqual({ role: 'at', n: 1, reason: 'condition', matched: 0, count: 0 });
    for (const [role, index] of [
      ['mv', 6],
      ['at', 7],
      ['df', 8],
    ] as const) {
      const absent = a.chips[role].map((_, i) => i).filter((n) => result.F.every((f) => f.a[index] !== n));
      expect(unused.filter((c) => c.role === role).map((c) => c.n)).toEqual(absent);
    }
  });

  it('下位札の優劣判定は記憶を更新しない。境目でも判断・乱数が通常対戦と一致する', () => {
    const a = build({ mv: [chip('approach'), chip('retreat', 'behind')] });
    const make = () => createBattle(GAME_DATA, a, DEFAULT_BUILD, 'open', 42, true);
    const plain = make(),
      checked = make();
    const report = watchChips(checked.ctx);
    for (const b of [plain, checked]) {
      const me = b.ctx.M[0];
      me.hp = me.s.hp * 0.6;
      stepBattle(b);
      expect(me.behindOn).toBeUndefined();
      me.hp = me.s.hp * 0.87;
      me.hackT = 1;
      stepBattle(b);
      expect(me.rule.mv).toBe(-1);
    }
    expect(report()).toEqual([{ role: 'mv', n: 1, reason: 'priority', by: 0, count: 1, matched: 1 }]);
    expect(checked.ctx.r()).toEqual(plain.ctx.r());
    expect(checked.ctx.M).toEqual(plain.ctx.M);
  });

  it('条件と使用可否の両方が揃ったときだけ、実際に優先された札の番号とコマ数を返す', () => {
    const { me, step } = setup({
      mv: [chip('retreat', 'hp50'), chip('approach'), chip('strafe'), chip('hold', 'hp30'), chip('hide')],
    });
    expect(step()).toContainEqual({ role: 'mv', n: 2, reason: 'priority', by: 1, count: 1, matched: 1 });
    me.hp = me.s.hp * 0.4;
    me.mvT = 1;
    step();
    expect(step()).toEqual([
      { role: 'mv', n: 2, reason: 'priority', by: 0, count: 2, matched: 3 },
      { role: 'mv', n: 3, reason: 'condition', count: 0, matched: 0 },
      { role: 'mv', n: 4, reason: 'terrain', count: 3, matched: 3 },
    ]);
  });

  it('選ぶ機会がなかったときは条件不成立と言い切らず、動作中と防御優先を区別する', () => {
    const at = [chip('focus'), chip('jump', 'hp30')];
    const active = setup({ at });
    active.me.windT = 1;
    active.me.windAct = 'fire';
    expect(active.step()).toEqual([
      { role: 'at', n: 0, reason: 'busy', count: 1, matched: 1 },
      { role: 'at', n: 1, reason: 'busy', count: 0, matched: 0 },
    ]);
    const guarding = setup({ at, df: [chip('guard')] });
    expect(guarding.step()).toEqual([
      { role: 'at', n: 0, reason: 'defense', count: 1, matched: 1 },
      { role: 'at', n: 1, reason: 'defense', count: 0, matched: 0 },
    ]);
    guarding.me.guardT = guarding.ctx.guardMax;
    expect(guarding.step()).toEqual([{ role: 'at', n: 1, reason: 'condition', count: 0, matched: 0 }]);
  });

  it('盾の持続上限で選び直したときは、取り消された最初の候補を選択済みにしない', () => {
    const { me, ctx, step } = setup({ df: [chip('guard'), chip('dodge')] }, { legs: 'booster' });
    me.guardT = ctx.guardMax;
    expect(step()).toEqual([{ role: 'df', n: 0, reason: 'wait', count: 1, matched: 1 }]);
    expect(me.rule.df).toBe(1);
  });

  it('移動を続けたときは、より上の札が選ばれたと誤認しない', () => {
    const { me, step } = setup({ mv: [chip('retreat', 'hp50'), chip('approach')] });
    step();
    me.hp = me.s.hp * 0.4;
    expect(step()).toEqual([{ role: 'mv', n: 0, reason: 'held', count: 1, matched: 1 }]);
    expect(me.rule.mv).toBe(1);
  });

  it('盾と回避の直前待ち、足止め、先頭札のハッキング、膠着防止を区別する', () => {
    const { me, en, ctx, step } = setup(
      {
        mv: [chip('approach'), chip('retreat')],
        df: [chip('guard'), chip('guard', 'ewind'), chip('dodge', 'ewind'), chip('dodge')],
      },
      { legs: 'booster' },
    );
    ctx.t = 10;
    me.hackT = 1;
    me.slowT = 1;
    en.windT = 1;
    en.windAct = 'fire';
    expect(step().map((row) => row.reason)).toEqual(['hack', 'stall', 'hack', 'timing', 'timing', 'slow']);
  });

  it('空から落下弾が届く直前の盾は、再使用待ちで出せなかった場合も条件成立として数える', () => {
    const bot = build({ df: [chip('guard', 'ewind')] });
    const b = createBattle(GAME_DATA, bot, { ...DEFAULT_BUILD, sub: 'sky' }, 'open', 2, true);
    const [me, en] = b.ctx.M;
    me.guardCd = 1;
    b.ctx.bombs.push({ x: me.x, y: me.y, o: en.i, sb: en.s.p.sub, t: 0.2, follow: 0 });
    const report = watchChips(b.ctx);
    stepBattle(b);
    expect(report()).toEqual([{ role: 'df', n: 0, reason: 'wait', count: 1, matched: 1 }]);
  });

  it('上位の攻撃札が使えたときにも、下位の距離・装備・設置上限・再使用待ちを調べる', () => {
    const { me, ctx, step } = setup(
      { at: [chip('focus'), chip('lunge'), chip('finish'), chip('place'), chip('sub')] },
      { main: 'hammer', device: 'mine' },
    );
    for (let i = 0; i < me.s.p.device.max; i++) ctx.mines.push({ x: 50, y: 50, o: 0, arm: 1 });
    expect(step().map((row) => row.reason)).toEqual(['range', 'equipment', 'limit', 'wait']);
  });

  it('サブの見通しが必要なときだけ障害物を理由にする', () => {
    const run = (sub: string) => {
      const { ctx, me, en, step } = setup({ at: [chip('sub')] }, { sub });
      me.x = 100;
      en.x = 200;
      me.scd = 0;
      ctx.solid.push([150, me.y, 20]);
      return step();
    };
    expect(run('missile')).toEqual([{ role: 'at', n: 0, reason: 'sight', count: 1, matched: 1 }]);
    expect(run('bomb')).toEqual([]);
  });
});
