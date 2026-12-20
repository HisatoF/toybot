// ステージの点検と経路探索（ADR-241）。
// hisato:「ステージのマシンが入りこまないエリアなどをちゃんと設計したほうがよい」
// 決まり: 障害物どうし・障害物と柵の隙間は「0（くっついて一枚の壁）」か「一番大きいマシン（L）が通れる幅」のどちらか。
// 細い隙間は、弾と見通しは通るのに体は通れず、向こう側の相手を一方的に撃つ所になるため。
// どの大きさのマシンにも、入り込めない袋小路（置ける所が 2 つ以上に分かれる）がないこと。
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { startPads, type Obstacle } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import { bodyBlocked, findPath, freeGrid, navDir, regions } from '../src/nav';
import { segBlocked } from '../src/geometry';

const D = GAME_DATA;
const RADII = Object.values(D.frames).map((f) => f.r);
const R_MAX = Math.max(...RADII);
/** L が通れる幅（直径＋ゆとり） */
const PASS = 2 * R_MAX + 4;

/** 体をふさぐ障害物（押してどかせる物を除く。壊れる物は壊れるまで壁なので含める） */
function walls(key: string): Obstacle[] {
  const st = D.stages[key as keyof typeof D.stages];
  return st.obs.filter((_, i) => !D.props?.[st.props?.[i] ?? '']?.mass);
}

describe('ステージの点検', () => {
  it('広場は開幕から見通せ、色鉛筆の通路は中央を遮り上下の両方に L が通る', () => {
    const [a, b] = startPads(false);
    expect(segBlocked(a.x, a.y, b.x, b.y, walls('open'))).toBe(false);
    const pencils = walls('corridor');
    expect(segBlocked(a.x, a.y, b.x, b.y, pencils)).toBe(true);
    for (const y of [215, 385]) expect(bodyBlocked(a.x, y, b.x, y, pencils, R_MAX)).toBe(false);
  });

  for (const key of Object.keys(D.stages)) {
    const st = D.stages[key as keyof typeof D.stages],
      obs = walls(key),
      rim = st.fall ?? 0;
    it(`${key}: 隙間は 0 か L が通れる幅`, () => {
      const bad: string[] = [];
      for (let a = 0; a < obs.length; a++)
        for (let b = a + 1; b < obs.length; b++) {
          const [x1, y1, r1] = obs[a],
            [x2, y2, r2] = obs[b],
            g = Math.hypot(x1 - x2, y1 - y2) - r1 - r2;
          // 間に別の障害物があれば、その 2 つの間は隙間ではない
          if (g <= 0 || g >= PASS) continue;
          if (
            segBlocked(
              x1,
              y1,
              x2,
              y2,
              obs.filter((_, k) => k !== a && k !== b),
            )
          )
            continue;
          bad.push(`${a}-${b}: ${g.toFixed(1)}`);
        }
      obs.forEach(([x, y, r], a) => {
        for (const g of [x - r - rim, 600 - x - r - rim, y - r - rim, 600 - y - r - rim])
          if (g > 0 && g < PASS) bad.push(`${a}-柵: ${g.toFixed(1)}`);
      });
      expect(bad).toEqual([]);
    });
    it(`${key}: どの大きさでも置ける所がひとつながり`, () => {
      for (const R of RADII) expect(regions(freeGrid(obs, R, rim)), `半径 ${R}`).toBe(1);
    });
  }
});

describe('経路探索', () => {
  it('柵・障害物の境界は通せる。格子の端からはみ出す物も隣の行をふさがない', () => {
    // R + rim = 20、障害物の判定半径は 20。中心から 2 ます目は円にちょうど接する。
    const g = freeGrid(
      [
        [15, 25, 10],
        [585, 105, 10],
      ],
      15,
      5,
    );
    const at = (i: number, j: number) => g[j * 60 + i];
    expect([at(0, 5), at(1, 5), at(58, 5), at(59, 5)]).toEqual([0, 1, 1, 0]);
    expect([at(2, 2), at(3, 2), at(58, 1)]).toEqual([0, 1, 1]);
    expect([at(57, 10), at(56, 10), at(1, 11)]).toEqual([0, 1, 1]);
  });

  it('同じ格子で行き先を変えても、前回の候補や到達不能の印が次の探索に残らない', () => {
    const g = freeGrid([[305, 305, 25]], 15, 0);
    const left = 30 * 60 + 21,
      right = left + 18;
    const first = findPath(g, left, right)!;
    expect(first.some((k) => k < 30 * 60)).toBe(true);
    expect(findPath(g, right, right - 1)).toEqual([right - 1]);
    expect(findPath(g, right, 30 * 60 + 30)).toBeNull();
    expect(findPath(g, left, right)).toEqual(first);
  });

  it('袋小路の格子では道がない・ひらけた格子では道がある', () => {
    const open = freeGrid([], 17, 0);
    expect(findPath(open, 5 * 60 + 5, 50 * 60 + 50)?.length).toBeGreaterThan(0);
    // 真ん中を横切る壁（隙間なし）で上下に割る
    const wall: Obstacle[] = [];
    for (let x = 0; x <= 600; x += 30) wall.push([x, 300, 20]);
    const g = freeGrid(wall, 17, 0);
    expect(regions(g)).toBe(2);
    expect(findPath(g, 5 * 60 + 5, 50 * 60 + 50)).toBeNull();
  });

  it('鉛筆の列の向こうの相手へ、列の端か戸口を回る向きに進む（押し付けない）', () => {
    const b = createBattle(D, DEFAULT_BUILD, NPCS[0], 'corridor', 1, false),
      [me, en] = b.ctx.M;
    // 列の真下から、真上の相手へ。まっすぐは鉛筆にふさがれる
    const [x, y] = D.stages.corridor.obs[1];
    me.x = en.x = x;
    me.y = y + 80;
    en.y = y - 80;
    const [vx, vy] = navDir(b.ctx, me, en.x, en.y, 0, -1);
    expect(Math.abs(vx)).toBeGreaterThan(0.3);
    expect(vy).toBeLessThan(0.9);
  });

  it('同じ入力なら同じ結果（経路探索を使う通路の試合）', () => {
    const run = () => {
      const b = createBattle(D, NPCS[3], NPCS[9], 'corridor', 7, false);
      while (stepBattle(b));
      return b.ctx.M.map((m) => [m.x, m.y, m.hp]);
    };
    expect(run()).toEqual(run());
  });
});
