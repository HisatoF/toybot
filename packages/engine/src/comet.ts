// ワンオフ機体「スピードレーサー」のそろいのパーツの仕組み（ADR-282）:
// ほうきぼしロケット（足回りの comet）= 回避の代わりに、車体の前へまっすぐ噴射して走り抜ける。通った跡が燃える。
// ふたごニードル（主武器の thread と sh.pair）は、弾の側（combat.ts の spawn・shots.ts）が見る
import { ignite } from './fire';
import { bodyBlocked, walls } from './nav';
import type { Machine } from './state';
import type { World } from './world';

/** 噴射で走り抜けている最中か（曲がれない。引き寄せも鈍りも効かない） */
export function jetting(me: Machine): boolean {
  return (me.jetT ?? 0) > 0;
}

/**
 * 前が空いているか: 車体の前へ room の長さだけ、壁・ふち・動かない障害物に当たらずに走れる。
 * ふさがっているときは噴射しない（壁へ突っ込むだけの噴射で、次の噴射までの待ち時間を使わない）
 */
export function jetClear(ctx: World, me: Machine): boolean {
  const c = me.s.p.legs.comet!;
  if (!c.room || me.head === undefined) return true;
  const lim = me.s.r + ctx.edge + (ctx.fall || 0),
    tx = me.x + Math.cos(me.head) * c.room,
    ty = me.y + Math.sin(me.head) * c.room;
  if (tx < lim || tx > 600 - lim || ty < lim || ty > 600 - lim) return false;
  return me.airT > 0 || !bodyBlocked(me.x, me.y, tx, ty, walls(ctx), me.s.r);
}

/**
 * 噴射を始める（回避のチップ・手の回避から）。向きは今の車体の前（車体の向きのない決まりでは、呼ぶ側が決めた回避の向き）。
 * 出だしの safe 秒だけ当たらない。かかっていた引き寄せと鈍りは、ここで振り切る。始めた所から火を置く
 */
export function startJet(ctx: World, me: Machine): void {
  const c = me.s.p.legs.comet!;
  if (me.head !== undefined) {
    me.dx = Math.cos(me.head);
    me.dy = Math.sin(me.head);
  }
  me.jetT = c.t;
  me.dodgeT = c.safe;
  me.jetX = me.x;
  me.jetY = me.y;
  me.pullT = 0;
  me.slowT = 0;
  ignite(ctx, me.i, me.x, me.y, c.burn, 'legs');
}

/** 噴射の 1 コマの走り: 進む向きと速さ。鈍り（ネット・ねばねば・ぬかるみ）は速さに掛けない */
export function jetStep(ctx: World, me: Machine): [number, number, number] {
  if (me.dodgeT > 0) me.dodgeT -= ctx.dt;
  me.slowT = 0;
  return [me.dx, me.dy, me.s.spd * me.s.p.legs.comet!.v];
}

/**
 * 噴射の 1 コマの終わり（位置を進めたあと）: 通った跡に、gap 進むごとに火を置く。
 * 残り時間が切れたか、壁・ふち・障害物で止まっていたら（stopJet）、噴射を終える
 */
export function jetTick(ctx: World, me: Machine): void {
  if (me.jetT === undefined) return;
  const c = me.s.p.legs.comet!;
  for (;;) {
    const dx = me.x - me.jetX!,
      dy = me.y - me.jetY!,
      d = Math.hypot(dx, dy);
    if (d < c.gap) break;
    me.jetX = me.jetX! + (dx / d) * c.gap;
    me.jetY = me.jetY! + (dy / d) * c.gap;
    ignite(ctx, me.i, me.jetX, me.jetY, c.burn, 'legs');
  }
  // 30分の1秒ずつ引いたときの端数で、噴射が 1 コマ長引かないようにする
  me.jetT = me.jetT <= ctx.dt + 1e-9 ? 0 : me.jetT - ctx.dt;
  if (me.jetT > 0) return;
  me.jetT = me.jetX = me.jetY = undefined;
  me.dodgeT = Math.min(me.dodgeT, 0);
  // 走り抜けて間合いが大きく変わる。噴射のあとは、今の距離で移動を選び直す
  me.mvT = ctx.motion.steady?.mvHold;
}

/** 壁・ふち・障害物に当たって止まった: 噴射はこのコマで終わる（跡の火は jetTick が止まった所まで置く） */
export function stopJet(me: Machine): void {
  me.jetT = 0;
}
