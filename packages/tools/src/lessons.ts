/**
 * リーグ前半の「解かせたいコンセプト」が狙いどおりに効くかを測る（ADR-177）。
 * 元のデータ: packages/data/json/analysis/lessons.json（マスクデータ）。相手ごとに
 *   before … それまでの構成（最初の構成や、前の相手を抜いた答え）。これでは勝てない（35% 以下）のが狙い
 *   keys   … 狙いの答え。1つめで勝てる（70% 以上）のが狙い。2つめ以降は別の言い方（参考）
 * 使い方:
 *   npm run lessons                 … 全部を測って表にする（並びが leagues.json と合っているかも見る）
 *   npm run lessons -- --tune <NPC> … その NPC の作戦チップを1〜2枚いじる案のうち、狙いに近づく順に出す（パーツは替えない、ADR-168）
 * 解き方の数 = 最初の構成から1手（見本・チップ1枚・パーツ1つ）で勝てる手の数。多いほどやさしい。
 */
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { DEFAULT_BUILD, GAME_DATA as D, LEAGUES, NPCS, PRESETS, presetChips } from '@toybot/data';
import { LESSONS, type LessonBuild } from '@toybot/data/analysis';
import { sim, stats } from '@toybot/engine';
import type { ActionKey, Build, Chip, Role } from '@toybot/types';

const SELF = fileURLToPath(import.meta.url);
const SEEDS = Number(process.env.SEEDS ?? 48);
export const LOSE = 0.35;
export const WIN = 0.7;

/** 試合1組: 自分 a が相手 b に、そのステージで勝つ割合（引き分けは半分） */
interface Job {
  a: Build;
  b: Build;
  stage: string;
}
function rate(j: Job): number {
  let w = 0;
  for (let s = 0; s < SEEDS; s++) {
    const r = sim(D, j.a, j.b, j.stage, 1000 + s * 7, false);
    w += r.win === 0 ? 1 : r.win === -1 ? 0.5 : 0;
  }
  return w / SEEDS;
}

/** 書き方（見本・足すチップ・替えるパーツ）から、最初の構成を元に組む */
export function buildOf(x: LessonBuild): Build {
  let b: Build = { ...DEFAULT_BUILD, ...(x.parts ?? {}) };
  if (x.preset) {
    const p = PRESETS.find((q) => q.name === x.preset);
    const c = p && presetChips(p);
    if (!c) throw new Error(`見本が見つかりません: ${x.preset}`);
    b = { ...b, chips: c };
  }
  for (const c of [...(x.add ?? [])].reverse())
    b = { ...b, chips: { ...b.chips, [c.role]: [{ if: c.if, do: c.do } as Chip, ...b.chips[c.role]] } };
  return b;
}

/** 最初の構成から1手で作れる構成（解き方の数を数える物） */
function oneSteps(): Build[] {
  const B = DEFAULT_BUILD;
  const add = (role: Role, c: string, a: string): Build => ({ ...B, chips: { ...B.chips, [role]: [{ if: c, do: a } as Chip, ...B.chips[role]] } });
  const out: Build[] = [];
  for (const p of PRESETS) {
    const c = presetChips(p);
    if (c) out.push({ ...B, chips: c });
  }
  for (const [r, c, a] of [
    ['at', 'always', 'sub'],
    ['df', 'ewind', 'guard'],
    ['mv', 'always', 'strafe'],
    ['mv', 'always', 'approach'],
    ['at', 'ejustguard', 'focus'],
    ['at', 'ejustatk', 'focus'],
    ['at', 'ejustdodge', 'focus'],
    ['at', 'near', 'jump'],
    ['at', 'ewind', 'jump'],
    ['at', 'eguard', 'jump'],
  ] as const)
    out.push(add(r, c, a));
  // ブリキリーグの店で買える主・サブ・装置と、最初からある車体
  for (const main of ['rifle', 'scatter', 'drill']) out.push({ ...B, main });
  for (const sub of ['bomb', 'net', 'net2']) out.push({ ...B, sub });
  out.push({ ...B, device: 'mine' });
  out.push({ ...B, frame: 'S', legs: 'dash', defense: 'none' });
  out.push({ ...B, frame: 'L', legs: 'treads', defense: 'armor' });
  return out;
}

