/**
 * 2 対 2 の総当たり（チーム戦の釣り合い、ADR-201）。使い方: npm run team:bal -- [組の数=600] [--chips] [--json 書き出し先]
 *
 * NPC 4 体（重なりなし）とステージとシードを決まった乱数で引き、同じ組を「狙いの札なし」と「札つき」で戦わせて比べる。
 * 出す物:
 * 1. 試合の形: 先に並ぶ側（A）の勝率・時間切れの割合・先に 1 台倒した側がそのまま勝つ割合
 * 2. 狙いの札の効き目: A の 1 台め（自分のマシンにあたる）だけ・A の 2 台ともに札を持たせたときの、札なしとの勝率の差（同じ組どうしの比べ）。
 *    あわせて「残り耐久の差」（試合の終わりの、A の残り耐久の割合 − B の残り耐久の割合）の動きも出す。勝ち負けより細かく、誤差が小さい
 * 3. チーム向けの条件が成り立つ割合（場にいるマシン × フレームのうち）と、1 回でも成り立った試合の割合
 * 4. チームで強い NPC・弱い NPC（組んだ試合の勝率。出番が少ないので目安）
 * 5. --chips: チーム向けの条件 × 行動のチップを、A の 2 台の役割の一番上に足したときの勝率の差と発動（数分かかる）
 *
 * 試合は決定的なので、同じ引数なら同じ表になる。数値の偏りは、狙い方や条件の線（rules.team）を直す材料に使う。
 */
import { fork } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { AIMS, GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, createBattle, battleResult, rngF, sim, stepBattle, teamCond } from '@toybot/engine';
import type { AimChip, Build, Chip, Role } from '@toybot/types';

const SELF = fileURLToPath(import.meta.url);
const STAGES = Object.keys(GAME_DATA.stages);
export const TEAM_CONDS = Object.keys(GAME_DATA.conditions).filter((c) => GAME_DATA.conditions[c].g === 'チーム');

/** 測る狙いの札 */
export const RECIPES: { key: string; name: string; aims: AimChip[] }[] = [
  { key: 'weak', name: 'いつも ▷ 弱っている敵', aims: [{ if: 'always', to: 'weak' }] },
  { key: 'mate', name: 'いつも ▷ 味方と同じ敵', aims: [{ if: 'always', to: 'mate' }] },
  { key: 'cover', name: 'いつも ▷ 味方を狙っている敵', aims: [{ if: 'always', to: 'cover' }] },
  { key: 'help', name: '味方の耐久が半分以下 ▷ 味方を狙っている敵', aims: [{ if: 'mhp50', to: 'cover' }] },
  {
    key: 'mix',
    name: '味方が2台に狙われている ▷ 味方を狙っている敵、ほかは弱っている敵',
    aims: [
      { if: 'mfocused', to: 'cover' },
      { if: 'always', to: 'weak' },
    ],
  },
];

/** k 番めの組: NPC 4 体（0・2 が A、1・3 が B）とステージとシード */
export function matchup(k: number): { ids: number[]; stage: string; seed: number } {
  const r = rngF(k * 7919 + 20261),
    ids: number[] = [];
  while (ids.length < 4) {
    const i = Math.floor(r() * NPCS.length);
    if (!ids.includes(i)) ids.push(i);
  }
  return { ids, stage: STAGES[k % STAGES.length], seed: 1000 + k * 31 };
}

interface BaseOut {
  win: number;
  /** 残り耐久の差（A − B。それぞれ、チームの残り耐久の割合の平均） */
  margin: number;
  t: number;
  ko: boolean;
  /** 先に 1 台倒した側（0 = A、1 = B、-1 = だれも倒れない） */
  first: number;
  /** 条件ごとの [成り立ったフレーム, 見たフレーム, 1 回でも成り立ったか] */
  conds: Record<string, [number, number, number]>;
}
interface JobOut {
  base: BaseOut;
  /** 狙いの札ごとの [A の 1 台めだけに持たせた勝ち負け, 2 台ともに持たせた勝ち負け, 1 台めだけの残り耐久の差, 2 台ともの残り耐久の差] */
  aims: [number, number, number, number][];
  chips: [number, number, number][];
}
interface Job {
  k: number;
  chips: Chip[];
}

