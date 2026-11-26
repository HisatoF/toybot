// 戦績の記録を書く（ADR-133）。確かめ終わった試合だけを、入力＋結果の要約で残す。
// 記録の形と構成の索引は @toybot/record（tools の集計と同じ定義）
import type { BattleResult } from '@toybot/engine';
import { buildHash, buildKeys, type BattleLog, type PlayMode, type SideSummary } from '@toybot/record';
import type { Build, StageKey } from '@toybot/types';
import type { DailyRow, Store } from './store';

/** NPC の持ち主の頭の印（matches の NPC_OWNER と同じ） */
const NPC_PREFIX = 'npc:';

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

/**
 * 1試合を記録する。生の試合も日ごとの集計も消さずに持ち続ける（過去の戦績も分析できるように、hisato 指示）。。構成は重なりを除いて保存し、日ごとの集計にも足し込む
 */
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
  if (store.putBattle(log)) store.addDaily(dailyRows(log, x.builds));
  return log;
}

/**
 * 日ごとの集計に足す行。プレイヤーの側（NPC でない側）ごとに、構成の索引（パーツ・チップなど）1つにつき1行。
 * 日付は記録した時刻の UTC の日
 */
export function dailyRows(log: BattleLog, builds: [Build, Build]): DailyRow[] {
  const day = new Date(log.at).toISOString().slice(0, 10);
  const rows: DailyRow[] = [];
  ([0, 1] as const).forEach((k) => {
    if (log.owners[k].startsWith(NPC_PREFIX)) return;
    const s = log.sides[k];
    const won = log.win === k ? 1 : 0;
    for (const { kind, key } of buildKeys(builds[k]))
      rows.push({
        day,
        engineVersion: log.engineVersion,
        mode: log.mode,
        offline: log.offline,
        league: log.league ?? -1,
        kind,
        key,
        games: 1,
        wins: won,
        draws: log.win === -1 ? 1 : 0,
        koWins: won && log.ko ? 1 : 0,
        dealt: s.dealt,
        taken: s.taken,
        time: log.t,
      });
  });
  return rows;
}
