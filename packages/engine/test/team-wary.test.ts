// チーム戦の守り（ADR-207）: 防御のチップは、狙っている相手のほかに、自分を狙っているもう 1 台の敵も見る（rules.team.wary）
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { Build, Chip } from '@toybot/types';
import { createBattle, sim, stepBattle } from '../src';
import { pick } from '../src/chips';
import { hunterOf } from '../src/team';
import { thinkAndSteer } from '../src/think';
import type { Machine } from '../src/state';

const npc = (k: number): Build => structuredClone(NPCS[k % NPCS.length]);
/** 守りを試すマシン: 盾と回避の付いた構成に、防御のチップを df だけ持たせる */
const guarded = (df: Chip[]): Build => ({
  ...npc(0),
  legs: 'booster',
  defense: 'shield',
  chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df },
});
/**
 * 2 対 2 を用意して並べ直す: 自分（0 番）のすぐ右に 1 番（自分が狙う相手）、真下に 3 番、味方（2 番）は遠く。
 * mine = true なら 3 番は自分を狙う。false なら味方のそばへ置いて、3 番は味方を狙う
 */
function setup(df: Chip[], mine = true) {
  const b = createBattle(GAME_DATA, guarded(df), npc(1), 'open', 7, false, [npc(2), npc(3)]),
    M = b.ctx.M;
  stepBattle(b);
  const at = (m: Machine, x: number, y: number) => {
    m.x = x;
    m.y = y;
    m.vx = m.vy = m.kbx = m.kby = 0;
    m.windT = m.dodgeT = m.lungeT = m.airT = 0;
    m.windAct = null;
  };
  at(M[0], 200, 200);
  at(M[1], 250, 200);
  at(M[2], 500, 500);
  at(M[3], mine ? 200 : 500, mine ? 280 : 440);
  M[0].guardCd = M[0].dodgeCd = 0;
  stepBattle(b);
  for (const m of M) at(m, m.x, m.y);
  at(M[0], 200, 200);
  at(M[1], 250, 200);
  M[0].guard = false;
  M[0].guardCd = M[0].dodgeCd = 0;
  return { b, M, ctx: b.ctx };
}
const dfPick = (ctx: ReturnType<typeof setup>['ctx'], M: Machine[]) =>
  pick(ctx, M[0], M[1], Math.hypot(M[1].x - M[0].x, M[1].y - M[0].y), 'df', hunterOf(ctx, M[0], M[1]));

