// ランクマッチの試合を組む（ADR-183）。決まった間隔（ranked.json の roundMinutes）で main.ts から呼ぶ。
// - エントリー中の人をレートに少しの揺れ（jitter）を足して並べ、隣どうしで組む＝近い相手からランダムに
// - 1回に組むのは maxPairs 組まで。あふれた人は次の回で先に組む
// - 奇数で余った1人はリーグの NPC と戦う（NPC のレートは動かない）
// - シーズンが変わっていたら、先に前のシーズンを締めて、届いた階級の報酬を配る
import { GAME_DATA, RANKED, SHOP } from '@toybot/data';
import { carryRating, eloDelta, grantPrize, roundIndex, seasonOf, tierReward } from '@toybot/economy';
import { ENGINE_VERSION, rngF, sim } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { logBattle } from './battle-log';
import { houseNpcs } from './house';
import { freshRank, gamesOf } from './ranked';
import type { Rank, RankBout, Store } from './store';

interface Side {
  owner: string;
  name: string;
  build: Build;
  rating: number;
  human: boolean;
}

/** 前のシーズンを締める: 届いた階級の報酬を配り、レートを半分戻して成績を空にする。締めた人数を返す */
export function settleSeasons(store: Store, now: number, seed: number): number {
  const cur = seasonOf(RANKED, now);
  const stale = store.ranks().filter((r) => (r.season ?? 0) < cur);
  stale.forEach((r, i) => {
    const next: Rank = { ...r, rating: carryRating(RANKED, r.rating), wins: 0, losses: 0, draws: 0, season: cur };
    delete next.last;
    delete next.peak;
    const tier = tierReward(RANKED, Math.max(r.peak ?? r.rating, r.rating), gamesOf(r));
    const acc = store.accountById(r.account);
    if (tier && acc) {
      // 癖付きパーツの抽選の種は、締めの種と並びの番号から
      const g = grantPrize(acc.save.wallet, tier.reward, GAME_DATA, SHOP, acc.save.progress.league, rngF(seed + i));
      store.setSave(acc.id, { ...acc.save, wallet: g.wallet });
      next.seasonPrize = { season: r.season ?? cur - 1, tier: tier.key, prize: tier.reward, loot: g.loot };
    }
    store.putRank(next);
  });
  return stale.length;
}

/** 並べる: 待った回数が多い人を先に選び、レート＋揺れの順に並べる */
function lineUp(pool: Rank[], r: () => number): { picked: Rank[]; left: Rank[] } {
  const cap = RANKED.maxPairs * 2;
  const byWait = pool
    .map((x) => ({ x, w: x.waited ?? 0, j: r() }))
    .sort((a, b) => b.w - a.w || a.j - b.j)
    .map((o) => o.x);
  const keyed = byWait.slice(0, cap).map((x) => ({ x, k: x.rating + (r() * 2 - 1) * RANKED.jitter }));
  keyed.sort((a, b) => a.k - b.k || (a.x.account < b.x.account ? -1 : 1));
  return { picked: keyed.map((o) => o.x), left: byWait.slice(cap) };
}

/** 組み合わせ: 隣どうし。直前と同じ相手なら次の人と入れ替える。余った1人は近いレートの NPC と */
function pairUp(store: Store, list: Rank[], r: () => number): { pairs: [Side, Side][]; idle: Rank[] } {
  const side = (x: Rank): Side => ({
    owner: x.account,
    name: store.accountById(x.account)!.name,
    build: x.entry!.build,
    rating: x.rating,
    human: true,
  });
  const pairs: [Side, Side][] = [];
  const l = [...list];
  for (let i = 0; i + 1 < l.length; i += 2) {
    if (l[i]!.last === l[i + 1]!.account && l[i + 2]) [l[i + 1], l[i + 2]] = [l[i + 2]!, l[i + 1]!];
    pairs.push([side(l[i]!), side(l[i + 1]!)]);
  }
  const odd = l.length % 2 === 1 ? l.at(-1)! : null;
  if (!odd) return { pairs, idle: [] };
  if (!RANKED.npcFill) return { pairs, idle: [odd] };
  const near = houseNpcs()
    .sort((a, b) => Math.abs(a.rating - odd.rating) - Math.abs(b.rating - odd.rating) || (a.owner < b.owner ? -1 : 1))
    .slice(0, 3);
  pairs.push([side(odd), { ...near[Math.floor(r() * near.length) % near.length]!, human: false }]);
  return { pairs, idle: [] };
}

/**
 * 1回ぶんの試合を組んで計算し、レートを動かす。同じ間隔の中で2回呼んでも2回目は何もしない。
 * seed はこの回の組み合わせ・ステージ・試合の種のもと
 */
export function runRankRound(store: Store, now: number, seed: number): RankBout[] {
  settleSeasons(store, now, seed);
  const round = roundIndex(RANKED.roundMinutes, now);
  if (store.bout(`r${round}-0`)) return [];
  const season = seasonOf(RANKED, now);
  const r = rngF(seed);
  const pool = store
    .ranks()
    .filter((x) => x.entry && x.entry.engineVersion === ENGINE_VERSION && store.accountById(x.account));
  const { picked, left } = lineUp(pool, r);
  const { pairs, idle } = pairUp(store, picked, r);
  for (const x of [...left, ...idle]) store.putRank({ ...x, waited: (x.waited ?? 0) + 1 });

  const stages = Object.keys(GAME_DATA.stages);
  return pairs.map(([a, b], k) => {
    const stage = stages[Math.floor(r() * stages.length) % stages.length]!;
    const bseed = Math.floor(r() * 2 ** 32) >>> 0;
    const run = sim(GAME_DATA, a.build, b.build, stage, bseed, false);
    const score = run.win === 0 ? 1 : run.win === 1 ? 0 : 0.5;
    const after: [number, number] = [a.rating, b.rating];
    if (a.human) after[0] = Math.max(0, a.rating + eloDelta(a.rating, b.rating, score, RANKED.k));
    if (b.human) after[1] = Math.max(0, b.rating + eloDelta(b.rating, a.rating, 1 - score, RANKED.k));
    const bout: RankBout = {
      id: `r${round}-${k}`,
      season,
      at: now,
      owners: [a.owner, b.owner],
      names: [a.name, b.name],
      builds: [a.build, b.build],
      stage,
      seed: bseed,
      engineVersion: ENGINE_VERSION,
      win: run.win,
      t: run.t,
      ko: run.ko,
      before: [a.rating, b.rating],
      after,
    };
    store.putBout(bout);
    [a, b].forEach((s, i) => {
      if (!s.human) return;
      const cur = store.rank(s.owner) ?? freshRank(s.owner, now);
      store.putRank({
        ...cur,
        rating: after[i]!,
        peak: Math.max(cur.peak ?? cur.rating, after[i]!),
        season,
        wins: cur.wins + (run.win === i ? 1 : 0),
        losses: cur.losses + (run.win === 1 - i ? 1 : 0),
        draws: cur.draws + (run.win === -1 ? 1 : 0),
        last: (i === 0 ? b : a).owner,
        waited: 0,
      });
    });
    logBattle(store, {
      id: bout.id,
      at: now,
      mode: 'ranked',
      engineVersion: ENGINE_VERSION,
      stage,
      seed: bseed,
      builds: [a.build, b.build],
      owners: [a.owner, b.owner],
      run,
    });
    return bout;
  });
}
