/**
 * 世界大会（ADR-183）: 定期開催の勝ち抜き戦の時刻・表の形・報酬の段の計算。サーバーと画面で同じものを使う。
 * 第 n 回の受付は closeAt(n) まで。締めたら表を作り、そこから roundMinutes ごとに1回戦ずつ進む。
 */
import type { CupReward, CupRule } from '@toybot/types';

const DAY = 86_400_000;

/** 第 n 回の受付の締め切り */
export const cupClose = (rule: CupRule, n: number): number => rule.closeEpoch + (n - 1) * rule.periodDays * DAY;

/** 今エントリーを受け付けている回（締め切りがまだ来ていない一番早い回） */
export function openCup(rule: CupRule, now: number): number {
  if (now < rule.closeEpoch) return 1;
  return Math.floor((now - rule.closeEpoch) / (rule.periodDays * DAY)) + 2;
}

/** 第 n 回の r 回戦（1 から）を行う時刻 */
export const cupRoundAt = (rule: CupRule, n: number, r: number): number =>
  cupClose(rule, n) + r * rule.roundMinutes * 60_000;

/** 表の大きさ（2 の累乗）。NPC で fillTo まで埋め、上限は maxSize */
export function bracketSize(rule: CupRule, entrants: number): number {
  let n = 2;
  while (n < Math.max(entrants, rule.fillTo) && n < rule.maxSize) n *= 2;
  return n;
}

/** 回戦の数 */
export const roundsOf = (size: number): number => Math.round(Math.log2(size));

/**
 * 表の並び: i 番目の枠に入るシード（0 = 第1シード）。上位どうしが決勝まで当たらない普通の並び
 * （size 8 なら 0,7,3,4,1,6,2,5）
 */
export function seedOrder(size: number): number[] {
  let o = [0];
  while (o.length < size) {
    const n = o.length * 2;
    o = o.flatMap((s) => [s, n - 1 - s]);
  }
  return o;
}

/** 負けた回戦（1 から、優勝は rounds+1）から「ベスト何」か（優勝 1・準優勝 2・ベスト4 …） */
export const bestOf = (rounds: number, lostIn: number): number => 2 ** Math.max(0, rounds + 1 - lostIn);

/** 勝ち残りの報酬の段 */
export function cupReward(rule: CupRule, best: number): CupReward {
  return rule.rewards.find((r) => r.best == null || best <= r.best)!;
}
