// AIチップの評価：行動が使えるか・条件が成り立つか・役割ごとに1枚選ぶ（ADR-045〜048）
import type { ActionKey, Chip, ConditionKey, Role } from '@toybot/types';
import { jetClear } from './comet';
import { devList } from './devices';
import { blastShadow } from './geometry';
import { lungeSpec } from './joust';
import { losOK } from './queries';
import { qadd } from './quirks';
import { foe, teamCond } from './team';
import type { Machine } from './state';
import type { World } from './world';

/** 待ち続けられない決まり（rules.stall、ADR-242）が掛かっているか: どのマシンにも傷が入らない時間が続いた */
export const restless = (ctx: World): boolean => !!ctx.stall && elapsed(ctx.t - ctx.hurtAt, ctx.stall.after);

/** 作戦選択と振り返りで同じ判定を使う。使えるときは理由なし。 */
export type ActionBlock = 'equipment' | 'wait' | 'range' | 'sight' | 'slow' | 'limit' | 'terrain' | 'stall' | 'path';

function subBlock(ctx: World, me: Machine, d: number): ActionBlock | undefined {
  const sb = me.s.p.sub;
  if (!sb.range || sb.noAuto) return 'equipment';
  if (!(me.focusRec <= 0 && me.scd <= 0)) return 'wait';
  if (!(d <= sb.range)) return 'range';
  if (!sb.radius && !losOK(ctx, me, foe(ctx, me.i))) return 'sight';
}

/** サブの選択と発射に共通の条件。発射時には旋回後の向きも確かめる。 */
export function canFireSub(ctx: World, me: Machine, d: number): boolean {
  return !subBlock(ctx, me, d);
}

export function actionBlock(ctx: World, me: Machine, act: ActionKey, d: number): ActionBlock | undefined {
  const p = me.s.p;
  // 待ち続けられない決まりが掛かったら、傷が入るまで 隠れる・距離をとる などは選べない
  if (restless(ctx) && ctx.stall!.acts.includes(act)) return 'stall';
  switch (act) {
    case 'guard':
      if (!p.defense.guard) return 'equipment';
      return me.guardCd <= 0 ? undefined : 'wait';
    case 'dodge':
      if (!p.legs.dodgeCd) return 'equipment';
      if (!(me.dodgeCd <= 0)) return 'wait';
      // ほうきぼしロケット（ADR-282）の噴射は、鈍りを振り切る（鈍っていても出せる）。前がふさがっていたら出さない
      if (p.legs.comet) return jetClear(ctx, me) ? undefined : 'path';
      return ctx.slowNoDodge && me.slowT > 0 ? 'slow' : undefined;
    case 'lunge':
      if (!p.main.melee) return 'equipment';
      if (!(me.lungeCd <= 0)) return 'wait';
      return d < 200 ? undefined : 'range';
    case 'focus':
      return me.focusCd <= 0 ? undefined : 'wait';
    case 'place': {
      const dv = p.device;
      if (!dv.act) return 'equipment';
      if (!(me.placeCd <= 0)) return 'wait';
      const n = devList(ctx, dv).filter((o) => o.o === me.i).length;
      return n < dv.max + qadd(me, 'place') ? undefined : 'limit';
    }
    case 'hide':
      return ctx.obs.length ? undefined : 'terrain';
    case 'sub':
      return subBlock(ctx, me, d);
    // 物陰越しの締め：見通しがなくても山なりに撃てる（rules.lob、ADR-144）
    case 'finish':
      if (!p.sub.perChain) return 'equipment';
      if (!(me.focusRec <= 0 && me.scd <= 0)) return 'wait';
      return d <= p.sub.range ? undefined : 'range';
    // 跳び込み：敵が射程外なら届く距離の外からでも跳べる（rules.leap、ADR-144）
    case 'jump':
      if (!me.s.jump) return 'equipment';
      if (!(me.jumpCd <= 0)) return 'wait';
      return d < me.s.jump.dist + 40 || me.farOn ? undefined : 'range';
  }
}

export function usable(ctx: World, me: Machine, act: ActionKey, d: number): boolean {
  return !actionBlock(ctx, me, act, d);
}
/** 自分が置いて、いま場に残っている装置（地雷・砲台・チャフ・磁石ブイ・おとり人形・ぬかるみ） */
const mine = (ctx: World, me: Machine): readonly { x: number; y: number; o: number; rad?: number }[] =>
  me.s.p.device.max ? devList(ctx, me.s.p.device).filter((o) => o.o === me.i) : [];