describe('チーム戦の守り: 自分を狙っているもう 1 台の敵も見る', () => {
  it('データの決まりは 5 つの条件（敵が近い・敵が近接武器・敵が溜め中・敵が攻撃を終えた直後・敵が空中）で、どれも条件の表にある', () => {
    const W = GAME_DATA.rules.team?.wary ?? [];
    expect([...W].sort()).toEqual(['eair', 'ejustatk', 'emelee', 'ewind', 'near']);
    for (const c of W) expect(GAME_DATA.conditions[c], c).toBeTruthy();
  });

  it('狙っている相手は 1 番のまま、自分を狙う 3 番が「もう 1 台の敵」になる', () => {
    const { ctx, M } = setup([]);
    expect(M[0].tg).toBe(1);
    expect(M[3].tg).toBe(0);
    expect(hunterOf(ctx, M[0], M[1])).toBe(M[3]);
  });

  it('もう 1 台の敵が溜めていれば、「敵が溜め中 → 構える」が出る。狙っている相手しか見ない決まりなら出ない', () => {
    const { ctx, M } = setup([{ if: 'ewind', do: 'guard' }]);
    expect(dfPick(ctx, M)[0]).toBe(null);
    M[3].windT = 0.2;
    M[3].windAct = 'fire';
    const [act, k, by] = dfPick(ctx, M);
    expect(act).toBe('guard');
    expect(k).toBe(0);
    expect(by).toBe(M[3]);
    // 決まりを外すと、狙っている相手（溜めていない 1 番）しか見ない
    ctx.teamRule = { ...ctx.teamRule, wary: undefined };
    expect(hunterOf(ctx, M[0], M[1])).toBe(null);
    expect(dfPick(ctx, M)[0]).toBe(null);
  });

  it('狙っている相手で成り立つときは、今までどおりその相手で決まる', () => {
    const { ctx, M } = setup([{ if: 'ewind', do: 'guard' }]);
    M[1].windT = 0.2;
    M[1].windAct = 'fire';
    M[3].windT = 0.2;
    M[3].windAct = 'fire';
    expect(dfPick(ctx, M)[2]).toBe(M[1]);
  });

  it('自分を狙っていない敵は見ない', () => {
    const { ctx, M } = setup([{ if: 'ewind', do: 'guard' }], false);
    expect(M[3].tg).toBe(2);
    M[3].windT = 0.2;
    M[3].windAct = 'fire';
    expect(hunterOf(ctx, M[0], M[1])).toBe(null);
    expect(dfPick(ctx, M)[0]).toBe(null);
  });

  it('決まりに無い条件（敵の耐久が半分以下）は、もう 1 台の敵では見ない', () => {
    const { ctx, M } = setup([{ if: 'ehp50', do: 'guard' }]);
    M[3].hp = M[3].s.hp * 0.2;
    expect(dfPick(ctx, M)[0]).toBe(null);
    M[1].hp = M[1].s.hp * 0.2;
    expect(dfPick(ctx, M)[0]).toBe('guard');
  });

  it('「敵が近い」は、もう 1 台の敵までのその場の距離で見る（120 より近いとき）', () => {
    const { ctx, M } = setup([{ if: 'near', do: 'guard' }]);
    // 1 番は 50 先にいるので、狙っている相手で成り立つ
    expect(dfPick(ctx, M)[2]).toBe(M[1]);
    // 1 番を遠ざけ、覚えてある成り立ちも外す: 80 先の 3 番で成り立つ
    M[1].x = 500;
    M[0].nearOn = false;
    expect(dfPick(ctx, M)[2]).toBe(M[3]);
    M[3].y = 400;
    expect(dfPick(ctx, M)[0]).toBe(null);
  });

  it('もう 1 台の敵に反応した回避は、その敵の横を抜ける方向へ旋回する', () => {
    const { ctx, M } = setup([{ if: 'ewind', do: 'dodge' }]);
    // 真下の 3 番が踏み込んでくる（届く直前）。車体を 3 番へ向けた状態から避ける。
    M[3].lungeT = 0.1;
    M[0].head = Math.PI / 2;
    thinkAndSteer(ctx);
    expect(M[0].dodgeT).toBeGreaterThan(0);
    // 3 番は真下にいるので、横 = 左右。1 番（右）に対して横なら上下になる
    expect(Math.abs(M[0].dx)).toBeGreaterThan(0.99);
    expect(Math.abs(M[0].dy)).toBeLessThan(0.1);
    expect(M[0].vx * M[0].dx).toBeGreaterThan(0);
    expect(Math.atan2(M[0].vy, M[0].vx)).toBeCloseTo(M[0].head!, 6);
  });

  it('1 対 1 には、もう 1 台の敵はいない', () => {
    const b = createBattle(GAME_DATA, guarded([{ if: 'ewind', do: 'guard' }]), npc(1), 'open', 7, false);
    stepBattle(b);
    expect(hunterOf(b.ctx, b.ctx.M[0], b.ctx.M[1])).toBe(null);
  });

  it('同じ入力なら同じ結果になる', () => {
    const run = () => sim(GAME_DATA, npc(4), npc(9), 'open', 21, true, undefined, [npc(12), npc(17)]);
    const a = run(),
      b = run();
    expect(b.win).toBe(a.win);
    expect(JSON.stringify(b.F[b.F.length - 1])).toBe(JSON.stringify(a.F[a.F.length - 1]));
  });
});