function stageOf(league: string): string {
  const lg = LEAGUES.find((l) => l.key === league);
  if (!lg) throw new Error(`リーグが見つかりません: ${league}`);
  return lg.stage;
}
function npcOf(name: string): Build {
  const n = NPCS.find((x) => x.name === name);
  if (!n) throw new Error(`NPC が見つかりません: ${name}`);
  return n;
}

const CONDS = ['always', 'near', 'far', 'hp50', 'hp30', 'ehp50', 'ewind', 'ejustatk', 'ejustdodge', 'ejustguard', 'nolos', 'eguard', 'eslow', 'emelee', 'eair', 'wall', 'ewall'];
const ACTS: Record<Role, ActionKey[]> = {
  mv: ['approach', 'keep', 'strafe', 'retreat', 'hide'],
  at: ['focus', 'lunge', 'jump', 'sub', 'place'],
  df: ['dodge', 'guard'],
};
function can(b: Build, act: ActionKey): boolean {
  const p = stats(D, b).p;
  if (act === 'lunge') return !!p.main.melee;
  if (act === 'place') return !!p.device.act;
  if (act === 'dodge') return !!p.legs.dodgeCd;
  if (act === 'guard') return !!p.defense.guard;
  if (act === 'sub') return !!p.sub.range && !p.sub.noAuto;
  return true;
}
/** NPC の作戦を1枚だけ変えた案（外す・一番上に足す・差し替える） */
function edits(b: Build): { label: string; b: Build }[] {
  const out: { label: string; b: Build }[] = [];
  const total = b.chips.mv.length + b.chips.at.length + b.chips.df.length;
  const set = (role: Role, list: Chip[]): Build => ({ ...b, chips: { ...b.chips, [role]: list } });
  for (const role of ['mv', 'at', 'df'] as Role[]) {
    const cur = b.chips[role];
    cur.forEach((c, k) => {
      out.push({ label: `外す ${role}:${c.if}→${c.do}`, b: set(role, cur.filter((_, x) => x !== k)) });
      for (const cond of CONDS)
        if (cond !== c.if) out.push({ label: `替える ${role}:${c.if}→${cond}（${c.do}）`, b: set(role, cur.map((x, i) => (i === k ? { if: cond, do: c.do } : x))) });
    });
    if (total >= D.rules.maxChips) continue;
    for (const act of ACTS[role])
      if (can(b, act))
        for (const cond of CONDS) out.push({ label: `足す ${role}:${cond}→${act}`, b: set(role, [{ if: cond, do: act } as Chip, ...cur]) });
  }
  return out;
}

if (process.env.LESSON_WORKER) process.on('message', (m: { k: number; j: Job }) => process.send!({ k: m.k, r: rate(m.j) }));
else void main();

