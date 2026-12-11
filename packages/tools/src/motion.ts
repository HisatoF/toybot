/**
 * 試合の動きの物差し。使い方: npm run motion -- [試合数=2]
 * NPC 総当たりの記録から、止まっている時間・急な折り返し・平均の速さ・壁際の時間を脚ごとに数える（ADR-115）。
 * 1秒以上の止まり・作戦の行き来（0.6秒以内に移動の作戦が元へ戻る）も数える（ADR-142）。
 * 数字は「見ていて動いているか」の目安で、勝ち負けの偏りとは別に見る。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';

const N = Number(process.argv[2]) || 2;
const FPS = 30;
type Acc = { frames: number; stop: number; turns: number; speed: number; wall: number; long: number; flip: number };
const by = new Map<string, Acc>();
const acc = (k: string) =>
  by.get(k) ?? (by.set(k, { frames: 0, stop: 0, turns: 0, speed: 0, wall: 0, long: 0, flip: 0 }), by.get(k)!);
let secs = 0,
  games = 0;
for (let i = 0; i < NPCS.length; i++)
  for (let j = 0; j < NPCS.length; j++) {
    if (i === j) continue;
    for (const st of Object.keys(GAME_DATA.stages))
      for (let s = 1; s <= N; s++) {
        const F = sim(GAME_DATA, NPCS[i], NPCS[j], st, s * 7919 + i * 31 + j, true).F;
        games++;
        secs += F.length / FPS;
        for (const [key, b] of [
          ['a', NPCS[i]],
          ['b', NPCS[j]],
        ] as const) {
          const all = acc('全体'),
            leg = acc(b.legs);
          let prev: number | null = null,
            run = 0,
            seg = 0,
            mvPrev: unknown = undefined,
            mvPrev2: unknown = undefined;
          for (let f = 1; f < F.length; f++) {
            const p = F[f - 1][key] as number[],
              c = F[f][key] as number[];
            const vx = c[0] - p[0],
              vy = c[1] - p[1],
              sp = Math.hypot(vx, vy) * FPS;
            let turn = 0;
            if (sp >= 8) {
              const a = Math.atan2(vy, vx);
              if (prev !== null) {
                let d = Math.abs(a - prev);
                if (d > Math.PI) d = 2 * Math.PI - d;
                if (d > Math.PI / 2) turn = 1;
              }
              prev = a;
            } else prev = null;
            // 止まりが1秒続いたら1回、移動の作戦が0.6秒以内に元へ戻ったら1回
            run = sp < 8 ? run + 1 : 0;
            const long = run === FPS ? 1 : 0;
            let flip = 0;
            if (F[f][key][3] !== mvPrev) {
              if (mvPrev2 === F[f][key][3] && seg < 18) flip = 1;
              mvPrev2 = mvPrev;
              mvPrev = F[f][key][3];
              seg = 0;
            }
            seg++;
            const wall = c[0] < 60 || c[0] > 540 || c[1] < 60 || c[1] > 540 ? 1 : 0;
            for (const x of [all, leg]) {
              x.frames++;
              x.stop += sp < 8 ? 1 : 0;
              x.turns += turn;
              x.speed += sp;
              x.wall += wall;
              x.long += long;
              x.flip += flip;
            }
          }
        }
      }
  }
console.log(`${games} 試合・平均 ${(secs / games).toFixed(1)} 秒`);
console.log(
  '| | 止まっている | 1秒以上の止まり（回/分） | 急な折り返し（回/分） | 作戦の行き来（回/分） | 平均の速さ（px/秒） | 壁際 |',
);
console.log('|---|---:|---:|---:|---:|---:|---:|');
for (const [k, x] of by) {
  const min = x.frames / FPS / 60;
  const pct = (v: number) => `${Math.round((100 * v) / x.frames)}%`;
  console.log(
    `| ${k} | ${pct(x.stop)} | ${(x.long / min).toFixed(2)} | ${(x.turns / min).toFixed(1)} | ${(x.flip / min).toFixed(1)} | ${Math.round(x.speed / x.frames)} | ${pct(x.wall)} |`,
  );
}
