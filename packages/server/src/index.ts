/**
 * @toybot/server — 賭け試合とゴーストのサーバー（ADR-124: まず手元で動かす）。
 * 使ってよい先: types・data・engine・record と Node。ほかのパッケージはこれを使わない。
 */
export { handle, type ApiEnv, type Req, type Res } from './api';
export { devLogin, ServerError, START_COINS } from './accounts';
export { ghostCard, registerGhost, type GhostCard } from './ghosts';
export { matchView, odds, placeBet, scheduleMatch, settleDue, settleMatch, MAX_BET, OWNER_REWARD } from './matches';
export { MemoryStore, type Account, type Bet, type Ghost, type Match, type Store } from './store';
export { verifyRecord, type VerifyResult } from './verify';
export { startHttp } from './http';
