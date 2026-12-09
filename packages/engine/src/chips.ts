// AIチップの評価：行動が使えるか・条件が成り立つか・役割ごとに1枚選ぶ（ADR-045〜048）
import type { ActionKey, ConditionKey, Role } from '@toybot/types';
import { devList } from './devices';
import { losOK } from './queries';
import { qadd } from './quirks';
import { faceMul, facingOK, partArc } from './facing';
import { foe, teamCond } from './team';
import type { Machine } from './state';
import type { World } from './world';

export function usable(ctx: World, me: Machine, act: ActionKey, d: number): boolean {
  const p = me.s.p;
  if (act === 'guard') return !!p.defense.guard && me.guardCd <= 0;
  if (act === 'dodge') return !!p.legs.dodgeCd && me.dodgeCd <= 0 && !(ctx.slowNoDodge && me.slowT > 0);
  if (act === 'lunge') return !!p.main.melee && me.lungeCd <= 0 && d < 200;
  if (act === 'focus') return me.focusCd <= 0;
  const t = me as Machine & { qCd?: number; siegeCd?: number; parryCd?: number; siegeT?: number };
  if (act === 'qturn') return (t.qCd ?? 0) <= 0;
  if (act === 'siege') return (t.siegeCd ?? 0) <= 0 && !(t.siegeT! > 0);
  if (act === 'parry') return (t.parryCd ?? 0) <= 0;
  if (act === 'adapt') return ((t as { adaptCd?: number }).adaptCd ?? 0) <= 0;
  if (act === 'place') {
    const dv = p.device;
    if (!dv.act) return false;
    const n = devList(ctx, dv).filter((o) => o.o === me.i).length;
    return me.placeCd <= 0 && n < dv.max + qadd(me, 'place');
  }
  if (act === 'hide') return ctx.obs.length > 0;
  // サブ武器を撃つ: 撃てる状態（再使用待ちが明け、射程の内。爆弾のほかは見通しも要る）のときだけ
  if (act === 'sub') {
    const sb = p.sub;
    return !!sb.range && !sb.noAuto && me.scd <= 0 && d <= sb.range && (!!sb.radius || losOK(ctx, me, foe(ctx, me.i)));
  }
  // 物陰越しの締め：見通しがなくても山なりに撃てる（rules.lob、ADR-144）
  if (act === 'finish')
    return !!p.sub.perChain && me.scd <= 0 && d <= p.sub.range && (!!ctx.lob || losOK(ctx, me, foe(ctx, me.i)));
  // 跳び込み：敵が射程外なら届く距離の外からでも跳べる（rules.leap、ADR-144）
  if (act === 'jump') return !!me.s.jump && me.jumpCd <= 0 && (d < me.s.jump.dist + 40 || (!!ctx.leap && !!me.farOn));
  return true;
}
/** 壁（場外のあるステージでは、ふちの内側の線）から 60 以内にいるか */
const nearWall = (ctx: World, m: Machine, band = 0) => {
  const W = 60 + band + ctx.fall + ctx.edge;
  return m.x < W || m.x > 600 - W || m.y < W || m.y > 600 - W;
};
/**
 * 条件 c が成り立つか。en = 見る相手、d = その相手までの距離。
 * raw = 狙っている相手ではない敵について見るとき（距離の条件は、覚えてある成り立ちを使わず、その場の距離で決める）
 */
export function cond(ctx: World, c: ConditionKey, me: Machine, en: Machine, d: number, raw = false): boolean {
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
      return raw ? d < 120 : (me.nearOn ?? d < 120);
    // 壁際: 壁（場外のあるステージでは、ふちの内側の線）から 60 以内
    case 'wall':
      return me.wallOn ?? nearWall(ctx, me);
    // 敵が壁際（場外のあるステージでは、押し出す好機）
    case 'ewall':
      return nearWall(ctx, en);
    case 'nolos':
      return !losOK(ctx, me, en);
    case 'ewind':
      return ctx.readThreat ? threat(ctx, me, en, Infinity) : en.windT > 0;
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
    case 'chain3':
      return me.chainN >= 3 && ctx.t - me.lastHit <= 1.5;
    // 場が縮み始めた（ステージの shrink、ADR-167）
    case 'shrink':
      return !!ctx.shrink && !ctx.fall && ctx.t >= ctx.shrink.t;
    // 自分が読み勝った直後（読み勝ちの後の反撃の隙）
    case 'jread':
      return ctx.t - (me.evRead ?? -99) <= ctx.justWindow;
    case 'chain5':
      return me.chainN >= 5 && ctx.t - me.lastHit <= 1.5;
    // 試合の流れを読む条件（ADR-187）: 試合の流れを見て作戦を切り替える（押されたら勝負に出る・押したら守る・届かなければ詰め方を変える）
    case 'behind':
      return lead(ctx, me, en, -1);
    case 'ahead':
      return lead(ctx, me, en, 1);
    case 'noreach':
      return me.farSince !== undefined && ctx.t - me.farSince >= ctx.situ.reach;
    case 'late':
      return ctx.t >= ctx.situ.late;
    // 試し（サイズ専用チップの案）
    case 'eaimed':
      return facingOK(ctx, en, me.x, me.y, partArc(ctx, en.s.p.main)) && en.cd <= 0.4 && d <= (en.s.p.main.range || 0) + 40;
    case 'eback':
      return faceMul(ctx, en, me.x, me.y)[1] >= 1;
    case 'flanked':
      return faceMul(ctx, me, en.x, en.y)[1] >= 1;
    case 'epinzone':
      return nearWall(ctx, en, 40) && !!ctx.push && me.s.weight >= en.s.weight * ctx.push.minRatio;
    case 'esmall':
      return en.s.r < me.s.r;
    case 'ebig':
      return en.s.r > me.s.r;
    case 'eswitch':
      return ctx.t - ((en as Machine & { evSwitch?: number }).evSwitch ?? -99) <= ctx.justWindow;
  }
  // チーム向けの条件（分類「チーム」、ADR-201）。1 対 1 ではどれも成り立たない
  return teamCond(ctx, c, me);
}
/**
 * 押している（sign = 1）・押されている（sign = -1）。遊び幅（rules.motion.steady.leadBand）があれば、
 * 一度成り立ったら差がその幅だけ縮むまで成り立ち続ける（境目で作戦が行き来しない。ADR-188）
 */
