// チーム戦（2 対 2、ADR-196）: 同じ入力で同じ結果・4 台の記録・味方に当たらない・チームの勝敗・倒れたマシンは止まる
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, sim, stepBattle } from '../src';

const pick = (k: number) => NPCS[k % NPCS.length];
/** 決まった組み合わせの 2 対 2 を n 試合（相手・相棒・ステージ・シードを少しずつ変える） */
const matches = (n: number) =>
  Array.from({ length: n }, (_, k) => {
    const stages = Object.keys(GAME_DATA.stages);
    return sim(GAME_DATA, pick(k), pick(k * 3 + 1), stages[k % stages.length], 100 + k, true, undefined, [
      pick(k * 5 + 2),
      pick(k * 7 + 3),
    ]);
  });

describe('チーム戦（2 対 2）', () => {
  const runs = matches(24);

  it('同じ入力なら同じ結果になる', () => {
    const again = matches(6);
    for (const [k, r] of again.entries()) {
      expect(r.win).toBe(runs[k].win);
      expect(r.t).toBe(runs[k].t);
      expect(r.M.map((m) => m.hp)).toEqual(runs[k].M.map((m) => m.hp));
      expect(JSON.stringify(r.F[r.F.length - 1])).toBe(JSON.stringify(runs[k].F[runs[k].F.length - 1]));
    }
  });

  it('4 台ぶんの記録が残り、出来事の番号は 0〜3', () => {
    for (const r of runs) {
      expect(r.M).toHaveLength(4);
      expect(r.F[0].x).toHaveLength(2);
      expect(r.E.every((e) => e.from >= 0 && e.from <= 3)).toBe(true);
      for (const m of r.M) expect(Number.isFinite(m.x) && Number.isFinite(m.y) && Number.isFinite(m.hp)).toBe(true);
    }
    // 3・4 台目も戦っている（どの試合かで撃っている）
    expect(runs.some((r) => r.E.some((e) => e.from >= 2 && e.fire))).toBe(true);
  });

  it('味方には当たらない（A チームが受けた傷の合計 = B チームが与えた傷の合計）', () => {
    for (const r of runs)
      for (const t of [0, 1]) {
        const taken = r.M.filter((m) => (m.i & 1) === t).reduce((s, m) => s + m.taken, 0),
          dealt = r.M.filter((m) => (m.i & 1) !== t).reduce((s, m) => s + m.dealt, 0);
        expect(taken).toBeCloseTo(dealt, 6);
      }
  });

  it('勝ちは「相手チームを全員倒した側」。時間切れは残り耐久の割合で決まる', () => {
    let ko = 0;
    for (const r of runs) {
      const down = (t: number) => r.M.filter((m) => (m.i & 1) === t).every((m) => m.hp <= 0);
      expect(r.ko).toBe(down(0) || down(1));
      if (r.ko) {
        ko++;
        expect(r.win).toBe(down(0) && down(1) ? -1 : down(1) ? 0 : 1);
      } else {
        const left = (t: number) =>
          r.M.filter((m) => (m.i & 1) === t).reduce((s, m) => s + Math.max(0, m.hp) / m.s.hp, 0);
        if (r.win >= 0) expect(left(r.win)).toBeGreaterThan(left(1 - r.win));
        expect(r.t).toBe(60);
      }
    }
    // 決着まで行く試合がある（1 台が倒れても試合は続き、2 台目も倒される）
    expect(ko).toBeGreaterThan(0);
  });

  it('倒れたマシンは、その後は動かず、撃たない（置いた砲台は残って撃つ）', () => {
    let seen = 0;
    for (const r of runs) {
      const snap = (f: number, i: number) => (i === 0 ? r.F[f].a : i === 1 ? r.F[f].b : r.F[f].x![i - 2]) as number[];
      for (let i = 0; i < 4; i++) {
        const f0 = r.F.findIndex((_, f) => snap(f, i)[2] <= 0);
        if (f0 < 0 || f0 >= r.F.length - 2) continue;
        seen++;
        const last = r.F.length - 1;
        expect([snap(last, i)[0], snap(last, i)[1]]).toEqual([snap(f0 + 1, i)[0], snap(f0 + 1, i)[1]]);
        expect(r.E.some((e) => e.from === i && e.fire && e.kind !== 'turret' && e.f > f0 + 1)).toBe(false);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('1 フレームずつ進めても同じ結果になり、手で動かせるのは自分のマシンだけ', () => {
    const args = [GAME_DATA, pick(0), pick(1), 'open', 5, true] as const,
      mates = [pick(2), pick(3)] as const;
    const whole = sim(...args, undefined, mates);
    const b = createBattle(...args, mates);
    while (stepBattle(b));
    const step = battleResult(b);
    expect([step.win, step.t, step.ko]).toEqual([whole.win, whole.t, whole.ko]);
    expect(JSON.stringify(step.F)).toBe(JSON.stringify(whole.F));
    // 手で右へ動かすと、自分のマシンだけ動きが変わる（最初の数フレームは、ほかの 3 台は作戦どおり）
    const h = createBattle(...args, mates);
    stepBattle(h, [[1, 0]]);
    const p = createBattle(...args, mates);
    stepBattle(p);
    expect(h.ctx.M[0].vx).toBeGreaterThan(0);
    for (const i of [1, 2, 3]) expect([h.ctx.M[i].x, h.ctx.M[i].y]).toEqual([p.ctx.M[i].x, p.ctx.M[i].y]);
  });
});
