/**
 * 返し手の物差し（ADR-232）。使い方: npm run parts:counter -- <パーツ…> [--top 8]
 * 武器は「今の強い組への返し手」として足す（ADR-174・185）。そのパーツで返し手が増えたか・一方的な組が崩れたかを、
 * NPC を「組み方の見本」とみて測る。新しいパーツは NPC が積まないと npm run swing の数に出ないので、こちらで見る。
 *
 * - 前: NPC どうしの総当たり（左右入れ替え・全ステージ）。結果は data とエンジンの版ごとに覚えておき、2回目から使い回す
 * - 後: NPC それぞれの構成で、そのパーツの枠だけを差し替えた構成（大きさ・チップはそのまま、重量超過は除く）を、
 *   ほかの NPC 全員と戦わせる（ステージごとに左右を入れ替える）。プレイヤーは積むか積まないかを選べるので、
 *   「後」の勝率は 積まない／積む の高いほう。
 * - 返し手 = 6 割以上勝てる相手の数（swing と同じ）。一方的 = 85% 以上
 * - 出す物: 強い組の上位それぞれの返し手の数（前→後）と、積めば返せるようになった NPC、返し手の最少と中央、
 *   崩れた一方的な組・新しくできた一方的な組の数、全員に 6 割以上勝つ構成（一強）があるか
 * 装置は置くチップ、締めの一発は締めるチップがないと使われないので、無ければ攻撃の一番上に1枚足す。
 * 助走で強くなる槍（joust）も、踏み込むチップがないと助走がつかないので、同じように足す。
 * パーツの名前は「枠.鍵」でも「鍵」だけでもよい。シードは SEEDS（既定 1）。
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS, validateBuild } from '@toybot/data';
import { matchTags, PART_PROFILES } from '@toybot/data/analysis';
import { ENGINE_VERSION, sim, stats } from '@toybot/engine';
import type { Build, GameData, Slot } from '@toybot/types';
import { SLOTS } from '@toybot/types';
import { isWorker, pool, type PairJob, pairJobs } from './pool';

const D: GameData = GAME_DATA;
const STAGES = Object.keys(D.stages);
const SEEDS = Number(process.env.SEEDS ?? 1);
const ANSWER = 0.6;
const ONESIDED = 0.85;
const N = NPCS.length;

/** 勝ち 1・引き分け 0.5・負け 0（side は自分が左なら 0） */
const score = (win: number, side: 0 | 1) => (win === side ? 1 : win === -1 ? 0.5 : 0);

/** NPC どうしの 1 試合（左 i の得点） */
const pairPool = pool<PairJob, number>('counter-pair', (j) =>
  score(sim(D, NPCS[j.i], NPCS[j.j], j.st, j.seed, false).win, 0),
);

/** 差し替えた構成 b（もとは x 番の NPC）と y 番の NPC の 1 試合（b の得点） */
type VarJob = { b: Build; x: number; y: number; st: number; seed: number };
const varPool = pool<VarJob, number>('counter-var', (j) => {
  const left = (j.st + j.y) % 2 === 0;
  const r = left
    ? sim(D, j.b, NPCS[j.y], STAGES[j.st], j.seed, false)
    : sim(D, NPCS[j.y], j.b, STAGES[j.st], j.seed, false);
  return score(r.win, left ? 0 : 1);
});

if (!isWorker) void main();

/** パーツの名前から枠と鍵を探す */
function findPart(name: string): [Slot, string] {
  const [a, b] = name.split('.');
  if (b !== undefined) {
    if (!D.parts[a as Slot]?.[b]) throw new Error(`パーツが見つかりません: ${name}`);
    return [a as Slot, b];
  }
  const hits = SLOTS.filter((s) => D.parts[s][name] || Object.values(D.parts[s]).some((p) => p.name === name));
  if (hits.length !== 1)
    throw new Error(`パーツが見つからないか、枠が決まりません: ${name}（「枠.鍵」で渡してください）`);
  const s = hits[0];
  const key = D.parts[s][name] ? name : Object.keys(D.parts[s]).find((k) => D.parts[s][k].name === name)!;
  return [s, key];
}

