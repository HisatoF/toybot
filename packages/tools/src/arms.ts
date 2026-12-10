/**
 * 近接主武器の腕の向きの物差し（ADR-228）。使い方: npm run arms -- [主武器の名前,…=近接の全部]
 * その主武器を持つ NPC を、NPC 全員と 2 ステージ × 2 シードで戦わせ、
 *  - 届く距離にいる時間のうち、腕（砲の向き）が相手から発射角の内に向いていた割合
 *  - 腕と相手の方角のずれの平均（度）・振った回数・当てた回数・勝率・試合の長さ
 * を出す。「張り付いているのに腕がよそを向く」の目安。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { battleResult, createBattle, stepBattle } from '@toybot/engine';
import type { StageKey } from '@toybot/types';

const DEG = Math.PI / 180;
const wrap = (a: number) => {
  a %= 2 * Math.PI;
  if (a > Math.PI) a -= 2 * Math.PI;
  if (a < -Math.PI) a += 2 * Math.PI;
  return a;
};
const all = Object.entries(GAME_DATA.parts.main)
  .filter(([, p]) => p.melee)
  .map(([k]) => k);
const mains = process.argv[2] ? process.argv[2].split(',') : all;
const base = GAME_DATA.rules.facing?.arc ?? 180;

for (const main of mains) {
  const users = NPCS.filter((n) => n.main === main);
  if (!users.length) continue;
  const part = GAME_DATA.parts.main[main],
    arc = (part.arc ?? (part.melee ? base * 2 : base)) * DEG;
  let near = 0,
    aimed = 0,
    off = 0,
    swings = 0,
    hits = 0,
    wins = 0,
    games = 0,
    secs = 0;
  for (const u of users)
    for (const opp of NPCS)
      for (const st of ['open', 'blocks'] as StageKey[])
        for (const seed of [1, 23762]) {
          const b = createBattle(GAME_DATA, u, opp, st, seed, false),
            [me, en] = b.ctx.M;
          while (stepBattle(b)) {
            if (me.hp <= 0 || en.hp <= 0 || me.face === undefined) continue;
            if (Math.hypot(en.x - me.x, en.y - me.y) > me.s.p.main.range + en.s.r) continue;
            const e = Math.abs(wrap(Math.atan2(en.y - me.y, en.x - me.x) - me.face));
            near++;
            off += e / DEG;
            if (e <= arc) aimed++;
          }
          const r = battleResult(b);
          games++;
          secs += r.t;
          wins += r.win === 0 ? 1 : r.win === 1 ? 0 : 0.5;
          swings += me.shots;
          hits += me.hits;
        }
  console.log(
    `${part.name}（${users.length} 体）: 腕が向いていた ${((aimed / near) * 100).toFixed(1)}%・ずれ平均 ${(off / near).toFixed(0)} 度・` +
      `振った ${swings}・当てた ${hits}・勝率 ${((wins / games) * 100).toFixed(1)}%・試合 ${(secs / games).toFixed(1)} 秒`,
  );
}
