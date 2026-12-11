/**
 * @toybot/server — 財布と進みの確かめ・賭け試合・ゴーストのサーバー（ADR-124: まず手元で動かす。ADR-125〜127）。
 * 使ってよい先: types・data・engine・record・economy と Node（Node を使うのは http.ts・main.ts・sim-pool.ts・sim-worker.ts だけ。ここからは出さない）。ほかのパッケージはこれを使わない。
 */
export { handle, handleAsync, type ApiEnv, type Req, type Res } from './api';
export { runSim, withSims, NeedSims, type SimBatch } from './sim-runner';
export { addCoins, devLogin, ServerError, startSave } from './accounts';
export {
  buyItem,
  enchantLoot,
  issueTickets,
  rollSpecial,
  scrapLoot,
  tradeLockFor,
  buyLookFor,
  MAX_TICKETS,
  submitSolo,
  type SubmitMeta,
} from './solo';
export { dailyRows, logBattle, summarize } from './battle-log';
export { ghostCard, registerGhost, type GhostCard } from './ghosts';
export {
  matchView,
  pointsIf,
  votesOf,
  placeVote,
  scheduleMatch,
  settleDue,
  settleMatch,
  NPC_OWNER,
  OWNER_REWARD,
} from './matches';
export {
  MemoryStore,
  type Account,
  type Bet,
  type DailyRow,
  type Ghost,
  type Match,
  type CupBout,
  type CupPrizeNote,
  type CupRank,
  type CupResult,
  type Rank,
  type SoloState,
  type Store,
  type Ticket,
} from './store';
export { verifyRecord, verifyRun, type VerifyResult } from './verify';
export { replayOf, runReplay, type Replay } from './replay';
export {
  eloDelta,
  playRanked,
  rankedHome,
  RANK_K,
  RANK_K_DEFENSE,
  RANK_START,
  type Away,
  type RankedResult,
  type RankView,
} from './ranked';
export {
  boutReplay,
  boutView,
  cupHome,
  enterCup,
  leaveCup,
  seenCup,
  standings,
  type BoutReplay,
  type BoutView,
  type CupHome,
  type CupView,
} from './cup';
export { runCupRound, settleCups, settleDays } from './cup-round';
export {
  grantPredictTitles,
  predictWeek,
  tradePointsFor,
  weekRows,
  type PredictWeekView,
  type PredictLine,
} from './predict-week';
export { closeRankSeasons, seasonNow, seasonView, type SeasonView } from './rank-season';
