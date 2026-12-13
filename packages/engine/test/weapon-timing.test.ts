import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import { fireWeapons } from '../src/weapons';

const idle: Build = { ...DEFAULT_BUILD, main: 'hammer', sub: 'none', chips: { mv: [], at: [], df: [] } };

/** 正面・距離200。主武器だけ再使用待ちとし、サブは作戦で撃つ。 */
function duel({ main = 'hammer', sub = 'superball', when = 'charged' } = {}) {
  const a: Build = { ...idle, main, sub, chips: { ...idle.chips, at: [{ if: when, do: 'sub' }] } };
  const b = createBattle(GAME_DATA, a, idle, 'open', 0, true);
  const { ctx } = b,
    [me, en] = ctx.M;
  me.x = 200;
  en.x = 400;
  me.y = en.y = 300;
  me.cd = 1;
  me.scd = 0;
  const step = (x = 0) =>
    stepBattle(b, [
      [x, 0],
      [0, 0],
    ]);
  return { step, ctx, me, en };
}

describe('防御・休止と武器の発射', () => {
  it.each([{ guard: true }, { dodgeT: 0.3 }, { focusRec: 1 }, { launched: true }])(
    '%o の間は、溜め終わりの主・サブの一発を中断し、攻撃直後にもならない',
    (block) => {
      for (const kind of ['fire', 'missile']) {
        const { ctx, me, en } = duel({ main: 'rifle', sub: 'missile' });
        const before = me.evAtk;
        Object.assign(me, block, { pendingShot: kind, aimX: en.x, aimY: en.y, cd: 0, subCharge: 0.75 });
        fireWeapons(ctx);
        expect(me.pendingShot).toBeNull();
        expect(me.shots).toBe(0);
        expect(me.evAtk).toBe(before);
        expect(me.cd).toBeLessThanOrEqual(0);
        expect(me.scd).toBeLessThanOrEqual(0);
        expect(me.subCharge).toBe(0.75);
        expect(me.windT).toBe(0);
      }
    },
  );

  it('集中が切れた直後は連射の残弾を保持し、休止が終わってから撃つ', () => {
    const { step, me, ctx } = duel({ main: 'gatling' });
    me.focusT = ctx.dt;
    me.burstLeft = 2;
    me.burstT = 0;
    step();
    expect(me.focusRec).toBeGreaterThan(0);
    expect(me.shots).toBe(0);
    expect(me.burstLeft).toBe(2);
    me.focusRec = ctx.dt;
    step();
    expect(me.shots).toBe(1);
    expect(me.burstLeft).toBe(1);
  });
});

describe('サブ武器のため撃ち', () => {
  it('射程外・障害物の陰・旋回中はためず、撃てる間に待った分だけを次の弾に乗せる', () => {
    const { step, ctx, me, en } = duel({ when: 'hp50' });
    const tick = ctx.subCharge.perSec * ctx.dt;
    step();
    expect(me.subCharge).toBeCloseTo(tick);
    en.x = me.x + me.s.p.sub.range + 1;
    step();
    en.x = 400;
    ctx.solid.push([300, 300, 20]);
    step();
    ctx.solid.pop();
    me.sface = Math.PI;
    step();
    expect(me.subCharge).toBeCloseTo(tick);
    me.sface = 0;
    me.hp = me.s.hp / 2;
    step();
    expect(ctx.shots[0].dmg).toBeCloseTo(me.s.p.sub.dmg * (1 + tick));
    expect(me.subCharge).toBe(0);
  });

  it('主武器を溜め始めたフレームや連射の途中はためない', () => {
    const { step, me } = duel({ main: 'gatling' });
    me.cd = 0;
    step();
    expect(me.windT).toBeGreaterThan(0);
    expect(me.subCharge ?? 0).toBe(0);
    me.windT = 0;
    me.windAct = null;
    me.burstLeft = 2;
    me.burstT = 0;
    step();
    expect(me.burstLeft).toBe(1);
    expect(me.subCharge ?? 0).toBe(0);
  });

  it('再使用待ちが明けて最初に選べるフレームで撃てば倍率は付かない', () => {
    const { step, ctx, me } = duel({ when: 'always' });
    me.scd = ctx.dt;
    step();
    step();
    expect(ctx.shots[0].dmg).toBe(me.s.p.sub.dmg);
  });

  it('移動で射程に入った直後に「常に → サブを撃つ」で撃てば倍率は付かない', () => {
    const { step, ctx, me, en } = duel({ when: 'always' });
    en.x = me.x + me.s.p.sub.range + 0.05;
    step(1);
    expect(en.x - me.x).toBeLessThan(me.s.p.sub.range);
    step(1);
    expect(ctx.shots[0].dmg).toBe(me.s.p.sub.dmg);
  });

  it('ミサイルを選んでから発射までの予備動作は、ため撃ちの待ち時間に含めない', () => {
    const { step, ctx, me } = duel({ sub: 'missile', when: 'always' });
    me.subCharge = 0.75;
    step();
    expect(me.windAct).toBe('missile');
    for (let i = 0; i < 30 && me.shots === 0; i++) step();
    expect(ctx.shots[0].dmg).toBeCloseTo(me.s.p.sub.dmg * 1.75);
    expect(me.subCharge).toBe(0);
  });

  it('毎秒50％のため撃ちは、撃てる状態が90フレーム続くと満タンになる', () => {
    const { step, ctx, me } = duel({ sub: 'bomb' });
    for (let f = 0; f < 89; f++) step();
    expect(me.subCharge).toBeLessThan(ctx.subCharge.max);
    step();
    expect(me.subCharge).toBe(ctx.subCharge.max);
    step();
    expect(ctx.bombs[0].k).toBe(1 + ctx.subCharge.max);
  });

  it('主武器の溜めが終わった瞬間に、溜め始めのサブの指示で撃たない', () => {
    const { step, me, ctx } = duel({ main: 'rifle', sub: 'bomb', when: 'hp50' });
    me.hp = me.s.hp / 2;
    me.cd = 0;
    step();
    expect(me.windAct).toBe('fire');
    expect(me.act.at).toBe('sub');
    me.hp = me.s.hp;
    while (me.windT > 0) step();
    expect(ctx.bombs).toHaveLength(0);
    expect(me.scd).toBeLessThanOrEqual(0);
  });

  it('爆弾は向きや遮蔽物に関係なく射程内だけでためられ、発射時に上限を消費する', () => {
    const { step, ctx, me, en } = duel({ sub: 'bomb' });
    ctx.solid.push([300, 300, 20]);
    me.sface = Math.PI;
    en.x = me.x + me.s.p.sub.range + 1;
    step();
    expect(me.subCharge ?? 0).toBe(0);
    en.x--;
    me.subCharge = ctx.subCharge.max - (ctx.subCharge.perSec * ctx.dt) / 2;
    step();
    expect(me.subCharge).toBe(ctx.subCharge.max);
    step();
    expect(ctx.bombs[0].k).toBe(1 + ctx.subCharge.max);
    expect(me.subCharge).toBe(0);
  });
});
