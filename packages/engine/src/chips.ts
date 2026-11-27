// AIチップの評価：行動が使えるか・条件が成り立つか・役割ごとに1枚選ぶ（ADR-045〜048）
import type { ActionKey, ConditionKey, Role } from '@toybot/types';
import { devList } from './devices';
import { losOK } from './queries';
import { qadd } from './quirks';
import type { Machine } from './state';
import type { World } from './world';

export function usable(ctx: World, me: Machine, act: ActionKey, d: number): boolean {
  const p = me.s.p;
  if (act === 'guard') return !!p.defense.guard && me.guardCd <= 0;
  if (act === 'dodge') return !!p.legs.dodgeCd && me.dodgeCd <= 0 && !(ctx.slowNoDodge && me.slowT > 0);
  if (act === 'lunge') return !!p.main.melee && me.lungeCd <= 0 && d < 200;
  if (act === 'focus') return me.focusCd <= 0;
  if (act === 'place') {
    const dv = p.device;
    if (!dv.act) return false;
    const n = devList(ctx, dv).filter((o) => o.o === me.i).length;
    return me.placeCd <= 0 && n < dv.max + qadd(me, 'place');
  }
  if (act === 'hide') return ctx.obs.length > 0;
  // 鍵を取りに行く: ぜんまいの鍵が場に落ちている間だけ
  if (act === 'grab') return ctx.item.on;
  // サブ武器を撃つ: 撃てる状態（再使用待ちが明け、射程の内。爆弾のほかは見通しも要る）のときだけ
  if (act === 'sub') {
    const sb = p.sub;
    return !!sb.range && !sb.noAuto && me.scd <= 0 && d <= sb.range && (!!sb.radius || losOK(ctx, me, ctx.M[1 - me.i]));
  }
  // 物陰越しの締め：見通しがなくても山なりに撃てる（rules.lob、ADR-144）
  if (act === 'finish')
    return !!p.sub.perChain && me.scd <= 0 && d <= p.sub.range && (!!ctx.lob || losOK(ctx, me, ctx.M[1 - me.i]));
  // 跳び込み：敵が射程外なら届く距離の外からでも跳べる（rules.leap、ADR-144）
  if (act === 'jump') return !!me.s.jump && me.jumpCd <= 0 && (d < me.s.jump.dist + 40 || (!!ctx.leap && !!me.farOn));
  return true;
}
/** 壁（場外のあるステージでは、ふちの内側の線）から 60 以内にいるか */
const nearWall = (ctx: World, m: Machine) => {
  const W = 60 + ctx.fall;
  return m.x < W || m.x > 600 - W || m.y < W || m.y > 600 - W;
};
export function cond(ctx: World, c: ConditionKey, me: Machine, en: Machine, d: number): boolean {
  switch (c) {
    case 'always':
      return true;
    case 'hp50':
      return me.hp / me.s.hp <= 0.5;
    case 'hp30':
      return me.hp / me.s.hp <= 0.3;
    case 'ehp50':
      return en.hp / en.s.hp <= 0.5;
    case 'eguard':
      return en.guard;
    case 'emelee':
      return !!en.s.p.main.melee;
    case 'far':
      return me.farOn ?? d > me.s.p.main.range;
    case 'near':
      return me.nearOn ?? d < 120;
    // 壁際: 壁（場外のあるステージでは、ふちの内側の線）から 60 以内
    case 'wall':
      return nearWall(ctx, me);
    // 敵が壁際（場外のあるステージでは、押し出す好機）
    case 'ewall':
      return nearWall(ctx, en);
    case 'nolos':
      return !losOK(ctx, me, en);
    case 'ewind':
      return en.windT > 0;
    case 'ejustdodge':
      return ctx.t - en.evDodge <= ctx.justWindow;
    case 'ejustatk':
      return ctx.t - en.evAtk <= ctx.justWindow;
    case 'ejustguard':
      return ctx.t - en.evGuard <= ctx.justWindow;
    case 'eslow':
      return en.slowT > 0;
    case 'epulled':
      return ctx.t - en.evPulled <= ctx.justWindow;
    case 'eair':
      return en.airT > 0;
    // ぜんまいの鍵が場に落ちている（後半の出来事）
    case 'key':
      return ctx.item.on;
    case 'chain3':
      return me.chainN >= 3 && ctx.t - me.lastHit <= 1.5;
    case 'chain5':
      return me.chainN >= 5 && ctx.t - me.lastHit <= 1.5;
  }
  return false;
}
/**
 * 距離の条件の判定をフレームの頭で1回だけ進める。遊び幅（rules.motion.condBand）があれば、
 * 一度成り立ったら幅の分だけ戻るまで成り立ち続ける（境目で行き来しない。ADR-142）
 */
export function updateRangeConds(ctx: World, me: Machine, d: number): void {
  const B = ctx.motion.condBand ?? 0,
    R = me.s.p.main.range;
  me.farOn = me.farOn && B ? d > R - B : d > R;
  me.nearOn = me.nearOn && B ? d < 120 + B : d < 120;
}
export function pick(ctx: World, me: Machine, en: Machine, d: number, role: Role): [ActionKey | null, number] {
  const list = me.b.chips[role];
  for (let k = 0; k < list.length; k++) {
    // ハッキング中は一番上のチップが止まる（癖パーツ）
    if (k === 0 && me.hackT) continue;
    const c = list[k];
    if (ctx.acts[c.do].role === role && cond(ctx, c.if, me, en, d) && usable(ctx, me, c.do, d)) return [c.do, k];
  }
  return [ctx.defaultAction[role], -1];
}
export function setRule(ctx: World, me: Machine, role: Role, k: number, act: ActionKey | null) {
  if (k !== me.rule[role] && k >= 0) me.fired[role][k]++;
  me.rule[role] = k;
  me.act[role] = act;
}