const score = (win: number) => (win === 0 ? 1 : win === -1 ? 0.5 : 0);
/** 残り耐久の差: A チームの残り耐久の割合の平均 − B チームの残り耐久の割合の平均 */
function margin(M: readonly { i: number; hp: number; s: { hp: number } }[]): number {
  const of = (t: number) => {
    const ms = M.filter((m) => (m.i & 1) === t);
    return ms.reduce((s, m) => s + Math.max(0, m.hp) / m.s.hp, 0) / (ms.length || 1);
  };
  return of(0) - of(1);
}
const withAims = (b: Build, aims: AimChip[]): Build => ({ ...b, aims });
function withChip(b: Build, c: Chip): Build {
  const role = GAME_DATA.actions[c.do].role as Role;
  return { ...b, chips: { ...b.chips, [role]: [c, ...b.chips[role]] } };
}

function runBase(A: Build, B: Build, A2: Build, B2: Build, stage: string, seed: number): BaseOut {
  const b = createBattle(GAME_DATA, A, B, stage, seed, false, [A2, B2]),
    M = b.ctx.M,
    conds: BaseOut['conds'] = Object.fromEntries(TEAM_CONDS.map((c) => [c, [0, 0, 0]]));
  let first = -1,
    go = true;
  while (go) {
    go = stepBattle(b);
    if (first < 0) {
      const down = M.find((m) => m.hp <= 0);
      if (down) first = 1 - (down.i & 1);
    }
    for (const m of M)
      if (m.hp > 0)
        for (const c of TEAM_CONDS) {
          const on = teamCond(b.ctx, c, m);
          conds[c][1]++;
          if (on) {
            conds[c][0]++;
            conds[c][2] = 1;
          }
        }
  }
  const x = battleResult(b);
  return { win: x.win, margin: margin(M), t: x.t, ko: !!x.ko, first, conds };
}

function runJob({ k, chips }: Job): JobOut {
  const { ids, stage, seed } = matchup(k),
    [A, B, A2, B2] = ids.map((i) => NPCS[i]);
  const fight = (a: Build, a2: Build) => sim(GAME_DATA, a, B, stage, seed, false, undefined, [a2, B2]);
  return {
    base: runBase(A, B, A2, B2, stage, seed),
    aims: RECIPES.map((r) => {
      const solo = fight(withAims(A, r.aims), A2),
        both = fight(withAims(A, r.aims), withAims(A2, r.aims));
      return [solo.win, both.win, margin(solo.M), margin(both.M)];
    }),
    chips: chips.map((c) => {
      const role = GAME_DATA.actions[c.do].role as Role,
        x = fight(withChip(A, c), withChip(A2, c)),
        fires = x.M[0].fired[role][0] + x.M[2].fired[role][0];
      return [x.win, fires, fires > 0 ? 1 : 0];
    }),
  };
}

if (process.env.TEAM_WORKER) {
  process.on('message', (m: { id: number; job: Job }) => process.send!({ id: m.id, out: runJob(m.job) }));
}

function runAll(jobs: Job[], onDone: (done: number) => void): Promise<JobOut[]> {
  const n = Math.max(1, Math.min(Number(process.env.WORKERS ?? availableParallelism()), jobs.length));
  const out: JobOut[] = new Array(jobs.length);
  let next = 0,
    done = 0;
  return new Promise((resolve, reject) => {
    for (let w = 0; w < n; w++) {
      const p = fork(SELF, [], { env: { ...process.env, TEAM_WORKER: '1' }, execArgv: process.execArgv });
      const feed = () => {
        if (next < jobs.length) {
          const id = next++;
          p.send({ id, job: jobs[id] });
        } else p.kill();
      };
      p.on('message', (m: { id: number; out: JobOut }) => {
        out[m.id] = m.out;
        onDone(++done);
        if (done === jobs.length) resolve(out);
        feed();
      });
      p.on('error', reject);
      p.on('exit', (code) => {
        if (code && done < jobs.length) reject(new Error(`子プロセスが止まった（${code}）`));
      });
      feed();
    }
  });
}

