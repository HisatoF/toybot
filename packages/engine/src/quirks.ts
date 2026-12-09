// 追加オプションの癖（ADR-119・120）とエンチャントで足した・強めた癖（ADR-131）。きっかけ×効き目の倍率を、効いている癖ごとに掛け合わせる。
// 癖を持たないマシンでは何もしない（今までと同じ結果・同じ乱数の順）
// 枠の癖を並べる順: 追加オプションの枠の順、そのあとエンチャントだけの枠
import type { Build, GameData, Quirk, QuirkCombo, QuirkEff, Slot } from '@toybot/types';
import type { Machine } from './state';
import { foe } from './team';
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
  // 特殊チップ（1枚だけ付ける切り札）の主と副も、同じ仕組みの効き目として並べる。出力は使わない
  const sp = specialOf(data, b),
    sub = specialSubOf(data, b);
  if (sp) out.push(sp);
  if (sub) out.push(sub);
  return out;
}

/** 構成に付いた特殊チップの主の効き目を、癖と同じ形で返す（付けていなければ undefined） */
export function specialOf(data: GameData, b: Build): Quirk | undefined {
  const sp = b.special !== undefined ? data.specials?.[b.special] : undefined;
  // サイズの技（ADR-216）は癖の仕組みでは効かせない（tech.ts が受け持つ）
  return sp && !sp.tech ? { ...sp, o: 0 } : undefined;
}

/**
 * 副の効き目: 主とは別の特殊チップの効き目が、自分のきっかけで、弱く（rules.specialSub 倍）効く。
 * 倍率は 1 からの差を縮め（1.35 倍 → 1.105 倍、0.65 倍 → 0.895 倍）、回復は量を縮める。副がない・主と同じ・決まりがないなら undefined
 */
export function specialSubOf(data: GameData, b: Pick<Build, 'special' | 'specialSub'>): Quirk | undefined {
  const k = data.rules.specialSub ?? 0;
  if (b.special === undefined || b.specialSub === undefined || b.specialSub === b.special || !(k > 0)) return undefined;
  const sp = data.specials?.[b.specialSub];
  // サイズの技は副にならず、副も付かない（ADR-216）
  if (sp?.tech || data.specials?.[b.special]?.tech) return undefined;
  return sp && { ...sp, v: sp.eff === 'heal' ? sp.v * k : 1 + (sp.v - 1) * k, o: 0 };
}

/** 試合の後半（きっかけ late）が始まる時刻（秒） */
export const LATE_SEC = 20;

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
    case 'halfOnce':
      return t - (me.evHalf ?? -99) <= dur;
    case 'late':
      return t >= LATE_SEC;
    // 耐久の割合で負けている間（境目で付いたり消えたりしないよう、5 ポイントの差から）
    case 'behind':
      return me.hp / me.s.hp < en.hp / en.s.hp - 0.05;
  }
}

/** 効き目 eff の倍率（効いている癖の v を掛け合わせる。癖がなければ 1） */
export function qmul(ctx: World, me: Machine, eff: QuirkEff): number {
  if (!me.q) return 1;
  const en = foe(ctx, me.i);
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
 * 特殊チップが効き始めた・効き終わったフレームに出来事を残す（画面の合図と、効いている間の演出に使う）。
 * - 効き始め: { special: 鍵, dur }。名前の合図を出さない分（3 秒以内の付き直し）には quiet の印
 * - 効き終わり: { spEnd: 鍵 }。画面は「効き始め〜効き終わり」の間を効果中として描く
 * hisato:「特殊チップ効果中はエフェクトなどが出るとよさそう。」
 */
export function tickSpecials(ctx: World): void {
  for (const me of ctx.M) {
    if (ctx.team && me.hp <= 0) continue;
    let fresh = false;
    if (me.reads > (me.readsSeen ?? 0)) {
      me.readsSeen = me.reads;
      me.evRead = ctx.t;
      fresh = true;
      counterHit(ctx, me);
    }
    const sp = me.sp;
    if (!sp) continue;
    const en = foe(ctx, me.i);
    // 主と副を、それぞれ自分のきっかけで世話する（効き始めの回復と、画面の合図）
    for (const [k, x] of [sp, sp.sub].entries()) {
      if (!x) continue;
      const st = (me.spSt ??= [{}, {}])[k];
      const on = active(ctx, me, en, x.q);
      const began = on && (!st.on || (fresh && x.q.when === 'read'));
      // 効き目 heal: 効き始めた瞬間に、耐久が上限の v 倍回復する。主・副それぞれ試合に1回
      let heal = 0;
      if (began && x.q.eff === 'heal' && !st.healed && me.hp > 0) {
        heal = Math.min(me.s.hp * x.q.v, me.s.hp - me.hp);
        me.hp += heal;
        st.healed = true;
      }
      if (ctx.rec) {
        // 名前の合図は、効き始めに出す（付いたり消えたりするきっかけで出しすぎないよう、3 秒はあける）。副には sub の印
        const pop = began && ctx.t - (st.evT ?? -99) >= 3;
        if (pop) st.evT = ctx.t;
        // 効いている間の演出のために、効き始め（合図なしなら quiet）と効き終わりは必ず残す
        if (pop || (on && !st.on))
          ctx.E.push({
            f: ctx.fi,
            from: me.i,
            special: x.key,
            dur: Math.round((x.q.dur ?? 0) / ctx.dt),
            ...(k ? { sub: true } : {}),
            ...(heal > 0 ? { heal: Math.round(heal) } : {}),
            ...(pop ? {} : { quiet: true }),
          });
        if (!on && st.on) ctx.E.push({ f: ctx.fi, from: me.i, spEnd: x.key, ...(k ? { sub: true } : {}) });
      }
      st.on = on;
    }
  }
}

/** 読み勝ちの後の反撃の隙（rules.counter）: 読み勝った側はすぐ撃ち返せ、読まれた側は少しのあいだ撃てない */
function counterHit(ctx: World, me: Machine): void {
  const c = ctx.counter;
  if (!c) return;
  if (c.reset) {
    me.cd = me.scd = me.lungeCd = 0;
    if (ctx.rec) ctx.E.push({ f: ctx.fi, from: me.i, counter: true, tx: me.x, ty: me.y });
  }
  const en = foe(ctx, me.i);
  if (c.stagger) en.focusRec = Math.max(en.focusRec, c.stagger);
}
