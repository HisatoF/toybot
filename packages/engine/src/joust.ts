// ワンオフ機体「ホップナイト」のそろいのパーツの仕組み（ADR-281）:
// いっきうちランス（助走で強くなる槍）・ギャロップホイール（踏み込みが長い足）・もんしょうシールド（突っ込む間だけ前を守る盾）
import { guardCovers } from './facing';
import type { Machine } from './state';
import type { World } from './world';

/** 踏み込みの速さ（走る速さの倍）と、次に踏み込めるまで（秒）。ギャロップホイールは速く踏み込めて、すぐまた出せる */
export function lungeSpec(me: Machine): [number, number] {
  const g = me.s.p.legs.gallop;
  return g ? [g.v, g.cd] : [2.5, 3.5];
}

/** いっきうちランスで突っ込んでいる最中か（曲がれない・相手の横を走り抜ける） */
export function tilting(me: Machine): boolean {
  return me.lungeT > 0 && !!me.s.p.main.joust;
}

/** いっきうちランスを構えている間か（踏み込みの溜めと、突っ込んでいる間）。槍の向きは溜めの間に決め、突っ込む間は変えない */
export function couched(me: Machine): boolean {
  return !!me.s.p.main.joust && (me.lungeT > 0 || (me.windT > 0 && me.windAct === 'lunge'));
}

/** すれ違う時に、相手がいるはずの所: 突っ込む間は曲がれないので、相手の今の動きのぶんだけ先を見る（弾の先読みと同じ rules.lead） */
function passPoint(ctx: World, me: Machine, en: Machine): [number, number] {
  const T = (Math.hypot(en.x - me.x, en.y - me.y) / (me.s.spd * lungeSpec(me)[0])) * (ctx.lead ?? 0);
  return [en.x + en.vx * T - me.x, en.y + en.vy * T - me.y];
}

/** すれ違う時の、相手の真ん中までの横のずれ（2 台の体がぶつからない分） */
const passGap = (me: Machine, en: Machine) => me.s.r + en.s.r + PASS_GAP;
/** すれ違うときの、2 台の体のすき間 */
const PASS_GAP = 6;

/**
 * すれ違いの向き: 相手の真ん中ではなく、体がぶつからない分だけ横へずらした所へ向かう（単位の向き）。
 * ずらす側は、いま回り込んでいる側（me.dir）。相手が近すぎてずらしきれないときは、ほぼ真横へ抜ける
 */
export function passDir(ctx: World, me: Machine, en: Machine): [number, number] {
  const [dx, dy] = passPoint(ctx, me, en),
    a = Math.atan2(dy, dx) + me.dir * Math.asin(Math.min(1, passGap(me, en) / (Math.hypot(dx, dy) || 1)));
  return [Math.cos(a), Math.sin(a)];
}

/**
 * 構える槍の向き: すれ違う向き（passDir）から、相手のいる側へ傾ける。傾きは、すれ違いざまに槍先が相手の真ん中へ届く角度
 * （車体の前から左右 swing 度まで）。溜めの間にここへ向け、突っ込み始めたら車体も槍も向きを変えない。
 * 突っ込む間に相手が向きを変えて槍の線から出れば、届かない
 */
export function couchAim(ctx: World, me: Machine, en: Machine): number {
  const j = me.s.p.main.joust!,
    [px, py] = passDir(ctx, me, en),
    lim = (j.swing * Math.PI) / 180,
    tilt = Math.min(lim, Math.asin(Math.min(1, passGap(me, en) / me.s.p.main.range))),
    head = me.head ?? 0;
  let off = (Math.atan2(py, px) - me.dir * tilt - head) % (2 * Math.PI);
  if (off > Math.PI) off -= 2 * Math.PI;
  if (off < -Math.PI) off += 2 * Math.PI;
  return head + Math.max(-lim, Math.min(lim, off));
}

/**
 * 突っ込みの突きが押す向き: 突っ込んでいる向き（車体の前）。走り抜ける勢いのまま、相手を前へ押し出す
 * （槍は斜め横へ構えているので、相手のいる向きへ押すと横へそらすだけになる）。
 * 突っ込みの外の一撃は null（ふつうの近接と同じく、相手のいる向きへ押す）
 */
export function chargeDir(src: Machine, kind: string): [number, number] | null {
  return kind === 'main' && tilting(src) && src.head !== undefined ? [Math.cos(src.head), Math.sin(src.head)] : null;
}

/** 踏み込みの終わり: 時間が切れた時と、槍の突っ込みが壁・ふち・障害物に当たって止まった時 */
export function endLunge(ctx: World, me: Machine): void {
  me.lungeT = 0;
  me.evAtk = ctx.t;
  me.lungeEnd = ctx.t;
  me.runX = undefined;
}

/** 踏み込みを始めた所を覚える（助走の長さは、ここから突いた所までの距離） */
export function markRun(me: Machine): void {
  if (!me.s.p.main.joust) return;
  me.runX = me.x;
  me.runY = me.y;
}

/**
 * 助走の倍率: 踏み込みで走った距離が span 以上で max 倍、走らずに当てると low 倍（間は直線）。
 * 数えるのは、踏み込みの途中で届いた一撃だけ（踏み込まずに当てた一撃は、走らずに当てた扱い）。
 * parried = 構えた盾にはじかれた。助走は無駄になり（low 倍）、立て直しに時間がかかる（joustMiss）
 */
export function joustMul(me: Machine, parried: boolean): number {
  const j = me.s.p.main.joust!;
  // 踏み込みの途中の一撃だけ助走を数える（踏み込みが終わると runX は消える）
  const run = me.lungeT > 0 && me.runX !== undefined ? Math.hypot(me.x - me.runX, me.y - me.runY!) : 0;
  me.runX = undefined;
  if (parried) {
    joustMiss(me);
    return j.low;
  }
  return j.low + (j.max - j.low) * Math.min(1, run / j.span);
}

/** はじかれる: 相手が盾を構えていて、槍がその盾の守る向き（相手の車体の前）から当たった */
export function lanceParried(ctx: World, me: Machine, en: Machine): boolean {
  return !!me.s.p.main.joust && en.guard && !!en.s.p.defense.guard && guardCovers(ctx, en, me.x, me.y);
}

/**
 * 読まれた槍の立て直し: 回避でよけられたか、構えた盾にはじかれた踏み込みのあとは、
 * 次の踏み込みまでが miss 秒にのびる（足回りで短くなっていても、ここまで戻る）。ただの空振りではのびない
 */
export function joustMiss(me: Machine): void {
  const j = me.s.p.main.joust;
  if (j) me.lungeCd = Math.max(me.lungeCd, j.miss);
}

/**
 * もんしょうシールド: 踏み込みの溜めと踏み込みの間、車体の前から来る傷の倍率。それ以外の間と、横・後ろからの傷は 1
 */
export function tiltMul(ctx: World, tgt: Machine, fx: number, fy: number): number {
  const k = tgt.s.p.defense.tilt;
  if (!k) return 1;
  const charging = tgt.lungeT > 0 || (tgt.windT > 0 && tgt.windAct === 'lunge');
  return charging && guardCovers(ctx, tgt, fx, fy) ? k : 1;
}
