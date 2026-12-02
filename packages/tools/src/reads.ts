/**
 * 作戦の読みが勝敗にどれだけ効いているかの物差し。使い方: npm run reads -- [シード数=1]
 * NPC 総当たり（左右入れ替え・全ステージ）を回し、1 試合ずつ次を数える:
 * - 溜め（予備動作）を見せた回数と種類（狙い撃ち・副武器の狙い・踏み込み・跳躍）
 * - 読み勝ち（溜めのある攻撃を回避・構えで受けた）の数を、受けた手の種類と、その手を選んだチップの条件で分ける
 *   （「敵が溜め中」で選んだ＝狙った読み、それ以外＝たまたま）
 * - 読み勝ちで防いだ傷（回避＝その一撃の傷、構え＝減らした分）と、見返りのクリティカルで増えた傷
 * - 攻めの読み（「敵が回避した直後」などで選んだ攻撃）の回数
 * 同じ組（同じ二機）の中で、読み勝ちが多かった側が勝つ割合も出す（構成の強さを除いた、試合の中の効き）。
 * 環境変数 SWING_RULES・SWING_DATA は swing と同じ。READS_DROP=ewind のように渡すと、NPC からその条件のチップを外して測る。
 */
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, stepBattle } from '@toybot/engine';
import type { Build, GameData } from '@toybot/types';

const SELF = fileURLToPath(import.meta.url);
const READ_CONDS = new Set(['ewind']);
const PUNISH_CONDS = new Set(['ejustdodge', 'ejustatk', 'ejustguard']);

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
const DROP = new Set((process.env.READS_DROP ?? '').split(',').filter(Boolean));
function build(i: number): Build {
  const b = NPCS[i];
  if (!DROP.size) return b;
  const f = (l: Build['chips']['mv']) => l.filter((c) => !DROP.has(c.if));
  return { ...b, chips: { mv: f(b.chips.mv), at: f(b.chips.at), df: f(b.chips.df) } } as Build;
}

interface Side {
  tele: Record<string, number>; // 溜めを見せた回数（種類ごと）
  teleDmg: number; // 溜めを見せた攻撃の傷の合計（当たれば入る分の目安）
  readDodgeAim: number; // 狙った読み（敵が溜め中→回避）
  readDodgeLuck: number; // たまたま（ほかの条件の回避）
  readGuardAim: number;
  readGuardLuck: number;
  saved: number; // 読み勝ちで防いだ傷
  bonus: number; // 見返りのクリティカルで増えた傷
  punish: number; // 攻めの読み（直後の条件で選んだ攻撃）
  guardSec: number;
  /** 「敵が溜め中」のチップを持つ機が、相手の溜めを見たときの結果（読めた／手が待ち時間中／ほかの動作中で動けない／動いたが当たった） */
  win2: { faced: number; read: number; cd: number; busy: number; hitAnyway: number; other: number };
  readKind: Record<string, number>;
  /** 読む手×相手の溜め（武器）ごとの [見た, 読めた, 動いた] */
  byKind: Record<string, [number, number, number]>;
  dealt: number;
  hp: number;
}
interface Row {
  i: number;
  j: number;
  st: string;
  win: number;
  sides: [Side, Side];
}

const DMG_OF = (b: ReturnType<typeof createBattle>, i: number, act: string): number => {
  const p = b.ctx.M[i].s.p;
  if (act === 'missile') return p.sub.dmg || 0;
  if (act === 'jump') return b.ctx.M[i].s.jump?.dmg || 0;
  return p.main.dmg || 0;
};

