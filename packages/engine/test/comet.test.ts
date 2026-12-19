// ワンオフ機体「スピードレーサー」のそろいのパーツ（ADR-282）の仕組みを固定する
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import { usable } from '../src/chips';
import { hurt } from '../src/combat';
import { jetting } from '../src/comet';

const build = (over: Partial<Build> = {}): Build => ({
  ...DEFAULT_BUILD,
  name: 't',
  frame: 'M',
  main: 'blaster',
  sub: 'none',
  device: 'none',
  legs: 'dash',
  defense: 'none',
  chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] },
  ...over,
});
const racer = (over: Partial<Build> = {}) =>
  build({
    frame: 'S',
    main: 'twin',
    legs: 'comet',
    chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [{ if: 'always', do: 'dodge' }] },
    ...over,
  });
/** 左の a（x=150）が右を向き、右の t が gap だけ離れて向かい合う。クリティカルは出さない */
function pair(a: Build, t: Build, gap = 300, stage = 'open') {
  const B = createBattle(GAME_DATA, a, t, stage, 5, true);
  const [m, e] = B.ctx.M;
  for (const k of B.ctx.M) k.vx = k.vy = k.kbx = k.kby = 0;
  m.x = 150;
  m.y = e.y = 300;
  e.x = 150 + gap;
  m.head = m.face = 0;
  e.head = e.face = Math.PI;
  m.cd = e.cd = 99;
  B.ctx.crit = null;
  return { B, ctx: B.ctx, m, e };
}
const C = GAME_DATA.parts.legs.comet.comet!;
const frames = (sec: number) => Math.round(sec * 30);

describe('ほうきぼしロケット', () => {
  it('回避の代わりに、車体の前へまっすぐ噴射して走り抜ける（曲がらない）', () => {
    // 車体を斜め下へ向けておく（相手は右。相手の方へは曲がらない）
    const { B, m } = pair(racer(), build({ frame: 'L' }), 380);
    m.head = 0.6;
    const [x0, y0] = [m.x, m.y];
    stepBattle(B);
    expect(jetting(m)).toBe(true);
    let n = 1;
    while (jetting(m)) {
      stepBattle(B);
      n++;
      expect(m.head).toBeCloseTo(0.6, 9);
    }
    expect(n).toBe(frames(C.t));
    const [dx, dy] = [m.x - x0, m.y - y0];
    // 横へはそれない
    expect(dx * Math.sin(0.6) - dy * Math.cos(0.6)).toBeCloseTo(0, 6);
    expect(Math.hypot(dx, dy)).toBeCloseTo(m.s.spd * C.v * C.t, 0);
    expect(m.dodgeCd).toBeGreaterThan(0);
  });
  it('当たらないのは出だしだけ。そのあとの噴射には当たる', () => {
    const { B, ctx, m, e } = pair(racer(), build({ frame: 'L' }), 380);
    e.y = 520;
    const hp = m.hp;
    stepBattle(B);
    hurt(ctx, e, m, 20, 'main');
    expect(m.hp).toBe(hp);
    for (let i = 0; i < frames(C.safe); i++) stepBattle(B);
    expect(jetting(m)).toBe(true);
    expect(m.dodgeT).toBeLessThanOrEqual(0);
    hurt(ctx, e, m, 20, 'main');
    expect(m.hp).toBeLessThan(hp);
  });
  it('噴射の間は、引き寄せと鈍りが効かない', () => {
    const free = pair(racer(), build({ frame: 'L' }), 380),
      held = pair(racer(), build({ frame: 'L' }), 380);
    for (const s of [free, held]) s.e.y = 520;
    // 通り道の横に磁石ブイがあり、ワイヤーで引かれ、ネットで鈍っている
    held.ctx.magnets.push({ x: 300, y: 250, o: 1, life: 9, dv: GAME_DATA.parts.device.magnet } as never);
    Object.assign(held.m, { pullT: 0.3, pullV: 300, pullBy: 1, slowT: 2 });
    for (let i = 0; i < frames(C.t); i++) {
      stepBattle(free.B);
      stepBattle(held.B);
      if (i < frames(C.t) - 1) Object.assign(held.m, { pullT: 0.3, pullV: 300, pullBy: 1, slowT: 2 });
    }
    expect(jetting(held.m)).toBe(false);
    expect(held.m.x).toBeCloseTo(free.m.x, 6);
    expect(held.m.y).toBeCloseTo(free.m.y, 6);
  });
  it('鈍っていても噴射できる（ブースターの回避は、鈍っている間は出せない）', () => {
    const a = pair(racer(), build()),
      b = pair(racer({ legs: 'booster' }), build());
    for (const s of [a, b]) {
      s.ctx.slowNoDodge = true;
      s.m.slowT = 2;
    }
    expect(usable(a.ctx, a.m, 'dodge', 300)).toBe(true);
    expect(usable(b.ctx, b.m, 'dodge', 300)).toBe(false);
  });
  it('通った跡が燃える（自分の火。置くのは gap ごと）', () => {
    const { B, ctx, m, e } = pair(racer(), build({ frame: 'L' }), 380);
    e.y = 520;
    const x0 = m.x;
    for (let i = 0; i < frames(C.t); i++) stepBattle(B);
    expect(m.x - x0).toBeGreaterThan(C.gap * 8);
    const mine = ctx.fires.filter((f) => f.o === 0);
    expect(mine.length).toBe(Math.floor((m.x - x0) / C.gap + 1e-6) + 1);
    expect(mine.every((f) => f.via === 'legs' && f.rad === C.burn.r && Math.abs(f.y - 300) < 1e-6)).toBe(true);
    // 始めた所から、走り抜けた先の手前まで並ぶ
    expect(Math.min(...mine.map((f) => f.x))).toBeCloseTo(x0, 6);
    expect(Math.max(...mine.map((f) => f.x))).toBeGreaterThan(m.x - C.gap - 1e-6);
  });
  it('曲がれないので、壁に当たると止まって噴射が終わる', () => {
    const { B, ctx, m } = pair(racer(), build({ frame: 'L' }), 380);
    m.head = Math.PI;
    let n = 0;
    do {
      stepBattle(B);
      n++;
    } while (jetting(m) && n < 60);
    expect(n).toBeLessThan(frames(C.t));
    expect(m.x - m.s.r).toBeLessThan(0.5);
    expect(m.head).toBeCloseTo(Math.PI, 9);
    // 跡の火は、止まった所の手前まで
    const fx = ctx.fires.filter((f) => f.o === 0).map((f) => f.x);
    expect(Math.min(...fx)).toBeLessThan(m.x + C.gap);
    expect(Math.min(...fx)).toBeGreaterThanOrEqual(m.x - 1e-6);
    // 止まったあとは、ふつうに動ける
    expect(m.dodgeT).toBeLessThanOrEqual(0);
  });
  it('前がふさがっているときは噴射しない（前が空くまで待つ）', () => {
    const { B, ctx, m } = pair(racer(), build({ frame: 'L' }), 380);
    // 壁まで room より短い所で、壁を向いている
    m.x = m.s.r + C.room! - 10;
    m.head = Math.PI;
    expect(usable(ctx, m, 'dodge', 300)).toBe(false);
    stepBattle(B);
    expect(jetting(m)).toBe(false);
    expect(m.dodgeCd).toBeLessThanOrEqual(0);
    // 同じ所でも、前が空いていれば出す
    m.head = 0;
    expect(usable(ctx, m, 'dodge', 300)).toBe(true);
    // 障害物が前にあるときも出さない
    ctx.obs.push([m.x + 60, m.y, 20] as (typeof ctx.obs)[number]);
    expect(usable(ctx, m, 'dodge', 300)).toBe(false);
  });
});

