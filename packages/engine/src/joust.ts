// ワンオフ機体「ナイト号」のそろいのパーツの仕組み（ADR-277）:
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

/** いっきうちランスを構えている間か（踏み込みの溜めと、突っ込んでいる間。槍先は振れる幅の内で、すばやく相手を追う） */
export function couched(me: Machine): boolean {
  return !!me.s.p.main.joust && (me.lungeT > 0 || (me.windT > 0 && me.windAct === 'lunge'));
}

/**
 * すれ違いの向き: 相手の真ん中ではなく、体がぶつからない分だけ横へずらした所へ向かう（単位の向き）。
 * ずらす側は、いま回り込んでいる側（me.dir）。相手が近すぎてずらしきれないときは、ほぼ真横へ抜ける
 */
export function passDir(me: Machine, en: Machine): [number, number] {
  const dx = en.x - me.x,
    dy = en.y - me.y,
    d = Math.hypot(dx, dy) || 1,
    a = Math.atan2(dy, dx) + me.dir * Math.asin(Math.min(1, (me.s.r + en.s.r + PASS_GAP) / d));
  return [Math.cos(a), Math.sin(a)];
}
/** すれ違うときの、2 台の体のすき間 */
const PASS_GAP = 6;

/**
 * 構えた槍の向き: 狙う所へ向けるが、車体の前から左右 swing 度までしか振れない。
 * その外へ出た相手には槍先が向かないので、届かない（横へ速く動けばかわせる）
 */
export function lanceAim(me: Machine, tx: number, ty: number): number {
  const lim = (me.s.p.main.joust!.swing * Math.PI) / 180,
    head = me.head ?? 0;
  let off = (Math.atan2(ty - me.y, tx - me.x) - head) % (2 * Math.PI);
  if (off > Math.PI) off -= 2 * Math.PI;
  if (off < -Math.PI) off += 2 * Math.PI;
  return head + Math.max(-lim, Math.min(lim, off));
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
