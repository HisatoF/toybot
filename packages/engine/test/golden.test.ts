// エンジンの結果が基準から変わっていないかを確かめる（結果を変えない書き換えの見張り）。
// 基準は npm run golden（packages/tools/src/golden.ts）が本番エンジンで作った指紋（記録のフレーム・出来事まで含む）。
// 0.13.x までは試作 v0.13 の sim が基準だった。ADR-115（動きの土台）で結果が変わったので、0.14.0 からはエンジン自身が基準。
// 0.62.0 からは全 NPC・全ステージ・2 対 2 を見張る（それまでは最初の 18 人と 2 ステージの 1 対 1 だけ、ADR-231）。
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '../src';
import golden from './golden.json' with { type: 'json' };
import { type GoldenCase, fingerprint } from '../../../scripts/golden-lib.cjs';

type Row = GoldenCase & { win: number; fp: string };
const rows = golden.rows as Row[];
// 基準は NPC を名前で持つ（ADR-231）。後から足した NPC・ステージは、次に基準を作り直したときに入る
const npc = (name: string) => NPCS.find((x) => x.name === name);

describe('基準との一致', () => {
  it('基準は今のエンジンの版で作ってある（結果を変えたら版を上げて作り直す）', () => {
    expect(golden.engine).toBe(ENGINE_VERSION);
  });

  it('基準の NPC・ステージが今のデータにある', () => {
    const names = rows.flatMap((g) => [g.a, g.b, ...(g.mates ?? [])]);
    expect(names.filter((n) => !npc(n))).toEqual([]);
    expect(rows.map((g) => g.stage).filter((s) => !GAME_DATA.stages[s])).toEqual([]);
  });

  it('基準は全ステージと 2 対 2 を含む', () => {
    expect(new Set(rows.map((g) => g.stage))).toEqual(new Set(Object.keys(GAME_DATA.stages)));
    expect(rows.some((g) => g.mates)).toBe(true);
  });

  it(`${golden.count} 試合が記録まで一致する（1 対 1 と 2 対 2）`, () => {
    const mismatches: string[] = [];
    for (const g of rows) {
      const mates = g.mates && ([npc(g.mates[0])!, npc(g.mates[1])!] as const);
      const x = sim(GAME_DATA, npc(g.a)!, npc(g.b)!, g.stage, g.seed, true, undefined, mates);
      if (x.win !== g.win || fingerprint(x) !== g.fp)
        mismatches.push(`${g.a} vs ${g.b}${g.mates ? `（味方 ${g.mates.join('・')}）` : ''} ${g.stage} seed=${g.seed}`);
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
