/**
 * 試合の緩急の物差し。使い方: npm run tempo -- [シード数=1]
 * NPC 総当たり（左右入れ替え・全ステージ）を回し、1 試合ずつ「静」と「動」の波を数える。
 * - 静: 2 台とも、出せる速さの 3 割未満で動いている時間（間合いを測る・構えて待つ）
 * - 動: どちらかが、出せる速さの 85% 以上で動いている時間（詰める・逃げる・跳ぶ）
 * - 速さの波: 0.5 秒ごとの平均の速さ（出せる速さとの比）の標準偏差。大きいほど緩急がある
 * - 間からの一気: 0.6 秒以上の静のあと、0.4 秒以内に動か大きな傷（耐久の 6% 以上）が来た回数
 * - 傷の山: 1 秒ごとの傷を並べ、多い方から 2 割の窓に入った傷の割合（傷が均等に積もるなら 20%）
 * - 大技: 1 フレームで耐久の 8% 以上が減った回数
 * - 傷のない時間: 1 秒窓のうち、どちらにも傷が入らなかった割合
 * 環境変数 SWING_RULES・SWING_DATA・SWING_CHIPS は swing と同じ。
 */
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { GAME_DATA, NPCS } from '@toybot/data';
import { createBattle, stepBattle } from '@toybot/engine';
import type { Build, GameData, Role } from '@toybot/types';

const SELF = fileURLToPath(import.meta.url);
const FPS = 30;

function data(): GameData {
  const extra = process.env.SWING_RULES ? JSON.parse(process.env.SWING_RULES) : {};
  const over = process.env.SWING_DATA ? JSON.parse(process.env.SWING_DATA) : {};
  return merge({ ...GAME_DATA, rules: { ...GAME_DATA.rules, ...extra } }, over) as GameData;
}
function merge(a: unknown, b: unknown): unknown {
  if (!b || typeof b !== 'object' || Array.isArray(b) || !a || typeof a !== 'object') return b ?? a;
  const o: Record<string, unknown> = { ...(a as Record<string, unknown>) };
  for (const [k, v] of Object.entries(b)) o[k] = merge(o[k], v);
  return o;
}
const ADD: { role: Role; if: string; do: string }[] = JSON.parse(process.env.SWING_CHIPS ?? '[]');
function npc(i: number): Build {
  const b = NPCS[i];
  if (!ADD.length) return b;
  const chips = { mv: [...b.chips.mv], at: [...b.chips.at], df: [...b.chips.df] };
  for (const c of [...ADD].reverse()) chips[c.role] = [{ if: c.if, do: c.do }, ...chips[c.role]].slice(0, 6);
  return { ...b, chips } as Build;
}

interface Row {
  secs: number;
  calm: number;
  busy: number;
  wave: number;
  bursts: number;
  peak: number;
  big: number;
  idle: number;
}

