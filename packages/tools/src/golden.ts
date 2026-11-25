/**
 * 一致テストの基準を作り直す。使い方: npm run golden
 * 本番エンジンで NPC 総当たり（最初の18人・2ステージ・2シード、記録あり）を回し、結果の指紋を保存する。
 * 対戦の結果が変わる変更（数値調整・仕様変更）をしたときだけ、意図して作り直す（ENGINE_VERSION も上げる）。
 */
import { writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { cases, fingerprint } from '../../../scripts/golden-lib.cjs';

/** 基準に使う NPC の数（試作から引き継いだ顔ぶれ。NPC を足しても基準は変わらない） */
export const GOLDEN_NPCS = 18;

const base = NPCS.slice(0, GOLDEN_NPCS);
const rows = cases(base.length).map((c: { a: number; b: number; stage: string; seed: number }) => {
  const x = sim(GAME_DATA, base[c.a], base[c.b], c.stage, c.seed, true);
  return { ...c, win: x.win, fp: fingerprint(x) };
});
const out = new URL('../../engine/test/golden.json', import.meta.url);
writeFileSync(out, JSON.stringify({ engine: ENGINE_VERSION, count: rows.length, rows }) + '\n');
console.log(`wrote ${rows.length} cases (engine ${ENGINE_VERSION})`);
