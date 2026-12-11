/**
 * 総当たりの勝率表。使い方: npm run bal -- [試合数=20]
 * NPC どうしを両ステージで戦わせ、行の NPC が列の NPC に勝つ割合（%）を出す。
 * GitHub Actions では表をジョブの要約にも書き出す。
 * 数値の偏りは今は判断材料にしない（パーツが揃ってからまとめて調整する）。
 * 組ごとに子プロセスで並列に回す（WORKERS で数を変えられる）。npm run bal は esbuild で束ねて node で走らせる。
 */
import { appendFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { isWorker, pool } from './pool';

const N = Number(process.argv[2]) || 20;
const stages = Object.keys(GAME_DATA.stages);

function winRate(a: Build, b: Build, salt: number): number {
  let w = 0,
    n = 0;
  for (const st of stages)
    for (let s = 1; s <= N; s++) {
      const x = sim(GAME_DATA, a, b, st, s * 7919 + salt, false);
      w += x.win === 0 ? 1 : x.win === -1 ? 0.5 : 0;
      n++;
    }
  return w / n;
}

/** 行 i の NPC が列 j の NPC に勝つ割合 */
const balPool = pool<[number, number], number>('bal', ([i, j]) => winRate(NPCS[i], NPCS[j], i * 31 + j));

if (!isWorker) await main();

async function main() {
  const t0 = Date.now();
  const ij: [number, number][] = NPCS.flatMap((_, i) =>
    NPCS.flatMap((__, j): [number, number][] => (i === j ? [] : [[i, j]])),
  );
  const rates = await balPool.run(ij, (d, all) => {
    if (d % 200 === 0 || d === all) process.stderr.write(`\r${d}/${all} 組`);
    if (d === all) process.stderr.write('\n');
  });
  let k = 0;
  const table = NPCS.map((_, i) => NPCS.map((__, j) => (i === j ? null : rates[k++])));
  const avg = table.map((row) => row.reduce<number>((s, v) => s + (v ?? 0), 0) / (NPCS.length - 1));
  const pct = (v: number) => String(Math.round(v * 100));

  const lines = [
    `| | ${NPCS.map((_, j) => j + 1).join(' | ')} | 平均 |`,
    `|---|${NPCS.map(() => '---:').join('|')}|---:|`,
    ...NPCS.map(
      (a, i) =>
        `| ${i + 1} ${a.name} | ${table[i].map((v) => (v == null ? '—' : pct(v))).join(' | ')} | ${pct(avg[i])} |`,
    ),
  ];
  const lopsided = table.flatMap((row, i) =>
    row.slice(i + 1).filter((v): v is number => v != null && (v >= 0.85 || v <= 0.15)),
  ).length;
  const pairs = (NPCS.length * (NPCS.length - 1)) / 2;
  const summary = `一方的（85%以上）な組: ${lopsided}/${pairs}（${Math.round((lopsided / pairs) * 100)}%）・各組 ${N}戦×${stages.length}ステージ・${((Date.now() - t0) / 1000).toFixed(1)}秒`;

  console.log(lines.join('\n'));
  console.log('\n' + summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## 総当たり勝率表\n\n${lines.join('\n')}\n\n${summary}\n`);
}
