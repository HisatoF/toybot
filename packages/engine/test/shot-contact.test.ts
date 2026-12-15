import { expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { createBattle, stepBattle, type Shot } from '../src';
import { updateShots } from '../src/shots';

it('マガリのミサイルが右下のはさみに当たって消えるコマに、接触位置と外向きを一度だけ記録する', () => {
  const npc = (name: string) => NPCS.find((m) => m.name === name)!;
  const battle = createBattle(GAME_DATA, npc('ピョンタ'), npc('マガリ'), 'blocks', 42, true);
  const { ctx } = battle;
  for (let i = 0; i < 69; i++) stepBattle(battle);
  const missile = ctx.shots.find((p) => p.o === 1 && p.shape === 'rocket')!;
  expect(missile).toBeDefined();
  stepBattle(battle);
  expect(ctx.shots).not.toContain(missile);
  const contacts = ctx.E.filter((e) => e.f === 69 && e.from === 1 && e.blockedAt);
  expect(contacts).toHaveLength(1);
  const [e] = contacts;
  expect(e).toMatchObject({ blockedAt: 'obstacle', shape: 'rocket', tx: missile.x, ty: missile.y });
  expect(e.hit).toBeUndefined();
  const dx = missile.x - 430,
    dy = missile.y - 430,
    d = Math.hypot(dx, dy);
  expect(d).toBeLessThan(30 + missile.size);
  expect(e.nx).toBeCloseTo(dx / d);
  expect(e.ny).toBeCloseTo(dy / d);
});

/** 1 コマで右へ 7 進み、中央の障害物に当たる弾。 */
function advance(shot: Partial<Shot>, stage = 'blocks', edge = 0, rec = true) {
  const { ctx } = createBattle(GAME_DATA, DEFAULT_BUILD, DEFAULT_BUILD, stage, 42, rec);
  ctx.edge = edge;
  ctx.shots.push({
    o: 0,
    x: 246,
    y: 300,
    vx: 210,
    vy: 0,
    size: 3,
    shape: 'dot',
    kind: 'main',
    dmg: 5,
    splash: 0,
    home: 0,
    dist: 0,
    max: 300,
    tele: false,
    dodged: false,
    slow: 0,
    ...shot,
  });
  updateShots(ctx);
  return ctx;
}

it('壁と柵では境界に沿って内向きの接触を記録し、柵のない辺ではそのまま場外へ飛ぶ', () => {
  const right = advance({ x: 598, splash: 20 }, 'desk');
  expect(right.E).toMatchObject([{ blockedAt: 'wall', tx: 600, ty: 300, nx: -1, ny: 0 }]);
  const up = { x: 300, y: 3, vx: 0, vy: -210 };
  expect(advance(up, 'desk').E).toEqual([]);
  expect(advance({ ...up, y: 23 }, 'open', 20).E).toMatchObject([{ blockedAt: 'wall', tx: 300, ty: 20, nx: 0, ny: 1 }]);
});

it('反射・爆風・射程切れと接触を二重に記録しない', () => {
  for (const ctx of [advance({ bounce: 1 }), advance({ bounce: 1, x: 598 }, 'open')]) {
    expect(ctx.shots).toHaveLength(1);
    expect(ctx.E).toMatchObject([{ bounceAt: true }]);
  }
  expect(advance({ splash: 20 }).E).toMatchObject([{ boom: true }]);
  expect(advance({ x: 200, max: 5 }).E).toEqual([]);
});

it('記録の有無で通常弾の消滅と集計は変わらない', () => {
  const recorded = advance({});
  const plain = advance({}, 'blocks', 0, false);
  expect(recorded.E).toMatchObject([{ blockedAt: 'obstacle', tx: 253, ty: 300, nx: -1, ny: 0 }]);
  expect(recorded.shots).toEqual([]);
  expect(plain.shots).toEqual(recorded.shots);
  expect(plain.M[0].stop).toEqual(recorded.M[0].stop);
  expect(plain.E).toEqual([]);
});
