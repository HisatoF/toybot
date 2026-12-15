import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import { teamMove } from '../src/team-move';

function build(mv: string): Build {
  return { ...DEFAULT_BUILD, sub: 'none', chips: { mv: [{ if: 'always', do: mv }], at: [], df: [] } };
}

function pair() {
  const battle = createBattle(GAME_DATA, build('approach'), build('hold'), 'open', 1, false, [
    build('approach'),
    build('hold'),
  ]);
  const ctx = battle.ctx;
  const [me, en, mate, other] = ctx.M;
  Object.assign(me, { x: 80, y: 280, tg: 1 });
  Object.assign(mate, { x: 80, y: 320, tg: 1 });
  Object.assign(en, { x: 430, y: 300 });
  Object.assign(other, { x: 570, y: 550 });
  me.act.mv = mate.act.mv = 'approach';
  return { battle, ctx, me, en, mate };
}

describe('味方と並んで同じ相手を追うときの進路', () => {
  it('2台が今いる側へ開き、同じ狙いと作戦のまま接近する', () => {
    const { battle, me, en, mate } = pair();
    for (let i = 0; i < 24; i++) stepBattle(battle);
    expect(me.y).toBeLessThan(280 - me.s.r);
    expect(mate.y).toBeGreaterThan(320 + mate.s.r);
    for (const m of [me, mate]) {
      expect(m.tg).toBe(en.i);
      expect(m.act.mv).toBe('approach');
      expect(m.x).toBeGreaterThan(80 + m.s.r * 2);
    }
  });

  it('縦一列なら左右へ分かれ、速度は変えない', () => {
    const { ctx, me, en, mate } = pair();
    me.y = mate.y = en.y;
    mate.x = me.x + 44;
    const a = teamMove(ctx, me, en, 0.6, 0);
    const b = teamMove(ctx, mate, en, 0.6, 0);
    expect(a[1] * b[1]).toBeLessThan(0);
    for (const v of [a, b]) {
      expect(v[0]).toBeGreaterThan(0.45);
      expect(Math.hypot(...v)).toBeCloseTo(0.6);
    }
  });

  it('手動の指示や離脱・待機・物陰への移動には介入しない', () => {
    const { ctx, me, en } = pair();
    ctx.manual = [[1, 0]];
    expect(teamMove(ctx, me, en, 1, 0)).toEqual([1, 0]);
    ctx.manual = undefined;
    for (const act of ['retreat', 'hold', 'hide']) {
      me.act.mv = act;
      expect(teamMove(ctx, me, en, 1, 0)).toEqual([1, 0]);
    }
  });

  it('狙いが違う・味方が倒れた・既に離れている場合はそのまま', () => {
    const { ctx, me, en, mate } = pair();
    mate.tg = 3;
    expect(teamMove(ctx, me, en, 1, 0)).toEqual([1, 0]);
    mate.tg = en.i;
    mate.y = 450;
    expect(teamMove(ctx, me, en, 1, 0)).toEqual([1, 0]);
    mate.y = 320;
    mate.hp = 0;
    expect(teamMove(ctx, me, en, 1, 0)).toEqual([1, 0]);
  });

  it('散開先に障害物や柵があれば、元の進路を守る', () => {
    const { ctx, me, en, mate } = pair();
    ctx.obs.push([me.x + 24, me.y - 32, 10]);
    expect(teamMove(ctx, me, en, 1, 0)).toEqual([1, 0]);
    ctx.obs.length = 0;
    me.y = en.y = me.s.r;
    mate.y = me.y + 40;
    expect(teamMove(ctx, me, en, 1, 0)).toEqual([1, 0]);
  });

  it('射程維持で遮蔽物を回る間は経路を優先し、道が開いた後は古い経路に縛られない', () => {
    const { ctx, me, en } = pair();
    me.act.mv = 'keep';
    me.nav = { f: 0, x: 200, y: 200 };
    ctx.obs.push([250, 290, 35]);
    expect(teamMove(ctx, me, en, 1, -0.3)).toEqual([1, -0.3]);
    ctx.obs.length = 0;
    expect(teamMove(ctx, me, en, 1, 0)[1]).toBeLessThan(0);
    expect(teamMove(ctx, me, en, -1, 0)).toEqual([-1, 0]);
  });
});