/** 壁（場外のあるステージでは、ふちの内側の線）から 60 以内にいるか */
const nearWall = (ctx: World, m: Machine, band = 0) => {
  const W = 60 + band + ctx.fall + ctx.edge;
  return m.x < W || m.x > 600 - W || m.y < W || m.y > 600 - W;
};
/** 主武器が届く距離は fireWeapons と同じ。近接の遊び幅は、密着から射程の端までの半分に抑える */
function outOfRange(me: Machine, en: Machine, d: number, band = 0): boolean {
  const w = me.s.p.main;
  if (!w.melee) return d > w.range - band;
  const margin = Math.min(band, Math.max(0, (w.range - me.s.r) / 2));
  return d > w.range + en.s.r - margin;
}
const near = (d: number, band = 0) => (band ? d < 120 + band : d <= 120);
// 1/30 秒を足し重ねた丸め誤差で、指定の時刻より 1 フレーム遅れないようにする
const elapsed = (seconds: number, limit: number) => seconds + 1e-9 >= limit;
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
    // チーム戦の狙いの札は updateRangeConds の前に見る。前回の判定は遊び幅だけに使う
    case 'far':
      return outOfRange(me, en, d, !raw && me.farOn ? ctx.motion.condBand : 0);
    case 'near':
      return near(d, !raw && me.nearOn ? ctx.motion.condBand : 0);
    // 壁際: 壁（場外のあるステージでは、ふちの内側の線）から 60 以内
    case 'wall':
      return me.wallOn ?? nearWall(ctx, me);
    // 敵が壁際（場外のあるステージでは、押し出す好機）
    case 'ewall':
      return nearWall(ctx, en);
    case 'nolos':
      return !losOK(ctx, me, en);
    case 'ewind':
      return threat(ctx, me, en, Infinity);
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
      // もう 1 台の敵については、射程外の時間を記録していない
      return !raw && me.farSince !== undefined && elapsed(ctx.t - me.farSince, ctx.situ.reach) && outOfRange(me, en, d);
    case 'late':
      return elapsed(ctx.t, ctx.situ.late);
    // 自分の置き物・ため撃ちを読む条件（ADR-238）。置く・ためる作戦をつなげて書けるように
    case 'mydev':
      return mine(ctx, me).length > 0;
    case 'edev':
      // 広がる物（ぬかるみ・チャフ）は、その広がりの内にいても「近く」
      return mine(ctx, me).some(
        (o) => Math.hypot(en.x - o.x, en.y - o.y) <= en.s.r + Math.max(ctx.situ.devNear, o.rad ?? 0),
      );
    case 'charged':
      return !!me.subHold && (me.subCharge ?? 0) >= ctx.subCharge.max;
  }
  // チーム向けの条件（分類「チーム」、ADR-201）。1 対 1 ではどれも成り立たない
  return teamCond(ctx, c, me);
}
/**
 * 押している（sign = 1）・押されている（sign = -1）。遊び幅（rules.motion.steady.leadBand）があれば、
 * 一度成り立ったら差がその幅だけ縮むまで成り立ち続ける（境目で作戦が行き来しない。ADR-188）
 */
function lead(ctx: World, me: Machine, en: Machine, sign: 1 | -1, remember = true): boolean {
  const diff = (me.hp / me.s.hp - en.hp / en.s.hp) * sign,
    B = ctx.motion.steady?.leadBand ?? 0,
    key = sign > 0 ? 'aheadOn' : 'behindOn',
    // 0.6 - 0.45 のように割合の差が丸めでわずかに小さくなる場合も境目を含める
    on = diff + Number.EPSILON >= ctx.situ.lead - (me[key] ? B : 0);
  if (B && remember) me[key] = on;
  return on;
}

/** 1対1の振り返り専用。通常は読まない下位の札を見ても、優劣の遊び幅の記憶を更新しない。 */
export function observeCondition(ctx: World, c: ConditionKey, me: Machine, en: Machine, d: number): boolean {
  if (c === 'behind' || c === 'ahead') return lead(ctx, me, en, c === 'behind' ? -1 : 1, false);
  return cond(ctx, c, me, en, d);
}

/** 「敵が溜め中→回避・構える」は、溜めた攻撃が届く直前まで待つ。ほかの札は通常の条件を見る。 */
export function defenseWindow(ctx: World, chip: Chip, me: Machine, en: Machine): boolean | undefined {
  if (chip.if !== 'ewind' || (chip.do !== 'dodge' && chip.do !== 'guard')) return;
  const within = ctx.readThreat.dodgeAt;
  if (threat(ctx, me, en, within, chip.do === 'guard')) return true;
  // 空から落下弾は照準が止まり、着弾する範囲に自分がいるときだけ防御する。
  for (const bo of ctx.bombs) {
    if (!bo.sb.sky || bo.o !== en.i || bo.follow > 0 || bo.t > within) continue;
    if (Math.hypot(me.x - bo.x, me.y - bo.y) > bo.sb.radius + me.s.r) continue;
    if (!ctx.body || !blastShadow(bo.x, bo.y, me.x, me.y, ctx.obs)) return true;
  }
  return false;
}
/**
 * 距離の条件の判定をフレームの頭で1回だけ進める。遊び幅（rules.motion.condBand）があれば、
 * 一度成り立ったら幅の分だけ戻るまで成り立ち続ける（境目で行き来しない。ADR-142）
 */