function lead(ctx: World, me: Machine, en: Machine, sign: 1 | -1): boolean {
  const diff = (me.hp / me.s.hp - en.hp / en.s.hp) * sign,
    B = ctx.motion.steady?.leadBand ?? 0,
    key = sign > 0 ? 'aheadOn' : 'behindOn',
    on = diff >= ctx.situ.lead - (me[key] ? B : 0);
  if (B) me[key] = on;
  return on;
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
  // 自分の「壁際」も、一度成り立ったら幅の分だけ離れるまで成り立ち続ける（ADR-188）。
  // 「敵が壁際」は撃つ・押す時機に使うので、幅を持たせない
  const WB = ctx.motion.steady?.wallBand;
  if (WB) me.wallOn = nearWall(ctx, me, me.wallOn ? WB : 0);
  // 条件「敵に届かない時間が続く」（ADR-187）のために、射程外になった時刻を覚える
  me.farSince = me.farOn ? (me.farSince ?? ctx.t) : undefined;
}
/**
 * 役割 role のチップを上から見て、最初に使える 1 枚の [行動, 番号, 条件が成り立った相手] を返す（無ければ既定の行動と -1）。
 * alt = チーム戦で自分を狙っているもう 1 台の敵（防御だけ、ADR-207）。rules.team.wary に並ぶ条件は、en で成り立たなくても alt で成り立てば使う
 */
export function pick(
  ctx: World,
  me: Machine,
  en: Machine,
  d: number,
  role: Role,
  alt?: Machine | null,
): [ActionKey | null, number, Machine] {
  const list = me.b.chips[role];
  for (let k = 0; k < list.length; k++) {
    // ハッキング中は一番上のチップが止まる（癖パーツ）
    if (k === 0 && me.hackT) continue;
    const c = list[k];
    // 「敵が溜め中→回避」は、溜めた攻撃が届く直前まで待って出す（早く出すと無敵が届く前に切れる。ADR-172）
    const late = !!ctx.readThreat && c.if === 'ewind' && c.do === 'dodge',
      holds = (e: Machine, dd: number, raw: boolean) =>
        late ? threat(ctx, me, e, ctx.readThreat!.dodgeAt) : cond(ctx, c.if, me, e, dd, raw);
    let by = en,
      ok = holds(en, d, false);
    if (!ok && alt && ctx.teamRule.wary!.includes(c.if)) {
      by = alt;
      ok = holds(alt, Math.hypot(alt.x - me.x, alt.y - me.y), true);
    }
    if (ctx.acts[c.do].role === role && ok && usable(ctx, me, c.do, d)) return [c.do, k, by];
  }
  return [ctx.defaultAction[role], -1, en];
}
export function setRule(ctx: World, me: Machine, role: Role, k: number, act: ActionKey | null) {
  if (k !== me.rule[role] && k >= 0) me.fired[role][k]++;
  if (role === 'mv' && act !== me.act.mv) (me as Machine & { evSwitch?: number }).evSwitch = ctx.t;
  me.rule[role] = k;
  me.act[role] = act;
}

/**
 * 読みの時機（rules.readThreat、ADR-172）: 相手の溜めた攻撃が、within 秒以内に自分へ届くか。
 * 溜め中（届くのは溜めの残り）・踏み込み中・跳んでいる間（着地まで）・溜めて撃った弾が飛んでいる間（届くまで）
 */
function threat(ctx: World, me: Machine, en: Machine, within: number): boolean {
  // 届くまでの秒: 溜めの残り＋（踏み込みなら踏み込みの長さ、弾なら飛ぶ時間）
  const d = Math.hypot(me.x - en.x, me.y - en.y);
  const fly = (sh?: { spd: number; home?: number }) => (sh && sh.spd ? Math.max(0, d - me.s.r) / sh.spd : 0);
  if (en.windT > 0 && en.windAct && en.windAct !== 'place') {
    const p = en.s.p,
      eta =
        en.windAct === 'lunge'
          ? en.windT + 0.5
          : en.windAct === 'missile'
            ? en.windT + fly(p.sub.sh)
            : en.windAct === 'fire'
              ? en.windT + (p.main.beam ? 0 : fly(p.main.sh))
              : en.windT + (en.s.jump?.air ?? 0);
    return eta <= within;
  }
  if (en.lungeT > 0) return en.lungeT <= within;
  if (en.airT > 0 && !en.launched && en.s.jump) return en.airT <= within;
  for (const p of ctx.shots) {
    if (p.o !== en.i || !p.tele || p.dodged) continue;
    const dd = Math.hypot(me.x - p.x, me.y - p.y) - me.s.r - p.size - (p.splash || 0),
      v = Math.hypot(p.vx, p.vy) || 1;
    if (dd / v <= within) return true;
  }
  return false;
}
