// 世界大会の試合を組む（ADR-183）。決まった間隔（cup.json の roundMinutes）で main.ts から呼ぶ。
// - エントリー中の人をスコアに少しの揺れ（jitter）を足して並べ、隣どうしで組む＝近い相手からランダムに
// - 1回に組むのは maxPairs 組まで。あふれた人は次の回で先に組む
// - 奇数で余った1人はリーグの NPC と戦う（NPC のスコアは動かない）
// - 日が変わっていたら、前の日に試合をした人へその時の順位で日ごとの報酬を配る（hisato「報酬は日単位でもらえるように」）
// - 開催の回が変わっていたら、先に前の回を締めて、順位の報酬と勲章を配る（スコアは最初から、エントリーはそのまま）
import { CUP, GAME_DATA, SHOP } from '@toybot/data';
import { cupOf, dayOf, dayRewardFor, eloDelta, grantPrize, rewardFor, roundIndex } from '@toybot/economy';
import { ENGINE_VERSION, rngF } from '@toybot/engine';
import { runSim } from './sim-runner';
import type { Build } from '@toybot/types';
import { logBattle } from './battle-log';
import { houseNpcs } from './house';
import { freshCupRank, gamesOf } from './cup';
import type { CupBout, CupPrizeNote, CupRank, CupResult, Store } from './store';

interface Side {
  owner: string;
  name: string;
  build: Build;
  rating: number;
  human: boolean;
}

/** 報酬を財布に入れ、知らせを付ける（知らせは新しい 10 件まで） */
function pay(store: Store, r: CupRank, note: Omit<CupPrizeNote, 'loot'>, seed: number): void {
  const acc = store.accountById(r.account);
  if (!acc) return;
  // 癖付きパーツの抽選の種は、締めの種と順位から（同じ締めは同じ結果）
  const g = grantPrize(acc.save.wallet, note.prize, GAME_DATA, SHOP, acc.save.progress.league, rngF(seed + note.place));
  store.setSave(acc.id, { ...acc.save, wallet: g.wallet });
  r.prizes = [...(r.prizes ?? []), { ...note, loot: g.loot }].slice(-10);
}

/** 前の日を締める: その日に minGames 試合以上した人へ、その時のスコアの順位で日ごとの報酬 */
export function settleDays(store: Store, now: number, seed: number): number {
  const today = dayOf(CUP, now);
  const stale = store.cupRanks().filter((r) => r.day !== undefined && r.day < today);
  for (const d of [...new Set(stale.map((r) => r.day!))]) {
    const list = stale
      .filter((r) => r.day === d && (r.dayGames ?? 0) > 0)
      .sort((a, b) => b.rating - a.rating || (a.account < b.account ? -1 : 1));
    list.forEach((r, i) => {
      const prize = dayRewardFor(CUP, i + 1, list.length, r.dayGames ?? 0);
      if (prize) pay(store, r, { kind: 'day', id: d, place: i + 1, players: list.length, prize }, seed + d);
    });
  }
  for (const r of stale) store.putCupRank({ ...r, day: today, dayGames: 0 });
  return stale.length;
}

/** 前の回を締める: 順位で報酬を配り、勲章を付け、スコアと成績を最初に戻す（エントリーはそのまま）。締めた回の結果を返す */
export function settleCups(store: Store, now: number, seed: number): CupResult[] {
  const cur = cupOf(CUP, now);
  const stale = store.cupRanks().filter((r) => r.cup < cur);
  if (!stale.length) return [];
  const done: CupResult[] = [];
  for (const id of [...new Set(stale.map((r) => r.cup))].sort((a, b) => a - b)) {
    if (store.cupResult(id)) continue;
    const list = stale
      .filter((r) => r.cup === id && gamesOf(r) > 0)
      .sort((a, b) => b.rating - a.rating || (a.account < b.account ? -1 : 1));
    const n = list.length;
    const top: CupResult['top'] = [];
    list.forEach((r, i) => {
      const place = i + 1;
      const reward = rewardFor(CUP, place, n, gamesOf(r));
      const name = store.accountById(r.account)?.name ?? '?';
      if (place <= 10) top.push({ account: r.account, name, rating: r.rating, place, medal: reward?.medal ?? null });
      if (!reward) return;
      const { medal, coins, shards, locks, loot } = reward;
      pay(store, r, { kind: 'cup', id, place, players: n, prize: { coins, shards, locks, loot }, medal }, seed);
      r.medals = [...(r.medals ?? []), { cup: id, place, medal }];
    });
    const res: CupResult = { id, settledAt: now, players: n, top };
    store.putCupResult(res);
    done.push(res);
  }
  for (const r of stale) {
    const next: CupRank = { ...r, cup: cur, rating: CUP.start, wins: 0, losses: 0, draws: 0 };
    delete next.last;
    store.putCupRank(next);
  }
  return done;
}

