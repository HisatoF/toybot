/**
 * 試し: 条件チップを 1 枚足すと勝率がどれだけ上がるか（最善の 1 枚を選んだとき）。
 * 使い方: SWING_RULES=... npx tsx packages/tools/src/swing-chip.ts <条件>
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { Build, GameData } from '@toybot/types';
import { isWorker, pool } from './pool';

const COND = process.argv[2] ?? 'late';
const ACTS = ['approach', 'keep', 'hide', 'retreat', 'strafe'];
const D: GameData = {
  ...GAME_DATA,
  rules: { ...GAME_DATA.rules, ...(process.env.SWING_RULES ? JSON.parse(process.env.SWING_RULES) : {}) },
};
const variant = (i: number, v: number): Build => {
  const b = NPCS[i];
  if (v < 0) return b;
  return { ...b, chips: { ...b.chips, mv: [{ if: COND, do: ACTS[v] }, ...b.chips.mv].slice(0, 6) } } as Build;
};
function rate(i: number, v: number): number {
  let w = 0,
    n = 0;
  const A = variant(i, v);
  for (let j = 0; j < NPCS.length; j++)
    if (j !== i)
      for (const st of Object.keys(GAME_DATA.stages)) {
        const r = sim(D, A, NPCS[j], st, 7919 + i * 31 + j, false);
        w += r.win === 0 ? 1 : r.win === -1 ? 0.5 : 0;
        n++;
      }
  return w / n;
}
const chipPool = pool<[number, number], number>('swing-chip', ([i, v]) => rate(i, v));
if (!isWorker) {
  const jobs: [number, number][] = [];
  for (let i = 0; i < NPCS.length; i++) for (let v = -1; v < ACTS.length; v++) jobs.push([i, v]);
  const rates = await chipPool.run(jobs);
  const res = new Map<string, number>(jobs.map(([i, v], k) => [`${i}:${v}`, rates[k]]));
  let gain = 0,
    big = 0;
  const pick = new Map<string, number>();
  for (let i = 0; i < NPCS.length; i++) {
    const base = res.get(`${i}:-1`)!;
    let best = -1,
      bv = base;
    for (let v = 0; v < ACTS.length; v++) if (res.get(`${i}:${v}`)! > bv) ((bv = res.get(`${i}:${v}`)!), (best = v));
    gain += bv - base;
    if (bv - base >= 0.05) big++;
    const nm = best < 0 ? 'なし' : ACTS[best];
    pick.set(nm, (pick.get(nm) ?? 0) + 1);
  }
  console.log(
    JSON.stringify({
      条件: COND,
      最善の1枚で上がる勝率_平均: ((gain / NPCS.length) * 100).toFixed(1),
      五点以上上がるNPC: `${big}/${NPCS.length}`,
      選ばれた行動: Object.fromEntries(pick),
    }),
  );
}
