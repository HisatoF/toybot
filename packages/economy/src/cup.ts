/**
 * 世界大会（ADR-183）の時刻・スコア・報酬の計算。サーバーと画面で同じものを使う。
 * 第 n 回の開催は epoch + (n−1) × days から days のあいだ。その間 roundMinutes ごとに試合を組む。
 * 時刻（ミリ秒）と乱数は引数で受け取る（ここでは時計を読まない）。
 */
import type { CupRule, DayReward, GameData, Prize, Shop } from '@toybot/types';
import { LOOT_MAX, rollLoot, type Loot } from './loot';
import type { Wallet } from './wallet';

const DAY = 86_400_000;

/** その時刻の開催の回（1 から） */
export function cupOf(rule: CupRule, now: number): number {
  return Math.max(1, Math.floor((now - rule.epoch) / (rule.days * DAY)) + 1);
}

/** 開催の始まりと終わり（終わりの時刻ちょうどから次の回） */
export function cupSpan(rule: CupRule, id: number): { start: number; end: number } {
  const start = rule.epoch + (id - 1) * rule.days * DAY;
  return { start, end: start + rule.days * DAY };
}

/** 日の番号（epoch からの日数。0 時の区切りは epoch の時刻）と、その日の終わり */
export const dayOf = (rule: CupRule, now: number): number => Math.floor((now - rule.epoch) / DAY);
export const dayEnd = (rule: CupRule, day: number): number => rule.epoch + (day + 1) * DAY;

/** 間隔（分）の区切りの番号と、次の区切りの時刻（今がちょうど区切りなら次の区切り） */
export const roundIndex = (minutes: number, now: number): number => Math.floor(now / (minutes * 60_000));
export const nextRoundAt = (minutes: number, now: number): number => (roundIndex(minutes, now) + 1) * minutes * 60_000;

/** イロレーティングで動く点（勝ち 1・引き分け 0.5・負け 0 と、勝つ見込みとの差） */
export function eloDelta(mine: number, theirs: number, score: number, k: number): number {
  const expect = 1 / (1 + 10 ** ((theirs - mine) / 400));
  return Math.round(k * (score - expect));
}

/**
 * 順位（1 から）と順位の付いた人数から、報酬の段（list のうち最初に当てはまる物）。games が min に届かなければ null。
 * 割合の段は「上位 pct% まで」（最低でも1人）。回の終わりは rule.rewards と rule.minGames、日ごとは rule.daily
 */
export function rewardIn<T extends DayReward>(
  list: readonly T[],
  min: number,
  place: number,
  players: number,
  games: number,
): T | null {
  if (games < min) return null;
  for (const r of list) {
    if (r.place != null) {
      if (place <= r.place) return r;
    } else if (r.pct != null) {
      if (place <= Math.max(1, Math.floor((players * r.pct) / 100))) return r;
    } else return r;
  }
  return null;
}
export const rewardFor = (rule: CupRule, place: number, players: number, games: number) =>
  rewardIn(rule.rewards, rule.minGames, place, players, games);
export const dayRewardFor = (rule: CupRule, place: number, players: number, games: number) =>
  rewardIn(rule.daily.rewards, rule.daily.minGames, place, players, games);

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
