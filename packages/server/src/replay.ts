// 終わった賭け試合の観戦用の記録。作戦チップは見せない（ADR-049）ので、構成からチップを抜き、
// 再生に要る動き（フレーム・出来事）と、結果の画面の数字だけを渡す
import { GAME_DATA } from '@toybot/data';
import { runSim } from './sim-runner';
import type { BattleEvent, Build, FrameRecord, StageKey, StopTally, Winner } from '@toybot/types';
import { ServerError } from './accounts';
import type { Store } from './store';

export interface SideStats {
  dealt: number;
  hits: number;
  shots: number;
  chain: number;
  reads: number;
  /** 撃った側の攻撃が止められた内訳（振り返り、ADR-237） */
  stop?: StopTally;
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

/** 作戦（チップと、チーム戦の狙いの札）を抜いた構成 */
function hideChips(b: Build): Build {
  const { aims: _aims, ...rest } = b;
  return { ...rest, chips: { mv: [], at: [], df: [] } };
}

/**
 * 1試合を計算して、再生用の記録にする。show = その側の作戦チップを見せるか（自分の構成だけ見せる。ほかは抜く、ADR-049）
 */
export function runReplay(
  builds: [Build, Build],
  stage: StageKey,
  seed: number,
  show: [boolean, boolean] = [false, false],
): Replay {
  const r = runSim(GAME_DATA, builds[0], builds[1], stage, seed, true);
  const reads = [0, 0];
  for (const e of r.E as (BattleEvent & { read?: boolean })[])
    if (e.read && (e.from === 0 || e.from === 1)) reads[e.from]!++;
  const side = (k: 0 | 1): SideStats => ({
    dealt: r.M[k]!.dealt,
    hits: r.M[k]!.hits,
    shots: r.M[k]!.shots,
    chain: r.M[k]!.maxChain ?? 0,
    reads: reads[k]!,
    ...(r.M[k]!.stop ? { stop: r.M[k]!.stop } : {}),
  });
  return {
    builds: [show[0] ? builds[0] : hideChips(builds[0]), show[1] ? builds[1] : hideChips(builds[1])],
    stage,
    win: r.win,
    ko: r.ko,
    t: r.t,
    maxHp: [r.M[0]!.s.hp, r.M[1]!.s.hp],
    stats: [side(0), side(1)],
    frames: r.F,
    events: r.E,
  };
}

export function replayOf(store: Store, id: string): Replay {
  const m = store.match(id);
  if (!m) throw new ServerError(404, '試合がない');
  if (!m.result) throw new ServerError(409, 'まだ試合が終わっていない');
  return runReplay(m.builds, m.stage, m.seed);
}
