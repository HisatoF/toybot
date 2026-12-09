// 改の昇格戦でもらえる癖パーツの仕組み（ADR-218）: スポンジ装甲・どっしりアンカー・ぬかるみパッド。
// 予想専用の癖パーツ（ADR-222）: あなうめランチャー・にらみ札。
// もくもくスプレー（回避の間も当たる霧）は、弾の印 mist を combat.ts の piercesDodge が見る
import { clamp } from './geometry';
import type { Machine } from './state';
import type { World } from './world';

/** 爆風として数える傷（スポンジ装甲が吸う）。boom = 爆発の広がりで入った傷 */
const BLAST_KINDS = new Set(['mine', 'mortar', 'bomb']);

/** スポンジ装甲: 爆風は吸い、直撃は多く通す。燃える地面・押し込み・締めは変えない */
export function spongeMul(tgt: Machine, kind: string, boom: boolean | undefined): number {
  const sp = tgt.s.p.defense.sponge;
  if (!sp || kind === 'burn' || kind === 'pin' || kind === 'finish') return 1;
  return boom || BLAST_KINDS.has(kind) ? sp.blast : sp.hit;
}

/** どっしりアンカー: 地面にいて、走る速さが決まった値より遅い間は「止まっている」 */
export function planted(m: Machine): boolean {
  const an = m.s.p.legs.anchor;
  return !!an && !(m.airT > 0) && !(m.lungeT > 0) && Math.hypot(m.vx, m.vy) < an.v;
}

/** ぬかるみの中にいる間、鈍っている時間をこの長さに保つ（出ればすぐ戻る） */
const MUD_HOLD = 0.15;

/** ぬかるみパッドを置く: 相手の足もとへ向けて投げる（自分との間、相手寄り） */
export function placeMud(ctx: World, me: Machine, ux: number, uy: number, d: number): void {
  const dv = me.s.p.device,
    L = Math.min(d * 0.8, 170);
  ctx.muds.push({
    x: clamp(me.x + ux * L, 20, 580),
    y: clamp(me.y + uy * L, 20, 580),
    o: me.i,
    life: dv.dur,
    rad: dv.mud.rad,
  });
}

/** ぬかるみ: 中にいる地上のマシンは、置いた側も含めて全員が鈍る。浮いている間・ホバーは沈まない */
export function mudStep(ctx: World): void {
  if (!ctx.muds.length) return;
  for (const m of ctx.M) {
    if (m.hp <= 0 || m.airT > 0 || m.s.p.legs.hover) continue;
    for (const g of ctx.muds)
      if (Math.hypot(m.x - g.x, m.y - g.y) <= g.rad + m.s.r * 0.5) {
        m.slowT = Math.max(m.slowT, MUD_HOLD);
        break;
      }
  }
  ctx.muds = ctx.muds.filter((g) => (g.life -= ctx.dt) > 0);
}

/** あなうめランチャー: 耐久の割合が相手より低いほど傷が増え（span の差で max 倍）、相手より多い間は low 倍。同じなら 1 倍 */
export function underdogMul(src: Machine, tgt: Machine): number {
  const u = src.s.p.main.underdog;
  const diff = tgt.hp / tgt.s.hp - src.hp / src.s.hp;
  if (diff > 0) return 1 + (u.max - 1) * Math.min(1, diff / u.span);
  return diff < 0 ? u.low : 1;
}

/** にらみ札で、次の溜めにのせる秒数を取り出す（取り出したら 0） */
export function takeGlare(m: Machine): number {
  const g = m.glare ?? 0;
  if (g) m.glare = 0;
  return g;
}