export function updateRangeConds(ctx: World, me: Machine, d: number, en = foe(ctx, me.i)): void {
  const B = ctx.motion.condBand ?? 0;
  me.farOn = outOfRange(me, en, d, me.farOn ? B : 0);
  me.nearOn = near(d, me.nearOn ? B : 0);
  // 自分の「壁際」も、一度成り立ったら幅の分だけ離れるまで成り立ち続ける（ADR-188）。
  // 「敵が壁際」は撃つ・押す時機に使うので、幅を持たせない
  const WB = ctx.motion.steady?.wallBand;
  if (WB) me.wallOn = nearWall(ctx, me, me.wallOn ? WB : 0);
  // 「敵に届かない時間が続く」（ADR-187）は、移動の遊び幅が残っていても実際に届いたら計り直す
  me.farSince = outOfRange(me, en, d) ? (me.farSince ?? ctx.t) : undefined;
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
    const holds = (e: Machine, dd: number, raw: boolean) =>
      defenseWindow(ctx, c, me, e) ?? cond(ctx, c.if, me, e, dd, raw);
    let by = en,
      ok = holds(en, d, false);
    if (!ok && alt && ctx.teamRule.wary!.includes(c.if)) {
      by = alt;
      ok = holds(alt, Math.hypot(alt.x - me.x, alt.y - me.y), true);
    }
    if (ctx.acts[c.do].role === role && ok && usable(ctx, me, c.do, d)) return [c.do, k, by];
  }
  // 選べるチップがないとき: 既定の行動。待ち続けられない決まりが掛かっていて既定の行動も選べないなら、決まりの then
  const def = ctx.defaultAction[role];
  return [role === 'mv' && def && restless(ctx) && ctx.stall!.acts.includes(def) ? ctx.stall!.then : def, -1, en];
}
export function setRule(ctx: World, me: Machine, role: Role, k: number, act: ActionKey | null) {
  if (k !== me.rule[role] && k >= 0) me.fired[role][k]++;
  me.rule[role] = k;
  me.act[role] = act;
}

/**
 * 読みの時機（rules.readThreat、ADR-172）: 相手の溜めた攻撃が、within 秒以内に自分へ届くか。
 * 溜め中（届くのは溜めの残り）・踏み込み中・跳んでいる間（着地まで）・溜めて撃った弾が飛んでいる間（届くまで）
 */
function threat(ctx: World, me: Machine, en: Machine, within: number, guard = false): boolean {
  // 届くまでの秒: 溜めの残り＋（踏み込みなら踏み込みの長さ、弾なら飛ぶ時間）
  const d = Math.hypot(me.x - en.x, me.y - en.y);
  const fly = (sh?: { spd: number; home?: number }) => (sh && sh.spd ? Math.max(0, d - me.s.r) / sh.spd : 0);
  // 溜めが終わってから弾が場に出るまでの1フレームも対象。飛んでいる別の弾も最後まで見る。
  const act = en.pendingShot || (en.windT > 0 ? en.windAct : null);
  if (act && act !== 'place') {
    const wait = Math.max(0, en.windT);
    const p = en.s.p,
      eta =
        act === 'lunge'
          ? wait + 0.5
          : act === 'missile'
            ? wait + fly(p.sub.sh)
            : act === 'fire'
              ? wait + (p.main.beam ? 0 : fly(p.main.sh))
              : wait + (en.s.jump?.air ?? 0);
    if (eta <= within) return true;
  }
  if (en.lungeT > 0) {
    if (en.lungeT <= within) return true;
    // ランスは踏み込みの途中でも槍先が届く。突く前なら、残りの距離と突進の速さから盾を構える。
    if (guard && en.runX !== undefined && d <= en.s.p.main.range + me.s.r + within * en.s.spd * lungeSpec(en)[0])
      return true;
  }
  if (en.airT > 0 && !en.launched && en.s.jump && en.airT <= within) return true;
  for (const p of ctx.shots) {
    if (p.o !== en.i || !p.tele || (p.dodged && (!p.avoided || p.avoided & (1 << me.i)))) continue;
    // 回避は爆風の外へ出る余裕を取り、盾は砲弾が触れる直前に構える。
    const dd = Math.hypot(me.x - p.x, me.y - p.y) - me.s.r - p.size - (guard ? 0 : p.splash || 0),
      v = Math.hypot(p.vx, p.vy) || 1;
    if (dd / v <= within) return true;
  }
  return false;
}
