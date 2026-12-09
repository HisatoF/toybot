// ランクマッチの季節と勲章（ADR-221）。計算は economy の rank-season.ts。
// 季節が変わってから最初にランクマッチの窓を開くか遊んだときに、前の季節の勲章を渡す（遊ばない人の分は急がない）
import { CUP, SHOP } from '@toybot/data';
import {
  closeSeason,
  cupOf,
  cupSpan,
  seasonMedal,
  seasonOf,
  seasonRule,
  seasonWeeks,
  type SeasonMedal,
} from '@toybot/economy';
import type { Store } from './store';

/** 今の季節の番号 */
export const seasonNow = (now: number): number => seasonOf(seasonRule(SHOP), cupOf(CUP, now));

/** 終わった季節の成績を締め、勲章があれば財布に入れる。入れた勲章を返す */
export function settleRankSeason(store: Store, account: string, now: number): SeasonMedal | undefined {
  const r = store.rank(account);
  const acc = store.accountById(account);
  if (!r?.season || !acc) return undefined;
  const x = closeSeason(acc.save.wallet, seasonRule(SHOP), r.season, seasonNow(now));
  if (x.stat === r.season) return undefined;
  const next = { ...r };
  delete next.season;
  store.putRank(next);
  if (x.wallet !== acc.save.wallet) store.setSave(account, { ...acc.save, wallet: x.wallet });
  return x.medal;
}

export interface SeasonView {
  id: number;
  endsAt: number;
  games: number;
  minGames: number;
  peak: number;
  /** 今のままで季節が終わったらもらえる勲章 */
  medal?: SeasonMedal;
  tiers: { medal: SeasonMedal; rating: number }[];
  /** もらった勲章（古い順） */
  medals: { season: number; medal: SeasonMedal; peak: number }[];
}

export function seasonView(store: Store, account: string, now: number): SeasonView {
  const rule = seasonRule(SHOP);
  const id = seasonNow(now);
  const s = store.rank(account)?.season;
  const stat = s?.id === id ? s : undefined;
  const medal = seasonMedal(rule, stat);
  return {
    id,
    endsAt: cupSpan(CUP, seasonWeeks(rule, id).last).end,
    games: stat?.games ?? 0,
    minGames: rule.minGames,
    peak: stat?.peak ?? 0,
    ...(medal ? { medal } : {}),
    tiers: rule.tiers,
    medals: store.accountById(account)?.save.wallet.rankMedals ?? [],
  };
}
