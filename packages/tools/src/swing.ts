/**
 * 試合の山場と逆転の物差し。使い方: npm run swing -- [シード数=1]
 * NPC 総当たり（左右入れ替え・全ステージ）を回し、耐久の割合の差の動きから数える:
 * - 逆転: 試合の半分の時点で 1 割以上負けていた側が勝った割合
 * - 大逆転: 一度でも 2.5 割以上負けていた側が勝った割合
 * - リード交代: 差が 1 割を越えて入れ替わった回数（1 試合あたり）
 * - 山場: 勝負が決まった時刻（負けた側が最後に 1 割差の内にいた時刻）が試合の後ろ 3 割にある割合
 * - 一方的な組: 勝率 85% 以上の組の割合
 * 環境変数 SWING_RULES に JSON を渡すと rules に重ねて測る。SWING_DATA はデータ全体に重ねる（案の試し用）。
 * SWING_DUMP にファイル名を渡すと、1 試合ずつの結果を書き出す。
 * SWING_CHIPS='[{"role":"at","if":"jread","do":"focus"}]' は、どの NPC にもそのチップを一番上に足して測る（チップ案の試し用）。
 * SWING_NPC_CHIPS=ファイル名 は、NPC の名前ごとのチップ（{"ピョンタ":[{"role":"mv","if":"miss","do":"approach"}]}）を一番上に足して測る。
 * SWING_HPMUL='{"ドスコイ":1.1}' は、NPC ごとに耐久を倍にして測る（地力をそろえたときの上限の目安。データは変えない）。
 */
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { battleResult, createBattle, stepBattle } from '@toybot/engine';
import type { Build, GameData, Role } from '@toybot/types';
import { flatReport, type Row } from './swing-flat';

const SELF = fileURLToPath(import.meta.url);
(globalThis as unknown as { TRIAL?: unknown }).TRIAL = JSON.parse(process.env.SWING_TRIAL ?? '{}');
const LEAD = 0.1;

function data(): GameData {
  const extra = process.env.SWING_RULES ? JSON.parse(process.env.SWING_RULES) : {};
  const over = process.env.SWING_DATA ? JSON.parse(process.env.SWING_DATA) : {};
  return merge({ ...GAME_DATA, rules: { ...GAME_DATA.rules, ...extra } }, over) as GameData;
}

/** 案の試し用: データの一部だけを重ねる（例 SWING_DATA='{"frames":{"S":{"hp":440}}}'）。 */
function merge(a: unknown, b: unknown): unknown {
  if (!b || typeof b !== 'object' || Array.isArray(b) || !a || typeof a !== 'object') return b ?? a;
  const o: Record<string, unknown> = { ...(a as Record<string, unknown>) };
  for (const [k, v] of Object.entries(b)) o[k] = merge(o[k], v);
  return o;
}


const ADD: { role: Role; if: string; do: string }[] = JSON.parse(process.env.SWING_CHIPS ?? '[]');
const HPMUL: Record<string, number> = JSON.parse(process.env.SWING_HPMUL ?? '{}');
const PER: Record<string, typeof ADD> = process.env.SWING_NPC_CHIPS
  ? JSON.parse(readFileSync(process.env.SWING_NPC_CHIPS, 'utf8'))
  : {};
function npc(i: number): Build {
  const b = NPCS[i],
    add = [...ADD, ...(PER[b.name] ?? [])];
  if (!add.length) return b;
  const chips = { mv: [...b.chips.mv], at: [...b.chips.at], df: [...b.chips.df] };
  for (const c of [...add].reverse()) chips[c.role] = [{ if: c.if, do: c.do }, ...chips[c.role]].slice(0, 6);
  return { ...b, chips } as Build;
}

function one(D: GameData, i: number, j: number, st: string, seed: number): Row {
  const b = createBattle(D, npc(i), npc(j), st, seed, false);
  const d: number[] = [];
  const M = b.ctx.M;
  for (const [k, n] of [i, j].entries()) {
    const m = HPMUL[NPCS[n].name];
    if (m) (M[k].s = { ...M[k].s, hp: M[k].s.hp * m }), (M[k].hp *= m);
  }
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
    st,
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
    m: M.map((x) => [x.shots, x.hits, x.dealt, x.blocked]),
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
    ...leagueSplit(pair),
    大きさごとの勝率: frameRates(rows),
    NPCの勝率の散らばり_標準偏差: spread(rows),
    ...answers(pair),
    逆転試合の読み勝ち_勝者vs敗者: `${avg(cb.map((r) => r.readsW)).toFixed(2)} / ${avg(cb.map((r) => r.readsL)).toFixed(2)}`,
    全試合の読み勝ち_勝者vs敗者: `${avg(dec.map((r) => r.readsW)).toFixed(2)} / ${avg(dec.map((r) => r.readsL)).toFixed(2)}`,
    ...flatReport(rows),
  };
  console.log(JSON.stringify(out, null, 1));
  if (process.env.SWING_DUMP) writeFileSync(process.env.SWING_DUMP, JSON.stringify(rows));
}

