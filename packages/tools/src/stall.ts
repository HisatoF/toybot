/**
 * 膠着の物差し（ADR-242）。使い方: npm run stall -- [間引き=3] [シード=1]
 * NPC の総当たり（間引き 3 なら 3 組に 1 組、全ステージ）で、「どちらの耐久も 8 秒以上減らない区間がある試合」の割合を出す。
 * 「お互いが物陰に隠れたまま動かない」のような、見ていて何も起きない時間を数える。
 * その区間を中身で分ける: 片方でも 隠れる・距離をとる・留まる を選んでいた（待ち）／壊れる物（積み木）を削っていた／
 * 撃った物が壊れない障害物に当たっていた／外れた・かわされた／当たったが傷にならなかった／ほとんど撃てていない。
 * あわせて、区間の真ん中の移動の行動の組・決着の秒数（中央値）・時間切れ・移動の行動ごとの時間の割合を出す。
 * 間引きを 1 にすると全部の組。
 * 環境変数 STALL_RULES に JSON を渡すと rules に重ねて測る（null を渡した項目は外す。例 '{"stall":null}' で決まりなし）。
 * STALL_DATA はデータ全体に重ねる（案の試し用）。
 * STALL_NPC_CHIPS=ファイル名 は、NPC の名前ごとのチップ（{"イレカエ":[{"role":"mv","if":"noreach","do":"approach"}]}）を一番上に足して測る。
 * STALL_DUMP にファイル名を渡すと、1 試合ずつの結果を書き出す。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, segBlocked, stepBattle } from '@toybot/engine';
import type { Build, GameData, Role, StopShot } from '@toybot/types';
import { isWorker, pool, type PairJob } from './pool';

const FPS = 30;
/** これ以上の秒数、どちらの耐久も減らなければ「膠着」と数える */
export const STALL_SEC = 8;
/** 自分からは攻めに出ない移動の行動 */
const PASSIVE = new Set(['hide', 'retreat', 'hold']);
const KINDS = ['待ち', '壊れる物を削る', '障害物に当たる', '外れ・かわされる', '傷にならない', '撃てていない'] as const;
type Kind = (typeof KINDS)[number];
/**
 * 膠着の区間を中身で分ける。区間の真ん中で片方でも待つ行動なら「待ち」。壊れる物（積み木）の耐久が減っていれば「壊れる物を削る」
 * （マシンには傷が入らないが、画面では積み木が削れて崩れていく）。それ以外は、区間に撃った物の行方の一番多いもの
 */
function kindOf(r: StallRow): Kind {
  if (r.mv.some((a) => PASSIVE.has(a))) return '待ち';
  if (r.brk > 0) return '壊れる物を削る';
  const w = r.why,
    wall = (w.wall ?? 0) + (w.prop ?? 0),
    miss = (w.out ?? 0) + (w.range ?? 0) + (w.dodge ?? 0) + (w.air ?? 0) + (w.aim ?? 0),
    cut = w.hit ?? 0;
  if (wall + miss + cut < 3) return '撃てていない';
  return wall >= miss && wall >= cut ? '障害物に当たる' : miss >= cut ? '外れ・かわされる' : '傷にならない';
}

export type StallRow = {
  st: string;
  i: number;
  j: number;
  /** 決着までの秒数 */
  dur: number;
  ko: boolean;
  /** どちらの耐久も減らなかった一番長い区間の秒数と、その始まりの秒 */
  run: number;
  at: number;
  /** その区間の真ん中で選んでいた移動の行動（A・B）、見通しがあったか、中心どうしの距離 */
  mv: [string, string];
  los: boolean;
  d: number;
  /** その区間に A・B が撃った数（主武器・サブ武器の発射と、近接の振り） */
  shots: [number, number];
  /** その区間に行方が決まった、撃った物の内訳（A・B の合計。エンジンの「止められた内訳」の差） */
  why: Partial<Record<StopShot, number>>;
  /** その区間に、壊れる物（積み木）から削れた耐久の合計 */
  brk: number;
  /** 移動の行動ごとの秒数（A・B の合計） */
  acts: Record<string, number>;
};

