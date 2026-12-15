import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build, Obstacle } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import { coverDir } from '../src/cover';
import { segBlocked } from '../src/geometry';

function arena(...obs: Obstacle[]) {
  const build: Build = { ...DEFAULT_BUILD, frame: 'S' };
  const { ctx } = createBattle(GAME_DATA, build, build, 'open', 1, false);
  const [me, en] = ctx.M;
  Object.assign(me, { x: 300, y: 300 });
  Object.assign(en, { x: 100, y: 300 });
  ctx.obs = obs;
  return { ctx, me, en, move: () => coverDir(ctx, me, en) };
}

describe('障害物に隠れる', () => {
  it('車体全体が隠れていれば近くに別の物があっても離れず、相手が横へ回ったら選び直す', () => {
    const { en, move } = arena([200, 300, 32], [300, 350, 30]);
    expect(move()).toEqual([0, 0]);
    en.y = 200;
    expect(move()).not.toEqual([0, 0]);
  });

  it('近い柱の裏まで回り込むよりも、直接入れる陰を選ぶ', () => {
    const { move } = arena([342, 300, 26], [220, 360, 24]);
    const [vx, vy] = move();
    expect(vx).toBeLessThan(0);
    expect(vy).toBeGreaterThan(0);
  });

  it('近くても裏が場外になる柱は目指さない', () => {
    const { me, move } = arena([557, 300, 30], [410, 415, 30]);
    me.x = 470;
    const [vx, vy] = move();
    expect(vx).toBeLessThan(0);
    expect(vy).toBeGreaterThan(0);
  });

  it('真裏に別の物が重なるときは車体の入る側へずらす', () => {
    const { me, move } = arena([300, 300, 24], [366, 320, 22]);
    me.y = 200;
    const [vx, vy] = move();
    expect(vx).toBeGreaterThan(0);
    expect(vx).toBeLessThan(0.5);
    expect(vy).toBeGreaterThan(0.8);
  });

  it('同じ距離なら固定物を優先し、壊れた後は動く物の陰も使う', () => {
    const { ctx, move } = arena([210, 370, 24], [210, 230, 24]);
    ctx.loose = [{ i: 0, o: ctx.obs[0], mass: 1, vx: 0, vy: 0 }];
    expect(move()[1]).toBeLessThan(0);
    ctx.obs.pop();
    expect(move()[1]).toBeGreaterThan(0);
  });

  it('隠れる物がすべてなくなった途中のフレームでも止まれる', () => {
    expect(arena().move()).toEqual([0, 0]);
  });

  it('工場で柵が狭まったら左端のチューブを離れ、中央のテープの陰に入る', () => {
    const build = (mv: string): Build => ({
      ...DEFAULT_BUILD,
      frame: 'M',
      legs: 'dash',
      chips: { mv: [{ if: 'always', do: mv }], at: [], df: [] },
    });
    const battle = createBattle(GAME_DATA, build('hide'), build('hold'), 'factory', 1, false);
    const { ctx } = battle;
    const [me, en] = ctx.M;
    ctx.edge = 180;
    Object.assign(me, { x: 197, y: 337, cd: 100, scd: 100 });
    Object.assign(en, { x: 228, y: 265, cd: 100, scd: 100 });
    expect(segBlocked(me.x, me.y, en.x, en.y, ctx.obs)).toBe(false);
    for (let i = 0; i < 60; i++) stepBattle(battle);
    expect(me.act.mv).toBe('hide');
    expect(segBlocked(me.x, me.y, en.x, en.y, [ctx.obs[0]])).toBe(true);
  });
});