function one(D: GameData, i: number, j: number, st: string, seed: number): Row {
  const b = createBattle(D, build(i), build(j), st, seed, true);
  const M = b.ctx.M;
  const sides = [0, 1].map(
    (): Side => ({
      tele: {},
      teleDmg: 0,
      readDodgeAim: 0,
      readDodgeLuck: 0,
      readGuardAim: 0,
      readGuardLuck: 0,
      saved: 0,
      bonus: 0,
      punish: 0,
      guardSec: 0,
      win2: { faced: 0, read: 0, cd: 0, busy: 0, hitAnyway: 0, other: 0 },
      readKind: {},
      byKind: {},
      dealt: 0,
      hp: M[0].s.hp,
    }),
  ) as [Side, Side];
  sides[1].hp = M[1].s.hp;
  const prevWind = [0, 0],
    prevDodge = [M[0].evDodge, M[1].evDodge],
    prevReads = [0, 0],
    prevBlocked = [0, 0],
    prevUses = [0, 0],
    dodgeCond = ['', ''],
    lastTele = ['fire', 'fire'];
  let ei = 0;
  const hasRead = [0, 1].map((s) => M[s].b.chips.df.find((c) => READ_CONDS.has(c.if))?.do ?? null);
  // 開いている「相手の溜め」の窓: [自分の側, 終わる時刻, 始めの状態, 読み勝ちの数, 回避・構えをしたか]
  const wins: { s: number; end: number; st: string; r0: number; acted: boolean; key: string }[] = [];
  const condOf = (m: (typeof M)[number], role: 'df' | 'at' | 'mv') => {
    const k = m.rule[role];
    return k >= 0 ? m.b.chips[role][k].if : 'default';
  };
  let go = true;
  while (go) {
    go = stepBattle(b);
    for (let s = 0; s < 2; s++) {
      const m = M[s],
        S = sides[s];
      // 溜めの始まり
      if (m.windT > 0 && prevWind[s] <= 0 && m.windAct) {
        S.tele[m.windAct] = (S.tele[m.windAct] ?? 0) + 1;
        lastTele[s] = m.windAct === 'missile' ? 'missile' : m.windAct;
        if (m.windAct !== 'place') S.teleDmg += DMG_OF(b, s, m.windAct);
        const o = M[1 - s];
        if (hasRead[1 - s] && m.windAct !== 'place') {
          const busy = o.windT > 0 || o.lungeT > 0 || o.airT > 0 || o.dodgeT > 0;
          const cd = hasRead[1 - s] === 'dodge' ? o.dodgeCd > 0 || (b.ctx.slowNoDodge && o.slowT > 0) : o.guardCd > 0;
          wins.push({ s: 1 - s, end: b.ctx.t + m.windT + 0.8, st: busy ? 'busy' : cd ? 'cd' : 'ok', r0: o.reads, acted: false, key: `${hasRead[1 - s]}←${m.windAct === 'fire' ? M[s].b.main : m.windAct === 'missile' ? M[s].b.sub : m.windAct}` });
        }
      }
      prevWind[s] = m.windT;
      // 回避の始まりと、それを選んだチップの条件
      if (m.evDodge !== prevDodge[s]) {
        dodgeCond[s] = condOf(m, 'df');
        prevDodge[s] = m.evDodge;
      }
      if (m.guard) S.guardSec += b.ctx.dt;
      // 攻めの読み: 攻撃の行動を新しく使った時の条件
      if (m.uses !== prevUses[s]) {
        if (PUNISH_CONDS.has(condOf(m, 'at'))) S.punish++;
        prevUses[s] = m.uses;
      }
      // 読み勝ち
      const dr = m.reads - prevReads[s];
      if (dr > 0) {
        const guardRead = m.blocked > prevBlocked[s];
        const aim = READ_CONDS.has(guardRead ? condOf(m, 'df') : dodgeCond[s]);
        if (guardRead) {
          if (aim) S.readGuardAim += dr;
          else S.readGuardLuck += dr;
          S.saved += m.blocked - prevBlocked[s];
        } else {
          if (aim) S.readDodgeAim += dr;
          else S.readDodgeLuck += dr;
          S.saved += DMG_OF(b, 1 - s, lastTele[1 - s]) * dr;
        }
        S.readKind[lastTele[1 - s]] = (S.readKind[lastTele[1 - s]] ?? 0) + dr;
      }
      prevReads[s] = m.reads;
      prevBlocked[s] = m.blocked;
    }
    for (let k = wins.length - 1; k >= 0; k--) {
      const w = wins[k],
        o = M[w.s];
      if (o.dodgeT > 0 || o.guard) w.acted = true;
      if (b.ctx.t < w.end && b.over === false) continue;
      const X = sides[w.s].win2;
      X.faced++;
      const bk = (sides[w.s].byKind[w.key] ??= [0, 0, 0]);
      bk[0]++;
      if (o.reads > w.r0) bk[1]++;
      if (w.acted) bk[2]++;
      if (o.reads > w.r0) X.read++;
      else if (w.st === 'busy') X.busy++;
      else if (w.st === 'cd') X.cd++;
      else if (w.acted) X.hitAnyway++;
      else X.other++;
      wins.splice(k, 1);
    }
    // 見返りのクリティカル（rd の印の命中）で増えた分
    const E = b.ctx.E;
    for (; ei < E.length; ei++) {
      const e = E[ei] as { hit?: boolean; rd?: boolean; dmg?: number; from: number };
      if (e.hit && e.rd && e.dmg) sides[e.from].bonus += e.dmg - e.dmg / (b.ctx.crit?.mul ?? 1.3);
    }
  }
  sides[0].dealt = M[0].dealt;
  sides[1].dealt = M[1].dealt;
  return { i, j, st, win: battleResult(b).win, sides };
}

