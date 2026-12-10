/**
 * 試し（ADR-187）: NPC ごとに条件チップを 1 枚足して、起伏のない試合（前半で勝負が決まる試合）が一番減る 1 枚を探す。
 * 勝率を 1 点より多く下げるチップは選ばない。結果は swing の SWING_NPC_CHIPS にそのまま渡せる形で書き出す。
 * 使い方: npx tsx packages/tools/src/situ-search.ts [new|old|both] [書き出し先.json]
 *   new = 試合の流れを読む条件（behind・ahead・noreach・late）
 *   old = 今までの条件だけ（比べるための対照。hp50・ehp50・eguard・far など）
 */
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, stepBattle } from '@toybot/engine';
import type { Build, Role } from '@toybot/types';

const SELF = fileURLToPath(import.meta.url);
const SET = ['old', 'both'].includes(process.argv[2]) ? process.argv[2] : 'new';
type Chip = { role: Role; if: string; do: string };
const A = (c: string, acts: string[]): Chip[] =>
  acts.map((a) => ({ role: GAME_DATA.actions[a].role as Role, if: c, do: a }));
const CANDS: Record<string, Chip[]> = {
  new: [
    ...A('behind', ['approach', 'strafe', 'focus', 'jump']),
    ...A('ahead', ['keep', 'retreat', 'guard']),
    ...A('noreach', ['approach', 'jump', 'hide', 'strafe']),
    ...A('late', ['approach', 'focus']),
  ],
  old: [
    ...A('hp50', ['approach', 'strafe', 'focus', 'jump', 'retreat', 'hide']),
    ...A('ehp50', ['keep', 'retreat', 'approach', 'focus']),
    ...A('eguard', ['strafe', 'approach', 'sub', 'place', 'jump']),
    ...A('far', ['approach', 'jump', 'hide', 'strafe']),
    ...A('hp30', ['retreat', 'strafe', 'hide', 'guard', 'dodge']),
    ...A('near', ['strafe', 'retreat', 'focus']),
    ...A('always', ['focus', 'strafe']),
  ],
};
// both = 新旧を合わせた候補。SITU_PICKED=a.json,b.json で、前の探しで選ばれたチップだけに絞る（時間を半分にする）
const picked = (process.env.SITU_PICKED ?? '')
  .split(',')
  .filter(Boolean)
  .flatMap((f) => Object.values(JSON.parse(readFileSync(f, 'utf8')) as Record<string, Chip[]>).flat())
  .map((c) => `${c.role}:${c.if}>${c.do}`);
CANDS.both = [...CANDS.new, ...CANDS.old].filter((c) => !picked.length || picked.includes(`${c.role}:${c.if}>${c.do}`));
const C = CANDS[SET];
/** SITU_BASE=ファイル名 で、先に選んだチップ（この道具の書き出し）を足した NPC から 2 枚目を探す */
const BASE: Record<string, Chip[]> = process.env.SITU_BASE ? JSON.parse(readFileSync(process.env.SITU_BASE, 'utf8')) : {};
const withChips = (b: Build, add: Chip[]): Build => {
  const chips = { mv: [...b.chips.mv], at: [...b.chips.at], df: [...b.chips.df] };
  for (const c of [...add].reverse()) chips[c.role] = [{ if: c.if, do: c.do }, ...chips[c.role]].slice(0, 6);
  return { ...b, chips } as Build;
};
const NPC = NPCS.map((b) => withChips(b, BASE[b.name] ?? []));

const variant = (i: number, v: number): Build => (v < 0 ? NPC[i] : withChips(NPC[i], [C[v]]));
/** i を左に置いて全員・全ステージと戦わせ、[勝率, 起伏のない試合の割合] を返す */
function measure(i: number, v: number): [number, number] {
  let w = 0,
    flat = 0,
    n = 0;
  const me = variant(i, v);
  for (let j = 0; j < NPCS.length; j++)
    if (j !== i)
      for (const st of Object.keys(GAME_DATA.stages)) {
        const b = createBattle(GAME_DATA, me, NPC[j], st, 7919 + i * 31 + j, false),
          M = b.ctx.M;
        const diffs: number[] = [];
        do diffs.push(M[0].hp / M[0].s.hp - M[1].hp / M[1].s.hp);
        while (stepBattle(b));
        const r = battleResult(b),
          sg = r.win === 0 ? 1 : r.win === 1 ? -1 : 0;
        let dec = 0;
        if (sg) for (let f = 0; f < diffs.length; f++) if (diffs[f] * sg < 0.1) dec = f;
        w += r.win === 0 ? 1 : r.win === -1 ? 0.5 : 0;
        if (sg && dec / Math.max(1, diffs.length - 1) < 0.5) flat++;
        n++;
      }
  return [w / n, flat / n];
}

if (process.env.W) process.on('message', (m: [number, number]) => process.send!([m[0], m[1], ...measure(m[0], m[1])]));
else {
  const jobs: [number, number][] = [];
  for (let i = 0; i < NPCS.length; i++) for (let v = -1; v < C.length; v++) jobs.push([i, v]);
  const res = new Map<string, [number, number]>();
  let k = 0;
  await Promise.all(
    Array.from({ length: availableParallelism() }, () => {
      const w = fork(SELF, process.argv.slice(2), { env: { ...process.env, W: '1' }, execArgv: process.execArgv });
      return new Promise<void>((ok) => {
        const feed = () => (k < jobs.length ? w.send(jobs[k++]) : (w.kill(), ok()));
        w.on('message', (m: [number, number, number, number]) => (res.set(`${m[0]}:${m[1]}`, [m[2], m[3]]), feed()));
        feed();
      });
    }),
  );
  const pick: Record<string, Chip[]> = {};
  const used: Record<string, number> = {};
  let dFlat = 0,
    dWin = 0,
    changed = 0;
  for (let i = 0; i < NPCS.length; i++) {
    const [bw, bf] = res.get(`${i}:-1`)!;
    let best = -1,
      bestF = bf;
    for (let v = 0; v < C.length; v++) {
      const [w, f] = res.get(`${i}:${v}`)!;
      if (w >= bw - 0.01 && f < bestF - 0.005) (best = v), (bestF = f);
    }
    if (best < 0) {
      if (BASE[NPCS[i].name]) pick[NPCS[i].name] = BASE[NPCS[i].name];
      continue;
    }
    changed++;
    dFlat += bestF - bf;
    dWin += res.get(`${i}:${best}`)![0] - bw;
    pick[NPCS[i].name] = [C[best], ...(BASE[NPCS[i].name] ?? [])];
    const key = `${C[best].if}>${C[best].do}`;
    used[key] = (used[key] ?? 0) + 1;
  }
  console.log(
    JSON.stringify(
      {
        条件の組: SET,
        変えたNPC: `${changed}/${NPCS.length}`,
        起伏のない試合の減り_平均点: ((dFlat / NPCS.length) * 100).toFixed(1),
        勝率の変化_平均点: ((dWin / NPCS.length) * 100).toFixed(1),
        選ばれたチップ: used,
      },
      null,
      1,
    ),
  );
  if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(pick, null, 1));
}
