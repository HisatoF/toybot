/**
 * 特殊チップが「効いている間」を、記録の出来事から引く。
 * エンジンは効き始め（special）と効き終わり（spEnd）を残すので、その間を効果中として返す。
 * 記録と再生位置だけから決まる（状態を持たない）ので、巻き戻し・スローでも同じ答えになる。
 * 主（1 枚目の効き目）と副（もう 1 つの効き目。出来事に sub の印）を別々に見る。
 */
interface Ev {
  f: number;
  from?: number;
  special?: unknown;
  spEnd?: unknown;
  sub?: unknown;
}
/** 効いている区間 [始まり, 終わり（このフレームは含まない）, 鍵] */
type Span = [number, number, string];
/** いま効いている特殊チップ（鍵）。効いていなければ undefined */
export interface SpecialNow {
  main?: string;
  sub?: string;
}

/** 出来事の並びごとに 1 回だけ作る表: spans[陣営][0 = 主, 1 = 副] */
const cache = new WeakMap<object, Span[][][]>();

function spansOf(events: readonly Ev[]): Span[][][] {
  let all = cache.get(events);
  if (all) return all;
  all = [
    [[], []],
    [[], []],
  ];
  for (const e of events) {
    if (e.from !== 0 && e.from !== 1) continue;
    const list = all[e.from][e.sub ? 1 : 0];
    const open = list.length && list[list.length - 1][1] === Infinity ? list[list.length - 1] : undefined;
    if (typeof e.special === 'string') {
      // 効いている最中の付き直し（合図だけ出し直した分）は、同じ区間のまま
      if (!open) list.push([e.f, Infinity, e.special]);
    } else if (typeof e.spEnd === 'string' && open) open[1] = e.f;
  }
  cache.set(events, all);
  return all;
}

/** events はフレームの順に並んだ出来事（記録の events そのまま）。side の i フレーム目に効いている物を返す */
export function specialsAt(events: readonly Ev[], side: number, i: number): SpecialNow {
  const [main, sub] = spansOf(events)[side] ?? [[], []];
  const hit = (list: Span[]) => list.find((s) => s[0] <= i && i < s[1])?.[2];
  return { main: hit(main), sub: hit(sub) };
}

/** フレームごとに分けた出来事（view が持つ evAt）から引く版。並べ直すのは試合ごとに 1 回だけ */
const flat = new WeakMap<object, Ev[]>();
export function specialsAtFrames(evAt: readonly (readonly Ev[])[], side: number, i: number): SpecialNow {
  let all = flat.get(evAt);
  if (!all) flat.set(evAt, (all = evAt.flat()));
  return specialsAt(all, side, i);
}
