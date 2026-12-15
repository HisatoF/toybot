import { expect, it, vi } from 'vitest';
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
function advance(
  shot: Partial<Shot>,
  {
    stage = 'blocks',
    edge = 0,
    rec = true,
    chaff,
  }: { stage?: string; edge?: number; rec?: boolean; chaff?: () => number } = {},
) {
  const { ctx } = createBattle(GAME_DATA, DEFAULT_BUILD, DEFAULT_BUILD, stage, 42, rec);
  ctx.edge = edge;
  if (chaff) {
    ctx.chaffs.push({ x: 246, y: 300, o: 1, life: 1, rad: 20 });
    ctx.r = chaff;
  }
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
  const right = advance({ x: 598, splash: 20 }, { stage: 'desk' });
  expect(right.E).toMatchObject([{ blockedAt: 'wall', tx: 600, ty: 300, nx: -1, ny: 0 }]);
  const up = { x: 300, y: 3, vx: 0, vy: -210 };
  expect(advance(up, { stage: 'desk' }).E).toEqual([]);
  expect(advance({ ...up, y: 23 }, { stage: 'open', edge: 20 }).E).toMatchObject([
    { blockedAt: 'wall', tx: 300, ty: 20, nx: 0, ny: 1 },
  ]);
});

it.each([249, 598])('障害物・壁の跳弾は反射後の進行方向だけを記録し、弾を残す（x = %i）', (x) => {
  const shot = { x, vx: 120, vy: 90, bounce: 1 };
  const ctx = advance(shot);
  expect(ctx.shots).toHaveLength(1);
  const [p] = ctx.shots;
  expect(p.vx).toBeLessThan(0);
  expect(ctx.E).toMatchObject([{ bounceAt: true, tx: p.x, ty: p.y }]);
  const speed = Math.hypot(p.vx, p.vy);
  expect(ctx.E[0].nx).toBeCloseTo(p.vx / speed);
  expect(ctx.E[0].ny).toBeCloseTo(p.vy / speed);
  const plain = advance(shot, { rec: false });
  expect(plain.shots).toEqual(ctx.shots);
  expect(plain.E).toEqual([]);
});

it.each([0.299, 0.3])('チャフは再計算でも乱数を1回消費し、爆心か打ち消しだけを記録する（乱数 %f）', (draw) => {
  for (const rec of [true, false]) {
    const chaff = vi.fn(() => draw);
    const ctx = advance({ max: 1 }, { rec, chaff });
    expect(chaff).toHaveBeenCalledOnce();
    expect(ctx.shots).toEqual([]);
    expect(ctx.M[0].stop?.shot).toEqual({ prop: 1 });
    const at = { f: ctx.fi, from: 1, kind: 'chaff', tx: 246, ty: 300 };
    const event = draw < 0.3 ? { ...at, boom: true, hit: true, rad: 5, dmg: 0 } : at;
    expect(ctx.E).toEqual(rec ? [event] : []);
  }
});

it('通常弾は射程の端で消えた位置と進行方向を記録し、命中と区別する', () => {
  const shot = { x: 200, vx: 120, vy: 90, max: 5, shape: 'rocket' };
  const ctx = advance(shot);
  expect(ctx.E).toMatchObject([{ expired: true, shape: 'rocket', size: 3, tx: 204, ty: 303 }]);
  expect(ctx.E[0].nx).toBeCloseTo(0.8);
  expect(ctx.E[0].ny).toBeCloseTo(0.6);
  expect(ctx.E[0].hit).toBeUndefined();
  expect(ctx.E[0].boom).toBeUndefined();
  expect(ctx.shots).toEqual([]);
  expect(ctx.M[0].stop?.shot).toEqual({ range: 1 });
  const plain = advance(shot, { rec: false });
  expect(plain.E).toEqual([]);
  expect(plain.shots).toEqual(ctx.shots);
  expect(plain.M[0].stop).toEqual(ctx.M[0].stop);
});

it('跳弾と射程切れが同じコマなら、反射だけを見せて集計は射程切れにする', () => {
  // 障害物で反射した瞬間と、外壁で反射して同じコマのうちにさらに進む場合。
  for (const shot of [{ max: 5 }, { x: 598, vx: 480, max: 15 }]) {
    const ctx = advance({ ...shot, bounce: 1 });
    expect(ctx.E).toMatchObject([{ bounceAt: true }]);
    expect(ctx.shots).toEqual([]);
    expect(ctx.M[0].stop?.shot).toEqual({ range: 1 });
  }
});

it('射程の端では障害物との接触や爆風に消滅演出を重ねない', () => {
  expect(advance({ max: 5 }).E).toMatchObject([{ blockedAt: 'obstacle' }]);
  for (const x of [200, 246]) expect(advance({ x, max: 5, splash: 20 }).E).toMatchObject([{ boom: true }]);
});

it('記録の有無で通常弾の消滅と集計は変わらない', () => {
  const recorded = advance({});
  const plain = advance({}, { rec: false });
  expect(recorded.E).toMatchObject([{ blockedAt: 'obstacle', tx: 253, ty: 300, nx: -1, ny: 0 }]);
  expect(recorded.shots).toEqual([]);
  expect(plain.shots).toEqual(recorded.shots);
  expect(plain.M[0].stop).toEqual(recorded.M[0].stop);
  expect(plain.E).toEqual([]);
});
