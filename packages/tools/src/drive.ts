/**
 * 車体の向きとバックの物差し（ADR-205）。使い方: npm run drive -- [勝率のシード数=1] [記録を見る NPC の数=18]
 * NPC 総当たりを「車体の向きの規則あり・なし」の両方で回して、
 *  1) バックがどれだけ使われているか。エンジンが数えた回数と秒数（tally の _back・_rev・_backN）と、
 *     見た目の割合（走っている時間のうち、車体の後ろへ進んでいた割合。規則なしの側は、今までの描画の向きの決め方で数える）
 *  2) 規則で勝ち負けがどれだけ動いたか（平均勝率の差を、大きさ・脚・離れる作戦の有無ごとに）
 * を出す。数字は「基本は前進で、バックは短い直しだけか」の目安。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { Build, GameData } from '@toybot/types';

const N = Number(process.argv[2]) || 1,
  K = Math.min(NPCS.length, Number(process.argv[3]) || 18),
  FPS = 30,
  BACK = (GAME_DATA.rules.drive?.backDeg ?? 120) * (Math.PI / 180);
const OFF: GameData = JSON.parse(JSON.stringify(GAME_DATA));
delete OFF.rules.drive;

const wrap = (a: number) => {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
};
const pct = (a: number, b: number, d = 1) => (b ? ((a / b) * 100).toFixed(d) + '%' : '—');
const num = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');

/** 1) バックの使われ方 */
interface Use {
  /** 試合の秒数の合計（1 台ぶんずつ足す）と台数 */
  secs: number;
  machines: number;
  /** 見た目: 走っているフレーム・そのうち車体の後ろ（backDeg 超）へ進んだフレーム・その続きの数と最長（秒） */
  move: number;
  back: number;
  runs: number;
  longest: number;
  /** エンジンが数えた分: バックの秒・回数・向きを変えずに下がった秒 */
  tBack: number;
  tN: number;
  tRev: number;
}
const blank = (): Use => ({ secs: 0, machines: 0, move: 0, back: 0, runs: 0, longest: 0, tBack: 0, tN: 0, tRev: 0 });

function use(data: GameData): Record<string, Use> {
  const by: Record<string, Use> = { 全体: blank() };
  for (let i = 0; i < K; i++)
    for (let j = 0; j < K; j++) {
      if (i === j) continue;
      for (const st of ['open', 'blocks'])
        for (const seed of [1, 23762]) {
          const x = sim(data, NPCS[i], NPCS[j], st, seed, true);
          x.M.forEach((m, k) => {
            const key = k ? 'b' : 'a',
              fr = NPCS[k ? j : i].frame,
              us = [by.全体, (by[fr] ??= blank())];
            // 規則なしの記録は、今までの描画と同じ決め方で車体の向きを作る
            // （3 フレーム前からの動きへ 1/4 ずつ寄せ、137 度を超える変化は向きを変えない = バック）
            let h = k ? Math.PI : 0,
              run = 0;
            for (let f = 1; f < x.F.length; f++) {
              const c = x.F[f][key] as number[],
                p = x.F[f - 1][key] as number[],
                q = x.F[Math.max(0, f - 3)][key] as number[];
              if (typeof c[20] === 'number') h = c[20];
              else if (Math.hypot(c[0] - q[0], c[1] - q[1]) > 1.5) {
                const d = wrap(Math.atan2(c[1] - q[1], c[0] - q[0]) - h);
                if (Math.abs(d) <= 2.4) h += d * 0.25;
              }
              const vx = c[0] - p[0],
                vy = c[1] - p[1];
              // 一気の動き（回避・踏み込み・跳躍）と、ほぼ止まっている間は数えない
              const burst = !!c[10] || !!c[13] || (c[15] as number) > 0;
              let back = false;
              if (Math.hypot(vx, vy) * FPS >= 8 && !burst) {
                back = Math.abs(wrap(Math.atan2(vy, vx) - h)) > BACK;
                for (const u of us) {
                  u.move++;
                  if (back) u.back++;
                }
              }
              if (back) run++;
              if ((!back || f === x.F.length - 1) && run) {
                for (const u of us) {
                  u.runs++;
                  u.longest = Math.max(u.longest, run / FPS);
                }
                run = 0;
              }
            }
            for (const u of us) {
              u.secs += x.F.length / FPS;
              u.machines++;
              u.tBack += m.tally._back || 0;
              u.tN += m.tally._backN || 0;
              u.tRev += m.tally._rev || 0;
            }
          });
        }
    }
  return by;
}

const t0 = Date.now();
const off = use(OFF),
  on = use(GAME_DATA);
