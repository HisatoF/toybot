// 範囲系の武装と燃える地面（ADR-208）: 着弾した所が燃えて触れた敵が傷を受ける決まりと、主武器の山なりの一斉砲撃
import { describe, expect, it } from 'vitest';
import { GAME_DATA, PRESETS } from '@toybot/data';
import type { BattleEvent, Build } from '@toybot/types';
import { createBattle, sim, stepBattle } from '../src';
import { hurt } from '../src/combat';
import { fireOn } from '../src/fire';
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
/** 1 対 1 を用意して、A を (ax, ay)、B を (bx, by) に置く */
function duel(a: Build, b: Build, ax = 60, ay = 300, bx = 540, by = 300, rec = false) {
  const B = createBattle(GAME_DATA, a, b, 'open', 5, rec),
    M = B.ctx.M;
  at(M[0], ax, ay);
  at(M[1], bx, by);
  return { b: B, ctx: B.ctx, M };
}
const run = (b: Battle, sec: number, manual?: Parameters<typeof stepBattle>[1]) => {
  for (let k = 0; k < Math.round(sec / b.ctx.dt); k++) stepBattle(b, manual);
};
/** B を手で止めておく（作戦の移動だと、火を避けて出てしまう） */
const HOLD_B = [null, [0, 0]] as const;
const BURN = GAME_DATA.rules.burn!;

