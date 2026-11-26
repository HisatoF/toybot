import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '../src';

/** 特殊チップ（1枚だけ付ける切り札）: 付けた側だけに、きっかけから数秒だけ効く */
describe('特殊チップ', () => {
  const a = NPCS.find((n) => n.name === 'カタメ')!,
    b = NPCS.find((n) => n.name === 'ドスコイ')!;
  const FPS = 30;
  const run = (special: string | undefined, seed = 7) =>
    sim(GAME_DATA, special ? { ...a, special } : a, b, 'open', seed, true);
  const ev = (r: ReturnType<typeof run>, key: string) =>
    r.E.filter((e) => (e as { special?: string }).special === key) as unknown as {
      f: number;
      from: number;
      dur: number;
    }[];

  it('付けていない構成は、今までと同じ結果（特殊チップの出来事も出ない）', () => {
    const r = run(undefined);
    expect(r.E.some((e) => 'special' in e)).toBe(false);
    // 付けても、効き始めるまでは同じ試合になる（底力は耐久が3割を切るまで何もしない）
    const g = run('guts');
    const at = ev(g, 'guts')[0]?.f ?? g.F.length;
    for (const f of [0, Math.floor(at / 2), Math.max(0, at - 2)])
      expect((g.F[f].a as number[]).slice(0, 3)).toEqual((r.F[f].a as number[]).slice(0, 3));
  });

  it('底力: 耐久が初めて3割以下になったフレームに1回だけ効き始め、5秒ぶんの長さを持つ', () => {
    const g = run('guts');
    const hits = ev(g, 'guts');
    expect(hits.length).toBe(1);
    expect(hits[0].from).toBe(0);
    expect(hits[0].dur).toBe(5 * FPS);
    const max = (g.F[0].a as number[])[2];
    const hp = (f: number) => (g.F[f].a as number[])[2];
    expect(hp(hits[0].f)).toBeLessThanOrEqual(max * 0.3);
    expect(hp(hits[0].f - 1)).toBeGreaterThan(max * 0.3);
  });

  it('底力が効いている間は、与える傷が増える（同じ試合を付けずに回したときより、その後の相手の耐久が低い）', () => {
    // 効き始めたあとの相手の残り耐久を、付けたとき・付けないときで比べる（種を変えて、平均で）
    let better = 0,
      n = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const g = run('guts', seed),
        r = run(undefined, seed);
      const at = ev(g, 'guts')[0]?.f;
      if (at === undefined) continue;
      const f = Math.min(at + 5 * FPS, g.F.length - 1, r.F.length - 1);
      n++;
      if ((g.F[f].b as number[])[2] < (r.F[f].b as number[])[2]) better++;
    }
    expect(n).toBeGreaterThan(3);
    expect(better / n).toBeGreaterThan(0.5);
  });

  it('ロケットスタート: 試合の最初のフレームから効く', () => {
    const hits = ev(run('opening'), 'opening');
    expect(hits.length).toBe(1);
    expect(hits[0].f).toBe(0);
  });

  it('データにある特殊チップは、どれも付けて試合ができる', () => {
    for (const key of Object.keys(GAME_DATA.specials ?? {})) {
      const r = run(key, 3);
      expect([key, r.t > 0]).toEqual([key, true]);
    }
  });
});
