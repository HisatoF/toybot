// 衝撃で動く障害物（消しゴムなど）。
// hisato:「物によっては衝撃で動く物とかあってもよい」
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, sim, stepBattle } from '../src';
import { blastProps, hitProp, moveProps } from '../src/loose';

const D = GAME_DATA;
const A = DEFAULT_BUILD,
  B = NPCS[0];
const blocks = () => createBattle(D, A, B, 'blocks', 3, true);
const [leftX, leftY] = D.stages.blocks.obs[1];
const [rightX, rightY] = D.stages.blocks.obs[4];

describe('衝撃で動く障害物', () => {
  it('動くのは、重さの付いた物（消しゴム）だけ。動く物のないステージは、今までと同じ記録の形', () => {
    const b = blocks();
    expect(b.ctx.loose.map((L) => D.stages.blocks.props![L.i])).toEqual(['eraser', 'eraser']);
    stepBattle(b);
    expect(b.ctx.F[0].ob).toEqual([1, leftX, leftY, 4, rightX, rightY]);
    for (const st of ['open', 'corridor', 'factory', 'desk']) {
      const x = createBattle(D, A, B, st, 3, true);
      stepBattle(x);
      expect([st, x.ctx.loose.length, x.ctx.F[0].ob]).toEqual([st, 0, undefined]);
    }
  });

  it('体当たりで押すと滑り、押すのをやめると摩擦で止まる。動かない物・データの値は変わらない', () => {
    const before = JSON.stringify(D.stages.blocks.obs);
    const b = blocks(),
      L = b.ctx.loose[0],
      m = b.ctx.M[0];
    // 左の消しゴムへ向かって走り続ける
    for (let i = 0; i < 150 && !b.over; i++) {
      const d = Math.hypot(L.o[0] - m.x, L.o[1] - m.y) || 1;
      stepBattle(b, [[(L.o[0] - m.x) / d, (L.o[1] - m.y) / d]]);
    }
    const moved = Math.hypot(L.o[0] - leftX, L.o[1] - leftY);
    expect(moved).toBeGreaterThan(10);
    // 押すのをやめると、摩擦で止まる（相手の弾でも動くので、ここは動く物だけを進めて確かめる）
    L.vx = 200;
    L.vy = 0;
    const x0 = L.o[0];
    for (let i = 0; i < 120; i++) moveProps(b.ctx);
    expect([L.vx, L.vy]).toEqual([0, 0]);
    // 滑る距離は、速さ ÷ 摩擦 くらい（200 ÷ 3 ≒ 67。壁や物に当たれば短くなる）
    expect(L.o[0] - x0).toBeGreaterThan(5);
    expect(L.o[0] - x0).toBeLessThan(70);
    const p = [L.o[0], L.o[1]];
    for (let i = 0; i < 30; i++) moveProps(b.ctx);
    expect([L.o[0], L.o[1]]).toEqual(p);
    // パレット・ハサミは動かない
    expect(b.ctx.obs[0]).toEqual([300, 300, 45]);
    expect(b.ctx.obs[2]).toEqual([430, 430, 30]);
    // ステージのデータは書き換えない（次の試合も同じ場所から始まる）
    expect(JSON.stringify(D.stages.blocks.obs)).toBe(before);
    expect(blocks().ctx.obs[1]).toEqual([leftX, leftY, 30]);
  });

  it('爆発で、中心から外へ飛ぶ（近いほど強い）。弾が当たると、弾の向きへ少し滑る', () => {
    const b = blocks(),
      [e1, e2] = b.ctx.loose;
    // 左の消しゴムのすぐ左下で爆発
    blastProps(b.ctx, leftX - 20, leftY + 20, 60);
    expect(e1.vx).toBeGreaterThan(0);
    expect(e1.vy).toBeLessThan(0);
    expect([e2.vx, e2.vy]).toEqual([0, 0]);
    // 右の消しゴムに、右向きの弾（傷 20）
    hitProp(b.ctx, e2.o, 300, 0, 20);
    expect(e2.vx).toBeCloseTo(D.rules.loose!.shot * 20, 5);
    for (let i = 0; i < 60; i++) stepBattle(b, [[0, 0]]);
    expect(e1.o[0]).toBeGreaterThan(leftX);
    expect(e1.o[1]).toBeLessThan(leftY);
    expect(e2.o[0]).toBeGreaterThan(rightX);
  });

  it('どれだけ飛ばしても、場の外・ほかの障害物の中へは入らない', () => {
    const b = blocks(),
      L = b.ctx.loose[0];
    // 四方へ強い爆発を何度も
    for (let k = 0; k < 40; k++) {
      blastProps(b.ctx, L.o[0] + (k % 2 ? 20 : -20), L.o[1] + (k % 3 ? 20 : -20), 200);
      for (let i = 0; i < 8 && !b.over; i++) stepBattle(b, [[0, 0]]);
      const [x, y, r] = L.o;
      expect(x).toBeGreaterThanOrEqual(r);
      expect(x).toBeLessThanOrEqual(600 - r);
      expect(y).toBeGreaterThanOrEqual(r);
      expect(y).toBeLessThanOrEqual(600 - r);
      for (const q of b.ctx.obs) if (q !== L.o) expect(Math.hypot(x - q[0], y - q[1])).toBeGreaterThan(r + q[2] - 0.01);
    }
  });

  it('同じ入力なら同じ試合（動く物があっても）。記録には、動く物の位置がフレームごとに残る', () => {
    const x = sim(D, A, B, 'blocks', 21, true),
      y = sim(D, A, B, 'blocks', 21, true);
    expect(JSON.stringify(x.F)).toBe(JSON.stringify(y.F));
    expect(x.F.every((f) => f.ob?.length === 6)).toBe(true);
    const b = createBattle(D, A, B, 'blocks', 21, true);
    while (stepBattle(b));
    expect(JSON.stringify(battleResult(b).F)).toBe(JSON.stringify(x.F));
  });
});
