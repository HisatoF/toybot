// 手で動かす試合（hisato:「設定の有無で、バトル中自機を動かせるようにして。」）。
// 1 フレームずつ進める入口と、渡した向きで A のマシンが動くこと・同じ入力なら同じ結果になることを確かめる。
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, handAt, sim, stepBattle, type Hand } from '../src';

const D = GAME_DATA;
const A = DEFAULT_BUILD,
  B = NPCS[0];
/** n フレームだけ、A を同じ向きに動かす */
function run(stage: string, hand: Hand | null, n: number, seed = 7) {
  const b = createBattle(D, A, B, stage, seed, true);
  for (let i = 0; i < n && stepBattle(b, hand ? [hand] : undefined); i++);
  return b;
}

describe('1 フレームずつ進める入口', () => {
  it('最後まで進めると、sim と同じ結果・同じ記録になる', () => {
    for (const stage of ['open', 'blocks', 'desk']) {
      const whole = sim(D, A, B, stage, 11, true);
      const b = createBattle(D, A, B, stage, 11, true);
      while (stepBattle(b));
      const step = battleResult(b);
      expect([stage, step.win, step.t, step.ko]).toEqual([stage, whole.win, whole.t, whole.ko]);
      expect(JSON.stringify(step.F)).toBe(JSON.stringify(whole.F));
      expect(JSON.stringify(step.E)).toBe(JSON.stringify(whole.E));
      // 決着のあとは、もう進まない
      expect(stepBattle(b)).toBe(false);
      expect(b.ctx.F.length).toBe(whole.F.length);
    }
  });
});