function one(D: GameData, i: number, j: number, st: string, seed: number): Row {
  const b = createBattle(D, npc(i), npc(j), st, seed, false);
  const M = b.ctx.M;
  const sp: number[] = [], // フレームごとの速さの比（2 台の最大・最小）
    lo: number[] = [],
    dmg: number[] = [];
  let px = M.map((m) => [m.x, m.y]),
    ph = M.map((m) => m.hp),
    big = 0;
  const sm = [0, 0];
  while (stepBattle(b)) {
    const r = M.map((m, k) => {
      const v = (Math.hypot(m.x - px[k][0], m.y - px[k][1]) * FPS) / Math.max(1, m.s.spd);
      sm[k] = sm[k] * 0.7 + Math.min(1.5, v) * 0.3; // 0.1 秒ほどでならす（1 フレームの押されを拾わない）
      return sm[k];
    });
    let d = 0;
    M.forEach((m, k) => {
      const x = Math.max(0, ph[k] - Math.max(0, m.hp)) / m.s.hp;
      if (x >= 0.08) big++;
      d += x;
    });
    sp.push(Math.max(...r));
    lo.push(Math.max(...r) < 0.3 ? 1 : 0);
    dmg.push(d);
    px = M.map((m) => [m.x, m.y]);
    ph = M.map((m) => m.hp);
  }
  const n = sp.length;
  const calm = lo.reduce((a, x) => a + x, 0) / n;
  const busy = sp.filter((x) => x >= 0.85).length / n;
  const bins: number[] = [];
  for (let f = 0; f < n; f += FPS / 2) {
    const s = sp.slice(f, f + FPS / 2);
    bins.push(s.reduce((a, x) => a + x, 0) / s.length);
  }
  const mean = bins.reduce((a, x) => a + x, 0) / bins.length;
  const wave = Math.sqrt(bins.reduce((a, x) => a + (x - mean) ** 2, 0) / bins.length);
  // 間からの一気
  let bursts = 0,
    run = 0;
  for (let f = 0; f < n; f++) {
    if (lo[f]) run++;
    else {
      if (run >= 0.6 * FPS) {
        for (let g = f; g < Math.min(n, f + 0.4 * FPS); g++)
          if (sp[g] >= 0.85 || dmg[g] >= 0.06) {
            bursts++;
            break;
          }
      }
      run = 0;
    }
  }
  // 傷の山と、傷のない時間
  const win: number[] = [];
  for (let f = 0; f < n; f += FPS) win.push(dmg.slice(f, f + FPS).reduce((a, x) => a + x, 0));
  const tot = win.reduce((a, x) => a + x, 0) || 1;
  const top = [...win].sort((a, b) => b - a).slice(0, Math.max(1, Math.round(win.length * 0.2)));
  return {
    secs: n / FPS,
    calm,
    busy,
    wave,
    bursts,
    peak: top.reduce((a, x) => a + x, 0) / tot,
    big,
    idle: win.filter((x) => x < 0.005).length / win.length,
  };
}

type Job = { i: number; j: number; st: string; seed: number };
if (process.env.TEMPO_WORKER) {
  const D = data();
  process.on('message', (jobs: Job[]) => process.send!(jobs.map((x) => one(D, x.i, x.j, x.st, x.seed))));
} else main();

async function main() {
  const N = Number(process.argv[2]) || 1;
  const jobs: Job[] = [];
  for (let i = 0; i < NPCS.length; i++)
    for (let j = 0; j < NPCS.length; j++)
      if (i !== j)
        for (const st of Object.keys(GAME_DATA.stages))
          for (let s = 1; s <= N; s++) jobs.push({ i, j, st, seed: s * 7919 + i * 31 + j });
  const W = Math.min(Number(process.env.WORKERS ?? availableParallelism()), 16);
  const chunks: Job[][] = [];
  for (let k = 0; k < jobs.length; k += 200) chunks.push(jobs.slice(k, k + 200));
  const rows: Row[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: W }, () => {
      const w = fork(SELF, [], { env: { ...process.env, TEMPO_WORKER: '1' }, execArgv: process.execArgv });
      return new Promise<void>((res, rej) => {
        const feed = () => (next < chunks.length ? w.send(chunks[next++]) : (w.kill(), res()));
        w.on('message', (r: Row[]) => (rows.push(...r), feed()));
        w.on('error', rej);
        feed();
      });
    }),
  );
  const avg = (f: (r: Row) => number) => rows.reduce((a, r) => a + f(r), 0) / rows.length;
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  console.log(
    JSON.stringify(
      {
        試合数: rows.length,
        静_2台とも3割未満: pct(avg((r) => r.calm)),
        動_85パーセント以上: pct(avg((r) => r.busy)),
        速さの波_標準偏差: avg((r) => r.wave).toFixed(3),
        間からの一気_回per試合: avg((r) => r.bursts).toFixed(2),
        傷の山_上位2割の窓: pct(avg((r) => r.peak)),
        大技_耐久8パーセント以上_回per試合: avg((r) => r.big).toFixed(2),
        傷のない1秒窓: pct(avg((r) => r.idle)),
      },
      null,
      1,
    ),
  );
}