function data(): GameData {
  const extra = process.env.STALL_RULES ? JSON.parse(process.env.STALL_RULES) : {};
  const over = process.env.STALL_DATA ? JSON.parse(process.env.STALL_DATA) : {};
  return merge(merge(GAME_DATA, { rules: extra }), over) as GameData;
}

/** 案の試し用: データの一部だけを重ねる（例 STALL_RULES='{"motion":{"detour":false}}'） */
function merge(a: unknown, b: unknown): unknown {
  if (b === null) return undefined;
  if (!b || typeof b !== 'object' || Array.isArray(b) || !a || typeof a !== 'object') return b ?? a;
  const o: Record<string, unknown> = { ...(a as Record<string, unknown>) };
  for (const [k, v] of Object.entries(b)) o[k] = merge(o[k], v);
  return o;
}

const PER: Record<string, { role: Role; if: string; do: string }[]> = process.env.STALL_NPC_CHIPS
  ? JSON.parse(readFileSync(process.env.STALL_NPC_CHIPS, 'utf8'))
  : {};
/** 案の試し用: NPC の作戦の一番上にチップを足す */
function npc(i: number): Build {
  const b = NPCS[i],
    add = PER[b.name];
  if (!add?.length) return b;
  const chips = { mv: [...b.chips.mv], at: [...b.chips.at], df: [...b.chips.df] };
  for (const c of [...add].reverse()) chips[c.role] = [{ if: c.if, do: c.do }, ...chips[c.role]];
  return { ...b, chips } as Build;
}

function one(D: GameData, i: number, j: number, st: string, seed: number): StallRow {
  const b = createBattle(D, npc(i), npc(j), st, seed, false),
    M = b.ctx.M;
  // フレームごとの様子（区間の真ん中を後から読むため）
  const snap: [string, string, boolean, number, number, number][] = [];
  // 撃った物の行方（A・B の合計）。区間の始まりと終わりの差を取る
  const tally = () => {
    const o: Partial<Record<StopShot, number>> = {};
    for (const m of M)
      for (const [k, v] of Object.entries(m.stop?.shot ?? {})) o[k as StopShot] = (o[k as StopShot] ?? 0) + (v ?? 0);
    return o;
  };
  const brkHp = () => b.ctx.brk.reduce((a, x) => a + x.hp, 0);
  let hp0 = M[0].hp,
    hp1 = M[1].hp,
    run = 0,
    best = 0,
    bestEnd = 0,
    f = 0,
    from = tally(),
    bestFrom = from,
    bestTo = from,
    brkFrom = brkHp(),
    brk = 0;
  do {
    f++;
    const same = M[0].hp === hp0 && M[1].hp === hp1;
    if (same) run++;
    else ((run = 0), (from = tally()), (brkFrom = brkHp()));
    if (run > best) ((best = run), (bestEnd = f), (bestFrom = from), (bestTo = tally()), (brk = brkFrom - brkHp()));
    hp0 = M[0].hp;
    hp1 = M[1].hp;
    snap.push([
      String(M[0].act.mv),
      String(M[1].act.mv),
      !segBlocked(M[0].x, M[0].y, M[1].x, M[1].y, b.ctx.solid),
      Math.round(Math.hypot(M[0].x - M[1].x, M[0].y - M[1].y)),
      M[0].shots,
      M[1].shots,
    ]);
  } while (stepBattle(b));
  const r = battleResult(b),
    mid = snap[Math.max(0, Math.min(snap.length - 1, bestEnd - 1 - Math.floor(best / 2)))],
    hi = snap[Math.min(snap.length, bestEnd) - 1],
    lo = snap[Math.max(0, bestEnd - best - 1)],
    why: Partial<Record<StopShot, number>> = {},
    acts: Record<string, number> = {};
  for (const [k, v] of Object.entries(bestTo)) {
    const n = (v ?? 0) - (bestFrom[k as StopShot] ?? 0);
    if (n > 0) why[k as StopShot] = n;
  }
  for (const m of M)
    for (const [k, v] of Object.entries(m.tally)) if (!k.startsWith('_')) acts[k] = (acts[k] ?? 0) + (v as number);
  return {
    st,
    i,
    j,
    dur: r.t,
    ko: r.ko,
    run: best / FPS,
    at: (bestEnd - best) / FPS,
    mv: [mid[0], mid[1]],
    los: mid[2],
    d: mid[3],
    shots: best ? [hi[4] - lo[4], hi[5] - lo[5]] : [0, 0],
    why,
    brk,
    acts,
  };
}

