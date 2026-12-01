/**
 * 試合の山場と逆転の物差し。使い方: npm run swing -- [シード数=1]
 * NPC 総当たり（左右入れ替え・全ステージ）を回し、耐久の割合の差の動きから数える:
 * - 逆転: 試合の半分の時点で 1 割以上負けていた側が勝った割合
 * - 大逆転: 一度でも 2.5 割以上負けていた側が勝った割合
 * - リード交代: 差が 1 割を越えて入れ替わった回数（1 試合あたり）
 * - 山場: 勝負が決まった時刻（負けた側が最後に 1 割差の内にいた時刻）が試合の後ろ 3 割にある割合
 * - 一方的な組: 勝率 85% 以上の組の割合
 * 環境変数 SWING_RULES に JSON を渡すと rules に重ねて測る（案の試し用）。
 */
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, stepBattle } from '@toybot/engine';
import type { GameData } from '@toybot/types';

const SELF = fileURLToPath(import.meta.url);
const LEAD = 0.1;

function data(): GameData {
  const extra = process.env.SWING_RULES ? JSON.parse(process.env.SWING_RULES) : {};
  return { ...GAME_DATA, rules: { ...GAME_DATA.rules, ...extra } };
}

interface Row {
  i: number;
  j: number;
  win: number;
  dur: number;
  ko: boolean;
  midBehindWon: number; // -1 = 半分の時点で差なし、1 = 負けていた側が勝った、0 = 勝っていた側が勝った
  deepBehindWon: boolean;
  changes: number;
  decided: number; // 0..1
  winHp: number;
  readsW: number;
  readsL: number;
}

function one(D: GameData, i: number, j: number, st: string, seed: number): Row {
  const b = createBattle(D, NPCS[i], NPCS[j], st, seed, false);
  const d: number[] = [];
  const M = b.ctx.M;
  do d.push(Math.max(0, M[0].hp) / M[0].s.hp - Math.max(0, M[1].hp) / M[1].s.hp);
  while (stepBattle(b));
  d.push(Math.max(0, M[0].hp) / M[0].s.hp - Math.max(0, M[1].hp) / M[1].s.hp);
  const r = battleResult(b);
  const sgn = r.win === 0 ? 1 : r.win === 1 ? -1 : 0;
  const mid = d[Math.floor(d.length / 2)];
  let changes = 0,
    side = 0,
    decidedF = 0,
    deep = false;
  for (let f = 0; f < d.length; f++) {
    if (d[f] >= LEAD && side !== 1) (side && changes++, (side = 1));
    else if (d[f] <= -LEAD && side !== -1) (side && changes++, (side = -1));
    if (sgn && d[f] * sgn < LEAD) decidedF = f;
    if (sgn && d[f] * sgn <= -0.25) deep = true;
  }
  const w = r.win === 1 ? 1 : 0;
  return {
    i,
    j,
    win: r.win,
    dur: r.t,
    ko: r.ko,
    midBehindWon: !sgn || Math.abs(mid) < LEAD ? -1 : mid * sgn < 0 ? 1 : 0,
    deepBehindWon: deep,
    changes,
    decided: decidedF / (d.length - 1),
    winHp: sgn ? Math.max(0, M[w].hp) / M[w].s.hp : 0,
    readsW: sgn ? M[w].reads : 0,
    readsL: sgn ? M[1 - w].reads : 0,
  };
}

type Job = { i: number; j: number; st: string; seed: number };

if (process.env.SWING_WORKER) {
  const D = data();
  process.on('message', (jobs: Job[]) => {
    process.send!(jobs.map((x) => one(D, x.i, x.j, x.st, x.seed)));
  });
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
      const w = fork(SELF, [], { env: { ...process.env, SWING_WORKER: '1' }, execArgv: process.execArgv });
      return new Promise<void>((res, rej) => {
        const feed = () => (next < chunks.length ? w.send(chunks[next++]) : (w.kill(), res()));
        w.on('message', (r: Row[]) => (rows.push(...r), feed()));
        w.on('error', rej);
        feed();
      });
    }),
  );
  report(rows);
}

function report(rows: Row[]) {
  const n = rows.length,
    dec = rows.filter((r) => r.win !== -1);
  const pct = (a: number, b: number) => `${((a / Math.max(1, b)) * 100).toFixed(1)}%`;
  const mids = rows.filter((r) => r.midBehindWon >= 0);
  const durs = rows.map((r) => r.dur).sort((a, b) => a - b);
  const pair = new Map<string, { w: number; n: number }>();
  for (const r of rows) {
    const [a, b, w] = r.i < r.j ? [r.i, r.j, r.win === 0] : [r.j, r.i, r.win === 1];
    const k = `${a}-${b}`,
      p = pair.get(k) ?? { w: 0, n: 0 };
    p.w += r.win === -1 ? 0.5 : w ? 1 : 0;
    p.n++;
    pair.set(k, p);
  }
  const rates = [...pair.values()].map((p) => p.w / p.n);
  const lop = rates.filter((v) => v >= 0.85 || v <= 0.15).length;
  const fav = rates.reduce((s, v) => s + Math.max(v, 1 - v), 0) / rates.length;
  const cb = dec.filter((r) => r.midBehindWon === 1);
  const rateOf = (r: Row) => {
    const p = pair.get(r.i < r.j ? `${r.i}-${r.j}` : `${r.j}-${r.i}`)!;
    return Math.max(p.w / p.n, 1 - p.w / p.n);
  };
  const band = (lo: number, hi: number) => {
    const m = mids.filter((r) => r.win !== -1 && rateOf(r) >= lo && rateOf(r) < hi);
    return `${pct(m.filter((r) => r.midBehindWon === 1).length, m.length)}（${m.length}試合）`;
  };
  const avg = (xs: number[]) => xs.reduce((s, v) => s + v, 0) / Math.max(1, xs.length);
  const out = {
    試合数: n,
    決着の中央値秒: durs[Math.floor(n / 2)].toFixed(1),
    KO率: pct(rows.filter((r) => r.ko).length, n),
    逆転_半分時点で負け側が勝つ: pct(cb.length, mids.length),
    大逆転_25差から: pct(dec.filter((r) => r.deepBehindWon).length, dec.length),
    リード交代_回per試合: avg(rows.map((r) => r.changes)).toFixed(2),
    山場_後ろ3割で決まる: pct(dec.filter((r) => r.decided >= 0.7).length, dec.length),
    決まった時刻_平均: avg(dec.map((r) => r.decided)).toFixed(2),
    僅差_勝者の耐久25未満: pct(dec.filter((r) => r.winHp < 0.25).length, dec.length),
    逆転_拮抗した組_65未満: band(0, 0.65),
    逆転_やや差_65から85: band(0.65, 0.85),
    逆転_一方的_85以上: band(0.85, 1.01),
    一方的な組_85以上: pct(lop, rates.length),
    本命の平均勝率: pct(fav, 1),
    逆転試合の読み勝ち_勝者vs敗者: `${avg(cb.map((r) => r.readsW)).toFixed(2)} / ${avg(cb.map((r) => r.readsL)).toFixed(2)}`,
    全試合の読み勝ち_勝者vs敗者: `${avg(dec.map((r) => r.readsW)).toFixed(2)} / ${avg(dec.map((r) => r.readsL)).toFixed(2)}`,
  };
  console.log(JSON.stringify(out, null, 1));
}
