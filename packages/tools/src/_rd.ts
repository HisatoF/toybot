import { GAME_DATA, NPCS } from '@toybot/data';
import { sim, stats } from '@toybot/engine';
import type { Build } from '@toybot/types';
const on = process.argv[2] === 'on';
const D = { ...GAME_DATA, rules: { ...GAME_DATA.rules, ...(on ? { swing: { trump: { at: 8, wind: 0.8, dmg: 0.25, range: 350 } } } : {}) } } as any;
let gain = 0, n = 0;
for (let i = 0; i < 48; i++) {
  const b = NPCS[i], acts = stats(GAME_DATA, b).acts;
  const act = acts.includes('dodge') ? 'dodge' : acts.includes('guard') ? 'guard' : null;
  if (!act || b.chips.df.some((c) => c.if === 'ewind')) continue;
  const v: Build = { ...b, chips: { ...b.chips, df: [{ if: 'ewind', do: act }, ...b.chips.df].slice(0, 6) } } as Build;
  let w0 = 0, w1 = 0, k = 0;
  for (let j = 0; j < 48; j++) if (j !== i) for (const st of ['open', 'blocks', 'corridor']) {
    const s = 11 + i * 31 + j;
    const a = sim(D, b, NPCS[j], st, s, false).win, c = sim(D, v, NPCS[j], st, s, false).win;
    w0 += a === 0 ? 1 : a === -1 ? 0.5 : 0; w1 += c === 0 ? 1 : c === -1 ? 0.5 : 0; k++;
  }
  gain += (w1 - w0) / k; n++;
}
console.log(on ? 'trump on' : 'trump off', 'NPC', n, '読みチップ1枚の伸び', ((gain / n) * 100).toFixed(1), '点');
