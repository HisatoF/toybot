import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { GameData } from '@toybot/types';
import { sim } from '../src';
import { faceMul, facingOK, turnFace } from '../src/facing';
import type { Machine } from '../src/state';
import type { World } from '../src/world';

/**
 * 向きと背後（ADR-169）。
 * hisato:「向きによるダメージ変動は良いね。三すくみで倍率考慮などはいらない」
 */
const F = GAME_DATA.rules.facing!;
const ctx = { facing: F, dt: 1 / 30 } as unknown as World;
const mach = (turn: number, face = 0): Machine =>
  ({ x: 300, y: 300, face, s: { r: 17, f: { turn } } }) as unknown as Machine;

describe('向きと背後', () => {
  it('当たった向きで傷が変わる: 正面 1 倍・横 side 倍・背後 back 倍', () => {
    const m = mach(150);
    expect(faceMul(ctx, m, 400, 300)).toEqual([1, 0]);
    expect(faceMul(ctx, m, 300, 400)).toEqual([F.side, 1]);
    expect(faceMul(ctx, m, 200, 300)).toEqual([F.back, 2]);
    // 真下からの傷（地雷など）は正面と同じ
    expect(faceMul(ctx, m, 301, 300)).toEqual([1, 0]);
  });

  it('砲は大きさごとの旋回の速さでしか向き直れない（L は S より遅い）', () => {
    const fr = GAME_DATA.frames;
    expect(fr.S.turn!).toBeGreaterThan(fr.M.turn!);
    expect(fr.M.turn!).toBeGreaterThan(fr.L.turn!);
    const m = mach(fr.L.turn!);
    turnFace(ctx, m, 200, 300); // 真後ろを狙う
    expect(m.face!).toBeCloseTo((fr.L.turn! * Math.PI) / 180 / 30, 6);
    expect(facingOK(ctx, m, 200, 300)).toBe(false);
    expect(facingOK(ctx, m, 400, 310)).toBe(true);
  });

  it('向きの規則がなければ、記録に向きは入らず、横・背後の当たりも出ない', () => {
    const off: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete off.rules.facing;
    // 車体の向き（ADR-205）は砲の向きの次に入るので、ここでは外して数える
    delete off.rules.drive;
    const a = NPCS[0],
      b = NPCS[1];
    const r0 = sim(off, a, b, 'open', 3, true);
    expect((r0.F[0].a as unknown[]).length).toBe(19);
    expect((r0.E as { fc?: number }[]).some((e) => e.fc)).toBe(false);
    const on: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete on.rules.drive;
    const r1 = sim(on, a, b, 'open', 3, true);
    expect((r1.F[0].a as unknown[]).length).toBe(20);
    // 砲の向きがなく車体の向きだけがある記録は、砲の向きの所を null で埋める（場所をずらさない）
    const head: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete head.rules.facing;
    const r2 = sim(head, a, b, 'open', 3, true);
    expect((r2.F[0].a as unknown[]).length).toBe(21);
    expect(r2.F[0].a[19]).toBeNull();
    expect(typeof r2.F[0].a[20]).toBe('number');
  });

  it('総当たりの一部で、横・背後からの当たりが起きる', () => {
    let side = 0;
    for (let j = 1; j < 12; j++) {
      const r = sim(GAME_DATA, NPCS[0], NPCS[j], 'open', j, true);
      side += (r.E as { fc?: number }[]).filter((e) => e.fc).length;
    }
    expect(side).toBeGreaterThan(0);
  });
});
