// 本番エンジンが試作（proto/v013.html）と同じ結果を返すかを確かめる。
// 基準は scripts/make-golden.cjs が試作の sim で作った指紋（記録のフレーム・出来事まで含む）。
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '../src';
import golden from './golden-v013.json' with { type: 'json' };
import { cases, fingerprint } from '../../../scripts/golden-lib.cjs';

// 基準は試作にいた最初の NPC だけで作ってある。後から足した NPC（段階3）は基準に入らない
const PROTO_NPCS = NPCS.slice(0, 18);

describe('試作 v0.13 との一致', () => {
  it('総当たりの組み合わせが基準と同じ', () => {
    expect(cases(PROTO_NPCS.length).length).toBe(golden.count);
  });

  it(`NPC 総当たり ${golden.count} 試合が記録まで一致する`, () => {
    const mismatches: string[] = [];
    for (const g of golden.rows) {
      const x = sim(GAME_DATA, PROTO_NPCS[g.a], PROTO_NPCS[g.b], g.stage, g.seed, true);
      if (x.win !== g.win || fingerprint(x) !== g.fp)
        mismatches.push(`${NPCS[g.a].name} vs ${NPCS[g.b].name} ${g.stage} seed=${g.seed}`);
    }
    expect(mismatches.slice(0, 10)).toEqual([]);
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
