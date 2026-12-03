/**
 * ランクマッチ（ADR-183）の時刻・レート・階級と、報酬を財布に入れる計算。サーバーと画面で同じものを使う。
 * 時刻（ミリ秒）と乱数は引数で受け取る（ここでは時計を読まない）。
 */
import type { GameData, Prize, RankedRule, RankTier, Shop } from '@toybot/types';
import { LOOT_MAX, rollLoot, type Loot } from './loot';
import type { Wallet } from './wallet';

const DAY = 86_400_000;
const seasonLen = (rule: RankedRule) => rule.seasonDays * DAY;

/** その時刻のシーズンの番号（1 から） */
export function seasonOf(rule: RankedRule, now: number): number {
  return Math.max(1, Math.floor((now - rule.seasonEpoch) / seasonLen(rule)) + 1);
}

/** シーズンの始まりと終わり（終わりの時刻ちょうどから次のシーズン） */
export function seasonSpan(rule: RankedRule, id: number): { start: number; end: number } {
  const start = rule.seasonEpoch + (id - 1) * seasonLen(rule);
  return { start, end: start + seasonLen(rule) };
}

/** 間隔（分）の区切りの番号と、次の区切りの時刻（今がちょうど区切りなら次の区切り） */
export const roundIndex = (minutes: number, now: number): number => Math.floor(now / (minutes * 60_000));
export const nextRoundAt = (minutes: number, now: number): number => (roundIndex(minutes, now) + 1) * minutes * 60_000;

/** イロレーティングで動く点（勝ち 1・引き分け 0.5・負け 0 と、勝つ見込みとの差） */
export function eloDelta(mine: number, theirs: number, score: number, k: number): number {
  const expect = 1 / (1 + 10 ** ((theirs - mine) / 400));
  return Math.round(k * (score - expect));
}

/** シーズンの切り替えで、最初のレートからの差を carry の割合だけ残す */
export function carryRating(rule: RankedRule, rating: number): number {
  return Math.round(rule.start + (rating - rule.start) * rule.carry);
}

/** レートの階級（下から 0） */
export function tierIndex(rule: RankedRule, rating: number): number {
  let i = 0;
  rule.tiers.forEach((x, n) => {
    if (rating >= x.at) i = n;
  });
  return i;
}

/** シーズンの報酬: そのシーズンで届いた一番上の階級の物。試合数が足りなければ null */
export function tierReward(rule: RankedRule, peak: number, games: number): RankTier | null {
  return games < rule.minGames ? null : rule.tiers[tierIndex(rule, peak)]!;
}

/** 配る物を財布に入れる。癖付きのパーツは league（今のリーグ）までの品物から抽選する */
export function grantPrize(
  w: Wallet,
  prize: Prize,
  data: GameData,
  shop: Shop,
  league: number,
  r: () => number,
): { wallet: Wallet; loot: Loot[] } {
  const list = [...(w.loot ?? [])];
  const got: Loot[] = [];
  for (let i = 0; i < prize.loot; i++) {
    const id = list.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    const l = rollLoot(data, shop, league, r, id);
    if (l) (list.push(l), got.push(l));
  }
  const wallet: Wallet = {
    ...w,
    money: w.money + prize.coins,
    shards: (w.shards ?? 0) + prize.shards,
    locks: (w.locks ?? 0) + prize.locks,
    ...(got.length ? { loot: list.slice(-LOOT_MAX) } : {}),
  };
  return { wallet, loot: got };
}
