// 場の問い合わせ：見通し・バンク撃ちの道筋・おとりを含む狙う先
import { segBlocked } from './geometry';
import type { Machine } from './state';
import { sameTeam } from './team';
import type { World } from './world';

// バンク撃ち：障害物で見えない相手へ、壁で1回跳ね返る道筋を探す
export function bankAim(ctx: World, me: Machine, en: Machine, maxLen: number): [number, number] | null {
  let best: [number, number] | null = null,
    bl = 1e9;
  // 跳ね返る壁は、縮む柵の内では寄った柵（ADR-229。弾と同じ）
  const lo = ctx.body && !ctx.fall ? ctx.edge : 0,
    hi = 600 - lo;
  const mirrors: [number, number, number | null, number | null][] = [
    [2 * lo - en.x, en.y, lo, null],
    [2 * hi - en.x, en.y, hi, null],
    [en.x, 2 * lo - en.y, null, lo],
    [en.x, 2 * hi - en.y, null, hi],
  ];
  for (const [mx, my, wx, wy] of mirrors) {
    let px: number, py: number;
    if (wx != null) {
      const k = (wx - me.x) / (mx - me.x || 1e-6);
      if (k <= 0 || k >= 1) continue;
      px = wx;
      py = me.y + (my - me.y) * k;
    } else {
      const k = ((wy as number) - me.y) / (my - me.y || 1e-6);
      if (k <= 0 || k >= 1) continue;
      py = wy as number;
      px = me.x + (mx - me.x) * k;
    }
    const L = Math.hypot(mx - me.x, my - me.y);
    if (L > maxLen || L >= bl) continue;
    if (segBlocked(me.x, me.y, px, py, ctx.solid) || segBlocked(px, py, en.x, en.y, ctx.solid)) continue;
    best = [mx, my];
    bl = L;
  }
  return best;
}
/** 攻撃の判断に使う見通し: 動かせる障害物（消しゴムなど）は無いものとして見る（ADR-181） */
export const losOK = (ctx: World, a: Machine, b: Machine) => !segBlocked(a.x, a.y, b.x, b.y, ctx.solid);
/** en の味方のおとり人形（あれば）。追尾・タレット・追う爆弾の目当てにも使う（ADR-212） */
export const decoyOf = (ctx: World, en: Machine) => ctx.decoys.find((dc) => sameTeam(dc.o, en.i));
/**
 * 狙う先：相手のおとり人形が届く所にあればそちら、なければ相手（癖パーツ）。
 * 弾速 spd を渡すと、相手の動きを rules.lead の分だけ先読みした所を狙う（横に回り続けるだけで避けられないように）。
 * fly = 届くまでの秒数が決まっている弾（山なりの砲撃）。渡すと、弾速の代わりにこの秒数で先読みする
 */
export function aimPoint(
  ctx: World,
  me: Machine,
  en: Machine,
  reach: number,
  spd = 0,
  fly = 0,
  distance?: number,
): { x: number; y: number } {
  for (const dc of ctx.decoys) if (sameTeam(dc.o, en.i) && Math.hypot(dc.x - me.x, dc.y - me.y) <= reach) return dc;
  if ((!spd && !fly) || !ctx.lead) return en;
  const T = (fly || (distance ?? Math.hypot(en.x - me.x, en.y - me.y)) / spd) * ctx.lead;
  return { x: en.x + en.vx * T, y: en.y + en.vy * T };
}