describe('燃える地面', () => {
  it('データ: 決まり（傷の間隔・避ける幅）があり、火を残すのは ひのたまランチャーと めらめらボム', () => {
    expect(BURN.every).toBeGreaterThan(0);
    expect(BURN.margin).toBeGreaterThan(0);
    const P = GAME_DATA.parts;
    expect(P.main.fireball.burn).toEqual({ r: 40, t: 3, dmg: 5 });
    expect(P.sub.firebomb.burn).toEqual({ r: 52, t: 3, dmg: 5 });
    const others = [...Object.values(P.main), ...Object.values(P.sub), ...Object.values(P.device)].filter(
      (p) => p.burn,
    );
    expect(others.length).toBe(2);
  });

  it('中にいる敵は、触れた時にまず 1 回、そのあと決まった間隔で傷を受ける。火は 3 秒で消える', () => {
    const { b, ctx, M } = duel(still(), still());
    ctx.fires.push({ x: 540, y: 300, o: 0, life: 3, rad: 40, dmg: 5, via: 'main' });
    const hp = M[1].hp;
    stepBattle(b, HOLD_B);
    expect(hp - M[1].hp).toBe(5);
    // 1 秒の間に、触れた時・0.5 秒・1 秒の 3 回
    run(b, 1, HOLD_B);
    expect(hp - M[1].hp).toBe(15);
    run(b, 2.5, HOLD_B);
    expect(ctx.fires.length).toBe(0);
    // 3 秒の間に 7 回まで（0・0.5・…・3.0 秒）
    expect(hp - M[1].hp).toBeGreaterThanOrEqual(30);
    expect(hp - M[1].hp).toBeLessThanOrEqual(35);
    // 命中の数・連続ヒットには数えない
    expect(M[0].hits).toBe(0);
    expect(M[0].chainN).toBe(0);
  });

  it('自分の火・味方の火では焼けない。火の外にいれば焼けない', () => {
    const { b, ctx, M } = duel(still(), still());
    ctx.fires.push({ x: 540, y: 300, o: 1, life: 3, rad: 40, dmg: 5, via: 'main' });
    ctx.fires.push({ x: 300, y: 300, o: 0, life: 3, rad: 40, dmg: 5, via: 'main' });
    const hp = [M[0].hp, M[1].hp];
    run(b, 1, [
      [0, 0],
      [0, 0],
    ]);
    expect([M[0].hp, M[1].hp]).toEqual(hp);
    // チーム戦: 味方（2 番）は 0 番の火で焼けない。敵（1 番・3 番）は焼ける
    const T = createBattle(GAME_DATA, still(), still(), 'open', 5, false, [still(), still()]);
    for (const m of T.ctx.M) at(m, 300, 300);
    T.ctx.fires.push({ x: 300, y: 300, o: 0, life: 3, rad: 40, dmg: 5, via: 'sub' });
    const before = T.ctx.M.map((m) => m.hp);
    stepBattle(T, [
      [0, 0],
      [0, 0],
      [0, 0],
      [0, 0],
    ]);
    expect(T.ctx.M.map((m, i) => before[i] - m.hp)).toEqual([0, 5, 0, 5]);
  });

  it('装甲と構えでは減らない。向き（背後）でも増えない', () => {
    const { ctx, M } = duel(still(), still({ frame: 'L', defense: 'plate', legs: 'treads' }));
    expect(M[1].s.armor).toBeGreaterThanOrEqual(5);
    M[1].guard = true;
    const hp = M[1].hp;
    hurt(ctx, M[0], M[1], 5, 'burn', 0, false, true);
    expect(hp - M[1].hp).toBe(5);
    // 同じ大きさの弾の傷は、装甲で半分まで減る
    M[1].guard = false;
    hurt(ctx, M[0], M[1], 5, 'turret', 0, false, true, [M[1].x - 50, M[1].y]);
    expect(hp - 5 - M[1].hp).toBeCloseTo(2.5, 5);
  });

  it('回避の無敵の間と、浮いている間は受けない', () => {
    const { b, ctx, M } = duel(still(), still());
    ctx.fires.push({ x: 540, y: 300, o: 0, life: 3, rad: 60, dmg: 5, via: 'main' });
    const hp = M[1].hp;
    M[1].airT = 0.4;
    M[1].airMax = 0.4;
    M[1].launched = true;
    M[1].jx = M[1].jy = M[1].jv = 0;
    run(b, 0.3, HOLD_B);
    expect(M[1].hp).toBe(hp);
    run(b, 0.3, HOLD_B);
    expect(hp - M[1].hp).toBe(5);
  });

  it('作戦で動くマシンは、中にいたら外へ出る', () => {
    const { b, ctx, M } = duel(still(), still());
    ctx.fires.push({ x: 530, y: 300, o: 0, life: 3, rad: 40, dmg: 5, via: 'main' });
    run(b, 1.2);
    const d = Math.hypot(M[1].x - 530, M[1].y - 300);
    expect(d).toBeGreaterThan(40 + M[1].s.r);
    // 出るまでに受ける傷は、火が消えるまで居続けたとき（30 以上）よりずっと小さい
    expect(M[1].s.hp - M[1].hp).toBeLessThanOrEqual(10);
  });

  it('外にいるマシンは、火を避けて通る（真っすぐ詰めても中に入らない）', () => {
    const go = still({ chips: { mv: [{ if: 'always', do: 'approach' }], at: [], df: [] } });
    const { b, ctx, M } = duel(still({ main: 'rifle' }), go, 60, 300, 540, 300);
    M[0].cd = 99;
    let near = 1e9;
    for (let k = 0; k < 150; k++) {
      if (!ctx.fires.length) ctx.fires.push({ x: 300, y: 300, o: 0, life: 3, rad: 40, dmg: 5, via: 'main' });
      ctx.fires[0].life = 3;
      M[0].cd = 99;
      stepBattle(b);
      near = Math.min(near, Math.hypot(M[1].x - 300, M[1].y - 300));
    }
    expect(near).toBeGreaterThan(40 + M[1].s.r);
    // 火の向こうへ抜けている（止まっていない）
    expect(M[1].x).toBeLessThan(260);
    expect(M[1].hp).toBe(M[1].s.hp);
  });

  it('火のいちばん近い縁を色鉛筆が塞いでいたら、柱の脇を通って火を出る', () => {
    const keep = still({ frame: 'S', chips: { mv: [{ if: 'always', do: 'keep' }], at: [], df: [] } });
    const b = createBattle(GAME_DATA, still(), keep, 'corridor', 1, false);
    const [en, me] = b.ctx.M;
    at(en, 320, 350);
    at(me, 390, 190);
    me.head = -Math.PI / 2;
    me.dir = 1;
    me.dirT = 100;
    me.cd = en.cd = 100;
    b.ctx.fires.push({ x: 380, y: 240, o: 0, life: 3, rad: 50, dmg: 5, via: 'main' });
    expect(fireOn(b.ctx, me)).not.toBeNull();
    run(b, 2);
    expect(b.ctx.fires).toHaveLength(1);
    expect(fireOn(b.ctx, me)).toBeNull();
  });

  it('火の中でベルトに押されて柵を離れられないとき、作戦ならベルトを降り、手動なら入力に従う', () => {
    const keep = still({ frame: 'L', legs: 'treads', chips: { mv: [{ if: 'always', do: 'keep' }], at: [], df: [] } });
    for (const manual of [false, true]) {
      const b = createBattle(GAME_DATA, still(), keep, 'factory', 1, false);
      const [en, me] = b.ctx.M;
      // 終盤の左の柵と、左向きのベルトの上端。
      b.ctx.edge = 180;
      at(en, 380, 360);
      at(me, b.ctx.edge + me.s.r, 390.5);
      me.head = 0;
      me.cd = en.cd = 100;
      b.ctx.fires.push({ x: 140, y: 380, o: 0, life: 3, rad: 50, dmg: 5, via: 'main' });
      run(b, 2, manual ? HOLD_B : undefined);
      expect(me.y < 390).toBe(!manual);
      expect(!!fireOn(b.ctx, me)).toBe(manual);
    }
  });

  it('近接で詰めるマシンは、狙う相手が火のそばにいれば、炎を踏んででも殴りに行く', () => {
    const rush = still({ main: 'drill', chips: { mv: [{ if: 'always', do: 'approach' }], at: [], df: [] } });
    const { b, ctx, M } = duel(still(), rush, 300, 300, 420, 300);
    for (let k = 0; k < 90; k++) {
      if (!ctx.fires.length) ctx.fires.push({ x: 300, y: 300, o: 0, life: 3, rad: 40, dmg: 5, via: 'main' });
      ctx.fires[0].life = 3;
      M[0].cd = M[0].scd = 99;
      stepBattle(b, [[0, 0], null]);
    }
    expect(Math.hypot(M[1].x - M[0].x, M[1].y - M[0].y)).toBeLessThan(M[0].s.r + M[1].s.r + 20);
    expect(M[0].taken).toBeGreaterThan(0);
  });
});

