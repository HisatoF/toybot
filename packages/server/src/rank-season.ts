// ランクマッチの季節と勲章（ADR-221）。計算は economy の rank-season.ts。
// 季節が変わったら、その季節に遊んだ全員をまとめて締め、季節の最高レートの段で勲章、順位で飾りを渡す
import { CUP, SHOP } from '@toybot/data';
import {
  closeSeason,
  cupOf,
  cupSpan,
  seasonMedal,
  seasonOf,
  seasonRule,
  seasonWeeks,
  seasonPlaces,
  type SeasonMedal,
} from '@toybot/economy';
import type { Store } from './store';

/** 今の季節の番号 */
export const seasonNow = (now: number): number => seasonOf(seasonRule(SHOP), cupOf(CUP, now));

/**
 * 終わった季節を、その季節に遊んだ全員まとめて締める（順位を付けるため）。勲章・順位の飾りを財布に入れる。締めた人数を返す。
 * 決まった間隔の片づけ（main.ts）と、ランクマッチの窓を開く・遊ぶときに呼ぶ（どちらが先でも 1 度だけ）
 */
export function closeRankSeasons(store: Store, now: number): number {
  const rule = seasonRule(SHOP);
  const cur = seasonNow(now);
  const old = store.ranks().filter((r) => r.season && r.season.id < cur);
  if (!old.length) return 0;
  const byId = new Map<number, typeof old>();
  for (const r of old) byId.set(r.season!.id, [...(byId.get(r.season!.id) ?? []), r]);
  for (const list of byId.values()) {
    const places = seasonPlaces(
      rule,
      list.map((r) => ({ account: r.account, stat: r.season! })),
    );
    for (const r of list) {
      const acc = store.accountById(r.account);
      const next = { ...r };
      delete next.season;
      store.putRank(next);
      if (!acc) continue;
      const x = closeSeason(acc.save.wallet, rule, r.season, cur, places.get(r.account));
      if (x.wallet !== acc.save.wallet) store.setSave(r.account, { ...acc.save, wallet: x.wallet });
    }
  }
  return old.length;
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
  /** 今の季節の順位（試合が足りなければない）と、今のままで付く飾り・順位に載っている人数 */
  place?: number;
  ribbon?: string;
  ranked: number;
  places: NonNullable<ReturnType<typeof seasonRule>['places']>;
  /** もらった勲章（古い順） */
  medals: NonNullable<import('@toybot/economy').Wallet['rankMedals']>;
}

export function seasonView(store: Store, account: string, now: number): SeasonView {
  const rule = seasonRule(SHOP);
  const id = seasonNow(now);
  const s = store.rank(account)?.season;
  const stat = s?.id === id ? s : undefined;
  const medal = seasonMedal(rule, stat);
  const rows = store
    .ranks()
    .filter((r) => r.season?.id === id)
    .map((r) => ({ account: r.account, stat: r.season! }));
  const pl = seasonPlaces(rule, rows);
  const me = pl.get(account);
  return {
    id,
    endsAt: cupSpan(CUP, seasonWeeks(rule, id).last).end,
    games: stat?.games ?? 0,
    minGames: rule.minGames,
    peak: stat?.peak ?? 0,
    ...(medal ? { medal } : {}),
    tiers: rule.tiers,
    ...(me ? { place: me.place, ...(me.ribbon ? { ribbon: me.ribbon } : {}) } : {}),
    ranked: pl.size,
    places: rule.places ?? [],
    medals: store.accountById(account)?.save.wallet.rankMedals ?? [],
  };
}
