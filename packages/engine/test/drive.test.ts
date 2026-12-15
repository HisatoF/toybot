import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { GameData } from '@toybot/types';
import { createBattle, sim, stepBattle, type Hand } from '../src';
import { drive } from '../src/drive';
import type { Machine } from '../src/state';
import type { World } from '../src/world';

/**
 * 車体の向きとバック（ADR-205）。
 * hisato:「マシンの行動について、基本的に前進で後退は使わないようにしたい。（廃止するわけではなく、取り得る選択肢としての優先度は非常に低く）
 *         また前進に対し、後退は50~60%くらいの速度しかでないようにしたい。」
 */
const D = GAME_DATA.rules.drive!;
const DT = 1 / 30;
const ctx = { drive: D, dt: DT } as unknown as World;
const TURN = 150;
/** 1 フレームに車体が回る角度（ラジアン） */
const STEP = (TURN * D.turn * Math.PI) / 180 / 30;
const mach = (head = 0): Machine => ({ head, dir: 1, tally: {}, s: { f: { turn: TURN } } }) as unknown as Machine;

describe('車体の向きとバック', () => {
  it('バックの速さは前進の 50〜60%', () => {
    expect(D.back).toBeGreaterThanOrEqual(0.5);
    expect(D.back).toBeLessThanOrEqual(0.6);
  });

  it('車体の前へ進む間は速さそのまま。車体は進む向きへ、大きさごとの速さで回る', () => {
    const m = mach();
    expect(drive(ctx, m, 1, 0, 'go', 1, 0)).toBe(1);
    expect(m.head).toBe(0);
    // 真横へ進むのも前進のうち（遅くならない）
    expect(drive(ctx, m, 0, 1, 'go', 1, 0)).toBe(1);
    expect(m.head!).toBeCloseTo(STEP, 6);
  });

  it('強く後ろへ進みたいときは、すぐ車体を回す。回り切るまでの間だけバックの速さで、回り切れば前進の速さ', () => {
    const m = mach();
    expect(drive(ctx, m, -1, 0, 'go', 1, 0)).toBe(D.back);
    expect(Math.abs(m.head!)).toBeCloseTo(STEP, 6);
    let slow = 1,
      mul = D.back;
    while (mul < 1 && slow < 200) {
      mul = drive(ctx, m, -1, 0, 'go', 1, 0);
      if (mul < 1) slow++;
    }
    // 真後ろ（180 度）から fwdDeg（90 度）の内へ回るまでの時間だけ遅い
    expect(slow).toBe(Math.ceil((((180 - D.fwdDeg) * Math.PI) / 180 - 1e-9) / STEP));
    for (let i = 0; i < 30; i++) drive(ctx, m, -1, 0, 'go', 1, 0);
    expect(Math.abs(m.head!)).toBeCloseTo(Math.PI, 6);
    // 車体を回している時間はバックに数えるが、向きを変えずに下がった時間（_rev）はない
    expect(m.tally._backN).toBe(1);
    expect(m.tally._rev).toBeUndefined();
  });

  it('ゆっくり下がる短い直しは、向きを変えずにバック。hold 秒を超えて続くと、車体を回して前進に移る', () => {
    const m = mach(),
      v = D.nudge / 2,
      hold = Math.round(D.hold * 30);
    for (let i = 0; i < hold; i++) {
      expect(drive(ctx, m, -v, 0, 'go', 1, 0)).toBe(D.back);
      expect(m.head).toBe(0);
    }
    expect(m.tally._rev).toBeCloseTo(D.hold, 6);
    expect(drive(ctx, m, -v, 0, 'go', 1, 0)).toBe(D.back);
    expect(Math.abs(m.head!)).toBeCloseTo(STEP, 6);
    for (let i = 0; i < 60; i++) drive(ctx, m, -v, 0, 'go', 1, 0);
    expect(Math.abs(m.head!)).toBeCloseTo(Math.PI, 6);
    expect(drive(ctx, m, -v, 0, 'go', 1, 0)).toBe(1);
    // 前へ進み直せば、次のバックはまた hold 秒まで
    const n = mach();
    for (let i = 0; i < hold - 2; i++) drive(ctx, n, -v, 0, 'go', 1, 0);
    drive(ctx, n, v, 0, 'go', 1, 0);
    for (let i = 0; i < hold; i++) drive(ctx, n, -v, 0, 'go', 1, 0);
    expect(n.head).toBe(0);
  });

  it('横から後ろへかけては、速さがなめらかに落ちる（境目で急に変わらない）', () => {
    const at = (deg: number) => {
      const m = mach();
      return drive(ctx, m, Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), 'go', 1, 0);
    };
    const mid = (D.fwdDeg + D.backDeg) / 2;
    expect(at(D.fwdDeg)).toBeCloseTo(1, 6);
    expect(at(mid)).toBeCloseTo((1 + D.back) / 2, 6);
    expect(at(D.backDeg + 1)).toBe(D.back);
  });

  it('テレポ・打ち上げの間は車体を回さず、遅くもしない。踏み込み・跳躍は遅くせず、進む向きへ車体を回す', () => {
    const a = mach();
    expect(drive(ctx, a, -1, 0, 'slip', 1, 0)).toBe(1);
    expect(a.head).toBe(0);
    const b = mach();
    expect(drive(ctx, b, 0, 1, 'dash', 1, 0)).toBe(1);
    expect(b.head!).toBeCloseTo(STEP, 6);
  });

  it('踏み込み・跳躍の溜めの間は、進む向きではなく相手の方へ車体を向け直す', () => {
    const m = mach(Math.PI);
    for (let i = 0; i < 60; i++) drive(ctx, m, 0, 1, 'brace', 1, 0);
    expect(m.head!).toBeCloseTo(0, 6);
  });

  it('車体の向きの規則がなければ、何もしない', () => {
    const m = mach();
    expect(drive({ drive: null, dt: DT } as unknown as World, m, -1, 0, 'go', 1, 0)).toBe(1);
    expect(m.head).toBe(0);
  });
});