describe('ふたごニードル', () => {
  const gun = (over: Partial<Build> = {}) =>
    racer({ chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] }, ...over });
  const W = GAME_DATA.parts.main.twin,
    SH = W.sh!,
    DMG = W.dmg!;
  it('2 本の針を、砲の線の左右から平行に撃つ', () => {
    const { B, ctx, m } = pair(gun(), build({ frame: 'L' }), 200);
    m.cd = 0;
    while (!ctx.shots.length) stepBattle(B);
    const [p, q] = ctx.shots;
    expect(ctx.shots.length).toBe(2);
    expect(m.shots).toBe(2);
    expect(Math.abs(p.y - q.y)).toBeCloseTo(SH.pair! * m.s.r * 2, 0);
    expect(Math.abs(Math.atan2(p.vy, p.vx) - Math.atan2(q.vy, q.vx))).toBeLessThan((SH.acc ?? 0) * 4 + 1e-9);
  });
  it('当たった相手を突き抜ける（同じ相手に当たるのは 1 回）', () => {
    const { B, ctx, m, e } = pair(gun(), build({ frame: 'L' }), 200);
    m.cd = 0;
    const hp = e.hp;
    while (!ctx.shots.length) stepBattle(B);
    m.cd = 99;
    let past = false;
    for (let i = 0; i < 30 && ctx.shots.length; i++) {
      stepBattle(B);
      if (ctx.shots.some((p) => p.x > e.x + e.s.r + 4)) past = true;
    }
    expect(past).toBe(true);
    const lost = hp - e.hp;
    // 2 本が 1 回ずつ
    expect(lost).toBeGreaterThan(DMG * 2 * 0.5);
    expect(lost).toBeLessThanOrEqual(DMG * 2 * 1.1);
  });
  it('弾を止める置き物（おとり人形・磁石ブイ・チャフ）に止められない', () => {
    for (const main of ['twin', 'blaster']) {
      const { B, ctx, m, e } = pair(gun({ main }), build({ frame: 'L' }), 260);
      // 相手の手前に、相手のおとり人形・磁石ブイ・チャフが並んでいる
      ctx.decoys.push({ x: 300, y: 300, o: 1, life: 9 });
      ctx.magnets.push({ x: 250, y: 300, o: 1, life: 9, dv: GAME_DATA.parts.device.magnet } as never);
      ctx.chaffs.push({ x: 340, y: 300, o: 1, life: 9, rad: 30 });
      // 磁石に引かれないよう、その場に留める
      const hp = e.hp;
      m.cd = 0;
      for (let i = 0; i < 20; i++) {
        stepBattle(B);
        m.x = 150;
        m.y = 300;
        m.cd = Math.max(m.cd, 1);
      }
      if (main === 'twin') expect(e.hp).toBeLessThan(hp);
      else expect(e.hp).toBe(hp);
    }
  });
});
