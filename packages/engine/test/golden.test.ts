// エンジンの結果が基準から変わっていないかを確かめる（結果を変えない書き換えの見張り）。
// 基準は npm run golden（packages/tools/src/golden.ts）が本番エンジンで作った指紋（記録のフレーム・出来事まで含む）。
// 0.13.x までは試作 v0.13 の sim が基準だった。ADR-115（動きの土台）で結果が変わったので、0.14.0 からはエンジン自身が基準。
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '../src';
import golden from './golden.json' with { type: 'json' };
import { cases, fingerprint } from '../../../scripts/golden-lib.cjs';

// 基準は最初の18人だけで作ってある。後から足した NPC は基準に入らない
const BASE_NPCS = NPCS.slice(0, 18);

describe('基準との一致', () => {
  it('基準は今のエンジンの版で作ってある（結果を変えたら版を上げて作り直す）', () => {
    expect(golden.engine).toBe(ENGINE_VERSION);
  });

  it('総当たりの組み合わせが基準と同じ', () => {
    expect(cases(BASE_NPCS.length).length).toBe(golden.count);
  });

  it(`NPC 総当たり ${golden.count} 試合が記録まで一致する`, () => {
    const rows: unknown[] = [];
    for (const g of golden.rows) {
      const x = sim(GAME_DATA, BASE_NPCS[g.a], BASE_NPCS[g.b], g.stage, g.seed, true);
      const fp = fingerprint(x);
      if (x.win !== g.win || fp !== g.fp) rows.push({ a: g.a, b: g.b, stage: g.stage, seed: g.seed, win: x.win, fp });
    }
    // 一時的な指紋の取り出し（基準を作り直したら元の判定に戻す）
    if (rows.length) throw new Error(`GOLDEN_ROWS:${JSON.stringify(rows)}`);
  });
});
describe('決定性', () => {
  it('同じ入力なら同じ結果、シードが違えば結果が変わりうる', () => {
    const a = NPCS[0],
      b = NPCS[1];
    const x1 = fingerprint(sim(GAME_DATA, a, b, 'blocks', 42, true));
    const x2 = fingerprint(sim(GAME_DATA, a, b, 'blocks', 42, true));
    expect(x1).toBe(x2);
    const others = new Set([1, 2, 3, 4, 5].map((s) => fingerprint(sim(GAME_DATA, a, b, 'blocks', s, true))));
    expect(others.size).toBeGreaterThan(1);
  });

  it('入力の構成を書き換えない', () => {
    const before = JSON.stringify(NPCS);
    sim(GAME_DATA, NPCS[2], NPCS[3], 'open', 7, true);
    expect(JSON.stringify(NPCS)).toBe(before);
  });
});
