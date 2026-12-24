/** 1 試合の頼みと、計算の結果から作る記録・左右の成績 */
import type { BattleEvent, Build, StageKey } from '@toybot/types';
import { ENGINE_VERSION, type BattleResult } from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import type { SideStats } from './result';
import { shotCounts } from './review';

export interface MatchInput {
  a: Build;
  b: Build;
  stage: StageKey;
  seed: number;
  /** チーム戦（2 対 2、ADR-196）: 相棒の構成（[A の相棒, B の相棒]）。あれば 4 台で戦う */
  mates?: [Build, Build];
}

/** 計算の結果から、記録と左右の成績を作る。チーム戦の成績は、チームの合計 */
export function recordOf(
  r: BattleResult,
  m: MatchInput,
): { rec: BattleRecord; stats: [SideStats, SideStats]; maxHp: number[] } {
  const { a, b, stage, seed, mates } = m;
  const rec = createRecord(
    { engineVersion: ENGINE_VERSION, a, b, stage, seed, ...(mates ? { mates } : {}) },
    { win: r.win, t: r.t, ko: r.ko },
    { frames: r.F, events: r.E },
  );
  const reads = [0, 0];
  for (const e of r.E as (BattleEvent & { read?: boolean })[]) if (e.read && e.from >= 0) reads[e.from & 1]++;
  const stats = [0, 1].map((k) => {
    const ms = r.M.filter((x) => (x.i & 1) === k),
      sum = (get: (x: (typeof ms)[number]) => number) => ms.reduce((n, x) => n + get(x), 0);
    // hits には着地や設置物のダメージも含まれる。命中率は当たり・外れを記録した攻撃だけで集計する。
    const counts = ms.map((m) => shotCounts(m.stop));
    return {
      dealt: sum((x) => x.dealt),
      hits: counts.reduce((n, c) => n + c.hits, 0),
      shots: counts.reduce((n, c) => n + c.shots, 0),
      chain: Math.max(...ms.map((x) => x.maxChain ?? 0)),
      reads: reads[k],
      // 止められた内訳（ADR-237）は 1 対 1 の振り返りだけで使う
      ...(ms.length === 1 && ms[0].stop ? { stop: ms[0].stop } : {}),
    };
  }) as [SideStats, SideStats];
  return { rec, stats, maxHp: r.M.map((x) => x.s.hp) };
}
