import type { FxEvent } from './fx-event';

/** 1 発の重さの境目。姿勢・光・カメラ・再生の間・効果音で揃える（ADR-251）。 */
export const BIG_HIT = 35;
export const SOLID_HIT = 20;

/** 被撃の輪は受けた 1 発の傷で決める。大きな一撃でも周囲の機体を覆わない。 */
export function hitRadius(damage: number): number {
  return Math.min(43, 16 + damage * 0.7);
}

export type Impact = 'none' | 'guard' | 'light' | 'solid' | 'heavy';

type Hit = Pick<FxEvent, 'f'> & Partial<FxEvent>;

/** 同じ瞬間・同じ相手への散弾だけをまとめる。盾や読みなどの違いは別々に見せる。 */
export function sameHit(a: Hit, b: Hit): boolean {
  if (!a.hit || !b.hit || a.boom || b.boom || a.f !== b.f || a.from !== b.from || a.kind !== b.kind) return false;
  if (a.to !== b.to) return false;
  // 1 対 1 の記録には相手番号がない。着弾点の異なるものは混ぜない。
  if (a.to === undefined && (a.tx !== b.tx || a.ty !== b.ty)) return false;
  return !!a.g === !!b.g && !!a.ar === !!b.ar && !!a.crit === !!b.crit && !!a.rd === !!b.rd && a.fc === b.fc;
}

/** 爆心とそこから届いた個別の命中は別の出来事。爆心そのものでは二重に反応しない。 */
export function impactOf(e: Pick<FxEvent, 'hit' | 'boom' | 'dmg' | 'g'>): Impact {
  if (!e.hit || e.boom || !e.dmg || e.dmg <= 0) return 'none';
  if (e.g) return 'guard';
  return e.dmg >= BIG_HIT ? 'heavy' : e.dmg >= SOLID_HIT ? 'solid' : 'light';
}

/** 観客の跳ねと歓声に同じ強さを使う。盾で受けた音は手前に残す。 */
export function cheerOf(
  e: Partial<Pick<FxEvent, 'finish' | 'read' | 'launch' | 'boom' | 'rad' | 'hit' | 'dmg' | 'g'>>,
): number {
  if (e.finish) return 1;
  if (e.read) return 0.8;
  if (e.launch) return 0.6;
  if (e.boom) return (e.rad ?? 0) >= 24 ? 0.5 : 0;
  if (e.hit && (e.dmg ?? 0) >= SOLID_HIT) return e.g ? 0.25 : 0.55;
  return 0;
}

/** 着弾点から見た攻撃元の方向。爆風は直後に記録された爆心、中心が重なるときは撃った側を使う。 */
export function incoming(
  frame: readonly FxEvent[],
  e: FxEvent,
  radius: number,
  target?: { x: number; y: number },
): number {
  const x = e.tx ?? target?.x ?? 0,
    y = e.ty ?? target?.y ?? 0;
  for (let j = frame.indexOf(e) + 1; j < frame.length; j++) {
    const b = frame[j];
    if (!b.boom || b.kind !== e.kind || b.from !== e.from) continue;
    const dx = b.tx - x,
      dy = b.ty - y,
      d = Math.hypot(dx, dy);
    if (d >= radius * 0.25 && d <= radius + b.rad) return Math.atan2(dy, dx);
    break;
  }
  return Math.atan2((e.sy ?? y) - y, (e.sx ?? x) - x);
}
