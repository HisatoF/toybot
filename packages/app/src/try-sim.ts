/** 同じ組みを、決まった乱数で何回か戦わせて勝ち数を数える（ADR-303）。画面は使わない（try-worker.ts と try-many.ts が呼ぶ）。 */
import { GAME_DATA } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { Build, StageKey } from '@toybot/types';

export interface TryJob {
  a: Build;
  b: Build;
  stage: StageKey;
  /** 何回戦わせるか */
  n: number;
  /** 何番目の試合から数えるか。ふるい分けと確かめで、別の試合を使うため */
  from?: number;
}

/** i 回目の試合に勝ったか。乱数は決まった列なので、同じ組みなら何度試しても同じ勝ち数になる */
export const tryOne = ({ a, b, stage, from = 0 }: TryJob, i: number): boolean =>
  sim(GAME_DATA, a, b, stage, 1000 + (from + i) * 7, false).win === 0;
