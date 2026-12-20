import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, sim, stepBattle } from '../src';
import { pick } from '../src/chips';

const still: Build = {
  ...DEFAULT_BUILD,
  sub: 'none',
  chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] },
};
const laser = { ...still, main: 'laser' };
const guard: Build = { ...still, chips: { ...still.chips, df: [{ if: 'ewind', do: 'guard' }] } };
const duel = (a: Build, b: Build, side = 0) => createBattle(GAME_DATA, side ? b : a, side ? a : b, 'open', 1, true);

describe('全機が同じ時点の相手を見て作戦を決める（ADR-253）', () => {
  it.each([0, 1])('攻撃側が %i 番でも、光線が出る瞬間まで構えて読み勝つ', (side) => {
    const b = duel(laser, guard, side);
    const { M, E } = b.ctx;
    M[0].cd = M[1].cd = 0.3;
    while (b.ctx.fi < 90 && !E.some((e) => e.beam)) stepBattle(b);
    const beam = E.find((e) => e.beam);
    expect(beam?.from).toBe(side);
    expect(E.find((e) => e.f === beam?.f && e.from === side && e.hit)?.g).toBe(true);
    expect(M[1 - side].reads).toBe(1);
    expect(M[1 - side].fired.df).toEqual([1]);
  });

  it.each([0, 1])('攻撃側が %i 番でも、溜めから飛んだ弾へ移る間に盾を下ろしたと誤認しない', (side) => {
    const rifle: Build = {
      ...still,
      main: 'rifle',
      chips: { ...still.chips, at: [{ if: 'ejustguard', do: 'focus' }] },
    };
    const b = duel(rifle, guard, side);
    const { M, E } = b.ctx;
    while (b.ctx.fi < 90 && !E.some((e) => e.from === side && e.fire)) stepBattle(b);
    expect(E.some((e) => e.from === side && e.fire)).toBe(true);
    stepBattle(b);
    stepBattle(b);
    expect(M[1 - side].guard).toBe(true);
    expect(M[1 - side].fired.df).toEqual([1]);
    expect(M[side].fired.at).toEqual([0]);
  });

  it('両者が同時に溜めた光線は直前に両方とも取り消されず、同じフレームに出る', () => {
    const armed = { ...guard, main: 'laser' };
    const b = duel(armed, armed);
    b.ctx.M[0].cd = b.ctx.M[1].cd = 0.3;
    while (b.ctx.fi < 90 && !b.ctx.E.some((e) => e.beam)) stepBattle(b);
    const shots = b.ctx.E.filter((e) => e.beam);
    expect(shots.map((e) => e.from)).toEqual([0, 1]);
    expect(shots[0].f).toBe(shots[1].f);
    expect(b.ctx.M.every((m) => !m.guard)).toBe(true);
  });

  it('両者の「敵が構えたら」は同じ判断の途中で片方だけ反応しない', () => {
    const bot: Build = {
      ...still,
      chips: { ...still.chips, df: [{ if: 'always', do: 'guard' }], mv: [{ if: 'eguard', do: 'approach' }] },
    };
    const b = duel(bot, bot);
    stepBattle(b);
    expect(b.ctx.M.map((m) => m.rule.mv)).toEqual([-1, -1]);
    // 最初の移動保持が明けた後はどちらも反応する。
    for (let f = 0; f < 18; f++) stepBattle(b);
    expect(b.ctx.M.map((m) => m.rule.mv)).toEqual([0, 0]);
  });

  it('狙う敵が替わったら以前の敵に届かなかった秒数は引き継がない', () => {
    const bot: Build = { ...still, main: 'hammer', chips: { ...still.chips, at: [{ if: 'noreach', do: 'focus' }] } };
    const b = createBattle(GAME_DATA, bot, still, 'open', 1, true, [still, still]);
    const { ctx } = b,
      [me, old, , next] = ctx.M;
    me.tg = old.i;
    me.farSince = 0;
    ctx.t = 4;
    old.hp = 0;
    stepBattle(b);
    expect(me.tg).toBe(next.i);
    expect(me.farSince).toBe(4);
    expect(me.fired.at).toEqual([0]);
  });

  it('チーム戦では狙いを変えず、もう1台の攻撃が届く直前にそちらへ盾を向ける', () => {
    const b = createBattle(GAME_DATA, guard, still, 'open', 1, true, [still, laser]);
    const { M } = b.ctx;
    for (const [i, x, y] of [
      [0, 300, 300],
      [1, 400, 300],
      [2, 120, 100],
      [3, 300, 500],
    ])
      Object.assign(M[i], { x, y, cd: 9 });
    Object.assign(M[3], { windT: b.ctx.readThreat.dodgeAt + 2 * b.ctx.dt, windAct: 'fire' });
    stepBattle(b);
    expect(M[0].guard).toBe(false);
    stepBattle(b);
    expect(M[3].tg).toBe(0);
    expect(M[0].tg).toBe(1);
    expect(M[0].guard).toBe(true);
    expect(M[0].head).toBeGreaterThan(0);
    expect(M[0].head).toBeLessThan(Math.PI / 2);
  });

  it('回避は発射待ちの弾の飛行時間も考え、別の溜めが始まっても先に届く弾を見る', () => {
    const bot: Build = { ...guard, legs: 'booster', chips: { ...guard.chips, df: [{ if: 'ewind', do: 'dodge' }] } };
    const b = duel(bot, { ...still, main: 'rifle' });
    const { ctx } = b,
      [me, en] = ctx.M;
    me.x = 50;
    en.x = 550;
    Object.assign(en, { pendingShot: 'fire', aimX: me.x, aimY: me.y });
    expect(pick(ctx, me, en, 500, 'df')[0]).not.toBe('dodge');
    en.x = 350;
    expect(pick(ctx, me, en, 300, 'df')[0]).toBe('dodge');
    // 発射時は再使用待ち。回避が間に合う距離に弾がある間に再び使えるようにする。
    me.dodgeCd = 1;
    stepBattle(b);
    expect(ctx.shots.length).toBeGreaterThan(0);
    me.dodgeCd = 0;
    Object.assign(en, { windAct: 'fire', windT: 1 });
    expect(pick(ctx, me, en, 300, 'df')[0]).toBe('dodge');
  });
});

