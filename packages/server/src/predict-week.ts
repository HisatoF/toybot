// 週の予想ランキングと称号（ADR-222）。週は世界大会の回と同じ区切り。
// 順位と称号の決まりは economy の predict-week.ts。ここは試合の記録から週の成績を集め、週が終わったら称号を配る
import { CUP, SHOP } from '@toybot/data';
import {
  bestTitle,
  cupOf,
  cupSpan,
  grantTitle,
  hasWeekTitle,
  predictRanks,
  tradePoints,
  type PredictRow,
  type SoloState,
} from '@toybot/economy';
import { ServerError } from './accounts';
import type { Store } from './store';

/** ランキングに出す人数 */
const TOP = 10;

/** その週（世界大会の回 week）に締め切った試合の票から、1 人ずつの成績 */
export function weekRows(store: Store, week: number): PredictRow[] {
  const { start, end } = cupSpan(CUP, week);
  const by = new Map<string, PredictRow>();
  for (const m of store.matches()) {
    if (!m.result || m.closesAt < start || m.closesAt >= end) continue;
    for (const b of m.bets) {
      const r = by.get(b.account) ?? { account: b.account, points: 0, hits: 0, votes: 0 };
      r.votes++;
      const got = m.payouts?.[b.account] ?? 0;
      if (got > 0) {
        r.hits++;
        r.points += got;
      }
      by.set(b.account, r);
    }
  }
  return [...by.values()];
}

export interface PredictLine {
  rank: number;
  name: string;
  points: number;
  hits: number;
  votes: number;
  title?: string;
  me?: boolean;
}
export interface PredictWeekView {
  week: number;
  endsAt: number;
  /** 載るのに要る票の数 */
  minVotes: number;
  top: PredictLine[];
  /** 見ている人の行（票が足りなければ rank 0） */
  mine?: PredictLine;
  /** 見ている人が持っている、いちばん上の称号 */
  myTitle?: string;
}

export function predictWeek(store: Store, now: number, me?: string): PredictWeekView {
  grantPredictTitles(store, now);
  const week = cupOf(CUP, now);
  const rows = weekRows(store, week);
  const ranks = predictRanks(SHOP, rows);
  const line = (r: (typeof ranks)[number]): PredictLine => ({
    rank: r.rank,
    name: store.accountById(r.account)?.name ?? '?',
    points: r.points,
    hits: r.hits,
    votes: r.votes,
    ...(r.title ? { title: r.title } : {}),
    ...(r.account === me ? { me: true } : {}),
  });
  const v: PredictWeekView = {
    week,
    endsAt: cupSpan(CUP, week).end,
    minVotes: SHOP.predict?.minVotes ?? 5,
    top: ranks.slice(0, TOP).map(line),
  };
  if (me) {
    const r = ranks.find((x) => x.account === me);
    const raw = rows.find((x) => x.account === me);
    if (r) v.mine = line(r);
    else if (raw)
      v.mine = {
        rank: 0,
        name: store.accountById(me)?.name ?? '?',
        points: raw.points,
        hits: raw.hits,
        votes: raw.votes,
        me: true,
      };
    const w = store.accountById(me)?.save.wallet;
    const t = w && bestTitle(SHOP, w);
    if (t) v.myTitle = t.key;
  }
  return v;
}

/** 終わった週（今の 1 つ前）の称号を配る。同じ週に 2 度は配らない */
export function grantPredictTitles(store: Store, now: number): number {
  const week = cupOf(CUP, now) - 1;
  if (week < 1) return 0;
  let n = 0;
  for (const r of predictRanks(SHOP, weekRows(store, week))) {
    if (!r.title) continue;
    const a = store.accountById(r.account);
    if (!a || hasWeekTitle(a.save.wallet, week)) continue;
    store.setSave(a.id, { ...a.save, wallet: grantTitle(a.save.wallet, r.title, week) });
    n++;
  }
  return n;
}

/** 予想ポイントで予想専用の品と交換する（ADR-222）。手元と同じ計算 */
export function tradePointsFor(store: Store, account: string, key: string): SoloState {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const w = tradePoints(acc.save.wallet, SHOP, key);
  if (!w) throw new ServerError(409, '交換できない（品がない・持っている・予想ポイントが足りない）');
  const save = { ...acc.save, wallet: w };
  store.setSave(account, save);
  return save;
}
