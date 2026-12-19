// 車体の向きとバック（rules.drive、ADR-205）: 進みたい向きへ車体を回して前進で走る。バックは短い位置の直しだけで、遅い
import type { Machine } from './state';
import type { World } from './world';

const DEG = Math.PI / 180;

/** 角度を -π〜π に収める */
function wrap(a: number): number {
  a %= 2 * Math.PI;
  return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a;
}

/** 車体の向きを、向けたい角度 want へ 1 フレーム分だけ回す。真後ろのときは side の向きへ回る */
function turnTo(me: Machine, want: number, step: number, side: number): void {
  me.head = turnAngle(me.head!, want, step, side);
}

function turnAngle(head: number, want: number, step: number, side: number): number {
  const d = wrap(want - head);
  return Math.abs(d) <= step ? wrap(want) : wrap(head + (Math.sign(d) || side) * step);
}

/** 回避の進路選びと実際の旋回で同じ角速度を使う。真後ろから 0.25 秒で向き直る（ADR-261）。 */
export function dodgeAngle(head: number, want: number, dt: number, side: number): number {
  return turnAngle(head, want, (Math.PI * dt) / 0.25, side);
}

/**
 * どう動いているか。go = 作戦（または手）の移動、dash = 前へ飛び出す一気の動き（踏み込み・跳躍）、
 * dodge = ブースターの回避旋回、slip = 車体を回さない動き（テレポ・打ち上げなど）、brace = 踏み込み・跳躍の溜め
 */
export type DriveMode = 'go' | 'dash' | 'dodge' | 'slip' | 'brace';

/**
 * 進みたい向き (vx, vy)（長さ 1 以下）に合わせて車体の向きを 1 フレーム進め、速さにかける倍率を返す。
 * 車体の前へ進む間は 1、後ろへ進む間（バック）は rules.drive.back。車体の向きの規則がなければ何もせず 1。
 * (ux, uy) = 相手への向き（溜めの間に向き直る先）
 */
export function drive(
  ctx: World,
  me: Machine,
  vx: number,
  vy: number,
  mode: DriveMode,
  ux: number,
  uy: number,
): number {
  const D = ctx.drive;
  if (!D || me.head === undefined) return 1;
  let step = (me.s.f.turn ?? 360) * D.turn * DEG * ctx.dt;
  // 車輪の足回りは、走る速さ ÷ 旋回半径より速くは向きを変えられない（ADR-229）。重機（L）は履帯で描くので履帯と同じに回れる。
  // 壁に鼻先を付けて止まったときなどに切り返せるよう、速さは少なくとも最高速の 3 割として数える（切り返しの分）
  const WR = ctx.body?.wheelR?.[me.b.legs];
  if (mode !== 'dodge' && WR && me.s.size !== 'L')
    step = Math.min(step, (Math.max(Math.hypot(me.vx, me.vy), me.s.spd * 0.3) / (WR * me.s.r)) * ctx.dt);
  const n = Math.hypot(vx, vy),
    moving = n >= 0.05,
    want = Math.atan2(vy, vx);
  if (mode !== 'go') {
    me.backT = 0;
    me.backSide = undefined;
    // ブースターは左右の噴射で停止中も旋回できる。真後ろの入力でも 0.25 秒で向き直り、残りで走る（ADR-261）。
    if (mode === 'dodge' && moving) me.head = dodgeAngle(me.head, want, ctx.dt, me.dir);
    // 一気の動きは遅くしない。前へ飛び出すときは、車体も進む向きへ回す
    if (mode === 'dash' && moving) turnTo(me, want, step, me.dir);
    if (mode !== 'brace') return 1;
    // 溜めの間は相手へ向き直る。その間のじりじりした動きは、車体から見て後ろならバックの速さ
    // いっきうちランス（ADR-281）の溜めは、その場ですばやく向き直る（そこからまっすぐ突っ込むので。真後ろからでも 0.25 秒）
    if (me.windAct === 'lunge' && me.s.p.main.joust) me.head = dodgeAngle(me.head, Math.atan2(uy, ux), ctx.dt, me.dir);
    else turnTo(me, Math.atan2(uy, ux), step, me.dir);
    return moving ? mulAt(D, Math.abs(wrap(want - me.head)) / DEG) : 1;
  }
  // ほぼ止まっている間は、車体の向きを変えない
  if (!moving) {
    me.backT = 0;
    me.backSide = undefined;
    return 1;
  }
  const d = wrap(want - me.head),
    a = Math.abs(d) / DEG;
  if (a > D.backDeg) {
    // バックの回数と秒数（_back）、そのうち向きを変えずに下がった秒数（_rev）を数えておく（物差し npm run drive が読む。対戦には使わない）
    if (!me.backT) me.tally._backN = (me.tally._backN || 0) + 1;
    me.tally._back = (me.tally._back || 0) + ctx.dt;
    me.backT = (me.backT ?? 0) + ctx.dt;
    if (n < D.nudge && me.backT <= D.hold) {
      // バック: ゆっくり下がる短い直しだけ。向きは変えずに、お尻を進む向きへ合わせて下がる
      turnTo(me, want + Math.PI, step, me.dir);
      me.tally._rev = (me.tally._rev || 0) + ctx.dt;
      return D.back;
    }
    // 強く下がりたい・長く下がるなら、車体を回して前進に移る（回り切るまでの間だけ、バックの速さ）。
    // 回る向きは、回り始めに決めたまま変えない（真後ろの近くで行き来しない）
    me.backSide ??= Math.sign(d) || me.dir;
    me.head = wrap(me.head + me.backSide * step);
    return D.back;
  }
  me.backT = 0;
  me.backSide = undefined;
  turnTo(me, want, step, me.dir);
  return mulAt(D, a);
}

/** 進みたい向きが車体の向きから a 度のときの、速さの倍率（fwdDeg までは 1、backDeg で back） */
function mulAt(D: NonNullable<World['drive']>, a: number): number {
  if (a <= D.fwdDeg) return 1;
  if (a >= D.backDeg) return D.back;
  return 1 - ((1 - D.back) * (a - D.fwdDeg)) / (D.backDeg - D.fwdDeg);
}
