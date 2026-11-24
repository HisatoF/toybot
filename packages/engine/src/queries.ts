// 場の問い合わせ：見通し・バンク撃ちの道筋・設置物の種類
import { segBlocked } from './geometry';
import type { Machine } from './state';
import type { ResolvedPart } from './stats';
import type { World } from './world';

// バンク撃ち：障害物で見えない相手へ、壁で1回跳ね返る道筋を探す
export function bankAim(ctx: World, me: Machine, en: Machine, maxLen: number): [number, number] | null {
  let best: [number, number] | null = null,
    bl = 1e9;
  const mirrors: [number, number, number | null, number | null][] = [
    [-en.x, en.y, 0, null],
    [1200 - en.x, en.y, 600, null],
    [en.x, -en.y, null, 0],
    [en.x, 1200 - en.y, null, 600],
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
    if (segBlocked(me.x, me.y, px, py, ctx.obs) || segBlocked(px, py, en.x, en.y, ctx.obs)) continue;
    best = [mx, my];
    bl = L;
  }
  return best;
}
export const losOK = (ctx: World, a: Machine, b: Machine) => !segBlocked(a.x, a.y, b.x, b.y, ctx.obs);
export const isMine = (dv: ResolvedPart) => !!dv.max && !dv.rate && !dv.magnet && !dv.chaff && !dv.decoy;
export const devList = (ctx: World, dv: ResolvedPart) =>
  isMine(dv) ? ctx.mines : dv.magnet ? ctx.magnets : dv.chaff ? ctx.chaffs : dv.decoy ? ctx.decoys : ctx.turrets;
/** 狙う先：相手のおとり人形が届く所にあればそちら、なければ相手（癖パーツ） */
export function aimPoint(ctx: World, me: Machine, en: Machine, reach: number): { x: number; y: number } {
  for (const dc of ctx.decoys) if (dc.o === en.i && Math.hypot(dc.x - me.x, dc.y - me.y) <= reach) return dc;
  return en;
}