/** 一方的な組を、リーグの内と外に分ける（同じリーグの中で当たる組が、遊びで実際に出会う組）。 */
function leagueSplit(pair: Map<string, { w: number; n: number }>) {
  const lg = NPCS.map((n) => LEAGUES.findIndex((l) => l.npcs.includes(n.name)));
  const pick = (f: (a: number, b: number) => boolean) => {
    const rs = [...pair.entries()]
      .filter(([k]) => {
        const [a, b] = k.split('-').map(Number);
        return f(lg[a], lg[b]);
      })
      .map(([, p]) => p.w / p.n);
    const lop = rs.filter((v) => v >= 0.85 || v <= 0.15).length;
    return `${((lop / Math.max(1, rs.length)) * 100).toFixed(1)}%（${rs.length}組）`;
  };
  return {
    一方的な組_同じリーグ: pick((a, b) => a === b),
    一方的な組_同じ周の別リーグ: pick((a, b) => a !== b && a >> 2 === b >> 2),
    一方的な組_1周目と2周目: pick((a, b) => a >> 2 !== b >> 2),
  };
}

/** 大きさ（S・M・L）ごとの勝率。同じ大きさどうしは数えない。 */
function frameRates(rows: Row[]) {
  const t: Record<string, { w: number; n: number }> = {};
  for (const r of rows) {
    const fa = NPCS[r.i].frame,
      fb = NPCS[r.j].frame;
    if (fa === fb) continue;
    const s = r.win === 0 ? 1 : r.win === 1 ? 0 : 0.5;
    for (const [f, v] of [
      [fa, s],
      [fb, 1 - s],
    ] as const) {
      const x = (t[f] ??= { w: 0, n: 0 });
      x.w += v;
      x.n++;
    }
  }
  return Object.keys(t)
    .sort()
    .map((f) => `${f} ${((t[f].w / t[f].n) * 100).toFixed(0)}%`)
    .join(' / ');
}

/** NPC ごとの勝率（総当たり）の散らばり。小さいほど、どの NPC にも勝ち目がある。 */
function spread(rows: Row[]) {
  const w = NPCS.map(() => 0),
    n = NPCS.map(() => 0);
  for (const r of rows) {
    const s = r.win === 0 ? 1 : r.win === 1 ? 0 : 0.5;
    w[r.i] += s;
    w[r.j] += 1 - s;
    n[r.i]++;
    n[r.j]++;
  }
  const v = w.map((x, k) => x / Math.max(1, n[k]) - 0.5);
  return `${(Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length) * 100).toFixed(1)}pt`;
}

/**
 * 組み直せば返せるか: NPC を「組み方の見本」とみて、どの NPC にも 6 割以上勝てる相手（返し手）がいるか。
 * 尖ったビルドが一方的に勝つのはよいが、返し手がいない・誰にも勝てないのは偏り。
 * 相性勝ち＝一方的な組のうち、総当たりの勝率が低いほうが勝つ組（強さの順ではなく相性で決まる組）。
 */
function answers(pair: Map<string, { w: number; n: number }>) {
  const N = NPCS.length,
    m = NPCS.map(() => NPCS.map(() => 0.5));
  for (const [k, p] of pair) {
    const [a, b] = k.split('-').map(Number);
    m[a][b] = p.w / p.n;
    m[b][a] = 1 - p.w / p.n;
  }
  const str = m.map((r) => r.reduce((s, v) => s + v, 0) / (N - 1));
  const noAnswer = NPCS.filter((_, x) => !m.some((r, y) => y !== x && r[x] >= 0.6)).map((n) => n.name);
  const noWin = NPCS.filter((_, x) => !m[x].some((v, y) => y !== x && v >= 0.6)).map((n) => n.name);
  const answersOf = NPCS.map((_, x) => m.filter((r, y) => y !== x && r[x] >= 0.6).length);
  let lop = 0,
    upset = 0;
  for (let a = 0; a < N; a++)
    for (let b = a + 1; b < N; b++) {
      const v = m[a][b];
      if (v < 0.85 && v > 0.15) continue;
      lop++;
      if (v >= 0.85 !== str[a] > str[b]) upset++;
    }
  return {
    返し手のいないNPC: noAnswer.join('・') || 'なし',
    誰にも勝てないNPC: noWin.join('・') || 'なし',
    返し手の数_最少と中央: `${Math.min(...answersOf)} / ${[...answersOf].sort((a, b) => a - b)[N >> 1]}`,
    一方的な組のうち相性勝ち: `${((upset / Math.max(1, lop)) * 100).toFixed(1)}%`,
  };
}
