// 試合の計算の窓口（ADR-233）。窓口の処理は sim を直接呼ばず、ここの runSim を呼ぶ。
// ふだん（テスト・手元の処理）はその場で計算する。HTTP と定期の処理では handleAsync・withSims が
// 「集める」状態にして、足りない計算を別のスレッドで済ませてから同じ処理をやり直す（受付を止めない）
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim, type BattleResult } from '@toybot/engine';

export type SimArgs = Parameters<typeof sim>;
type SimInput = SimArgs extends [unknown, ...infer R] ? R : never;

/** まだ計算していない試合があったので、この回の書き込みは捨ててやり直す、の印 */
export class NeedSims extends Error {
  constructor(readonly inputs: SimInput[]) {
    super(`計算待ちの試合 ${inputs.length} 件`);
  }
}

export const simKey = (x: SimInput): string => JSON.stringify(x);

interface Collect {
  cache: ReadonlyMap<string, BattleResult>;
  missing: Map<string, SimInput>;
}
let collect: Collect | null = null;
let standIn: BattleResult | null = null;

/** 足りない試合の代わりに返す形だけ正しい結果。この回は必ず捨てるので中身は使われない */
function placeholder(): BattleResult {
  if (!standIn) {
    const b = NPCS[0]!;
    standIn = sim(GAME_DATA, b, b, Object.keys(GAME_DATA.stages)[0]!, 1, false);
  }
  return structuredClone(standIn);
}

/** sim と同じ。集めている間は、計算済みなら写しを返し、まだなら控えて形だけの結果を返す */
export function runSim(...args: SimArgs): BattleResult {
  if (!collect) return sim(...args);
  const [, ...input] = args;
  const k = simKey(input);
  const hit = collect.cache.get(k);
  if (hit) return structuredClone(hit);
  collect.missing.set(k, input);
  return placeholder();
}

/** 足りない試合が控えてあれば NeedSims を投げる（まとまりの書き込みを巻き戻すため、断る前にも呼ぶ） */
export function throwIfMissing(): void {
  if (collect?.missing.size) throw new NeedSims([...collect.missing.values()]);
}

/** fn を「集める」状態で1回走らせる。足りない試合があれば NeedSims が出る */
export function collecting<T>(cache: ReadonlyMap<string, BattleResult>, fn: () => T): T {
  const prev = collect;
  collect = { cache, missing: new Map() };
  try {
    const out = fn();
    throwIfMissing();
    return out;
  } catch (e) {
    throwIfMissing();
    throw e;
  } finally {
    collect = prev;
  }
}

/** 計算した試合を写す先。HTTP の外（main.ts の定期の処理）でも同じものを使う */
export type SimBatch = (inputs: SimInput[]) => Promise<BattleResult[]>;

/**
 * 足りない試合を batch で計算しては fn をやり直す。待つ間にほかの要求で中身が変わり、また足りなくなることがあるので
 * 何回か繰り返し、それでも足りなければ最後はその場で計算する（結果は同じ。遅くなるだけ）
 */
export async function withSims<T>(batch: SimBatch, fn: () => T, tries = 3): Promise<T> {
  const cache = new Map<string, BattleResult>();
  for (let i = 0; i < tries; i++) {
    try {
      return collecting(cache, fn);
    } catch (e) {
      if (!(e instanceof NeedSims)) throw e;
      const done = await batch(e.inputs);
      e.inputs.forEach((x, j) => cache.set(simKey(x), done[j]!));
    }
  }
  return fn();
}