describe('車体の向きとバック（試合の中で）', () => {
  const OFF: GameData = JSON.parse(JSON.stringify(GAME_DATA));
  delete OFF.rules.drive;
  /** A を n フレームだけ同じ向きへ手で動かす */
  const run = (data: GameData, hand: Hand, n: number) => {
    const b = createBattle(data, DEFAULT_BUILD, NPCS[0], 'open', 7, true);
    const x0 = b.ctx.M[0].x;
    for (let i = 0; i < n && stepBattle(b, [hand]); i++);
    return { m: b.ctx.M[0], moved: Math.abs(b.ctx.M[0].x - x0) };
  };

  it('始めは相手の方を向く。前へは今までと同じ速さで進む', () => {
    const on = run(GAME_DATA, [1, 0], 20),
      off = run(OFF, [1, 0], 20);
    expect(on.m.head).toBe(0);
    expect(on.moved).toBeCloseTo(off.moved, 6);
  });

  it('後ろへ動かすと、車体を回す間だけ遅く、回り切ると前進で離れる', () => {
    const on = run(GAME_DATA, [-1, 0], 8),
      off = run(OFF, [-1, 0], 8);
    expect(on.moved).toBeLessThan(off.moved * 0.85);
    const later = run(GAME_DATA, [-1, 0], 45).m;
    expect(Math.abs(later.head!)).toBeCloseTo(Math.PI, 2);
    // 回り切ったあとの 1 フレームの進みは、規則なしと同じ（前進の速さ）
    const step = (data: GameData) => run(data, [-1, 0], 45).moved - run(data, [-1, 0], 44).moved;
    expect(step(GAME_DATA)).toBeCloseTo(step(OFF), 1);
  });

  it('記録には車体の向きが入る（砲の向きの次）。規則がなければ入らない（今までの記録の形のまま）', () => {
    const on = sim(GAME_DATA, NPCS[0], NPCS[1], 'open', 3, true),
      off = sim(OFF, NPCS[0], NPCS[1], 'open', 3, true);
    // 21 番目は背負い物の回転台の向き（ADR-229）
    expect((on.F[0].a as unknown[]).length).toBe(22);
    // 始めは相手の方（左の台は右 = 0、右の台は左 = π）。最初のフレームで回るのは 1 フレーム分まで
    expect(Math.abs(on.F[0].a[20] as number)).toBeLessThan(0.4);
    expect(Math.PI - Math.abs(on.F[0].b[20] as number)).toBeLessThan(0.4);
    expect((off.F[0].a as unknown[]).length).toBe(20);
  });

  it('基本は前進: 総当たりの一部で、バックの時間は試合のごく一部（10% 未満）。向きを変えずに下がるのはさらに少ない', () => {
    let back = 0,
      rev = 0,
      secs = 0;
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 12; j++) {
        if (i === j) continue;
        const r = sim(GAME_DATA, NPCS[i], NPCS[j], i & 1 ? 'open' : 'blocks', i * 31 + j, false);
        for (const m of r.M) {
          back += m.tally._back || 0;
          rev += m.tally._rev || 0;
          secs += r.t;
        }
      }
    // 車輪は旋回半径でしか向きを変えられない（ADR-229）ので、向きを変え終わるまでのバックが少し長い
    expect(back / secs).toBeLessThan(0.1);
    expect(rev / secs).toBeLessThan(0.03);
    // 廃止ではない: 短い直しのバックは起きている
    expect(rev).toBeGreaterThan(0);
  });
});