describe('ひのたまランチャーと めらめらボム', () => {
  it('火の玉が爆発した所に、火が残る（広さは大きさに合わせて変わる）', () => {
    const { b, ctx, M } = duel(still({ main: 'fireball' }), still(), 200, 300, 400, 300);
    for (let k = 0; k < 120 && !ctx.fires.length; k++) stepBattle(b, HOLD_B);
    expect(ctx.fires.length).toBe(1);
    const f = ctx.fires[0];
    expect(f.o).toBe(0);
    expect(f.via).toBe('main');
    // M は相性の良い大きさなので、炎が広がる（半径 50）
    expect(f.rad).toBe(50);
    expect(Math.hypot(f.x - M[1].x, f.y - M[1].y)).toBeLessThan(M[1].s.r + 10);
    const L = createBattle(GAME_DATA, still({ main: 'fireball', frame: 'L' }), still(), 'open', 5, false);
    expect(L.ctx.M[0].s.p.main.burn).toEqual({ r: 52, t: 3, dmg: 6 });
  });

  it('めらめらボムは、障害物ごしに投げ込まれ、爆発した所に火を残す。記録には山なりの弾と火が入る', () => {
    const { b, ctx, M } = duel(still({ sub: 'firebomb' }), still(), 200, 300, 400, 300, true);
    const wall: [number, number, number] = [300, 300, 40];
    ctx.obs.push(wall);
    ctx.solid.push(wall);
    for (let k = 0; k < 60 && !ctx.bombs.length; k++) {
      M[0].cd = 99;
      stepBattle(b, HOLD_B);
    }
    expect(ctx.bombs.length).toBe(1);
    expect(ctx.bombs[0].sx).toBe(200);
    expect((ctx.F[ctx.F.length - 1].bo[0] as unknown[]).slice(7)).toEqual([200, 300, 0.8, 1]);
    for (let k = 0; k < 90 && !ctx.fires.length; k++) {
      M[0].cd = 99;
      stepBattle(b, HOLD_B);
    }
    expect(ctx.fires[0].via).toBe('sub');
    expect(ctx.F[ctx.F.length - 1].fr).toEqual([[400, 300, 0, expect.any(Number), 52]]);
    const E = ctx.E as (BattleEvent & { kind?: string; via?: string; ignite?: boolean })[];
    expect(E.some((e) => e.ignite && e.from === 0)).toBe(true);
    expect(E.find((e) => e.kind === 'burn')?.via).toBe('sub');
    // 火のない間のフレームには、火の項目がない（今までの記録の形のまま）
    expect(ctx.F[0].fr).toBeUndefined();
  });
});