type Job = { i: number; j: number; st: string; seed: number };

if (process.env.READS_WORKER) {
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
      const w = fork(SELF, [], { env: { ...process.env, READS_WORKER: '1' }, execArgv: process.execArgv });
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

const avg = (xs: number[]) => xs.reduce((s, v) => s + v, 0) / Math.max(1, xs.length);
const f2 = (v: number) => v.toFixed(2);
const pc = (v: number) => `${(v * 100).toFixed(1)}%`;
const reads = (s: Side) => s.readDodgeAim + s.readDodgeLuck + s.readGuardAim + s.readGuardLuck;
const aimed = (s: Side) => s.readDodgeAim + s.readGuardAim;

function report(rows: Row[]) {
  const dec = rows.filter((r) => r.win !== -1);
  const all = rows.flatMap((r) => r.sides);
  const W = dec.map((r) => r.sides[r.win]),
    L = dec.map((r) => r.sides[1 - r.win]);
  const teleN = (s: Side) => Object.values(s.tele).reduce((a, b) => a + b, 0);
  const teleKind: Record<string, number> = {};
  for (const s of all) for (const [k, v] of Object.entries(s.tele)) teleKind[k] = (teleKind[k] ?? 0) + v;
  // 読み勝ちが多かった側が勝つ割合（全試合 / 同じ組の中で、組の平均との差で見る）
  const more = dec.filter((r) => reads(r.sides[0]) !== reads(r.sides[1]));
  const moreWon = more.filter((r) => reads(r.sides[r.win]) > reads(r.sides[1 - r.win])).length;
  const pair = new Map<string, Row[]>();
  for (const r of dec) {
    const k = r.i < r.j ? `${r.i}-${r.j}` : `${r.j}-${r.i}`;
    (pair.get(k) ?? pair.set(k, []).get(k)!).push(r);
  }
  // 同じ組の中: その NPC の読み勝ちが組の平均より多かった試合での、その NPC の勝率 − 組の中の勝率
  let inN = 0,
    inGain = 0,
    flipN = 0,
    flip = 0;
  for (const rs of pair.values()) {
    const a = Math.min(rs[0].i, rs[0].j);
    const me = (r: Row) => (r.i === a ? 0 : 1);
    const won = (r: Row) => (r.win === me(r) ? 1 : 0);
    const diff = (r: Row) => reads(r.sides[me(r)]) - reads(r.sides[1 - me(r)]);
    const base = avg(rs.map(won)),
      md = avg(rs.map(diff));
    const hi = rs.filter((r) => diff(r) > md + 0.5),
      lo = rs.filter((r) => diff(r) < md - 0.5);
    if (hi.length && lo.length) {
      inN++;
      inGain += avg(hi.map(won)) - avg(lo.map(won));
    }
    // 拮抗した組（35〜65%）だけ
    if (base >= 0.35 && base <= 0.65 && hi.length && lo.length) {
      flipN++;
      flip += avg(hi.map(won)) - avg(lo.map(won));
    }
  }
  const sumHp = avg(all.map((s) => s.hp));
  const out = {
    試合数: rows.length,
    溜めを見せた回数_1機1試合: f2(avg(all.map(teleN))),
    溜めの種類_1機1試合: Object.fromEntries(Object.entries(teleKind).map(([k, v]) => [k, f2(v / all.length)])),
    溜めを一度も見せない機の割合: pc(all.filter((s) => teleN(s) === 0).length / all.length),
    溜めの攻撃の傷_耐久に対する割合: pc(avg(all.map((s) => s.teleDmg)) / sumHp),
    読み勝ち_1機1試合: f2(avg(all.map(reads))),
    読み勝ちの内訳: {
      回避_狙った: f2(avg(all.map((s) => s.readDodgeAim))),
      回避_たまたま: f2(avg(all.map((s) => s.readDodgeLuck))),
      構え_狙った: f2(avg(all.map((s) => s.readGuardAim))),
      構え_たまたま: f2(avg(all.map((s) => s.readGuardLuck))),
    },
    勝者vs敗者_読み勝ち: `${f2(avg(W.map(reads)))} / ${f2(avg(L.map(reads)))}`,
    勝者vs敗者_狙った読み: `${f2(avg(W.map(aimed)))} / ${f2(avg(L.map(aimed)))}`,
    勝者vs敗者_攻めの読み: `${f2(avg(W.map((s) => s.punish)))} / ${f2(avg(L.map((s) => s.punish)))}`,
    読み勝ち1回で防いだ傷_耐久比: pc(avg(all.filter(reads).map((s) => s.saved / reads(s))) / sumHp),
    読み勝ち1回の見返りの傷_耐久比: pc(avg(all.filter(reads).map((s) => s.bonus / reads(s))) / sumHp),
    読みで動いた傷_1機1試合_耐久比: pc(avg(all.map((s) => s.saved + s.bonus)) / sumHp),
    与えた傷_1機1試合_耐久比: pc(avg(all.map((s) => s.dealt)) / sumHp),
    構えている時間_秒: f2(avg(all.map((s) => s.guardSec))),
    読み勝ちが多い側の勝率: pc(moreWon / Math.max(1, more.length)),
    同じ組の中_読み勝ちが多い試合と少ない試合の勝率差: `${(inGain / Math.max(1, inN) * 100).toFixed(1)}点（${inN}組）`,
    拮抗した組の中_同じ差: `${(flip / Math.max(1, flipN) * 100).toFixed(1)}点（${flipN}組）`,
    読む機が相手の溜めを見たとき: (() => {
      const X = { faced: 0, read: 0, cd: 0, busy: 0, hitAnyway: 0, other: 0 };
      for (const s of all) for (const k of Object.keys(X) as (keyof typeof X)[]) X[k] += s.win2[k];
      return {
        回数_1機1試合: f2(X.faced / Math.max(1, all.filter((s) => s.win2.faced).length)),
        読めた: pc(X.read / X.faced),
        手が待ち時間中: pc(X.cd / X.faced),
        ほかの動作中: pc(X.busy / X.faced),
        動いたが当たった: pc(X.hitAnyway / X.faced),
        そのほか: pc(X.other / X.faced),
      };
    })(),
    読み勝ちの相手の溜めの種類: (() => {
      const K: Record<string, number> = {};
      for (const s of all) for (const [k, v] of Object.entries(s.readKind)) K[k] = (K[k] ?? 0) + v;
      return Object.fromEntries(Object.entries(K).map(([k, v]) => [k, f2(v / all.length)]));
    })(),
    読む手と相手の溜めごと_見た_読めた_動いた: (() => {
      const K: Record<string, [number, number, number]> = {};
      for (const s of all) for (const [k, v] of Object.entries(s.byKind)) { const a = (K[k] ??= [0, 0, 0]); a[0] += v[0]; a[1] += v[1]; a[2] += v[2]; }
      return Object.fromEntries(Object.entries(K).sort((a, b) => b[1][0] - a[1][0]).map(([k, v]) => [k, `${v[0]} / ${pc(v[1] / v[0])} / ${pc(v[2] / v[0])}`]));
    })(),
    読み勝ち0回の試合: pc(all.filter((s) => reads(s) === 0).length / all.length),
  };
  console.log(JSON.stringify(out, null, 1));
  if (process.env.READS_NPC) perNpc(rows);
}

/** NPC ごとの溜め・読み勝ち・勝率（READS_NPC=1） */
function perNpc(rows: Row[]) {
  const acc = NPCS.map(() => ({ n: 0, w: 0, tele: 0, reads: 0, aim: 0, vsTele: 0 }));
  for (const r of rows)
    for (const s of [0, 1]) {
      const k = s === 0 ? r.i : r.j,
        a = acc[k],
        me = r.sides[s],
        en = r.sides[1 - s];
      a.n++;
      a.w += r.win === s ? 1 : r.win === -1 ? 0.5 : 0;
      a.tele += Object.values(me.tele).reduce((x, y) => x + y, 0);
      a.vsTele += Object.values(en.tele).reduce((x, y) => x + y, 0);
      a.reads += reads(me);
      a.aim += aimed(me);
    }
  for (let k = 0; k < NPCS.length; k++) {
    const a = acc[k],
      b = NPCS[k];
    const rc = [...b.chips.df, ...b.chips.at].filter((c) => READ_CONDS.has(c.if) || PUNISH_CONDS.has(c.if));
    console.log(
      [b.name, b.main, pc(a.w / a.n), f2(a.tele / a.n), f2(a.vsTele / a.n), f2(a.reads / a.n), f2(a.aim / a.n), rc.map((c) => `${c.if}→${c.do}`).join(' ')].join('\t'),
    );
  }
}
