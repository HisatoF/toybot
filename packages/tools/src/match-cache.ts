/**
 * 強さの分析（parts:profile）の試合の結果を、NPC ごとに保存して使い回す。
 * 鍵は「エンジンのコード・集計のコード・パーツ以外のデータ・両方の構成・両方が積んだパーツのデータ・シード」から作る。
 * なので、パーツの数値だけ変えたときは、そのパーツを積んだ側の試合だけ測り直す。エンジンのコードが変われば全部測り直す。
 * 保存は node_modules/.cache/toybot-profile/matches.jsonl に、ジョブが終わるたびに足す（途中で止まっても続きから）。
 * 消すと全部測り直す。
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { Build, Slot } from '@toybot/types';
import { runJobs } from './pool';
import type { Job, MatchRes, Tally } from './strength';

const DIR = 'node_modules/.cache/toybot-profile',
  FILE = `${DIR}/matches.jsonl`;

const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 24);

/** 試合の結果を変えうる物のうち、構成によらない物（エンジンと集計のコード・パーツ以外のデータ） */
function baseKey(): string {
  const eng = 'packages/engine/src';
  const code = readdirSync(eng)
    .filter((f) => f.endsWith('.ts'))
    .sort()
    .map((f) => readFileSync(`${eng}/${f}`, 'utf8'))
    .join('\n');
  const { parts: _parts, ...rest } = GAME_DATA;
  return sha(code + readFileSync('packages/tools/src/strength.ts', 'utf8') + JSON.stringify(rest));
}

/** 構成が積んだパーツのデータ */
const partsOf = (b: Build) => (Object.keys(GAME_DATA.parts) as Slot[]).map((slot) => GAME_DATA.parts[slot][b[slot]]);

function load(): Map<string, MatchRes[]> {
  const m = new Map<string, MatchRes[]>();
  if (!existsSync(FILE)) return m;
  for (const line of readFileSync(FILE, 'utf8').split('\n'))
    if (line) {
      const { k, r } = JSON.parse(line) as { k: string; r: MatchRes[] };
      m.set(k, r);
    }
  return m;
}

/** このプロセスで使った鍵（compactCache で残す物） */
const used = new Set<string>();

/** runJobs と同じ結果を返す。保存した結果がある NPC との試合は測らない */
export async function runCached(jobs: Job[], onDone?: (done: number, all: number) => void): Promise<Tally[]> {
  mkdirSync(DIR, { recursive: true });
  const base = baseKey(),
    cache = load(),
    npcKeys = NPCS.map((n) => JSON.stringify([n, partsOf(n)]));
  const keys = jobs.map((j) => {
    const me = JSON.stringify([j.build, partsOf(j.build), j.seeds, j.watch ?? null]);
    return npcKeys.map((nk, k) => sha(`${base}|${me}|${nk}|${k}`));
  });
  for (const k of keys.flat()) used.add(k);
  const todo = jobs.map((j, x) => ({ ...j, known: keys[x].map((k) => cache.get(k) ?? null) }));
  const skipped = todo.reduce((s, j) => s + j.known.filter(Boolean).length, 0);
  process.stderr.write(`保存した結果を使う: ${skipped}/${jobs.length * NPCS.length}（ジョブ × NPC）\n`);
  const fresh = (x: number, t: Tally & { fresh?: (MatchRes[] | null)[] }) => {
    const lines = (t.fresh ?? []).flatMap((r, k) => (r ? [JSON.stringify({ k: keys[x][k], r })] : []));
    if (lines.length) appendFileSync(FILE, lines.join('\n') + '\n');
  };
  const ts = await runJobs(todo, onDone, fresh);
  return ts.map(({ fresh: _f, ...t }: Tally & { fresh?: unknown }) => t);
}

/** 今回使った鍵だけを残して保存を書き直す（全部を測ったときに呼ぶ。古い版の結果を捨てて、ファイルが膨らまないようにする） */
export function compactCache(): void {
  const all = load(),
    keep = [...used].filter((k) => all.has(k));
  writeFileSync(FILE, keep.map((k) => JSON.stringify({ k, r: all.get(k) })).join('\n') + '\n');
}
