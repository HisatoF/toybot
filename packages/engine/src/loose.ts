// 衝撃で動く障害物（机の上の軽い物。消しゴムなど）。
// hisato:「世界観を踏まえて、エリア内の障害物は文房具などにした方が良いと思う。物によっては衝撃で動く物とかあってもよい」
// - 動くのは、データで重さ（props の mass）が付いた物だけ。重さのない物は今までどおり動かない
// - 動かす物: マシンの体当たり（押す）・爆発（弾の爆風・爆弾・地雷・着地の衝撃）・弾が当たった勢い
// - 滑って、摩擦で止まる。壁・ほかの障害物・マシンにはめり込まない。
//   物としての本来の動き（ADR-229）では、滑ってきた物はマシンを押し、マシンが押す強さはマシンの重さで変わる
// - 位置は ctx.obs の中の値を書き換える。見通し・弾・隠れる・ぶつかりは ctx.obs を読むので、動いた先でそのまま効く
import type { Obstacle } from '@toybot/types';
import { beyond, clamp } from './geometry';
import { planted } from './kai';
import type { Loose, Machine } from './state';
import type { World } from './world';

/** 向き (ux, uy) へ、少なくとも speed ÷ 重さ の速さで滑らせる（押し続けても速さは積み上がらない） */
function slide(ctx: World, L: Loose, ux: number, uy: number, speed: number): void {
  const want = Math.min(ctx.looseRule!.max, speed / L.mass),
    now = L.vx * ux + L.vy * uy;
  if (now >= want) return;
  L.vx += ux * (want - now);
  L.vy += uy * (want - now);
}

/**
 * マシンが障害物 o に体でぶつかった: 動く物なら、マシンが向かってきた速さ（into。px/秒）に応じて、向き (ux, uy) へ押す。
 * heavy = マシンの重さの倍率（重いほど強く押す。ADR-229。決まりがなければ 1）
 */
export function shoveProp(ctx: World, o: Obstacle, ux: number, uy: number, into: number, heavy = 1): void {
  const L = ctx.loose.find((x) => x.o === o);
  if (L && into > 0) slide(ctx, L, ux, uy, into * ctx.looseRule!.push * heavy);
}

/** 滑ってきた物がマシンに当たったときに、マシンへ渡す速さの割合（物の重さ 1 あたり。ADR-229） */
const HIT_SHARE = 0.5;

/** 爆発: 中心 (x, y)・半径 rad の中にある動く物を、中心から外へ飛ばす（近いほど強い） */
export function blastProps(ctx: World, x: number, y: number, rad: number): void {
  for (const L of ctx.loose) {
    const dx = L.o[0] - x,
      dy = L.o[1] - y,
      d = Math.hypot(dx, dy) || 1,
      reach = rad + L.o[2];
    if (d < reach) slide(ctx, L, dx / d, dy / d, ctx.looseRule!.blast * (1 - d / reach));
  }
}

/** 弾が障害物 o に当たった: 動く物なら、弾の向きへ、傷の大きさに応じて押す */
export function hitProp(ctx: World, o: Obstacle, vx: number, vy: number, dmg: number): void {
  const L = ctx.loose.find((x) => x.o === o),
    v = Math.hypot(vx, vy);
  if (L && v > 0 && dmg > 0) slide(ctx, L, vx / v, vy / v, ctx.looseRule!.shot * dmg);
}

/** 動く物を 1 フレーム進める: 滑る → 摩擦で遅くなる → 壁・ほかの障害物・マシンとの重なりを解く */
export function moveProps(ctx: World): void {
  const { dt, obs, M } = ctx,
    keep = Math.exp(-ctx.looseRule!.friction * dt);
  for (const L of ctx.loose) {
    const o = L.o,
      r = o[2];
    if (Math.hypot(L.vx, L.vy) < 2) L.vx = L.vy = 0;
    o[0] += L.vx * dt;
    o[1] += L.vy * dt;
    L.vx *= keep;
    L.vy *= keep;
    // 壁: はみ出さない。壁へ向かう速さは消す
    if (o[0] < r || o[0] > 600 - r) L.vx = 0;
    if (o[1] < r || o[1] > 600 - r) L.vy = 0;
    o[0] = clamp(o[0], r, 600 - r);
    o[1] = clamp(o[1], r, 600 - r);
    // ほかの障害物・マシン: 重なったら、動く物の側が外へ出る
    const out = (cx: number, cy: number, cr: number, m?: Machine) => {
      const dx = o[0] - cx,
        dy = o[1] - cy;
      if (beyond(dx, dy, cr + r)) return;
      const d = Math.hypot(dx, dy) || 1;
      if (d >= cr + r) return;
      const ux = dx / d,
        uy = dy / d,
        into = L.vx * ux + L.vy * uy;
      o[0] = cx + ux * (cr + r);
      o[1] = cy + uy * (cr + r);
      if (into < 0) {
        L.vx -= into * ux;
        L.vy -= into * uy;
        // 滑ってきた物はマシンを押す（ADR-229）: 物の重さとマシンの重さで渡す速さが変わる。押されない車体・止まったアンカーは動かない
        const K = ctx.motion.knock;
        if (m && ctx.body && K && !m.s.noKB && !planted(m)) {
          const v = -into * HIT_SHARE * L.mass * clamp(K.refWeight / Math.max(1, m.s.weight), K.minMul, K.maxMul);
          m.kbx -= ux * v;
          m.kby -= uy * v;
        }
      }
    };
    for (const q of obs) if (q !== o) out(q[0], q[1], q[2]);
    for (const m of M) if (!(m.airT > 0) && !(ctx.team && m.hp <= 0)) out(m.x, m.y, m.s.r, m);
    o[0] = clamp(o[0], r, 600 - r);
    o[1] = clamp(o[1], r, 600 - r);
  }
}
