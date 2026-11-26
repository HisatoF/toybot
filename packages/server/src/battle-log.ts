// 戦績の記録を書く（ADR-133）。確かめ終わった試合だけを、入力＋結果の要約で残す。
// 記録の形と構成の索引は @toybot/record（tools の集計と同じ定義）
import type { BattleResult } from '@toybot/engine';
import { buildHash, type BattleLog, type PlayMode, type SideSummary } from '@toybot/record';
import type { Build, StageKey } from '@toybot/types';
import type { Store } from './store';

/** 生の試合を残す最低の日数。これより古く、今と直前の版でもない試合は片づける */
export const KEEP_DAYS = 90;
const DAY = 86_400_000;

/** 計算し直した結果から、片側の要約を取る */
export function summarize(run: BattleResult): [SideSummary, SideSummary] {
  const side = (k: 0 | 1): SideSummary => {
    const m = run.M[k]!;
    return {
      dealt: Math.round(m.dealt),
      taken: Math.round(m.taken),
      shots: m.shots,
      hits: m.hits,
      reads: m.reads,
      chain: m.maxChain ?? 0,
      fired: { mv: [...m.fired.mv], at: [...m.fired.at], df: [...m.fired.df] },
    };
  };
  return [side(0), side(1)];
}

export interface LogInput {
  id: string;
  at: number;
  lagMs?: number | null;
  offline?: boolean;
  mode: PlayMode;
  engineVersion: string;
  stage: StageKey;
  seed: number;
  builds: [Build, Build];
  owners: [string, string];
  league?: number | null;
  run: BattleResult;
}

/** 1試合を記録する。構成は重なりを除いて保存する */
export function logBattle(store: Store, x: LogInput): BattleLog {
  const hashes: [string, string] = [buildHash(x.builds[0]), buildHash(x.builds[1])];
  store.putBuild(hashes[0], x.builds[0]);
  store.putBuild(hashes[1], x.builds[1]);
  const log: BattleLog = {
    id: x.id,
    at: x.at,
    lagMs: x.lagMs ?? null,
    offline: x.offline ?? false,
    mode: x.mode,
    engineVersion: x.engineVersion,
    stage: x.stage,
    seed: x.seed,
    builds: hashes,
    owners: x.owners,
    league: x.league ?? null,
    win: x.run.win,
    ko: x.run.ko,
    t: x.run.t,
    sides: summarize(x.run),
  };
  store.putBattle(log);
  return log;
}

/** 古い試合を片づける。今の版と、その直前に記録した版は日数に関係なく残す。消した数を返す */
export function pruneBattleLog(store: Store, now: number, current: string): number {
  const older = store
    .battleVersions()
    .filter((v) => v.version !== current)
    .sort((a, b) => b.lastAt - a.lastAt);
  const keep = [current, ...older.slice(0, 1).map((v) => v.version)];
  return store.pruneBattles(now - KEEP_DAYS * DAY, keep);
}