describe('ぽんぽん迫撃砲（山なりの一斉砲撃）', () => {
  it('障害物ごしに撃てる。3 発が、狙った所と、その周りの散らばりの円の中に、少しずつ遅れて落ちる', () => {
    const { b, ctx, M } = duel(still({ main: 'mortar' }), still(), 150, 300, 450, 300, true);
    const wall: [number, number, number] = [300, 300, 40];
    ctx.obs.push(wall);
    ctx.solid.push(wall);
    for (let k = 0; k < 60 && !ctx.bombs.length; k++) stepBattle(b, HOLD_B);
    const w = M[0].s.p.main;
    expect(ctx.bombs.length).toBe(3);
    expect(ctx.bombs.every((x) => x.main)).toBe(true);
    expect(Math.hypot(ctx.bombs[0].x - 450, ctx.bombs[0].y - 300)).toBeLessThan(1);
    for (const x of ctx.bombs) expect(Math.hypot(x.x - 450, x.y - 300)).toBeLessThanOrEqual(w.scatter + 1e-6);
    const ts = ctx.bombs.map((x) => x.t0!);
    expect(ts[1] - ts[0]).toBeCloseTo(0.12, 5);
    expect(ts[2] - ts[1]).toBeCloseTo(0.12, 5);
    expect(M[0].shots).toBe(3);
    // 止まっている相手には当たる。傷の種類は mortar（主武器の傷に数える）
    const hp = M[1].hp;
    run(b, 1.4, HOLD_B);
    expect(M[1].hp).toBeLessThan(hp);
    const E = ctx.E as (BattleEvent & { kind?: string; boom?: boolean; dmg?: number })[];
    expect(E.filter((e) => e.boom && e.kind === 'mortar').length).toBe(3);
    expect(E.some((e) => e.kind === 'mortar' && (e.dmg ?? 0) > 0)).toBe(true);
    expect(GAME_DATA.rules.crit?.kinds).toContain('mortar');
  });

  it('回避ダッシュの無敵の間は当たらない（置く爆弾と同じ。弾の爆風とは違う）', () => {
    const { b, ctx, M } = duel(still({ main: 'mortar' }), still(), 150, 300, 450, 300);
    for (let k = 0; k < 60 && !ctx.bombs.length; k++) stepBattle(b, HOLD_B);
    const hp = M[1].hp;
    for (let k = 0; k < 45; k++) {
      M[1].dodgeT = 0.2;
      stepBattle(b, HOLD_B);
    }
    expect(ctx.bombs.length).toBe(0);
    expect(M[1].hp).toBe(hp);
  });

  it('動いている相手には、落ちるまでの時間のぶんだけ先を狙う', () => {
    const { b, ctx, M } = duel(still({ main: 'mortar' }), still(), 150, 300, 450, 300);
    M[1].vx = 0;
    M[1].vy = 100;
    stepBattle(b, [null, [0, 1]]);
    for (let k = 0; k < 60 && !ctx.bombs.length; k++) stepBattle(b, [null, [0, 1]]);
    // 1 発目は、撃った時の相手の位置より、進む向き（+y）の先に落ちる
    expect(ctx.bombs[0].y).toBeGreaterThan(M[1].y + 20);
  });

  it('同じ入力なら同じ結果になる（新しい武装どうしの試合）', () => {
    const a = still({ main: 'mortar', sub: 'firebomb', chips: PRESETS[0].chips }),
      c = still({ main: 'fireball', chips: PRESETS[1].chips });
    const r1 = sim(GAME_DATA, a, c, 'blocks', 11, false),
      r2 = sim(GAME_DATA, a, c, 'blocks', 11, false);
    expect([r1.win, r1.t, r1.M[0].hp, r1.M[1].hp]).toEqual([r2.win, r2.t, r2.M[0].hp, r2.M[1].hp]);
    expect(r1.M[0].dealt + r1.M[1].dealt).toBeGreaterThan(0);
  });
});
