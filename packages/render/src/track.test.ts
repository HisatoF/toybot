import { describe, expect, it } from 'vitest';
import type { FrameRecord } from '@toybot/types';
import { headings, rolls } from './track';

/** x だけが動くマシンの記録を作る。head を渡すと、エンジンが決めた車体の向きとして行の 20 番目に入れる */
function frames(xs: number[], head?: number[]): FrameRecord[] {
  return xs.map((x, i) => {
    const a: unknown[] = new Array(19).fill(0);
    a[0] = x;
    a[1] = 300;
    if (head) a.push(0, head[i]);
    return { a, b: new Array(19).fill(0) } as unknown as FrameRecord;
  });
}

describe('車体の向きと転がり（track.ts）', () => {
  it('記録に車体の向きがあれば、そのまま使う（ADR-205）', () => {
    const F = frames([100, 104, 108, 112], [0, 0.2, 0.4, 0.6]);
    expect(headings(F, 0, 1)).toEqual([0, 0.2, 0.4, 0.6]);
  });

  it('向きのない古い記録は、位置の変化から作る（右へ進めば、向きは右へ寄っていく）', () => {
    const F = frames([100, 110, 120, 130, 140, 150]);
    const h = headings(F, 0, 1);
    expect(h[0]).toBe(1);
    expect(h[5]).toBeLessThan(h[1]);
    expect(h[5]).toBeGreaterThan(0);
  });

  it('車体の後ろへ進んだ分は、車輪を逆に転がす', () => {
    // 車体は右（0）を向いたまま、右へ 10・左へ 10・左へ 10
    const F = frames([100, 110, 100, 90], [0, 0, 0, 0]);
    expect(rolls(F, 0, headings(F, 0, 0))).toEqual([0, 10, 0, -10]);
    // 向きを渡さなければ、今までどおり進んだ距離を足すだけ
    expect(rolls(F, 0)).toEqual([0, 10, 20, 30]);
  });
});