let D: GameData | undefined;
const stallPool = pool<PairJob, StallRow>('stall', (x) => one((D ??= data()), x.i, x.j, x.st, x.seed));
if (!isWorker) void main();

async function main() {
  const thin = Math.max(1, Number(process.argv[2]) || 3),
    seed = Number(process.argv[3]) || 1,
    stages = Object.keys(GAME_DATA.stages),
    jobs: PairJob[] = [];
  for (const st of stages)
    for (let i = 0; i < NPCS.length; i++)
      for (let j = 0; j < NPCS.length; j++) if (i !== j && (i + j) % thin === 0) jobs.push({ i, j, st, seed });
  const rows = await stallPool.run(jobs);
  if (process.env.STALL_DUMP) writeFileSync(process.env.STALL_DUMP, JSON.stringify(rows));
  report(rows, stages);
}

function report(rows: StallRow[], stages: string[]) {
  const pct = (a: number, b: number) => `${((a / Math.max(1, b)) * 100).toFixed(1)}%`;
  const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
  const line = (name: string, rs: StallRow[]) => {
    const st = rs.filter((r) => r.run >= STALL_SEC);
    return {
      ステージ: name,
      試合数: rs.length,
      膠着の試合: st.length,
      割合: pct(st.length, rs.length),
      ...Object.fromEntries(KINDS.map((k) => [k, st.filter((r) => kindOf(r) === k).length])),
      決着の中央値秒: med(rs.map((r) => r.dur)).toFixed(1),
      時間切れ: pct(rs.filter((r) => !r.ko).length, rs.length),
    };
  };
  console.log(`どちらの耐久も ${STALL_SEC} 秒以上減らない区間がある試合`);
  console.table([
    ...stages.map((s) =>
      line(
        s,
        rows.filter((r) => r.st === s),
      ),
    ),
    line('全体', rows),
  ]);
  const stalls = rows.filter((r) => r.run >= STALL_SEC);
  // 区間の真ん中の移動の行動の組（左右を区別しない）と、見通しがなかった数
  const pair = new Map<string, { n: number; nolos: number }>();
  for (const r of stalls) {
    const k = [...r.mv].sort().join('／'),
      p = pair.get(k) ?? { n: 0, nolos: 0 };
    p.n++;
    if (!r.los) p.nolos++;
    pair.set(k, p);
  }
  console.log('区間の真ん中の移動の行動の組');
  console.table(
    [...pair.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, p]) => ({ 組: k, 試合: p.n, 見通しなし: p.nolos })),
  );
  // 移動の行動ごとの時間の割合（決まりを足したときに、どの行動の時間が動いたかを見る）
  const acts: Record<string, number> = {};
  for (const r of rows) for (const [k, v] of Object.entries(r.acts)) acts[k] = (acts[k] ?? 0) + v;
  const total = Object.values(acts).reduce((a, b) => a + b, 0);
  console.log(
    '移動の行動の時間の割合: ' +
      Object.entries(acts)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => `${k} ${pct(v, total)}`)
        .join('・'),
  );
  console.log('長い順');
  console.table(
    [...stalls]
      .sort((a, b) => b.run - a.run)
      .slice(0, 12)
      .map((r) => ({
        ステージ: r.st,
        A: NPCS[r.i].name,
        B: NPCS[r.j].name,
        無傷の秒: r.run.toFixed(1),
        始まり: r.at.toFixed(1),
        行動: r.mv.join('／'),
        見通し: r.los ? 'あり' : 'なし',
        距離: r.d,
        撃った数: r.shots.join('・'),
        中身: kindOf(r),
      })),
  );
}