describe('溜め攻撃に対する防御の時機', () => {
  it.each(['near', 'always'])('溜め中の盾だけが直前まで待ち、%s の盾と溜め中の移動は待たない', (condition) => {
    const bot: Build = {
      ...guard,
      chips: {
        ...guard.chips,
        mv: [{ if: 'ewind', do: 'retreat' }],
        df: [...guard.chips.df, { if: condition, do: 'guard' }],
      },
    };
    const { ctx } = duel(bot, laser);
    const [me, en] = ctx.M;
    Object.assign(en, { windAct: 'fire', windT: ctx.readThreat.dodgeAt + ctx.dt });
    expect(pick(ctx, me, en, 80, 'df').slice(0, 2)).toEqual(['guard', 1]);
    expect(pick(ctx, me, en, 80, 'mv')[0]).toBe('retreat');
    en.windT = ctx.readThreat.dodgeAt;
    expect(pick(ctx, me, en, 80, 'df').slice(0, 2)).toEqual(['guard', 0]);
  });

  it.each([
    { main: 'cannon', distance: 300 },
    { main: 'upper', distance: 50 },
    { main: 'hammer', distance: 155, action: 'lunge' },
    { main: 'lance', distance: 95, action: 'lunge' },
    { main: 'hammer', distance: 160, action: 'jump' },
    { main: 'hammer', distance: 275, sub: 'missile' },
  ])('届く直前に盾を構え、最初の一撃を防ぎ切る（$main・距離$distance）', ({ main, distance, action, sub }) => {
    const attack: Build = {
      ...still,
      main,
      sub: sub ?? 'none',
      chips: { ...still.chips, at: action ? [{ if: 'always', do: action }] : [] },
    };
    const b = duel(attack, guard);
    const { ctx } = b,
      [en, me] = ctx.M;
    Object.assign(en, { x: 100, cd: action === 'jump' ? 9 : 0, scd: 0 });
    Object.assign(me, { x: en.x + distance, cd: 9 });
    while (ctx.fi < 90 && !ctx.E.some((e) => e.from === en.i && e.hit)) stepBattle(b);
    expect(ctx.E.some((e) => e.from === en.i && e.hit && e.g)).toBe(true);
    expect(me.guardT).toBeGreaterThan(0);
    expect(me.guardT - ctx.dt).toBeLessThanOrEqual(ctx.readThreat.dodgeAt + 1e-9);
    expect(ctx.E.some((e) => e.from === me.i && e.just === 'guard')).toBe(true);
    expect(me.hp).toBe(me.s.hp);
    expect(me.fired.df).toEqual([1]);
  });

  it.each(['guard', 'dodge'])('空から落下弾の落下位置が決まり、着弾直前で範囲内のときだけ %s を選ぶ', (act) => {
    const bot: Build = {
      ...guard,
      legs: 'booster',
      chips: { ...guard.chips, df: [{ if: 'ewind', do: act }], mv: [{ if: 'ewind', do: 'retreat' }] },
    };
    const { ctx } = duel(bot, { ...still, sub: 'sky' });
    const [me, en] = ctx.M;
    const bo = { o: en.i, sb: en.s.p.sub, x: me.x, y: me.y, t: ctx.readThreat.dodgeAt, follow: 0.1 };
    ctx.bombs.push(bo);
    const defense = () => pick(ctx, me, en, 300, 'df')[0];
    expect(defense()).toBeNull();
    bo.follow = 0;
    bo.t += ctx.dt;
    expect(defense()).toBeNull();
    bo.t = ctx.readThreat.dodgeAt;
    bo.x = me.x + me.s.r + bo.sb.radius + 1;
    expect(defense()).toBeNull();
    bo.x -= 1;
    expect(defense()).toBe(act);
    expect(pick(ctx, me, en, 300, 'mv')[0]).not.toBe('retreat');
    ctx.obs.push([me.x + 28, me.y, 5]);
    expect(defense()).toBeNull();
  });
});

