/**
 * 一致テストの基準を作り直す。使い方: npm run golden
 * 本番エンジンで、全 NPC・全ステージの 1 対 1 と 2 対 2（記録あり）を回し、結果の指紋を保存する（並びは scripts/golden-lib.cjs、ADR-231）。
 * 対戦の結果が変わる変更（数値調整・仕様変更）をしたときだけ、意図して作り直す（ENGINE_VERSION も上げる）。
 * NPC・ステージを足しただけなら作り直さなくてよい（基準は名前で持つ。次に作り直したときに入る）。
 */
import { writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { cases, fingerprint } from '../../../scripts/golden-lib.cjs';

const npc = (name: string) => NPCS.find((x) => x.name === name)!;
const rows = cases(
  NPCS.map((x) => x.name),
  Object.keys(GAME_DATA.stages),
).map((c) => {
  const mates = c.mates && ([npc(c.mates[0]), npc(c.mates[1])] as const);
  const x = sim(GAME_DATA, npc(c.a), npc(c.b), c.stage, c.seed, true, undefined, mates);
  return { ...c, win: x.win, fp: fingerprint(x) };
});
const out = new URL('../../engine/test/golden.json', import.meta.url);
writeFileSync(out, JSON.stringify({ engine: ENGINE_VERSION, count: rows.length, rows }) + '\n');
console.log(`wrote ${rows.length} cases (engine ${ENGINE_VERSION})`);
