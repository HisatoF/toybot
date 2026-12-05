// 記録の再使用待ち（FrameRecord.cd、ADR-197）: 名札のアイコンに出すための値が、フレームごとに入っている
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '../src';

describe('記録の再使用待ち', () => {
  it('1 対 1 は 2 台 × 4 つ（主武器・サブ武器・装置・防御）。0.1 秒刻みの 0 以上の整数', () => {
    const x = sim(GAME_DATA, NPCS[0], NPCS[1], 'open', 7, true);
    expect(x.F.length).toBeGreaterThan(30);
    for (const f of x.F) {
      expect(f.cd).toHaveLength(8);
      for (const v of f.cd!) expect(Number.isInteger(v) && v >= 0).toBe(true);
    }
  });

  it('撃つと主武器の待ちが始まり、次に撃つまで減っていく', () => {
    const x = sim(GAME_DATA, NPCS[0], NPCS[1], 'open', 7, true);
    // B（1 番）の主武器の待ち
    const main = x.F.map((f) => f.cd![4]);
    // 待ちが始まる（増える）フレームがあり、その後は、次に始まるまで増えない
    const starts = main.flatMap((v, i) => (i && v > main[i - 1] ? [i] : []));
    expect(starts.length).toBeGreaterThan(2);
    const [s0, s1] = starts;
    expect(main[s0]).toBeGreaterThan(0);
    for (let i = s0 + 1; i < s1; i++) expect(main[i]).toBeLessThanOrEqual(main[i - 1]);
  });

  it('チーム戦は 4 台ぶん', () => {
    const x = sim(GAME_DATA, NPCS[0], NPCS[1], 'open', 7, true, undefined, [NPCS[2], NPCS[3]]);
    expect(x.F[10].cd).toHaveLength(16);
  });
});
