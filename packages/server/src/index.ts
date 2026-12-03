/**
 * @toybot/server — 財布と進みの確かめ・賭け試合・ゴーストのサーバー（ADR-124: まず手元で動かす。ADR-125〜127）。
 * 使ってよい先: types・data・engine・record・economy と Node（Node を使うのは http.ts と main.ts だけ。ここからは出さない）。ほかのパッケージはこれを使わない。
 */
export { handle, type ApiEnv, type Req, type Res } from './api';
export { addCoins, devLogin, ServerError, startSave } from './accounts';
export {
  buyItem,
  enchantLoot,
  issueTickets,
  rollSpecial,
  scrapLoot,
  MAX_TICKETS,
  submitSolo,
  type SubmitMeta,
} from './solo';
export { dailyRows, logBattle, summarize } from './battle-log';
export { ghostCard, registerGhost, type GhostCard } from './ghosts';
export {
  matchView,
  odds,
  placeBet,
  scheduleMatch,
  settleDue,
  settleMatch,
  MAX_BET,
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
  type Rank,
  type RankBout,
  type Cup,
  type CupGame,
  type CupPlayer,
  type SoloState,
  type Store,
  type Ticket,
} from './store';
export { verifyRecord, verifyRun, type VerifyResult } from './verify';
export { replayOf, runReplay, type Replay } from './replay';
export {
  boutReplay,
  boutView,
  enterRanked,
  leaveRanked,
  rankedHome,
  seenRanked,
  standings,
  RANK_K,
  RANK_START,
  type BoutReplay,
  type BoutView,
  type RankedHome,
  type RankView,
} from './ranked';
export { runRankRound, settleSeasons } from './rank-round';
export {
  cupHome,
  cupReplay,
  enterCup,
  leaveCup,
  runCups,
  seenCup,
  type CupGameView,
  type CupHome,
  type CupSeat,
} from './cup';
export { eloDelta } from '@toybot/economy';
