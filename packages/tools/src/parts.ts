/**
 * パーツの試し打ち。使い方: npm run parts -- [パーツキー…]（省略で全部）
 * 標準の構成のうち1か所だけ差し替え、全 NPC と両ステージで戦わせて、
 * 勝率・与えたダメージ・命中を出す。新しいパーツが動いているか（当たっているか、0 のままでないか）を見る道具。
 * 数値の偏りは今は判断材料にしない（パーツが揃ってからまとめて調整する）。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { Build, Slot } from '@toybot/types';
import base from '../../data/json/default-build.json' with { type: 'json' };

const N = 6;
const stages = Object.keys(GAME_DATA.stages);
const want = new Set(process.argv.slice(2));

/** 差し替える構成：主・副・装置はその枠だけ、車体は大きさ・足・守りを入れ替える */
function variants(): [string, Build][] {
  const out: [string, Build][] = [];
  for (const slot of ['main', 'sub', 'device'] as Slot[])
    for (const [k, p] of Object.entries(GAME_DATA.parts[slot])) {
      if (k === 'none') continue;
      const frame = (p.fit as Build['frame']) ?? base.frame;
      const b: Build = { ...(base as Build), frame, [slot]: k };
      // 装置は置くチップがないと使われないので、いつでも置く1枚を足す
      if (slot === 'device') b.chips = { ...b.chips, at: [{ if: 'always', do: 'place' }] };
      out.push([`${slot}.${k}`, b]);
    }
  for (const [k, c] of Object.entries(GAME_DATA.chassis))
    out.push([`chassis.${k}`, { ...(base as Build), frame: c.frame, legs: c.legs, defense: c.defense }]);
  return out.filter(([k]) => !want.size || want.has(k) || want.has(k.split('.')[1]));
}

const rows: string[] = ['| パーツ | 勝率 | 与ダメ/戦 | 命中/発射 |', '|---|---:|---:|---:|'];
for (const [key, me] of variants()) {
  let w = 0,
    n = 0,
    dealt = 0,
    hits = 0,
    shots = 0;
  for (const npc of NPCS)
    for (const st of stages)
      for (let s = 1; s <= N; s++) {
        const x = sim(GAME_DATA, me, npc, st, s * 7919 + n, false);
        w += x.win === 0 ? 1 : x.win === -1 ? 0.5 : 0;
        dealt += x.M[0].dealt;
        hits += x.M[0].hits;
        shots += x.M[0].shots;
        n++;
      }
  rows.push(`| ${key} | ${Math.round((w / n) * 100)}% | ${Math.round(dealt / n)} | ${hits}/${shots} |`);
}
console.log('装置の数字は、攻撃チップ「いつでも → 設置物を置く」を入れた前提（ADR-212）');
console.log(rows.join('\n'));
