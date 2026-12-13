import { expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { startPads } from '@toybot/types';
import { createBattle, stepBattle } from '../src';

const stages = Object.keys(GAME_DATA.stages);

it('開始ガイドは中央を挟んで左右対称で、どのステージでも最大の機体を置ける', () => {
  const radius = Math.max(...Object.values(GAME_DATA.frames).map((f) => f.r));
  for (const team of [false, true]) {
    const pads = startPads(team);
    expect(pads.map((p) => p.y)).toEqual(team ? [250, 250, 350, 350] : [300, 300]);
    pads.forEach(({ x, y }, k) => {
      expect(x).toBe(k & 1 ? 490 : 110);
      expect(pads[k ^ 1]).toEqual({ x: 600 - x, y });
      for (const p of pads.slice(k + 1)) expect(Math.hypot(x - p.x, y - p.y)).toBeGreaterThan(2 * radius);
      for (const key of stages) {
        const stage = GAME_DATA.stages[key];
        expect(Math.min(x, y, 600 - x, 600 - y), key).toBeGreaterThan((stage.fall ?? 0) + radius);
        for (const [ox, oy, r] of stage.obs) expect(Math.hypot(x - ox, y - oy), key).toBeGreaterThan(r + radius);
        for (const [bx, by, w, h] of stage.belts ?? []) {
          const dx = Math.max(0, bx - x, x - bx - w);
          const dy = Math.max(0, by - y, y - by - h);
          expect(Math.hypot(dx, dy), key).toBeGreaterThan(radius);
        }
      }
    });
  }
});

it.each(stages)('%s の開始位置と最初の記録は、種や初手の入力によらずガイドの中心になる', (key) => {
  for (const team of [false, true]) {
    const expected = startPads(team).map(({ x, y }) => [x, y]);
    for (const seed of [1, 42, 200]) {
      const battle = createBattle(
        GAME_DATA,
        DEFAULT_BUILD,
        NPCS[0],
        key,
        seed,
        true,
        team ? [NPCS[1], NPCS[2]] : undefined,
      );
      const { M, F } = battle.ctx;
      expect(M.map(({ x, y }) => [x, y])).toEqual(expected);
      stepBattle(battle, [[1, 0]]);
      expect(F).toHaveLength(1);
      expect([F[0].a, F[0].b, ...(F[0].x ?? [])].map((m) => m.slice(0, 2))).toEqual(expected);
      stepBattle(battle, [[1, 0]]);
      expect(F[1].a.slice(0, 2)).toEqual([M[0].x, M[0].y]);
      expect(M[0].x).toBeGreaterThan(expected[0][0]);
    }
  }
});
