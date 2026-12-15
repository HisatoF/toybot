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
  quiet?: boolean;
  sub?: unknown;
}
/** チップの有効区間。開始フレームを含み、終了フレームは含まない。quiet は合図を省く付き直し。 */
interface Span {
  start: number;
  end: number;
  key: string;
  quiet: boolean;
}
/** いま効いている特殊チップ（鍵）。効いていなければ undefined */
export interface SpecialNow {
  main?: string;
  sub?: string;
}

/** 同じ記録には後ろから追記される。マシンごとに主・副の順で効いている区間を持つ */
interface SpanIndex {
  machines: Map<number, [Span[], Span[]]>;
  read: number;
  /** フレーム別の記録で、最後のフレーム内のどこまで読んだか */
  tail: number;
}
const cache = new WeakMap<object, SpanIndex>();

function indexOf(rows: readonly unknown[]): SpanIndex {
  let index = cache.get(rows);
  if (!index || index.read > rows.length) {
    index = { machines: new Map(), read: 0, tail: 0 };
    cache.set(rows, index);
  }
  return index;
}

function add(index: SpanIndex, e: Ev): void {
  if (e.from === undefined || e.from < 0 || (typeof e.special !== 'string' && typeof e.spEnd !== 'string')) return;
  let slots = index.machines.get(e.from);
  if (!slots) index.machines.set(e.from, (slots = [[], []]));
  const list = slots[e.sub ? 1 : 0];
  const last = list.at(-1);
  // 効いている最中の付き直し（合図だけ出し直した分）は、同じ区間のまま
  if (typeof e.special === 'string') {
    if (last?.end !== Infinity) list.push({ start: e.f, end: Infinity, key: e.special, quiet: !!e.quiet });
  } else if (last?.end === Infinity) last.end = e.f;
}

function hit(list: Span[], i: number): Span | undefined {
  for (const span of list) {
    if (i < span.start) break;
    if (i < span.end) return span;
  }
}

const NONE: SpecialNow = Object.freeze({ main: undefined, sub: undefined });

function now(index: SpanIndex, machine: number, i: number): SpecialNow {
  const slots = index.machines.get(machine);
  if (!slots) return NONE;
  const main = hit(slots[0], i)?.key,
    sub = hit(slots[1], i)?.key;
  return main || sub ? { main, sub } : NONE;
}

/** events はフレーム順の出来事（記録の events そのまま）。機体番号ごとに i フレーム目の効き目を返す */
export function specialsAt(events: readonly Ev[], machine: number, i: number): SpecialNow {
  const index = indexOf(events);
  while (index.read < events.length) add(index, events[index.read++]);
  return now(index, machine, i);
}

/** フレームに分けた出来事もそのまま読んで、手動操作中は最後のフレームへの追記と新しい分だけを足す */
export function specialsAtFrames(evAt: readonly (readonly Ev[])[], machine: number, i: number): SpecialNow {
  return now(frameIndex(evAt), machine, i);
}

/** 過去のタイヤ痕用。主チップの区間は開始順で重ならず、最後の区間は継続中の場合がある。 */
export function mainChipSpans(
  evAt: readonly (readonly Ev[])[],
  machine: number,
): readonly Readonly<Span>[] | undefined {
  return frameIndex(evAt).machines.get(machine)?.[0];
}

/** 持続中の印の時刻を、試合開始ではなく発動フレームに合わせる。 */
export function chipSpanAt(
  evAt: readonly (readonly Ev[])[],
  machine: number,
  i: number,
  sub: boolean,
): Readonly<Span> | undefined {
  const slots = frameIndex(evAt).machines.get(machine);
  return slots && hit(slots[sub ? 1 : 0], i);
}

function frameIndex(evAt: readonly (readonly Ev[])[]): SpanIndex {
  const index = indexOf(evAt);
  if (index.read) {
    const tail = evAt[index.read - 1];
    while (index.tail < tail.length) add(index, tail[index.tail++]);
  }
  while (index.read < evAt.length) {
    const row = evAt[index.read++];
    for (const e of row) add(index, e);
    index.tail = row.length;
  }
  return index;
}
