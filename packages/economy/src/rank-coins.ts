/**
 * ランクマッチのコイン（ADR-221）。勝つとフリー対戦と同じ額が入るが、1 日にもらえる回数を決める（目安 3 回）。
 * 主な報酬はレートと勲章。周回で稼ぐ場所を増やさないため、回数の区切りは外さない。
 * 日の区切りは世界大会と同じ（cup.ts の dayOf）。画面に依存しない純粋な計算だけを置く。
 */
import type { Shop, Winner } from '@toybot/types';
import { prize } from './wallet';

/** その日にコインをもらった回数（day は dayOf の日の番号） */
export interface RankCoinDay {
  day: number;
  n: number;
}

/** 今日あと何回もらえるか */
export function rankCoinsLeft(shop: Shop, today: number, got: RankCoinDay | undefined): number {
  const per = shop.rankCoinsPerDay ?? 0;
  return Math.max(0, per - (got?.day === today ? got.n : 0));
}

/** 1 試合の決着: もらうコインと、もらった回数の更新。league は一人遊びの今のリーグ（額はフリー対戦の表） */
export function rankCoins(
  shop: Shop,
  league: number,
  win: Winner,
  today: number,
  got: RankCoinDay | undefined,
): { coins: number; got: RankCoinDay } {
  const n = got?.day === today ? got.n : 0;
  const cur = { day: today, n };
  if (win !== 0 || rankCoinsLeft(shop, today, got) === 0) return { coins: 0, got: cur };
  return { coins: prize(shop, league, 0, 'free'), got: { day: today, n: n + 1 } };
}
