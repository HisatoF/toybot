import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';
import { sim } from '../src';

/**
 * 攻撃が止められた内訳（ADR-237）: 数えるだけで結果は変えない（変えないことは一致テストが見張る）。
 * 自分の置き物・ため撃ちを読む条件（ADR-238）: 置いた・ためた作戦をつなげて書ける
 */
describe('攻撃が止められた内訳', () => {
  it('撃った物の行方・減った傷・撃てなかった時間を数える', () => {
    const x = sim(GAME_DATA, NPCS[0], NPCS[1], 'blocks', 1, false);
    for (const m of x.M) {
      const st = m.stop!;
      expect(st).toBeDefined();
      const shots = Object.values(st.shot).reduce((n, v) => n + (v ?? 0), 0);
      expect(shots).toBeGreaterThan(0);
      // 当たりの数は、命中の数（hits、地雷・砲台の分も入る）を超えない
      expect(st.shot.hit ?? 0).toBeLessThanOrEqual(m.hits);
      expect(st.cut.guard).toBeGreaterThanOrEqual(0);
      expect(st.cut.armor).toBeGreaterThanOrEqual(0);
      const idle = Object.values(st.idle).reduce((n, v) => n + (v ?? 0), 0);
      expect(idle).toBeLessThanOrEqual(x.t + 1e-6);
    }
  });

  it('記録の有無で数えた内訳が変わらない', () => {
    const a = sim(GAME_DATA, NPCS[3], NPCS[9], 'open', 7, false);
    const b = sim(GAME_DATA, NPCS[3], NPCS[9], 'open', 7, true);
    expect(JSON.stringify(b.M.map((m) => m.stop))).toBe(JSON.stringify(a.M.map((m) => m.stop)));
  });
});

describe('自分の置き物・ため撃ちを読む条件', () => {
  const withChips = (o: Partial<Build>, chips: Partial<Build['chips']>): Build => ({
    ...DEFAULT_BUILD,
    ...o,
    chips: { ...DEFAULT_BUILD.chips, ...chips },
  });
  /** 移動のチップの一番上（番号 0）が選ばれていたフレームの数（記録の a の 7 番目が移動のチップの番号） */
  const topUsed = (b: Build) => {
    const x = sim(GAME_DATA, b, NPCS[5], 'open', 3, true);
    return x.F.filter((f) => f.a[6] === 0).length;
  };

  it('「自分の装置が場にある」は、置いてから成り立つ', () => {
    const b = withChips(
      { device: 'mine' },
      { at: [{ if: 'always', do: 'place' }], mv: [{ if: 'mydev', do: 'retreat' }, ...DEFAULT_BUILD.chips.mv] },
    );
    const x = sim(GAME_DATA, b, NPCS[5], 'open', 3, true);
    expect(x.F[0].a[6]).not.toBe(0);
    expect(topUsed(b)).toBeGreaterThan(0);
  });

  it('装置がない構成では「自分の装置が場にある」「敵が自分の装置の近く」は成り立たない', () => {
    for (const c of ['mydev', 'edev'])
      expect(topUsed(withChips({}, { mv: [{ if: c, do: 'retreat' }, ...DEFAULT_BUILD.chips.mv] }))).toBe(0);
  });

  it('「ため撃ちが満タン」→ サブを撃つ で、満タンまでためてから撃つ', () => {
    const max = GAME_DATA.rules.subCharge!.max;
    const b = withChips({}, { at: [{ if: 'charged', do: 'sub' }] });
    const x = sim(GAME_DATA, b, NPCS[5], 'open', 3, true);
    const shots = (x.E as { from: number; charged?: number }[]).filter((e) => e.from === 0 && e.charged);
    expect(shots.length).toBeGreaterThan(0);
    for (const e of shots) expect(e.charged).toBeCloseTo(1 + max, 1);
    // サブを作戦で撃たない構成では、ためないので成り立たない
    expect(topUsed(withChips({}, { mv: [{ if: 'charged', do: 'retreat' }, ...DEFAULT_BUILD.chips.mv] }))).toBe(0);
  });
});
