// 終わった賭け試合の観戦用の記録。作戦チップは見せない（ADR-049）ので、構成からチップを抜き、
// 再生に要る動き（フレーム・出来事）と、結果の画面の数字だけを渡す
import { GAME_DATA } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { BattleEvent, Build, FrameRecord, StageKey, Winner } from '@toybot/types';
import { ServerError } from './accounts';
import type { Store } from './store';

export interface SideStats {
  dealt: number;
  hits: number;
  shots: number;
  chain: number;
  reads: number;
}

export interface Replay {
  builds: [Build, Build];
  stage: StageKey;
  win: Winner;
  ko: boolean;
  t: number;
  maxHp: [number, number];
  stats: [SideStats, SideStats];
  frames: FrameRecord[];
  events: BattleEvent[];
}

const hideChips = (b: Build): Build => ({ ...b, chips: { mv: [], at: [], df: [] } });

export function replayOf(store: Store, id: string): Replay {
  const m = store.match(id);
  if (!m) throw new ServerError(404, '試合がない');
  if (!m.result) throw new ServerError(409, 'まだ試合が終わっていない');
  const r = sim(GAME_DATA, m.builds[0], m.builds[1], m.stage, m.seed, true);
  const reads = [0, 0];
  for (const e of r.E as (BattleEvent & { read?: boolean })[])
    if (e.read && (e.from === 0 || e.from === 1)) reads[e.from]!++;
  const side = (k: 0 | 1): SideStats => ({
    dealt: r.M[k]!.dealt,
    hits: r.M[k]!.hits,
    shots: r.M[k]!.shots,
    chain: r.M[k]!.maxChain ?? 0,
    reads: reads[k]!,
  });
  return {
    builds: [hideChips(m.builds[0]), hideChips(m.builds[1])],
    stage: m.stage,
    win: r.win,
    ko: r.ko,
    t: r.t,
    maxHp: [r.M[0]!.s.hp, r.M[1]!.s.hp],
    stats: [side(0), side(1)],
    frames: r.F,
    events: r.E,
  };
}
