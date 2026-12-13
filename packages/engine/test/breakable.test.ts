// 壊れる障害物と、動かせる・壊れる障害物越しの攻撃（ADR-181）。
// hisato:「破壊や動かしたりできない障害物は変わらずだが、そうでない障害物が対象との間にある場合は、ないものとして攻撃を行う」
// hisato:「壊せる障害物があるステージも作ろう」
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { createBattle, sim, stepBattle } from '../src';
import { hurtProp } from '../src/breakable';
import { losOK } from '../src/queries';

const D = GAME_DATA;
const A = DEFAULT_BUILD,
  B = NPCS[0];

describe('攻撃の判断で見る障害物', () => {
  it('動く物（消しゴム）・壊れる物（積み木の塔）は射線をふさがない。動かない物はふさぐ', () => {
    const b = createBattle(D, A, B, 'blocks', 3, false),
      [me, en] = b.ctx.M;
    // 消しゴムを挟む
    const [x, y] = D.stages.blocks.obs[1];
    me.x = x - 50;
    me.y = y;
    en.x = x + 50;
    en.y = y;
    expect(losOK(b.ctx, me, en)).toBe(true);
    // ハサミ（430, 430）を挟む
    me.x = 380;
    me.y = 430;
    en.x = 480;
    en.y = 430;
    expect(losOK(b.ctx, me, en)).toBe(false);
    const t = createBattle(D, A, B, 'town', 3, false),
      [p, q] = t.ctx.M;
    // 家（170, 115）を挟む
    p.x = 100;
    p.y = 115;
    q.x = 240;
    q.y = 115;
    expect(losOK(t.ctx, p, q)).toBe(true);
    // ミニカー（200, 300）を挟む
    p.y = q.y = 300;
    p.x = 150;
    q.x = 250;
    expect(losOK(t.ctx, p, q)).toBe(true);
    // 噴水（300, 300）を挟む
    p.x = 230;
    q.x = 370;
    expect(losOK(t.ctx, p, q)).toBe(false);
    expect(t.ctx.solid.length).toBe(1);
  });
});

describe('壊れる障害物', () => {
  it('耐久の付いた物（積み木の家・塔）だけが壊れる。壊れると場から消え、記録に残りの割合と出来事が入る', () => {
    const b = createBattle(D, A, B, 'town', 3, true);
    expect(b.ctx.brk.map((x) => D.stages.town.props![x.i])).toEqual([
      'house',
      'house',
      'house',
      'house',
      'tower',
      'tower',
      'tower',
      'tower',
    ]);
    stepBattle(b);
    expect(b.ctx.F[0].hp).toEqual([1, 1, 2, 1, 3, 1, 4, 1, 5, 1, 6, 1, 7, 1, 8, 1]);
    const T = b.ctx.brk[0],
      n = b.ctx.obs.length;
    hurtProp(b.ctx, T.o, T.max / 2, 0, T.o[0], T.o[1]);
    expect(b.ctx.obs.length).toBe(n);
    hurtProp(b.ctx, T.o, T.max, 0, T.o[0], T.o[1]);
    expect(b.ctx.obs.length).toBe(n - 1);
    expect(b.ctx.obs.includes(T.o)).toBe(false);
    expect(b.ctx.E.some((e) => e.brk === 1)).toBe(true);
    // 壊れない物（噴水）は傷を入れても残る
    hurtProp(b.ctx, b.ctx.obs[0], 9999, 0, 0, 0);
    expect(b.ctx.obs.length).toBe(n - 1);
    stepBattle(b);
    expect(b.ctx.F[1].hp!.slice(0, 2)).toEqual([1, 0]);
    // ステージのデータは書き換えない
    expect(D.stages.town.obs.length).toBe(13);
  });

  it('試合の中で、撃ち合いで塔が崩れることがある。同じ入力なら同じ結果', () => {
    let broke = 0;
    for (let s = 1; s <= 6; s++) {
      const x = sim(D, NPCS[2], NPCS[5], 'town', s, true);
      broke += x.E.filter((e) => e.brk !== undefined).length;
    }
    expect(broke).toBeGreaterThan(0);
    const a = sim(D, NPCS[2], NPCS[5], 'town', 4, true),
      c = sim(D, NPCS[2], NPCS[5], 'town', 4, true);
    expect(JSON.stringify(a.E)).toBe(JSON.stringify(c.E));
  });
});
