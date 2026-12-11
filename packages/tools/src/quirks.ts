/**
 * 追加オプションの癖の試し打ち。使い方: npm run quirks
 * 癖の「化ける組」（ADR-120）が、1つずつ付けたときより大きく効くかを見る。
 * NPC を持ち主に見立て、癖なし・1つずつ・2つ組で、1周目の NPC 全員と全ステージで戦わせる。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim, stats } from '@toybot/engine';
import type { Build, Slot } from '@toybot/types';

const N = Number(process.env.N ?? 2);
const stages = Object.keys(GAME_DATA.stages);
const field = NPCS.filter((n) => !n.name.endsWith('改'));

/** 化ける組：持ち主の NPC、付ける枠、2つの癖 */
const ONLY = process.env.ONLY;
const COMBOS_ALL: [string, Slot, string, string][] = [
  ['バラバラ', 'sub', 'nagamochi', 'oiuchi'],
  ['カタメ', 'defense', 'kaeshi', 'renda'],
  ['ヨミスケ', 'legs', 'mikiri', 'saki'],
  ['ガジェットくん', 'main', 'nebari', 'kiai'],
  ['ウチアゲ', 'sub', 'taikuu', 'renda'],
  ['ドッカン', 'main', 'gyakujo', 'kokoroe'],
  ['イレカエ', 'device', 'okijouzu', 'mikiri'],
];

function rate(me: Build): number {
  let w = 0,
    n = 0;
  for (const o of field) {
    if (o.name === me.name) continue;
    for (const st of stages)
      for (let s = 1; s <= N; s++) {
        const x = sim(GAME_DATA, me, o, st, s * 7919, false);
        w += x.win === 0 ? 1 : x.win === -1 ? 0.5 : 0;
        n++;
      }
  }
  return w / n;
}
const pct = (x: number) => `${Math.round(x * 100)}%`;
const rows = [
  '| 持ち主 | 癖A＋癖B | なし | Aだけ | Bだけ | 両方 | 上乗せ | 出力 |',
  '|---|---|---:|---:|---:|---:|---:|---:|',
];
const COMBOS = COMBOS_ALL.filter(([n]) => !ONLY || ONLY.split(',').includes(n));
for (const [name, slot, qa, qb] of COMBOS) {
  const base = field.find((n) => n.name === name)!;
  const w = (opts: string[]) => ({ ...base, opts: { [slot]: opts } }) as Build;
  const r0 = rate(base),
    ra = rate(w([qa])),
    rb = rate(w([qb])),
    rab = rate(w([qa, qb]));
  const s = stats(GAME_DATA, w([qa, qb]));
  const q = GAME_DATA.quirks!;
  // 上乗せ = 両方の伸び − 1つずつの伸びの和（正なら組んで化けている）
  const syn = rab - r0 - (ra - r0) - (rb - r0);
  rows.push(
    `| ${name} | ${q[qa].name}＋${q[qb].name} | ${pct(r0)} | ${pct(ra)} | ${pct(rb)} | ${pct(rab)} | ${syn >= 0 ? '+' : ''}${Math.round(syn * 100)} | ${s.output}/${s.ocap}${s.overO ? ' 超' : ''} |`,
  );
  console.error(name);
}
console.log(rows.join('\n'));
