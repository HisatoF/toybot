// クラスター爆弾（ADR-209）: 投げ込んだ爆弾が爆発し、そこから子爆弾が輪に散らばって、少し遅れて爆発する
import { describe, expect, it } from 'vitest';
import { GAME_DATA } from '@toybot/data';
import type { BattleEvent, Build } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import type { Battle } from '../src/sim';
import type { Machine } from '../src/state';

/** その場から動かず、武器だけ撃つ構成（移動は「留まる」。攻撃・防御のチップは無し） */
const still = (over: Partial<Build> = {}): Build => ({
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
const at = (m: Machine, x: number, y: number) => {
  m.x = x;
  m.y = y;
  m.vx = m.vy = m.kbx = m.kby = 0;
};
function duel(a: Build, b: Build, bx = 400, by = 300, rec = false) {
  const B = createBattle(GAME_DATA, a, b, 'open', 5, rec),
    M = B.ctx.M;
  at(M[0], 200, 300);
  at(M[1], bx, by);
  return { b: B, ctx: B.ctx, M };
}
/** B を手で止めておく。A の主武器は撃たせない（爆弾の傷だけを見る） */
const HOLD_B = [null, [0, 0]] as const;
const step = (b: Battle) => {
  b.ctx.M[0].cd = 99;
  stepBattle(b, HOLD_B);
};
const SPEC = GAME_DATA.parts.sub.clusterbomb,
  KIDS = SPEC.bomblets!;

describe('クラスター爆弾', () => {
  it('データ: 子爆弾をばらまくのは クラスター爆弾だけ。相性の良い L では子爆弾が 2 個増える', () => {
    const P = GAME_DATA.parts,
      all = [...Object.values(P.main), ...Object.values(P.sub), ...Object.values(P.device)];
    expect(all.filter((p) => p.bomblets).length).toBe(1);
    expect(KIDS).toEqual({ n: 6, ring: 60, delay: 0.5, radius: 28, k: 0.5 });
    expect(P.sub.cluster.name).toBe('はじけ弾');
    expect(SPEC.name).toBe('クラスター爆弾');
    const L = createBattle(GAME_DATA, still({ sub: 'clusterbomb', frame: 'L' }), still(), 'open', 5, false);
    expect(L.ctx.M[0].s.p.sub.bomblets.n).toBe(8);
    // 大きさに合わせて、輪と爆発の広さも変わる（傷は元の爆発の何倍かなので、そのまま付いてくる）
    const k = GAME_DATA.sizeScale.L;
    expect(L.ctx.M[0].s.p.sub.bomblets.ring).toBeCloseTo(60 * k.splash);
    expect(L.ctx.M[0].s.p.sub.bomblets.radius).toBeCloseTo(28 * k.splash);
  });

  it('投げ込んだ爆弾が爆発すると、子爆弾が輪に散らばる。子爆弾は、もう一度はばらまかない', () => {
    const { b, ctx } = duel(still({ sub: 'clusterbomb' }), still(), 400, 300, true);
    for (let k = 0; k < 60 && !ctx.bombs.length; k++) step(b);
    expect(ctx.bombs.length).toBe(1);
    // 山なりに飛ぶ姿は「クラスター爆弾」（2）
    expect((ctx.F[ctx.F.length - 1].bo[0] as unknown[]).slice(7)).toEqual([200, 300, 0.8, 2]);
    for (let k = 0; k < 40 && ctx.bombs.length === 1; k++) step(b);
    const kids = ctx.bombs;
    expect(kids.length).toBe(KIDS.n);
    for (const c of kids) {
      const d = Math.hypot(c.x - 400, c.y - 300);
      expect(d).toBeGreaterThan(KIDS.ring * 0.84);
      expect(d).toBeLessThan(KIDS.ring * 1.16);
      expect(c.child).toBe(true);
      expect(c.sb.radius).toBe(KIDS.radius);
      expect(c.sb.dmg).toBeCloseTo(SPEC.dmg! * KIDS.k);
      expect(c.sb.bomblets).toBeUndefined();
      expect([c.sx, c.sy]).toEqual([400, 300]);
    }
    // 輪に等しい間隔で並ぶ（隣どうしの向きの差が 1 周 ÷ 個数）
    const ang = kids.map((c) => Math.atan2(c.y - 300, c.x - 400)),
      gap = (((ang[1] - ang[0]) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    expect(gap).toBeCloseTo((Math.PI * 2) / KIDS.n);
    // 記録の姿は「子爆弾」（3）
    expect((ctx.F[ctx.F.length - 1].bo[0] as unknown[])[10]).toBe(3);
    for (let k = 0; k < 60 && ctx.bombs.length; k++) step(b);
    expect(ctx.bombs.length).toBe(0);
    const booms = (ctx.E as (BattleEvent & { boom?: boolean; rad?: number })[]).filter((e) => e.boom);
    expect(booms.map((e) => e.rad)).toEqual([36, ...Array(KIDS.n).fill(KIDS.radius)]);
  });

  it('真ん中に留まる相手は最初の爆発だけ受ける。輪の上にいる相手は子爆弾も受ける', () => {
    type Ev = BattleEvent & { boom?: boolean; kind?: string };
    const hits = (E: BattleEvent[]) => (E as Ev[]).filter((e) => e.from === 0 && e.hit && !e.boom && e.kind === 'bomb');
    // 真ん中に留めておく（爆発に押されると輪のほうへ出てしまうので、毎フレーム戻す）。
    // 子爆弾は、輪（60 の前後）から半径 28 ＋ 車体 17 では真ん中に届かない
    const mid = duel(still({ sub: 'clusterbomb' }), still(), 400, 300, true);
    for (let k = 0; k < 75; k++) {
      at(mid.M[1], 400, 300);
      step(mid.b);
    }
    expect(mid.ctx.bombs.length).toBe(0);
    expect(hits(mid.ctx.E).length).toBe(1);

    // 最初の爆発のあと、相手を子爆弾の落ちる所へ置く（最初の爆発から離れた相手）
    const ring = duel(still({ sub: 'clusterbomb' }), still(), 400, 300, true);
    for (let k = 0; k < 60 && ring.ctx.bombs.length < 2; k++) step(ring.b);
    const kid = ring.ctx.bombs[0];
    for (let k = 0; k < 30 && ring.ctx.bombs.length; k++) {
      at(ring.M[1], kid.x, kid.y);
      step(ring.b);
    }
    // 最初の爆発 1 回 ＋ 子爆弾（隣は 60 ほど離れているので、届いても両隣まで）
    const n = hits(ring.ctx.E).length;
    expect(n).toBeGreaterThanOrEqual(2);
    expect(n).toBeLessThanOrEqual(4);
  });

  it('同じ入力なら、子爆弾の落ちる所も同じ', () => {
    const land = () => {
      const { b, ctx } = duel(still({ sub: 'clusterbomb' }), still());
      for (let k = 0; k < 60 && ctx.bombs.length < 2; k++) step(b);
      return ctx.bombs.map((c) => [c.x, c.y, c.t]);
    };
    expect(land()).toEqual(land());
  });
});
