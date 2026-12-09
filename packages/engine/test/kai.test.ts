// 改の昇格戦でもらえる癖パーツ（ADR-218）の仕組みを固定する
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle } from '../src';
import { hurt, launchUp, piercesDodge } from '../src/combat';
import { mudStep, placeMud, planted } from '../src/kai';
import type { Shot } from '../src/state';

const SINK = { S: 0.3, M: 0.5, L: 0.65 };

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
function pair(b: Build) {
  const B = createBattle(GAME_DATA, build(), b, 'open', 5, false);
  const [a, t] = B.ctx.M;
  for (const m of B.ctx.M) m.vx = m.vy = m.kbx = m.kby = 0;
  a.x = 200;
  a.y = 300;
  t.x = 300;
  t.y = 300;
  // クリティカルが出ないようにする（傷の倍率だけを比べる）
  B.ctx.crit = null;
  return { ctx: B.ctx, a, t };
}
/** 1 発ぶんの傷（向き・近さの倍率を同じにするため、同じ位置から測る） */
function taken(b: Build, kind: string, boom = false, dmg = 40): number {
  const { ctx, a, t } = pair(b);
  const hp = t.hp;
  hurt(ctx, a, t, dmg, kind, 0, false, false, undefined, boom);
  return hp - t.hp;
}

describe('スポンジ装甲', () => {
  it('爆風は半分、直撃は 1.2 倍', () => {
    const plain = build(),
      sponge = build({ defense: 'sponge' });
    // 装甲で引く前の倍率を比べたいので、装甲のない S で測る
    const S = { frame: 'S' as const };
    expect(taken({ ...sponge, ...S }, 'missile', true)).toBeCloseTo(
      taken({ ...plain, ...S }, 'missile', true) * 0.5,
      5,
    );
    expect(taken({ ...sponge, ...S }, 'mine')).toBeCloseTo(taken({ ...plain, ...S }, 'mine') * 0.5, 5);
    expect(taken({ ...sponge, ...S }, 'main')).toBeCloseTo(taken({ ...plain, ...S }, 'main') * 1.2, 5);
  });
});

describe('どっしりアンカー', () => {
  it('止まっている間は傷が 0.7 倍で、押されず、浮かされない', () => {
    const S = { frame: 'S' as const };
    const anchor = build({ ...S, legs: 'anchor' });
    expect(taken(anchor, 'main')).toBeCloseTo(taken(build(S), 'main') * 0.7, 5);
    const { ctx, a, t } = pair(anchor);
    expect(planted(t)).toBe(true);
    hurt(ctx, a, t, 40, 'main', 60);
    expect(Math.hypot(t.kbx, t.kby)).toBe(0);
    launchUp(ctx, a, t, 1);
    expect(t.airT).toBe(0);
  });
  it('止まっている間に近接で叩かれると、押しが叩いた側へはね返る（ADR-224）', () => {
    const B = createBattle(GAME_DATA, build({ main: 'hammer' }), build({ legs: 'anchor' }), 'open', 5, false);
    const [a, t] = B.ctx.M;
    for (const m of B.ctx.M) m.vx = m.vy = m.kbx = m.kby = 0;
    a.x = 260;
    a.y = t.y = 300;
    t.x = 300;
    hurt(B.ctx, a, t, 40, 'main', 60);
    expect(Math.hypot(t.kbx, t.kby)).toBe(0);
    expect(a.kbx).toBeLessThan(0);
  });
  it('走っている間は効かない', () => {
    const { ctx, a, t } = pair(build({ legs: 'anchor' }));
    t.vx = 100;
    expect(planted(t)).toBe(false);
    hurt(ctx, a, t, 40, 'main', 60);
    expect(Math.hypot(t.kbx, t.kby)).toBeGreaterThan(0);
  });
});

describe('ぬかるみパッド', () => {
  it('中にいる全員（置いた側も）が鈍る。ホバーは沈まない', () => {
    const { ctx, a, t } = pair(build());
    ctx.muds.push({ x: 250, y: 300, o: 0, life: 5, rad: 80, sink: SINK });
    mudStep(ctx);
    expect(a.slowT).toBeGreaterThan(0);
    expect(t.slowT).toBeGreaterThan(0);
    const h = pair(build({ legs: 'hover' }));
    h.ctx.muds.push({ x: 300, y: 300, o: 0, life: 5, rad: 80, sink: SINK });
    mudStep(h.ctx);
    expect(h.t.slowT).toBe(0);
  });
  it('小さいほど深く沈み、出ても少しの間は鈍ったまま（ADR-224）', () => {
    const s = pair(build({ frame: 'S' }));
    const l = pair(build({ frame: 'L' }));
    for (const p of [s, l]) p.ctx.muds.push({ x: 300, y: 300, o: 0, life: 5, rad: 30, sink: SINK });
    mudStep(s.ctx);
    mudStep(l.ctx);
    expect(s.t.mudK).toBe(0.3);
    expect(l.t.mudK).toBe(0.65);
    s.t.x = 500;
    mudStep(s.ctx);
    expect(s.t.mudK).toBeUndefined();
    expect(s.t.slowT).toBeGreaterThan(0.5);
  });
  it('相手の足もとへ投げる（届く遠さまで）', () => {
    const { ctx, a, t } = pair(build({ device: 'mud' }));
    placeMud(ctx, t, a);
    expect(ctx.muds[0].x).toBeCloseTo(a.x, 5);
    expect(ctx.muds[0].y).toBeCloseTo(a.y, 5);
  });
});

describe('もくもくスプレー', () => {
  it('霧は回避の無敵の間も当たる', () => {
    const { ctx } = pair(build());
    expect(piercesDodge(ctx, { mist: true } as Shot)).toBe(true);
    expect(piercesDodge(ctx, {} as Shot)).toBe(false);
  });
});

describe('予想専用の癖パーツ（ADR-222）', () => {
  it('あなうめランチャー: 同じなら 1 倍、負けているほど増え、勝っている間は減る', async () => {
    const { underdogMul } = await import('../src/kai');
    const { a, t } = pair(build());
    a.s = { ...a.s, p: { ...a.s.p, main: { ...a.s.p.main, underdog: { max: 1.8, low: 0.6, span: 0.4 } } } };
    expect(underdogMul(a, t)).toBe(1);
    a.hp = a.s.hp * 0.6;
    expect(underdogMul(a, t)).toBeCloseTo(1.8, 5);
    a.hp = a.s.hp * 0.8;
    expect(underdogMul(a, t)).toBeCloseTo(1.4, 5);
    a.hp = a.s.hp;
    t.hp = t.s.hp * 0.9;
    expect(underdogMul(a, t)).toBe(0.6);
  });
  it('にらみ札: 当てられた相手の次の溜めだけがのびる', async () => {
    const { takeGlare } = await import('../src/kai');
    const { t } = pair(build());
    t.glare = 0.7;
    expect(takeGlare(t)).toBe(0.7);
    expect(takeGlare(t)).toBe(0);
  });
});