describe('移動の保持と攻撃の休止', () => {
  const runner: Build = {
    ...still,
    main: 'hammer',
    chips: {
      ...still.chips,
      mv: [
        { if: 'always', do: 'approach' },
        { if: 'always', do: 'hold' },
      ],
    },
  };

  it('1フレームだけ手で後退しても手を離したら作戦に戻る', () => {
    const b = duel(runner, still),
      me = b.ctx.M[0];
    stepBattle(b);
    stepBattle(b, [[-1, 0]]);
    expect(me.act.mv).toBe('retreat');
    stepBattle(b);
    expect(me.rule.mv).toBe(0);
    expect(me.act.mv).toBe('approach');
  });

  it('移動を選んだ直後でもハッキングで止まった先頭札は使わない', () => {
    const b = duel(runner, still),
      me = b.ctx.M[0];
    stepBattle(b);
    expect(me.rule.mv).toBe(0);
    me.hackT = 1;
    stepBattle(b);
    expect(me.rule.mv).toBe(1);
    expect(me.act.mv).toBe('hold');
  });

  it('集中は60フレーム、休止は30フレーム。休止明けまで締めの一発は選ばない', () => {
    const bot: Build = {
      ...still,
      main: 'hammer',
      sub: 'shime',
      chips: {
        ...still.chips,
        at: [
          { if: 'always', do: 'focus' },
          { if: 'always', do: 'finish' },
        ],
      },
    };
    const b = duel(bot, { ...still, main: 'hammer' }),
      [me, en] = b.ctx.M;
    en.x = me.x + 200;
    me.scd = 2;
    for (let f = 0; f < 90; f++) {
      stepBattle(b);
      expect(me.focusT > 0).toBe(f < 60);
      expect(me.focusRec > 0).toBe(f >= 60);
      expect(me.fired.at[1]).toBe(0);
    }
    stepBattle(b);
    expect(me.focusRec).toBe(0);
    expect(me.fired.at[1]).toBe(1);
    expect(b.ctx.E.some((e) => e.finish)).toBe(true);
  });
});

it('チャフで弾が消えても、録画ありと再計算で勝敗・残り耐久・作戦の出番が一致する', () => {
  const npc = (name: string) => NPCS.find((n) => n.name === name)!;
  const run = (rec: boolean) => sim(GAME_DATA, npc('ピョンタ'), npc('モクモク'), 'open', 1, rec);
  const recorded = run(true),
    plain = run(false);
  expect(recorded.E.some((e) => e.kind === 'chaff')).toBe(true);
  expect(plain.E).toHaveLength(0);
  const summary = (r: typeof recorded) => [r.win, r.t, r.ko, r.M.map((m) => [m.hp, m.fired, m.shots, m.hits])];
  expect(summary(plain)).toEqual(summary(recorded));
});
