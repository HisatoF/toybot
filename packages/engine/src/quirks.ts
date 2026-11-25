// 追加オプションの癖（ADR-119・120）。きっかけ×効き目の倍率を、効いている癖ごとに掛け合わせる。
// 癖を持たないマシンでは何もしない（今までと同じ結果・同じ乱数の順）
import type { Build, GameData, Quirk, QuirkCombo, QuirkEff } from '@toybot/types';
import type { Machine } from './state';
import type { World } from './world';

/** 同じパーツに揃った化ける組（なければ undefined） */
export function comboOf(data: GameData, list: readonly string[]): QuirkCombo | undefined {
  if (list.length < 2) return undefined;
  return data.quirkCombos?.find((c) => list.includes(c.a) && list.includes(c.b));
}

/** 効き目を倍にする（倍率は 1 からの差を倍に、受ける傷は 2 乗、足し算は 2 倍） */
const amp = (q: Quirk): Quirk => ({ ...q, v: q.eff === 'place' ? q.v * 2 : q.v >= 1 ? 1 + (q.v - 1) * 2 : q.v * q.v });

/** 構成に付いた癖を全部並べる（枠の順）。化ける組が揃ったパーツの癖は効き目が倍 */
export function quirkList(data: GameData, b: Build): Quirk[] {
  const out: Quirk[] = [];
  for (const list of Object.values(b.opts ?? {})) {
    if (!list) continue;
    const combo = comboOf(data, list);
    for (const k of list) {
      const q = data.quirks?.[k];
      if (q) out.push(combo && (k === combo.a || k === combo.b) ? amp(q) : q);
    }
  }
  return out;
}

/** その癖が今効いているか */
function active(ctx: World, me: Machine, en: Machine, q: Quirk): boolean {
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
