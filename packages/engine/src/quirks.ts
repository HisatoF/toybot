// 追加オプションの癖（ADR-119・120）とエンチャントで足した・強めた癖（ADR-131）。きっかけ×効き目の倍率を、効いている癖ごとに掛け合わせる。
// 癖を持たないマシンでは何もしない（今までと同じ結果・同じ乱数の順）
// 枠の癖を並べる順: 追加オプションの枠の順、そのあとエンチャントだけの枠
import type { Build, GameData, Quirk, QuirkCombo, QuirkEff, Slot } from '@toybot/types';
import type { Machine } from './state';
import type { World } from './world';

/** 同じパーツに揃った化ける組（なければ undefined） */
export function comboOf(data: GameData, list: readonly string[]): QuirkCombo | undefined {
  if (list.length < 2) return undefined;
  return data.quirkCombos?.find((c) => list.includes(c.a) && list.includes(c.b));
}

/** 効き目を倍にする（倍率は 1 からの差を倍に、受ける傷は 2 乗、足し算は 2 倍） */
const amp = (q: Quirk): Quirk => ({ ...q, v: q.eff === 'place' ? q.v * 2 : q.v >= 1 ? 1 + (q.v - 1) * 2 : q.v * q.v });

/** 癖の強化（ADR-131）: 効き目の 1 からの差を f 倍（受ける傷は f 乗、置ける数は f 倍を丸める） */
const plus = (q: Quirk, f: number): Quirk => ({
  ...q,
  v: q.eff === 'place' ? Math.round(q.v * f) : q.v >= 1 ? 1 + (q.v - 1) * f : q.v ** f,
});

/** 枠に付いた癖（追加オプション＋エンチャントで足した癖） */
function slotQuirks(b: Build, s: Slot): string[] {
  const added = (b.ench?.[s] ?? []).flatMap((e) => (e.k === 'quirk' ? [e.q] : []));
  return [...(b.opts?.[s] ?? []), ...added];
}

/**
 * 構成に付いた癖を全部並べる（枠の順）。化ける組が揃ったパーツの癖は効き目が倍。
 * エンチャントの「癖の強化」が付いた癖はさらに rules.ench.plus 倍（ADR-131）
 */
export function quirkList(data: GameData, b: Build): Quirk[] {
  const out: Quirk[] = [];
  const slots = [...Object.keys(b.opts ?? {}), ...Object.keys(b.ench ?? {})] as Slot[];
  for (const s of slots.filter((x, i) => slots.indexOf(x) === i)) {
    const list = slotQuirks(b, s);
    const combo = comboOf(data, list);
    const plused = (b.ench?.[s] ?? []).flatMap((e) => (e.k === 'plus' ? [e.q] : []));
    for (const k of list) {
      const q = data.quirks?.[k];
      if (!q) continue;
      const c = combo && (k === combo.a || k === combo.b) ? amp(q) : q;
      out.push(plused.includes(k) ? plus(c, data.rules.ench?.plus ?? 1.5) : c);
    }
  }
  // 特殊チップ（1枚だけ付ける切り札）も、同じ仕組みの効き目として並べる。出力は使わない
  const sp = specialOf(data, b);
  if (sp) out.push(sp);
  return out;
}

/** 構成に付いた特殊チップを、癖と同じ形で返す（付けていなければ undefined） */
export function specialOf(data: GameData, b: Build): Quirk | undefined {
  const sp = b.special !== undefined ? data.specials?.[b.special] : undefined;
  return sp && { ...sp, o: 0 };
}

/** その癖（特殊チップ）が今効いているか */
export function active(ctx: World, me: Machine, en: Machine, q: Quirk): boolean {
  const t = ctx.t,
    dur = q.dur ?? 1.5;
  switch (q.when) {
    case 'always':
      return true;
    case 'hurt':
      return t - (me.evHurt ?? -99) <= dur;
    case 'dodge':
      return t - me.evDodge <= dur;
    case 'guarded':
      return t - (me.evGuarded ?? -99) <= dur;
    case 'chain':
      return me.chainN >= 3 && t - me.lastHit <= 1.5;
    case 'low':
      return me.hp <= me.s.hp * 0.3;
    case 'eair':
      return en.airT > 0;
    case 'eslow':
      return en.slowT > 0;
    case 'ewind':
      return en.windT > 0;
    // 特殊チップのきっかけ: その時から dur 秒だけ
    case 'lowOnce':
      return t - (me.evLow ?? -99) <= dur;
    case 'start':
      return t <= dur;
    case 'read':
      return t - (me.evRead ?? -99) <= dur;
  }
}

/** 効き目 eff の倍率（効いている癖の v を掛け合わせる。癖がなければ 1） */
export function qmul(ctx: World, me: Machine, eff: QuirkEff): number {
  if (!me.q) return 1;
  const en = ctx.M[1 - me.i];
  let k = 1;
  for (const q of me.q) if (q.eff === eff && active(ctx, me, en, q)) k *= q.v;
  return k;
}

/** 効き目 eff の足し算（置ける数など） */
export function qadd(me: Machine, eff: QuirkEff): number {
  let n = 0;
  for (const q of me.q ?? []) if (q.eff === eff && q.when === 'always') n += q.v;
  return n;
}

/**
 * 毎フレームの世話: 読み勝ちの時刻を覚え（読み勝ちの見返り rules.crit.read と、特殊チップ「読みの波」のきっかけ）、
 * 特殊チップが効き始めたフレームに出来事を残す（画面の合図に使う）
 */
export function tickSpecials(ctx: World): void {
  for (const me of ctx.M) {
    let fresh = false;
    if (me.reads > (me.readsSeen ?? 0)) {
      me.readsSeen = me.reads;
      me.evRead = ctx.t;
      fresh = true;
    }
    const sp = me.sp;
    if (!sp) continue;
    const on = active(ctx, me, ctx.M[1 - me.i], sp.q);
    if (ctx.rec && on && (!me.spOn || (fresh && sp.q.when === 'read')))
      ctx.E.push({ f: ctx.fi, from: me.i, special: sp.key, dur: Math.round((sp.q.dur ?? 0) / ctx.dt) });
    me.spOn = on;
  }
}