async function main() {
  const tune = process.argv.indexOf('--tune');
  if (tune >= 0) return tuneNpc(process.argv[tune + 1]);
  // 並びの点検: lessons.json の順と leagues.json の順
  for (const lg of new Set(LESSONS.map((l) => l.league))) {
    const want = LESSONS.filter((l) => l.league === lg).map((l) => l.npc);
    const have = LEAGUES.find((l) => l.key === lg)!.npcs.slice(0, want.length);
    if (want.join() !== have.join()) console.log(`！ ${lg} の並びが leagues.json と違う: 狙い ${want.join('・')} / 今 ${have.join('・')}`);
  }
  const ones = oneSteps();
  const jobs: Job[] = [];
  for (const l of LESSONS) {
    const stage = stageOf(l.league);
    const e = npcOf(l.npc);
    for (const x of [...l.before, ...l.keys]) jobs.push({ a: buildOf(x), b: e, stage });
    for (const a of ones) jobs.push({ a, b: e, stage });
  }
  const rs = await runAll(jobs);
  let k = 0,
    bad = 0;
  const pct = (r: number) => `${Math.round(r * 100)}%`;
  for (const [i, l] of LESSONS.entries()) {
    const bs = l.before.map(() => rs[k++]);
    const ks = l.keys.map(() => rs[k++]);
    const solved = ones.map(() => rs[k++]).filter((r) => r >= WIN).length;
    const ok = bs.every((r) => r <= LOSE) && ks[0] >= WIN;
    if (!ok) bad++;
    console.log(`\n${ok ? '○' : '×'} ${i + 1}. ${l.npc}（${l.league}）${l.concept}  解き方 ${solved}/${ones.length}`);
    l.before.forEach((x, n) => console.log(`   前の構成 ${x.label}: ${pct(bs[n])}${bs[n] > LOSE ? '  ← 勝ててしまう' : ''}`));
    l.keys.forEach((x, n) => console.log(`   答え   ${x.label}: ${pct(ks[n])}${n === 0 && ks[n] < WIN ? '  ← 勝てない' : ''}`));
  }
  console.log(`\n狙いどおり ${LESSONS.length - bad}/${LESSONS.length}（前の構成 ${pct(LOSE)} 以下・答え ${pct(WIN)} 以上、シード ${SEEDS}）`);
}

/** 1枚変えた案を全部測り、狙いからのずれ（前の構成が勝ちすぎ＋答えが勝てなさすぎ）が小さい順に出す */
async function tuneNpc(name: string | undefined) {
  const l = LESSONS.find((x) => x.npc === name);
  if (!l) throw new Error(`lessons.json にない NPC です: ${name}`);
  const stage = stageOf(l.league);
  const mine = [...l.before, ...l.keys].map(buildOf);
  const cands = [{ label: '今のまま', b: npcOf(l.npc) }, ...edits(npcOf(l.npc))];
  const jobs = cands.flatMap((c) => mine.map((a) => ({ a, b: c.b, stage })));
  const rs = await runAll(jobs);
  const nb = l.before.length;
  const scored = cands.map((c, i) => {
    const r = rs.slice(i * mine.length, (i + 1) * mine.length);
    const miss = r.slice(0, nb).reduce((s, x) => s + Math.max(0, x - LOSE), 0) + Math.max(0, WIN - r[nb]) * 2 + r.slice(nb + 1).reduce((s, x) => s + Math.max(0, WIN - x) * 0.5, 0);
    return { c, r, miss };
  });
  const base = scored[0];
  const show = (s: (typeof scored)[number]) => console.log(`  ずれ ${s.miss.toFixed(2)}  [${s.r.map((x) => Math.round(x * 100)).join(' ')}]  ${s.c.label}`);
  console.log(`${l.npc}: 並び = 前の構成（${l.before.map((x) => x.label).join('・')}）／答え（${l.keys.map((x) => x.label).join('・')}）`);
  show(base);
  scored.slice(1).sort((a, b) => a.miss - b.miss).slice(0, 12).forEach(show);
}

function runAll(jobs: Job[]): Promise<number[]> {
  const W = Math.max(1, Math.min(Number(process.env.WORKERS ?? availableParallelism()), 16, jobs.length));
  const out: number[] = new Array(jobs.length);
  let next = 0,
    done = 0;
  return new Promise((res, rej) => {
    for (let x = 0; x < W; x++) {
      const w = fork(SELF, [], { env: { ...process.env, LESSON_WORKER: '1' }, execArgv: process.execArgv });
      const feed = () => (next < jobs.length ? w.send({ k: next, j: jobs[next++] }) : w.kill());
      w.on('message', (m: { k: number; r: number }) => {
        out[m.k] = m.r;
        if (++done === jobs.length) res(out);
        feed();
      });
      w.on('error', rej);
      feed();
    }
  });
}
