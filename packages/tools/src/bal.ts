/**
 * 総当たりの勝率表。使い方: npm run bal -- [試合数=20]
 *   分けて回す（CI で別々のジョブに）: npm run bal -- 2 --shard 1/4 --out bal-1.json
 *   分けた結果をまとめて表にする:      npm run bal -- --merge bal-1.json bal-2.json …
 * NPC どうしを両ステージで戦わせ、行の NPC が列の NPC に勝つ割合（%）を出す。
 * GitHub Actions では表をジョブの要約にも書き出す。
 * 数値の偏りは今は判断材料にしない（パーツが揃ってからまとめて調整する）。
 * 組ごとに子プロセスで並列に回す（WORKERS で数を変えられる）。npm run bal は esbuild で束ねて node で走らせる。
 * 組の勝率は bal-cache.ts に保存し、エンジン・データ・その組の構成が前と同じなら測り直さない（--fresh で全部測り直す）。
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { runPairs } from './bal-cache';
import { isWorker, pool } from './pool';

const args = process.argv.slice(2);
const opt = (name: string) => {
  const k = args.indexOf(name);
  return k < 0 ? undefined : args[k + 1];
};
const N = Number(args[0]) || 20;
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

/** 分けて回したときの書き出し。rates は組（行・列）ごとの勝率 */
type Part = { n: number; npcs: number; rates: Record<string, number>; sec: number };

async function main() {
  const t0 = Date.now();
  const ij: [number, number][] = NPCS.flatMap((_, i) =>
    NPCS.flatMap((__, j): [number, number][] => (i === j ? [] : [[i, j]])),
  );
  const merge = args.includes('--merge');
  let rates: number[], n: number, sec: number;
  if (merge) {
    // 分けた結果をまとめる（対戦はしない）。組の抜け・試合数の食い違いは止める
    const parts = args.filter((a) => a.endsWith('.json')).map((f) => JSON.parse(readFileSync(f, 'utf8')) as Part);
    if (!parts.length) throw new Error('まとめる結果がない');
    n = parts[0].n;
    if (parts.some((p) => p.n !== n || p.npcs !== NPCS.length))
      throw new Error('試合数か NPC の数が違う結果が混ざっている');
    const all: Record<string, number> = Object.assign({}, ...parts.map((p) => p.rates));
    const miss = ij.filter(([i, j]) => all[`${i},${j}`] === undefined);
    if (miss.length) throw new Error(`組が ${miss.length} 個抜けている`);
    rates = ij.map(([i, j]) => all[`${i},${j}`]);
    sec = Math.max(...parts.map((p) => p.sec));
  } else {
    // --shard k/m: 組を m 個に分けた k 番目だけ回す（組の番号を m で割った余りで分け、重さを揃える）
    const [k, m] = (opt('--shard') ?? '1/1').split('/').map(Number);
    if (!(k >= 1 && k <= m)) throw new Error('--shard は 1/4 のように書く');
    const mine = ij.filter((_, x) => x % m === k - 1);
    const onDone = (d: number, all: number) => {
      if (d % 200 === 0 || d === all) process.stderr.write(`\r${d}/${all} 組`);
      if (d === all) process.stderr.write('\n');
    };
    const { rates: got, reused } = args.includes('--fresh')
      ? { rates: await balPool.run(mine, onDone), reused: 0 }
      : await runPairs(balPool, mine, N, winRate.toString(), { shard: m === 1 ? undefined : `${k}of${m}`, onDone });
    n = N;
    sec = (Date.now() - t0) / 1000;
    const out = opt('--out');
    if (out) {
      const part: Part = { n, npcs: NPCS.length, rates: {}, sec };
      mine.forEach(([i, j], x) => (part.rates[`${i},${j}`] = got[x]));
      writeFileSync(out, JSON.stringify(part));
      console.log(`${mine.length} 組を ${out} に書き出した（${sec.toFixed(1)}秒・保存した結果を使った組 ${reused}）`);
      return;
    }
    if (m !== 1) throw new Error('--shard のときは --out で書き出す');
    rates = got;
  }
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
  const summary = `一方的（85%以上）な組: ${lopsided}/${pairs}（${Math.round((lopsided / pairs) * 100)}%）・各組 ${n}戦×${stages.length}ステージ・${sec.toFixed(1)}秒${merge ? '（分けて回した中で一番長いもの）' : ''}`;

  console.log(lines.join('\n'));
  console.log('\n' + summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## 総当たり勝率表\n\n${lines.join('\n')}\n\n${summary}\n`);
}