console.log(`## 1) バックの使われ方（NPC ${K} 人の総当たり・2 ステージ・2 シード、${on.全体.machines} 台ぶん）\n`);
console.log(
  '| 大きさ | 見た目のバックの割合（走っている時間のうち）なし → あり | 1 回の長さ・秒（平均）なし → あり | 最長・秒 なし → あり |',
);
console.log('|---|---:|---:|---:|');
for (const s of Object.keys(on).sort()) {
  const a = off[s],
    b = on[s];
  console.log(
    `| ${s} | ${pct(a.back, a.move)} → ${pct(b.back, b.move)} | ${num(a.back / FPS / a.runs)} → ${num(b.back / FPS / b.runs)} | ${num(a.longest, 1)} → ${num(b.longest, 1)} |`,
  );
}
console.log(
  '\n| 大きさ | エンジンが数えたバック: 1 台 1 試合の回数 | 秒 | 試合の時間のうち | うち向きを変えずに下がった秒 | 試合の時間のうち |',
);
console.log('|---|---:|---:|---:|---:|---:|');
for (const s of Object.keys(on).sort()) {
  const b = on[s];
  console.log(
    `| ${s} | ${num(b.tN / b.machines, 1)} | ${num(b.tBack / b.machines)} | ${pct(b.tBack, b.secs)} | ${num(b.tRev / b.machines)} | ${pct(b.tRev, b.secs)} |`,
  );
}

/** 2) 勝ち負けの動き（全 NPC の総当たり・全ステージ） */
const stages = Object.keys(GAME_DATA.stages);
const n = NPCS.length;
const score = [new Float64Array(n), new Float64Array(n)],
  games = new Float64Array(n);
let flipped = 0,
  total = 0;
const time = [0, 0],
  ko = [0, 0];
for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++) {
    if (i === j) continue;
    for (const st of stages)
      for (let s = 1; s <= N; s++) {
        const seed = s * 7919 + i * 31 + j;
        const r = [OFF, GAME_DATA].map((d) => sim(d, NPCS[i], NPCS[j], st, seed, false));
        r.forEach((x, k) => {
          score[k][i] += x.win === 0 ? 1 : x.win === -1 ? 0.5 : 0;
          score[k][j] += x.win === 1 ? 1 : x.win === -1 ? 0.5 : 0;
          time[k] += x.t;
          ko[k] += x.ko ? 1 : 0;
        });
        games[i]++;
        games[j]++;
        total++;
        if (r[0].win !== r[1].win) flipped++;
      }
  }
const rate = (k: number, i: number) => score[k][i] / games[i];
const away = (b: Build) => b.chips.mv.some((c) => c.do === 'retreat' || c.do === 'keep' || c.do === 'hide');
function group(label: string, key: (b: Build) => string): void {
  const g = new Map<string, { n: number; a: number; b: number }>();
  NPCS.forEach((b, i) => {
    const e = g.get(key(b)) ?? (g.set(key(b), { n: 0, a: 0, b: 0 }), g.get(key(b))!);
    e.n++;
    e.a += rate(0, i);
    e.b += rate(1, i);
  });
  console.log(`\n| ${label} | 人数 | 平均勝率 なし | あり | 差 |`);
  console.log('|---|---:|---:|---:|---:|');
  for (const [k, e] of [...g].sort((x, y) => x[0].localeCompare(y[0]))) {
    const d = ((e.b - e.a) / e.n) * 100;
    console.log(`| ${k} | ${e.n} | ${pct(e.a, e.n)} | ${pct(e.b, e.n)} | ${d >= 0 ? '+' : ''}${d.toFixed(1)} |`);
  }
}
console.log(`\n## 2) 勝ち負けの動き（NPC ${n} 人の総当たり・${stages.length} ステージ・${N} シード、${total} 試合）\n`);
console.log(`勝ち負けが変わった試合: ${pct(flipped, total)}`);
console.log(`試合の長さ（平均・秒）: ${num(time[0] / total, 1)} → ${num(time[1] / total, 1)}`);
console.log(`決着が KO の割合: ${pct(ko[0], total)} → ${pct(ko[1], total)}`);
group('大きさ', (b) => b.frame);
group('脚', (b) => b.legs);
group('作戦', (b) => (away(b) ? '離れる札あり（距離をとる・射程を保つ・隠れる）' : '離れる札なし'));
const diff = NPCS.map((b, i) => ({ name: b.name, tip: b.tip ?? '', a: rate(0, i), b: rate(1, i) })).sort(
  (x, y) => y.b - y.a - (x.b - x.a),
);
console.log('\n| 動きの大きい NPC（上 5・下 5） | なし | あり | 差 |');
console.log('|---|---:|---:|---:|');
for (const e of [...diff.slice(0, 5), ...diff.slice(-5)])
  console.log(
    `| ${e.name}（${e.tip}） | ${pct(e.a, 1)} | ${pct(e.b, 1)} | ${e.b >= e.a ? '+' : ''}${((e.b - e.a) * 100).toFixed(1)} |`,
  );
const abs = diff.map((e) => Math.abs(e.b - e.a) * 100);
console.log(
  `\n平均勝率の動き: 平均 ${num(abs.reduce((s, v) => s + v, 0) / n, 1)} ポイント・最大 ${num(Math.max(...abs), 1)} ポイント（${((Date.now() - t0) / 1000).toFixed(0)} 秒）`,
);
