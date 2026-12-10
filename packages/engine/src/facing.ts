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
    step = (me.s.f.turn ?? 360) * DEG * ctx.dt;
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

/** 狙う所が、そのパーツを撃てる向きの内にあるか（向きの規則がなければいつも撃てる）。base = 向きの元（なければ砲の向き） */
export function facingOK(
  ctx: World,
  me: Machine,
  tx: number,
  ty: number,
  arcDeg?: number,
  base: number | undefined = me.face,
): boolean {
  if (!ctx.facing || base === undefined) return true;
  return Math.abs(diff(Math.atan2(ty - me.y, tx - me.x), base)) <= (arcDeg ?? ctx.facing.arc) * DEG;
}

/**
 * サブ武器（背負い物）の向き（ADR-229）: 回転台があればその向き、なければ車体に固定なので車体の向き。
 * 決まりがなければ腕（砲）の向き（ADR-211 のまま）
 */
export function subAng(ctx: World, me: Machine): number | undefined {
  if (me.sface !== undefined) return me.sface;
  return ctx.body && me.head !== undefined ? me.head : me.face;
}

/** 背負い物の回転台（ADR-229）を、狙う所へ腕と同じ旋回の速さで寄せる。回転台がなければ何もしない */
export function turnSub(ctx: World, me: Machine, tx: number, ty: number): void {
  if (me.sface === undefined) return;
  const want = Math.atan2(ty - me.y, tx - me.x),
    d = diff(want, me.sface),
    step = (me.s.f.turn ?? 360) * DEG * ctx.dt;
  me.sface = Math.abs(d) <= step ? want : me.sface + Math.sign(d) * step;
}

/** 近距離の報酬（ADR-211）: 近くで入った主武器・締めの一発の傷の倍率。それ以外は1 */
export function closeMul(ctx: World, src: Machine, tgt: Machine, kind: string): number {
  const F = ctx.facing;
  if (!F?.closeRange || !F.closeMul || (kind !== 'main' && kind !== 'finish')) return 1;
  return Math.hypot(tgt.x - src.x, tgt.y - src.y) <= F.closeRange ? F.closeMul : 1;
}

/**
 * 横・背後を決める向き。物としての本来の動き（ADR-229）があれば車体の向き（砲がどこを向いていても、車体のお尻が背後）、
 * なければ砲の向き（ADR-169 のまま）。どちらもなければ undefined
 */
export function backAng(ctx: World, m: Machine): number | undefined {
  return ctx.body && m.head !== undefined ? m.head : m.face;
}

/**
 * 盾（構え）が、fx, fy から来た傷を守れるか（ADR-229）。盾は車体の前に付いていて、前から guardDeg 度の内だけ守る。
 * 真下・体の中からの傷（地雷・足元の爆発）は守れる側に数える。決まりがなければいつも守る
 */
export function guardCovers(ctx: World, tgt: Machine, fx: number, fy: number): boolean {
  const B = ctx.body;
  if (!B || tgt.head === undefined) return true;
  const dx = fx - tgt.x,
    dy = fy - tgt.y;
  if (Math.hypot(dx, dy) < tgt.s.r * 0.5) return true;
  return Math.abs(diff(Math.atan2(dy, dx), tgt.head)) <= B.guardDeg * DEG;
}

/**
 * 当たった向きで変わる傷の倍率と、その印（0 = 正面、1 = 横、2 = 背後）。向きは backAng（ADR-229 では車体）。
 * fx, fy = 傷が来た所（撃った位置・弾の来た向き・爆発の真ん中）。真下からの傷（地雷など）は正面と同じ
 */
export function faceMul(ctx: World, tgt: Machine, fx: number, fy: number): [number, 0 | 1 | 2] {
  const F = ctx.facing;
  const base = backAng(ctx, tgt);
  if (!F || base === undefined) return [1, 0];
  const dx = fx - tgt.x,
    dy = fy - tgt.y;
  if (Math.hypot(dx, dy) < tgt.s.r * 0.5) return [1, 0];
  const a = Math.abs(diff(Math.atan2(dy, dx), base)) / DEG;
  return a > F.backDeg ? [F.back, 2] : a > F.sideDeg ? [F.side, 1] : [1, 0];
}
