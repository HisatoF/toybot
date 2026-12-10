// 向きと背後（rules.facing、ADR-169）
import type { Machine } from './state';
import type { World } from './world';

const DEG = Math.PI / 180;

/** a と b の角度の差（-π〜π） */
function diff(a: number, b: number): number {
  let d = (a - b) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

/** 砲の向きを、狙う所（tx, ty）へ大きさごとの旋回の速さで寄せる。向きの規則がなければ何もしない */
export function turnFace(ctx: World, me: Machine, tx: number, ty: number): void {
  if (!ctx.facing || me.face === undefined) return;
  const want = Math.atan2(ty - me.y, tx - me.x),
    d = diff(want, me.face),
    // 近接主武器の踏み込み（溜めを含む）の間は、車体ごと相手へ向き直る速さで回る（ADR-228）
    lunging = !!me.s.p?.main?.melee && (me.lungeT > 0 || (me.windT > 0 && me.windAct === 'lunge')),
    mk = lunging ? (ctx.facing.lungeTurn ?? 1) : 1,
    step = (me.s.f.turn ?? 360) * mk * DEG * ctx.dt;
  me.face = Math.abs(d) <= step ? want : me.face + Math.sign(d) * step;
}

/**
 * そのパーツで撃てる向きの広さ（度、ADR-211）。パーツの arc があればそれ、なければ rules.facing.arc。
 * 近接主武器の未指定だけは2倍にする（回り込みながら振れるように。接近側自身が縛られる問題への手当て）
 */
export function partArc(ctx: World, part: { arc?: number; melee?: boolean }): number {
  const base = ctx.facing?.arc ?? 180;
  return part.arc ?? (part.melee ? base * 2 : base);
}

/** 狙う所が、そのパーツを撃てる向きの内にあるか（向きの規則がなければいつも撃てる） */
export function facingOK(ctx: World, me: Machine, tx: number, ty: number, arcDeg?: number): boolean {
  if (!ctx.facing || me.face === undefined) return true;
  return Math.abs(diff(Math.atan2(ty - me.y, tx - me.x), me.face)) <= (arcDeg ?? ctx.facing.arc) * DEG;
}

/** 近距離の報酬（ADR-211）: 近くで入った主武器・締めの一発の傷の倍率。それ以外は1 */
export function closeMul(ctx: World, src: Machine, tgt: Machine, kind: string): number {
  const F = ctx.facing;
  if (!F?.closeRange || !F.closeMul || (kind !== 'main' && kind !== 'finish')) return 1;
  return Math.hypot(tgt.x - src.x, tgt.y - src.y) <= F.closeRange ? F.closeMul : 1;
}

/**
 * 当たった向きで変わる傷の倍率と、その印（0 = 正面、1 = 横、2 = 背後）。
 * fx, fy = 傷が来た所（撃った位置・弾の来た向き・爆発の真ん中）。真下からの傷（地雷など）は正面と同じ
 */
export function faceMul(ctx: World, tgt: Machine, fx: number, fy: number): [number, 0 | 1 | 2] {
  const F = ctx.facing;
  if (!F || tgt.face === undefined) return [1, 0];
  const dx = fx - tgt.x,
    dy = fy - tgt.y;
  if (Math.hypot(dx, dy) < tgt.s.r * 0.5) return [1, 0];
  const a = Math.abs(diff(Math.atan2(dy, dx), tgt.face)) / DEG;
  return a > F.backDeg ? [F.back, 2] : a > F.sideDeg ? [F.side, 1] : [1, 0];
}