const pct = (v: number, d = 0) => (v * 100).toFixed(d);
const signed = (v: number) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}`;
/** 勝率の差の、およその誤差（組ごとの差の標準誤差。±これの 2 倍より小さい差は、差があるとは言えない） */
function se(diffs: number[]): number {
  const n = diffs.length,
    mean = diffs.reduce((s, v) => s + v, 0) / n,
    v = diffs.reduce((s, x) => s + (x - mean) ** 2, 0) / Math.max(1, n - 1);
  return Math.sqrt(v / n);
}

async function main() {
  const args = process.argv.slice(2),
    N = Number(args.find((a) => /^\d+$/.test(a))) || 600,
    jsonAt = args.includes('--json') ? args[args.indexOf('--json') + 1] : null,
    chips: Chip[] = args.includes('--chips')
      ? TEAM_CONDS.flatMap((c) => Object.keys(GAME_DATA.actions).map((a) => ({ if: c, do: a })))
      : [];
  const t0 = Date.now();
  const outs = await runAll(
    Array.from({ length: N }, (_, k) => ({ k, chips })),
    (done) => {
      if (done % 50 === 0 || done === N) process.stderr.write(`\r${done}/${N} 組`);
    },
  );
  process.stderr.write('\n');
  const base = outs.map((o) => o.base),
    bs = base.map((b) => score(b.win));
  const mean = (xs: number[]) => xs.reduce((s, v) => s + v, 0) / (xs.length || 1);
  const lines: string[] = [];
  const say = (s = '') => lines.push(s);

  // 1. 試合の形
  const decided = base.filter((b) => b.first >= 0),
    snow = decided.filter((b) => b.win === b.first).length / (decided.length || 1);
  const shape = {
    aWin: mean(bs),
    timeout: base.filter((b) => !b.ko).length / N,
    avgT: mean(base.map((b) => b.t)),
    firstKillWins: snow,
    noKill: (N - decided.length) / N,
  };
  say(`## 試合の形（狙いの札なし・${N} 組・エンジン ${ENGINE_VERSION}）`);
  say();
  say('| 見る物 | 値 |');
  say('| --- | ---: |');
  say(`| 先に並ぶ側（A）の勝率 | ${pct(shape.aWin, 1)}% |`);
  say(`| 平均の試合時間 | ${shape.avgT.toFixed(1)} 秒 |`);
  say(`| 時間切れで終わる試合 | ${pct(shape.timeout, 1)}% |`);
  say(`| 先に 1 台倒した側が、そのまま勝つ | ${pct(shape.firstKillWins, 1)}% |`);
  say(`| 1 台も倒れない試合 | ${pct(shape.noKill, 1)}% |`);
  say();

  // 2. 狙いの札
  const recipes = RECIPES.map((r, i) => {
    const side = (j: 0 | 1) => {
      const ws = outs.map((o) => score(o.aims[i][j])),
        diffs = ws.map((w, k) => w - bs[k]),
        mds = outs.map((o) => o.aims[i][j + 2] - o.base.margin);
      return {
        win: mean(ws),
        lift: mean(diffs),
        se: se(diffs),
        margin: mean(mds),
        marginSe: se(mds),
        up: diffs.filter((d) => d > 0).length,
        down: diffs.filter((d) => d < 0).length,
      };
    };
    return { key: r.key, name: r.name, solo: side(0), both: side(1) };
  });
  say('## 狙いの札の効き目（札なし＝近い敵との、勝率の差。±は誤差の目安で、これより小さい差は差があるとは言えない）');
  say();
  say('| 狙いの札 | 1 台だけ: 差 | 良くなった組 | 悪くなった組 | 2 台とも: 差 | 良くなった組 | 悪くなった組 |');
  say('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const r of recipes) {
    const cell = (x: typeof r.solo) => `${signed(x.lift)} ±${(x.se * 200).toFixed(1)} | ${x.up} | ${x.down}`;
    say(`| ${r.name} | ${cell(r.solo)} | ${cell(r.both)} |`);
  }
  say();
  say('## 狙いの札の効き目を、残り耐久の差で見る（試合の終わりの、A の残り耐久の割合 − B の残り耐久の割合。札なしとの差、ポイント）');
  say();
  say('| 狙いの札 | 1 台だけ | 2 台とも |');
  say('| --- | ---: | ---: |');
  for (const r of recipes) {
    const cell = (x: typeof r.solo) => `${signed(x.margin)} ±${(x.marginSe * 200).toFixed(1)}`;
    say(`| ${r.name} | ${cell(r.solo)} | ${cell(r.both)} |`);
  }
  say();

  // 3. 条件が成り立つ割合
  const conds = TEAM_CONDS.map((c) => {
    const on = base.reduce((s, b) => s + b.conds[c][0], 0),
      all = base.reduce((s, b) => s + b.conds[c][1], 0),
      any = base.filter((b) => b.conds[c][2]).length / N;
    return { key: c, name: GAME_DATA.conditions[c].name, rate: on / (all || 1), any };
  });
  say('## チーム向けの条件が成り立つ割合（札なしの試合で）');
  say();
  say('| 条件 | 成り立っている時間 | 1 回でも成り立った試合 |');
  say('| --- | ---: | ---: |');
  for (const c of conds) say(`| ${c.name} | ${pct(c.rate, 1)}% | ${pct(c.any)}% |`);
  say();

  // 4. チームで強い NPC・弱い NPC
  const by = NPCS.map(() => [0, 0]);
  outs.forEach((o, k) => {
    const { ids } = matchup(k),
      w = score(o.base.win);
    ids.forEach((id, slot) => {
      by[id][0] += slot % 2 === 0 ? w : 1 - w;
      by[id][1]++;
    });
  });
  const rank = by
    .map(([w, n], i) => ({ name: NPCS[i].name, win: n ? w / n : 0, n }))
    .filter((r) => r.n > 0)
    .sort((a, b) => b.win - a.win);
  say('## チームで強い NPC・弱い NPC（組んだ試合の勝率。出番が少ないので目安）');
  say();
  say('| 順 | NPC | 勝率 | 試合 |');
  say('| ---: | --- | ---: | ---: |');
  rank.slice(0, 5).forEach((r, i) => say(`| ${i + 1} | ${r.name} | ${pct(r.win)}% | ${r.n} |`));
  say('| … | | | |');
  rank.slice(-5).forEach((r, i) => say(`| ${rank.length - 4 + i} | ${r.name} | ${pct(r.win)}% | ${r.n} |`));
  say();

  // 5. チップ（条件 × 行動）
  const chipRows = chips.map((c, i) => {
    const ws = outs.map((o) => score(o.chips[i][0])),
      diffs = ws.map((w, k) => w - bs[k]);
    return {
      key: `${c.if}>${c.do}`,
      cond: GAME_DATA.conditions[c.if].name,
      act: GAME_DATA.actions[c.do].name,
      lift: mean(diffs),
      se: se(diffs),
      fireRate: outs.filter((o) => o.chips[i][2]).length / N,
      fires: mean(outs.map((o) => o.chips[i][1])),
    };
  });
  if (chipRows.length) {
    say('## チーム向けの条件のチップ（A の 2 台の役割の一番上に足す。札なしとの差）');
    say();
    say('| 条件 | 行動 | 勝率の差 | 誤差の目安 | 発動した試合 | 1 試合の発動 |');
    say('| --- | --- | ---: | ---: | ---: | ---: |');
    for (const r of [...chipRows].sort((a, b) => b.lift - a.lift))
      say(
        `| ${r.cond} | ${r.act} | ${signed(r.lift)} | ±${(r.se * 200).toFixed(1)} | ${pct(r.fireRate)}% | ${r.fires.toFixed(1)} |`,
      );
    say();
  }
  say(`${((Date.now() - t0) / 1000).toFixed(1)} 秒・狙い方の名前: ${Object.values(AIMS)
    .map((a) => a.name)
    .join('／')}`);
  console.log(lines.join('\n'));
  if (jsonAt)
    writeFileSync(
      jsonAt,
      JSON.stringify({ engine: ENGINE_VERSION, n: N, shape, recipes, conds, rank, chips: chipRows }, null, 2) + '\n',
    );
}

if (!process.env.TEAM_WORKER && process.argv[1] === SELF) void main();