/** x 番の NPC に、そのパーツを差した構成（使えないなら null） */
function carry(x: number, slot: Slot, key: string): Build | null {
  const n = NPCS[x];
  if (n[slot] === key) return null;
  const b: Build = { ...n, name: `${n.name}+${key}`, [slot]: key, chips: { ...n.chips, at: [...n.chips.at] } };
  const p = stats(D, b).p;
  const has = (act: string) => b.chips.at.some((c) => c.do === act);
  if (slot === 'device' && p.device.act && !has('place')) b.chips.at.unshift({ if: 'always', do: 'place' });
  if (slot === 'sub' && p.sub.perChain && !has('finish')) b.chips.at.unshift({ if: 'always', do: 'finish' });
  if (slot === 'main' && p.main.joust && !has('lunge')) b.chips.at.unshift({ if: 'always', do: 'lunge' });
  // 噴射する足（ほうきぼしロケット）は、回避のチップがないと噴射しない。持っていない NPC には 1 枚足す
  if (slot === 'legs' && p.legs.comet && !b.chips.df.some((c) => c.do === 'dodge')) {
    b.chips.df = [{ if: 'near', do: 'dodge' }, ...b.chips.df];
    const total = b.chips.mv.length + b.chips.at.length + b.chips.df.length;
    if (total > D.rules.maxChips && b.chips.at.length > 1) b.chips.at.pop();
  }
  if (b.chips.at.length > 6) b.chips.at.pop();
  return validateBuild(b, D).length ? null : b;
}