/** 並べる: 待った回数が多い人を先に選び、レート＋揺れの順に並べる */
function lineUp(pool: CupRank[], r: () => number): { picked: CupRank[]; left: CupRank[] } {
  const cap = CUP.maxPairs * 2;
  const byWait = pool
    .map((x) => ({ x, w: x.waited ?? 0, j: r() }))
    .sort((a, b) => b.w - a.w || a.j - b.j)
    .map((o) => o.x);
  const keyed = byWait.slice(0, cap).map((x) => ({ x, k: x.rating + (r() * 2 - 1) * CUP.jitter }));
  keyed.sort((a, b) => a.k - b.k || (a.x.account < b.x.account ? -1 : 1));
  return { picked: keyed.map((o) => o.x), left: byWait.slice(cap) };
}

/** 組み合わせ: 隣どうし。直前と同じ相手なら次の人と入れ替える。余った1人は近いレートの NPC と */
function pairUp(store: Store, list: CupRank[], r: () => number): { pairs: [Side, Side][]; idle: CupRank[] } {
  const side = (x: CupRank): Side => ({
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
  if (!CUP.npcFill) return { pairs, idle: [odd] };
  const near = houseNpcs()
    .sort((a, b) => Math.abs(a.rating - odd.rating) - Math.abs(b.rating - odd.rating) || (a.owner < b.owner ? -1 : 1))
    .slice(0, 3);
  pairs.push([side(odd), { ...near[Math.floor(r() * near.length) % near.length]!, human: false }]);
  return { pairs, idle: [] };
}

/**
 * 1回ぶんの試合を組んで計算し、スコアを動かす。同じ間隔の中で2回呼んでも2回目は何もしない。
 * seed はこの回の組み合わせ・ステージ・試合の種のもと
 */
export function runCupRound(store: Store, now: number, seed: number): CupBout[] {
  settleDays(store, now, seed);
  settleCups(store, now, seed);
  const round = roundIndex(CUP.roundMinutes, now);
  if (store.bout(`w${round}-0`)) return [];
  const cup = cupOf(CUP, now);
  const r = rngF(seed);
  const pool = store
    .cupRanks()
    .filter((x) => x.entry && x.entry.engineVersion === ENGINE_VERSION && store.accountById(x.account));
  const { picked, left } = lineUp(pool, r);
  const { pairs, idle } = pairUp(store, picked, r);
  for (const x of [...left, ...idle]) store.putCupRank({ ...x, waited: (x.waited ?? 0) + 1 });

  const stages = Object.keys(GAME_DATA.stages);
  return pairs.map(([a, b], k) => {
    const stage = stages[Math.floor(r() * stages.length) % stages.length]!;
    const bseed = Math.floor(r() * 2 ** 32) >>> 0;
    const run = runSim(GAME_DATA, a.build, b.build, stage, bseed, false);
    const score = run.win === 0 ? 1 : run.win === 1 ? 0 : 0.5;
    const after: [number, number] = [a.rating, b.rating];
    if (a.human) after[0] = Math.max(0, a.rating + eloDelta(a.rating, b.rating, score, CUP.k));
    if (b.human) after[1] = Math.max(0, b.rating + eloDelta(b.rating, a.rating, 1 - score, CUP.k));
    const bout: CupBout = {
      id: `w${round}-${k}`,
      cup,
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
      const cur = store.cupRank(s.owner) ?? freshCupRank(s.owner, now);
      store.putCupRank({
        ...cur,
        rating: after[i]!,
        cup,
        day: dayOf(CUP, now),
        dayGames: (cur.day === dayOf(CUP, now) ? (cur.dayGames ?? 0) : 0) + 1,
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
      mode: 'cup',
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