describe('手で動かす', () => {
  it('渡した向きへ動く（右・左・上・下）。入力なしは、その場に留まる', () => {
    const x0 = run('open', [0, 0], 1).ctx.M[0];
    const start = { x: x0.x, y: x0.y };
    const at = (h: Hand) => run('open', h, 20).ctx.M[0];
    expect(at([1, 0]).x).toBeGreaterThan(start.x + 20);
    expect(at([-1, 0]).x).toBeLessThan(start.x - 20);
    expect(at([0, 1]).y).toBeGreaterThan(start.y + 20);
    expect(at([0, -1]).y).toBeLessThan(start.y - 20);
    const still = at([0, 0]);
    expect(Math.hypot(still.x - start.x, still.y - start.y)).toBeLessThan(12);
  });

  it('動かすのは A だけ。相手は作戦どおりに動く', () => {
    const a = run('open', [0, 0], 30).ctx.M[1],
      b = run('open', null, 30).ctx.M[1];
    // 相手の作戦は A の位置を見るので、まったく同じにはならないが、動いてはいる
    expect(Math.hypot(a.vx, a.vy) + Math.hypot(b.vx, b.vy)).toBeGreaterThan(0);
    expect(run('open', null, 30).ctx.manual).toBeUndefined();
  });

  it('攻撃は作戦チップのまま（手で動かしていても、射程に入れば撃つ）', () => {
    const b = createBattle(D, A, B, 'open', 7, true);
    // 相手へ向かい続ける
    for (let i = 0; i < 240 && !b.over; i++) {
      const m = b.ctx.M[0],
        e = b.ctx.M[1],
        d = Math.hypot(e.x - m.x, e.y - m.y) || 1;
      stepBattle(b, [[(e.x - m.x) / d, (e.y - m.y) / d]]);
    }
    expect(b.ctx.M[0].shots).toBeGreaterThan(0);
  });

  it('移動の行動は、向きに近い名前で記録される（表示と振り返りのため）', () => {
    const act = (h: Hand) => run('open', h, 6).ctx.M[0].act.mv;
    // A は左（x = 110）、相手は右（x = 490）から始まる
    expect([act([1, 0]), act([-1, 0]), act([0, 1]), act([0, 0])]).toEqual(['approach', 'retreat', 'strafe', 'hold']);
  });

  it('場外のあるステージでも、自分からは「ふち」の外へ出ない', () => {
    const b = run('desk', [0, -1], 150);
    const m = b.ctx.M[0];
    expect(m.out).toBeFalsy();
    expect(m.y).toBeGreaterThan(0);
  });

  it('同じ構成・シード・向きの並びなら、同じ結果になる（並びを記録に残せば、計算し直せる）', () => {
    // 円を描いて動く並び（1/100 刻みの整数）
    const track: number[] = [];
    for (let f = 0; f < 1800; f++) track.push(Math.round(Math.cos(f / 20) * 100), Math.round(Math.sin(f / 20) * 100));
    const x = sim(D, A, B, 'blocks', 5, true, track),
      y = sim(D, A, B, 'blocks', 5, true, track);
    expect(JSON.stringify(x.F)).toBe(JSON.stringify(y.F));
    // 1 フレームずつ同じ並びを渡しても同じ
    const b = createBattle(D, A, B, 'blocks', 5, true);
    while (stepBattle(b, [handAt(track, b.ctx.fi)]));
    expect(JSON.stringify(battleResult(b).F)).toBe(JSON.stringify(x.F));
    // 作戦どおりの試合とは違う試合になっている
    expect(JSON.stringify(sim(D, A, B, 'blocks', 5, true).F)).not.toBe(JSON.stringify(x.F));
  });

  it('手を離しているフレーム（並びの 0, 0）と、並びが終わった後は、作戦どおりに動く', () => {
    expect(handAt([100, -50], 0)).toEqual([1, -0.5]);
    expect(handAt([0, 0, 100, 0], 0)).toBeNull();
    expect(handAt([100, -50], 3)).toBeNull();
    // 並びが空・全部 (0, 0) なら、最初から作戦どおり = ふつうの試合と同じ
    const auto = sim(D, A, B, 'open', 9, true);
    expect(JSON.stringify(sim(D, A, B, 'open', 9, true, []).F)).toBe(JSON.stringify(auto.F));
    expect(JSON.stringify(sim(D, A, B, 'open', 9, true, new Array(400).fill(0)).F)).toBe(JSON.stringify(auto.F));
    // 30 フレーム手を離す → 30 フレーム動かす → あとは作戦どおり: 1 フレームずつ進めても同じ
    const track: number[] = new Array(60).fill(0);
    for (let f = 0; f < 30; f++) track.push(0, 100);
    const whole = sim(D, A, B, 'open', 9, true, track);
    const b = createBattle(D, A, B, 'open', 9, true);
    while (stepBattle(b, b.ctx.fi >= 30 && b.ctx.fi < 60 ? [[0, 1]] : undefined));
    expect(JSON.stringify(battleResult(b).F)).toBe(JSON.stringify(whole.F));
    expect(JSON.stringify(whole.F)).not.toBe(JSON.stringify(auto.F));
  });

  it('その場で止まりたいときは、ごく小さい向きを入れる（記録は「留まる」、ほとんど動かない）', () => {
    const b = run('open', [0.01, 0], 20);
    const start = run('open', [0.01, 0], 1).ctx.M[0];
    expect(b.ctx.M[0].act.mv).toBe('hold');
    expect(Math.hypot(b.ctx.M[0].x - start.x, b.ctx.M[0].y - start.y)).toBeLessThan(12);
  });

  it('回避は、手で動かしている間は、動かしている向きの側の、車体の真横へ出る（横の噴射口、ADR-229）', () => {
    // 回避（ブースター）を持ち、近づかれたら回避する相手の構成を自分で使う
    const dodger = NPCS.find((n) => n.chips.df.some((c) => c.do === 'dodge'))!;
    const dirOf = (hand: Hand | null) => {
      const x = createBattle(D, dodger, B, 'open', 4, true);
      for (let i = 0; i < 600 && !x.over; i++) {
        stepBattle(x, hand ? [hand] : undefined);
        const m = x.ctx.M[0];
        if (m.dodgeT > 0) return [m.dx, m.dy, m.head!];
      }
      return null;
    };
    for (const hand of [
      [0, -1],
      [0, 1],
    ] as const) {
      const d = dirOf(hand);
      expect(d).not.toBeNull();
      const [dx, dy, h] = d!;
      // 車体の真横（前後の成分なし）で、動かしている向きの側（逆向きではない）
      expect(dx * Math.cos(h) + dy * Math.sin(h)).toBeCloseTo(0, 5);
      expect(Math.hypot(dx, dy)).toBeCloseTo(1, 5);
      expect(dx * hand[0] + dy * hand[1]).toBeGreaterThanOrEqual(0);
    }
  });
});
