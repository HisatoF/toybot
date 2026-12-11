/**
 * 同じ動きの繰り返しの物差し。使い方: npm run loops -- [試合数=1]
 * NPC 総当たりの記録から「両方の位置が一定の周期（0.5〜6秒）でほぼ同じ所に戻る」区間を探し、
 * 起きた試合の割合・時間の割合・その間の移動の組・見通し・隅・ステージ別・NPC 別を出す（ADR-128）。
 * 全組×4ステージで数分かかる。数字は「見ていて同じ動きを繰り返していないか」の目安で、勝ち負けの偏りとは別に見る。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { segBlocked, sim } from '@toybot/engine';

const N = Number(process.argv[2]) || 1;
// 試しの数値: MOTION='{"dirHold":4}' のように rules.motion を上書きして測る
if (process.env.MOTION) Object.assign(GAME_DATA.rules.motion, JSON.parse(process.env.MOTION));
const FPS = 30;
const WIN = 8 * FPS; // 8秒の窓で見る
const TOL = 12; // 位置のずれの平均がこれ未満なら「同じ所に戻った」
type Row = {
  a: string;
  b: string;
  st: string;
  seed: number;
  t0: number;
  per: number;
  len: number;
  dmg: number;
  T: number;
  acts: string;
};
const rows: Row[] = [];
type Cls = { n: number; dmg: number; blocked: number; corner: number; oneStill: number; pairs: Record<string, number> };
const mkC = (): Cls => ({ n: 0, dmg: 0, blocked: 0, corner: 0, oneStill: 0, pairs: {} });
const cls = { loop: mkC(), rest: mkC() };
const byNpc: Record<string, number> = {},
  stageLoop: Record<string, number> = {},
  stageAll: Record<string, number> = {};
let games = 0,
  loopGames = 0,
  loopSecs = 0,
  totSecs = 0;
for (let i = 0; i < NPCS.length; i++)
  for (let j = 0; j < NPCS.length; j++) {
    if (i === j) continue;
    for (const st of Object.keys(GAME_DATA.stages))
      for (let s = 1; s <= N; s++) {
        const seed = s * 7919 + i * 31 + j;
        const R = sim(GAME_DATA, NPCS[i], NPCS[j], st, seed, true),
          F = R.F;
        games++;
        totSecs += F.length / FPS;
        const P = (f: number) => [...(F[f].a as number[]).slice(0, 2), ...(F[f].b as number[]).slice(0, 2)];
        // 各フレームから始まる窓について、周期 per（0.5〜6秒）で戻っているかを見る
        const inLoop = new Uint8Array(F.length);
        let best: Row | null = null;
        for (let f0 = 0; f0 + WIN + 6 * FPS < F.length; f0 += FPS) {
          let bestPer = 0,
            bestErr = 1e9;
          for (let per = FPS / 2; per <= 6 * FPS; per += 2) {
            let e = 0;
            for (let f = f0; f < f0 + WIN; f += 3) {
              const p = P(f),
                q = P(f + per);
              e += (Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.hypot(p[2] - q[2], p[3] - q[3])) / 2;
            }
            e /= WIN / 3;
            if (e < bestErr) {
              bestErr = e;
              bestPer = per;
            }
          }
          // 動いていない（止まって撃ち合い）は別扱い：窓の中で動いた量が少なければ除く
          let moved = 0;
          for (let f = f0 + 1; f < f0 + WIN; f++) {
            const p = P(f),
              q = P(f - 1);
            moved += Math.hypot(p[0] - q[0], p[1] - q[1]) + Math.hypot(p[2] - q[2], p[3] - q[3]);
          }
          if (bestErr < TOL && moved > 400) {
            for (let f = f0; f < f0 + WIN + bestPer; f++) inLoop[f] = 1;
            const hpA = (F[f0].a as number[])[2] - (F[f0 + WIN].a as number[])[2],
              hpB = (F[f0].b as number[])[2] - (F[f0 + WIN].b as number[])[2];
            if (!best || bestErr < 1e9) {
              const acts = `${(F[f0].a as unknown[])[3]}/${(F[f0].b as unknown[])[3]}`;
              if (!best)
                best = {
                  a: NPCS[i].name,
                  b: NPCS[j].name,
                  st,
                  seed,
                  t0: f0 / FPS,
                  per: bestPer / FPS,
                  len: 0,
                  dmg: hpA + hpB,
                  T: F.length / FPS,
                  acts,
                };
            }
          }
        }
        const obs = GAME_DATA.stages[st].obs;
        for (let f = 1; f < F.length; f++) {
          const a = F[f].a as unknown[] as [number, number, number, string],
            b = F[f].b as unknown[] as [number, number, number, string],
            pa = F[f - 1].a as number[],
            pb = F[f - 1].b as number[];
          const k = inLoop[f] ? 'loop' : 'rest';
          const c = cls[k];
          c.n++;
          c.dmg += pa[2] - a[2] + pb[2] - b[2];
          if (segBlocked(a[0], a[1], b[0], b[1], obs)) c.blocked++;
          const corner = (x: number, y: number) => (x < 70 || x > 530) && (y < 70 || y > 530);
          if (corner(a[0], a[1]) || corner(b[0], b[1])) c.corner++;
          const still = (p: ArrayLike<unknown>, q: number[]) =>
            Math.hypot((p[0] as number) - q[0], (p[1] as number) - q[1]) * FPS < 8;
          if (still(a, pa) || still(b, pb)) c.oneStill++;
          const pair = [a[3], b[3]].sort().join('/');
          c.pairs[pair] = (c.pairs[pair] || 0) + 1;
        }
        const secs = inLoop.reduce((x, y) => x + y, 0) / FPS;
        if (secs > 0) for (const n of [NPCS[i].name, NPCS[j].name]) byNpc[n] = (byNpc[n] || 0) + secs;
        stageLoop[st] = (stageLoop[st] || 0) + secs;
        stageAll[st] = (stageAll[st] || 0) + F.length / FPS;
        if (best) {
          best.len = secs;
          rows.push(best);
          loopGames++;
          loopSecs += secs;
        }
      }
  }
console.log(
  `${games} 試合・繰り返しのある試合 ${loopGames}（${((100 * loopGames) / games).toFixed(1)}%）・繰り返しの時間 ${((100 * loopSecs) / totSecs).toFixed(1)}%`,
);
rows.sort((x, y) => y.len - x.len);
console.log('| A | B | ステージ | 始まり | 周期 | 長さ | 試合 | 8秒の与ダメ | 移動 |');
for (const r of rows.slice(0, 40))
  console.log(
    `| ${r.a} | ${r.b} | ${r.st} | ${r.t0}s | ${r.per.toFixed(2)}s | ${r.len.toFixed(1)}s | ${r.T.toFixed(1)}s | ${r.dmg.toFixed(0)} | ${r.acts} |`,
  );

for (const [k, c] of Object.entries(cls)) {
  const pct = (v: number) => `${((100 * v) / c.n).toFixed(0)}%`;
  const top = Object.entries(c.pairs)
    .sort((x, y) => y[1] - x[1])
    .slice(0, 5)
    .map(([p, v]) => `${p} ${pct(v)}`)
    .join(', ');
  console.log(
    `${k}: 与ダメ/秒 ${((c.dmg / c.n) * FPS).toFixed(1)}・見通しなし ${pct(c.blocked)}・隅 ${pct(c.corner)}・片方停止 ${pct(c.oneStill)}・移動の組 ${top}`,
  );
}
console.log(
  'ステージ別の繰り返しの時間: ' +
    Object.keys(stageAll)
      .map((s) => `${s} ${((100 * stageLoop[s]) / stageAll[s]).toFixed(1)}%`)
      .join(', '),
);
console.log(
  'NPC別（関わった繰り返しの秒数）: ' +
    Object.entries(byNpc)
      .sort((x, y) => y[1] - x[1])
      .slice(0, 15)
      .map(([n, v]) => `${n} ${v.toFixed(0)}`)
      .join(', '),
);
