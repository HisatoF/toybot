/**
 * 総当たり（bal）の組ごとの勝率を保存して使い回す。同じ組を同じ条件で測り直さない（結果は決定的なので、保存した値は測り直した値と同じ）。
 * 鍵は「エンジンのコード・勝率の数え方・パーツ以外のデータ・両方の構成・両方が積んだパーツのデータ・組の番号・試合数」から作る。
 * なので、エンジンを変えれば全部測り直し、パーツや NPC を 1 つ変えたときは、それを含む組だけ測り直す。画面や文書だけの変更なら 1 試合も測らない。
 * 保存は node_modules/.cache/toybot-bal/n<試合数>.jsonl（分けて回すときは n<試合数>-<k>of<m>.jsonl）に、組が終わるたびに足す（途中で止まっても続きから）。
 * 回し終えたら今回使った組だけを残して書き直す（古い版の結果を捨てて、ファイルが膨らまないようにする）。消すと全部測り直す。
 * CI では actions/cache でこのフォルダーを次の実行へ引き継ぐ。
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { NPCS } from '@toybot/data';
import { baseKey, buildKey, sha } from './cache-key';
import type { Pool } from './pool';

const DIR = 'node_modules/.cache/toybot-bal';

/** 組（行 i・列 j）ごとの鍵。how は勝率の数え方（winRate の中身）。同じ鍵なら同じ勝率になる */
export function pairKeys(pairs: readonly (readonly [number, number])[], n: number, how: string): string[] {
  const base = baseKey(how),
    npc = NPCS.map(buildKey);
  return pairs.map(([i, j]) => sha(`${base}|${n}|${i}|${j}|${npc[i]}|${npc[j]}`));
}

function load(file: string): Map<string, number> {
  const m = new Map<string, number>();
  if (!existsSync(file)) return m;
  for (const line of readFileSync(file, 'utf8').split('\n'))
    if (line) {
      const { k, r } = JSON.parse(line) as { k: string; r: number };
      m.set(k, r);
    }
  return m;
}

/** pool.run と同じ結果（組の順の勝率）を返す。保存した勝率がある組は測らない。shard は分けて回すときの "k of m"（保存を分ける） */
export async function runPairs(
  p: Pool<[number, number], number>,
  pairs: [number, number][],
  n: number,
  how: string,
  opts: { shard?: string; onDone?: (done: number, all: number) => void },
): Promise<{ rates: number[]; reused: number }> {
  mkdirSync(DIR, { recursive: true });
  const file = `${DIR}/n${n}${opts.shard ? `-${opts.shard}` : ''}.jsonl`,
    keys = pairKeys(pairs, n, how),
    cache = load(file),
    rates = keys.map((k) => cache.get(k));
  const todo = pairs.flatMap((_, x) => (rates[x] === undefined ? [x] : []));
  process.stderr.write(`保存した結果を使う: ${pairs.length - todo.length}/${pairs.length} 組\n`);
  await p.run(
    todo.map((x) => pairs[x]),
    opts.onDone,
    (id, r) => {
      rates[todo[id]] = r;
      appendFileSync(file, JSON.stringify({ k: keys[todo[id]], r }) + '\n');
    },
  );
  writeFileSync(file, keys.map((k, x) => JSON.stringify({ k, r: rates[x] })).join('\n') + '\n');
  return { rates: rates as number[], reused: pairs.length - todo.length };
}