/** NPC どうしの勝率の表 m[a][b]。data とエンジンの版が同じなら覚えておいた物を使う */
async function npcMatrix(): Promise<number[][]> {
  const tag = createHash('sha1')
    .update(JSON.stringify(D))
    .update(JSON.stringify(NPCS))
    .update(`${ENGINE_VERSION}|${SEEDS}`)
    .digest('hex')
    .slice(0, 12);
  const dir = 'node_modules/.cache/toybot-tools';
  const file = `${dir}/counter-npc-${tag}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const jobs = pairJobs(N, STAGES, SEEDS);
  console.log(`NPC どうしの総当たり（${jobs.length} 試合、data かエンジンが変わったときだけ）…`);
  const rs = await pairPool.run(jobs);
  const w = NPCS.map(() => NPCS.map(() => 0)),
    n = NPCS.map(() => NPCS.map(() => 0));
  jobs.forEach((j, k) => {
    w[j.i][j.j] += rs[k];
    w[j.j][j.i] += 1 - rs[k];
    n[j.i][j.j]++;
    n[j.j][j.i]++;
  });
  const m = w.map((r, a) => r.map((x, b) => (a === b ? 0.5 : x / Math.max(1, n[a][b]))));
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify(m));
  return m;
}

/** 差し替えた構成の勝率の表 v[x][y]（差せない NPC の行は null） */
async function carriedMatrix(slot: Slot, key: string): Promise<(number[] | null)[]> {
  const builds = NPCS.map((_, x) => carry(x, slot, key));
  const jobs: VarJob[] = [];
  builds.forEach((b, x) => {
    if (b)
      for (let y = 0; y < N; y++)
        if (y !== x)
          for (let st = 0; st < STAGES.length; st++)
            for (let s = 1; s <= SEEDS; s++) jobs.push({ b, x, y, st, seed: s * 7919 + x * 31 + y + 17 });
  });
  console.log(`${key} を差した構成 ${builds.filter(Boolean).length} 体 × 相手 ${N - 1} 体（${jobs.length} 試合）…`);
  const rs = await varPool.run(jobs);
  const w = builds.map((b) => (b ? NPCS.map(() => 0) : null)),
    n = NPCS.map(() => NPCS.map(() => 0));
  jobs.forEach((j, k) => {
    w[j.x]![j.y] += rs[k];
    n[j.x][j.y]++;
  });
  return w.map((r, x) => r && r.map((v, y) => (x === y ? 0.5 : v / Math.max(1, n[x][y]))));
}

const pct = (v: number) => `${(v * 100).toFixed(0)}%`;
const mid = (xs: number[]) => [...xs].sort((a, b) => a - b)[xs.length >> 1];

async function main() {
  const args = process.argv.slice(2);
  const ti = args.indexOf('--top');
  const top = ti >= 0 ? Number(args.splice(ti, 2)[1]) : 8;
  if (!args.length) throw new Error('パーツを渡してください（例: npm run parts:counter -- main.mametsubu）');
  const m = await npcMatrix();
  const strength = m.map((r) => r.reduce((s, v) => s + v, 0) / (N - 1));
  const order = NPCS.map((_, i) => i).sort((a, b) => strength[b] - strength[a]);
  const answersOf = (t: number, best: (x: number, t: number) => number) =>
    NPCS.map((_, x) => x).filter((x) => x !== t && best(x, t) >= ANSWER);

  for (const name of args) {
    const [slot, key] = findPart(name);
    const v = await carriedMatrix(slot, key);
    const after = (x: number, y: number) => Math.max(m[x][y], v[x]?.[y] ?? 0);
    console.log(`\n■ ${D.parts[slot][key].name}（${slot}.${key}）  差せた NPC ${v.filter(Boolean).length}/${N}`);
    console.log(`強い組の上位 ${top}（総当たりの勝率）: 返し手の数 前→後、積めば返せるようになった NPC`);
    for (const t of order.slice(0, top)) {
      const a = answersOf(t, (x, y) => m[x][y]),
        b = answersOf(t, after);
      const fresh = b.filter((x) => !a.includes(x)).map((x) => `${NPCS[x].name} ${pct(v[x]![t])}`);
      const more = fresh.length > 6 ? ` ほか ${fresh.length - 6}` : '';
      console.log(
        `  ${NPCS[t].name} ${pct(strength[t])}: ${a.length} → ${b.length}  ${fresh.slice(0, 6).join('・')}${more}`,
      );
    }
    const before = NPCS.map((_, t) => answersOf(t, (x, y) => m[x][y]).length);
    const aft = NPCS.map((_, t) => answersOf(t, after).length);
    let broken = 0,
      made = 0,
      lop = 0;
    for (let a = 0; a < N; a++)
      for (let b = 0; b < N; b++) {
        if (a === b) continue;
        if (m[a][b] >= ONESIDED) {
          lop++;
          if ((v[b]?.[a] ?? 0) > 1 - ONESIDED) broken++;
        } else if ((v[a]?.[b] ?? 0) >= ONESIDED) made++;
      }
    const king = NPCS.map((_, x) => x).filter((x) => v[x] && NPCS.every((_, y) => y === x || v[x]![y] >= ANSWER));
    const gains = NPCS.map((_, x) => x)
      .filter((x) => v[x])
      .map((x) => ({ x, d: v[x]!.reduce((s, c) => s + c, 0) / (N - 1) - strength[x] }))
      .sort((p, q) => q.d - p.d);
    const gain = gains.slice(0, 5);
    const avg = gains.reduce((s, g) => s + g.d, 0) / Math.max(1, gains.length);
    console.log(`返し手の数 最少／中央: ${Math.min(...before)} / ${mid(before)} → ${Math.min(...aft)} / ${mid(aft)}`);
    const none = (xs: number[]) =>
      NPCS.filter((_, t) => xs[t] === 0)
        .map((n) => n.name)
        .join('・') || 'なし';
    console.log(`返し手のいない NPC: ${none(before)} → ${none(aft)}`);
    console.log(`一方的な組 ${lop} のうち、負ける側が積めば崩れる: ${broken}（${pct(broken / Math.max(1, lop))}）`);
    console.log(`積んだ側が新しく一方的に勝つ組: ${made}`);
    console.log(`積んだときの伸びの平均: ${avg >= 0 ? '+' : ''}${(avg * 100).toFixed(1)}点（差せた NPC 全員）`);
    // 見立て（goodVs・badVs）の物差しの相手ごとの伸び: 狙いの相手に効いているかを見る
    const prof = PART_PROFILES[`${slot}.${key}`];
    const tagsOf = NPCS.map((n) => matchTags(D, n));
    const byTag = (g: string) => {
      let s = 0,
        c = 0;
      for (const x of gains)
        for (let y = 0; y < N; y++)
          if (y !== x.x && tagsOf[y].includes(g as never)) ((s += v[x.x]![y] - m[x.x][y]), c++);
      return c ? `${s / c >= 0 ? '+' : ''}${((s / c) * 100).toFixed(1)}点` : '相手なし';
    };
    if (prof)
      console.log(
        `見立ての相手ごとの伸び: 得意 ${prof.goodVs.map((g) => `${g} ${byTag(g)}`).join('・')}／苦手 ${prof.badVs.map((g) => `${g} ${byTag(g)}`).join('・')}`,
      );
    console.log(
      `積んで伸びる NPC: ${gain.map((g) => `${NPCS[g.x].name} ${g.d >= 0 ? '+' : ''}${(g.d * 100).toFixed(0)}点`).join('・')}`,
    );
    console.log(`全員に 6 割以上勝つ構成（一強）: ${king.map((x) => `${NPCS[x].name}+${key}`).join('・') || 'なし'}`);
  }
}
