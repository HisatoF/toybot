// 世界大会（ADR-183）。hisato:「定期開催で、入賞や高順位で様々なアイテムが手にはいる」「ランクマッチと世界大会的な、分ける」
// - 週1回の勝ち抜き戦。受付（cup.json の closeEpoch から periodDays ごとに締め切り）までに機体をエントリーする
// - 締めたらランクマッチのレートの高い順にシードを付けて表に置く（上位どうしは決勝まで当たらない）。人が少なければ NPC で埋める
// - 締めてから roundMinutes ごとに1回戦ずつサーバーが計算して進める。引き分けは残りの耐久の割合が多い側、同じなら上のシード
// - 終わったら勝ち残り（優勝・準優勝・ベスト4…）で報酬を配り、勲章を付ける（ADR-125: 財布はサーバーが持つ）
import { CUP, GAME_DATA, RANKED, SHOP } from '@toybot/data';
import {
  bestOf,
  bracketSize,
  cupClose,
  cupReward,
  cupRoundAt,
  grantPrize,
  openCup,
  roundsOf,
  seedOrder,
} from '@toybot/economy';
import { ENGINE_VERSION, rngF, sim } from '@toybot/engine';
import type { Build, CupReward } from '@toybot/types';
import { ServerError } from './accounts';
import { logBattle } from './battle-log';
import { checkEntry, houseNpcs, isNpc } from './house';
import { cardOf } from './ranked';
import { runReplay, type Replay } from './replay';
import type { GhostCard } from './ghosts';
import type { Cup, CupGame, CupPlayer, Rank, Store } from './store';

const blank = (id: number): Cup => ({ id, entries: [] });

/** エントリーする（出し直しも同じ）。受付中の回に入る */
export function enterCup(store: Store, account: string, build: Build, now: number): CupHome {
  checkEntry(store, account, build);
  const id = openCup(CUP, now);
  const c = store.cup(id) ?? blank(id);
  c.entries = [...c.entries.filter((e) => e.account !== account), { account, build: structuredClone(build), at: now }];
  store.putCup(c);
  return cupHome(store, account, now);
}

export function leaveCup(store: Store, account: string, now: number): CupHome {
  const c = store.cup(openCup(CUP, now));
  if (c) {
    c.entries = c.entries.filter((e) => e.account !== account);
    store.putCup(c);
  }
  return cupHome(store, account, now);
}

/** 表を作る: レートの高い順にシード。fillTo に届かなければ NPC（強いリーグから）で埋め、残りは空き枠（上のシードの不戦勝） */
function draw(store: Store, c: Cup): void {
  const humans: CupPlayer[] = c.entries
    .filter((e) => store.accountById(e.account))
    .map((e) => ({
      owner: e.account,
      name: store.accountById(e.account)!.name,
      build: e.build,
      rating: store.rank(e.account)?.rating ?? RANKED.start,
    }))
    .sort((a, b) => b.rating - a.rating || (a.owner < b.owner ? -1 : 1))
    .slice(0, CUP.maxSize);
  const npcs = houseNpcs().sort((a, b) => b.rating - a.rating || (a.owner < b.owner ? -1 : 1));
  const players = [...humans, ...npcs.slice(0, Math.max(0, CUP.fillTo - humans.length))].sort(
    (a, b) => b.rating - a.rating || (isNpc(a.owner) ? 1 : 0) - (isNpc(b.owner) ? 1 : 0),
  );
  const size = bracketSize(CUP, players.length);
  const order = seedOrder(size);
  const slot = (i: number) => (order[i]! < players.length ? order[i]! : null);
  const first: CupGame[] = [];
  for (let i = 0; i < size; i += 2) first.push({ a: slot(i), b: slot(i + 1) });
  c.players = players;
  c.size = size;
  c.engineVersion = ENGINE_VERSION;
  c.games = [first];
}

/** 1回戦ぶんを計算し、次の回戦の組を作る */
function playRound(store: Store, c: Cup, round: number, seed: number, now: number): void {
  const games = c.games![round - 1]!;
  const r = rngF(seed);
  const stages = Object.keys(GAME_DATA.stages);
  games.forEach((g, i) => {
    if (g.a === null || g.b === null) {
      g.w = g.a === null ? 1 : 0;
      return;
    }
    const pa = c.players![g.a]!,
      pb = c.players![g.b]!;
    g.stage = stages[Math.floor(r() * stages.length) % stages.length]!;
    g.seed = Math.floor(r() * 2 ** 32) >>> 0;
    const run = sim(GAME_DATA, pa.build, pb.build, g.stage, g.seed, false);
    g.ko = run.ko;
    g.t = run.t;
    if (run.win === -1) {
      const left = (k: 0 | 1) => run.M[k]!.hp / run.M[k]!.s.hp;
      g.tie = true;
      g.w = left(1) > left(0) ? 1 : left(0) > left(1) ? 0 : g.a < g.b ? 0 : 1;
    } else g.w = run.win;
    logBattle(store, {
      id: `c${c.id}-${round}-${i}`,
      at: now,
      mode: 'cup',
      engineVersion: c.engineVersion!,
      stage: g.stage,
      seed: g.seed,
      builds: [pa.build, pb.build],
      owners: [pa.owner, pb.owner],
      run,
    });
  });
  if (games.length > 1) {
    const next: CupGame[] = [];
    const up = (g: CupGame) => (g.w === 0 ? g.a : g.b);
    for (let i = 0; i < games.length; i += 2) next.push({ a: up(games[i]!), b: up(games[i + 1]!) });
    c.games!.push(next);
  }
}

/** 何回戦まで終わったか */
const played = (c: Cup) => (c.games ?? []).filter((r) => r.every((g) => g.w !== undefined)).length;

/** 出場者ごとの勝ち残り（ベスト何か）。まだ負けていなければ null */
function bestOfPlayers(c: Cup): (number | null)[] {
  const rounds = roundsOf(c.size!);
  const out: (number | null)[] = c.players!.map(() => null);
  c.games!.forEach((rg, ri) =>
    rg.forEach((g) => {
      if (g.w === undefined) return;
      const loser = g.w === 0 ? g.b : g.a;
      if (loser !== null) out[loser] = bestOf(rounds, ri + 1);
      if (ri + 1 === rounds) {
        const w = g.w === 0 ? g.a : g.b;
        if (w !== null) out[w] = 1;
      }
    }),
  );
  return out;
}

/** 報酬を配る */
function settle(store: Store, c: Cup, seed: number, now: number): void {
  const best = bestOfPlayers(c);
  c.players!.forEach((p, i) => {
    if (isNpc(p.owner)) return;
    const acc = store.accountById(p.owner);
    if (!acc) return;
    const b = best[i] ?? c.size!;
    const reward = cupReward(CUP, b);
    const g = grantPrize(acc.save.wallet, reward, GAME_DATA, SHOP, acc.save.progress.league, rngF(seed + i));
    store.setSave(acc.id, { ...acc.save, wallet: g.wallet });
    const rk: Rank = store.rank(p.owner) ?? { account: p.owner, rating: RANKED.start, wins: 0, losses: 0, draws: 0 };
    store.putRank({
      ...rk,
      medals: [...(rk.medals ?? []), { cup: c.id, best: b, medal: reward.medal }],
      cupPrize: { cup: c.id, best: b, reward, loot: g.loot },
    });
  });
  c.settledAt = now;
}

/**
 * 締め切りを過ぎた大会を進める（main.ts が決まった間隔で呼ぶ）。表を作り、時刻の来た回戦を計算し、終わったら報酬を配る。
 * 何度呼んでも、同じ時刻なら同じところまでしか進まない
 */
export function runCups(store: Store, now: number, seed: number): void {
  const open = openCup(CUP, now);
  for (const id of [open - 2, open - 1]) {
    if (id < 1) continue;
    const c = store.cup(id);
    if (!c || c.settledAt) continue;
    if (!c.games) {
      if (!c.entries.length) continue;
      draw(store, c);
    }
    const rounds = roundsOf(c.size!);
    for (let r = played(c) + 1; r <= rounds && cupRoundAt(CUP, id, r) <= now; r++)
      playRound(store, c, r, seed + r, now);
    if (played(c) === rounds) settle(store, c, seed, now);
    store.putCup(c);
  }
}

/** 表の上の1人（画面に出す物）。作戦は見せない */
export interface CupSeat {
  seed: number;
  name: string;
  npc: boolean;
  rating: number;
  card: GhostCard;
  me: boolean;
}
export interface CupGameView {
  round: number;
  i: number;
  a: CupSeat | null;
  b: CupSeat | null;
  w: 0 | 1 | null;
  ko: boolean;
  tie: boolean;
  /** 不戦勝（試合なし） */
  bye: boolean;
}
export interface CupHome {
  now: number;
  /** 受付中の回 */
  open: { id: number; closeAt: number; entrants: number; entry: { card: GhostCard; at: number } | null };
  /** いちばん新しい締めた回（進行中か、終わった物）。まだなければ null */
  last: {
    id: number;
    size: number;
    rounds: number;
    played: number;
    nextAt: number | null;
    /** ベスト8から先の表（回戦ごと） */
    top: CupGameView[][];
    /** 自分の試合（勝ち上がりの道） */
    path: CupGameView[];
    /** 自分の勝ち残り（まだ負けていなければ null）。出ていなければ undefined */
    best?: number | null;
    champion: CupSeat | null;
  } | null;
  /** まだ見ていない大会の報酬と、もらった勲章 */
  prize: Rank['cupPrize'] | null;
  medals: NonNullable<Rank['medals']>;
  rewards: CupReward[];
}

function seatOf(c: Cup, account: string, i: number | null): CupSeat | null {
  if (i === null) return null;
  const p = c.players![i]!;
  return {
    seed: i + 1,
    name: p.name,
    npc: isNpc(p.owner),
    rating: p.rating,
    card: cardOf(p.owner, p.build),
    me: p.owner === account,
  };
}
const gameView = (c: Cup, account: string, g: CupGame, round: number, i: number): CupGameView => ({
  round,
  i,
  a: seatOf(c, account, g.a),
  b: seatOf(c, account, g.b),
  w: g.w ?? null,
  ko: !!g.ko,
  tie: !!g.tie,
  bye: g.a === null || g.b === null,
});

function lastView(c: Cup, account: string): NonNullable<CupHome['last']> {
  const rounds = roundsOf(c.size!);
  const seat = (i: number | null) => seatOf(c, account, i);
  const gv = (g: CupGame, round: number, i: number) => gameView(c, account, g, round, i);
  const all = c.games!.map((rg, ri) => rg.map((g, i) => gv(g, ri + 1, i)));
  const mi = c.players!.findIndex((p) => p.owner === account);
  const done = played(c);
  const best = bestOfPlayers(c);
  const fin = c.games![rounds - 1]?.[0];
  return {
    id: c.id,
    size: c.size!,
    rounds,
    played: done,
    nextAt: done < rounds ? cupRoundAt(CUP, c.id, done + 1) : null,
    top: all.slice(Math.max(0, rounds - 3)),
    path: mi < 0 ? [] : all.flat().filter((g) => (g.a?.me || g.b?.me) && !g.bye),
    ...(mi < 0 ? {} : { best: best[mi] }),
    champion: fin?.w === undefined ? null : seat(fin.w === 0 ? fin.a : fin.b),
  };
}

export function cupHome(store: Store, account: string, now: number): CupHome {
  const id = openCup(CUP, now);
  const c = store.cup(id) ?? blank(id);
  const e = c.entries.find((x) => x.account === account);
  const prev = [id - 1, id - 2].map((n) => store.cup(n)).find((x) => x?.games);
  const rk = store.rank(account);
  return {
    now,
    open: {
      id,
      closeAt: cupClose(CUP, id),
      entrants: c.entries.length,
      entry: e ? { card: cardOf(account, e.build), at: e.at } : null,
    },
    last: prev ? lastView(prev, account) : null,
    prize: rk?.cupPrize ?? null,
    medals: rk?.medals ?? [],
    rewards: CUP.rewards,
  };
}

/** 大会の報酬の知らせを見た */
export function seenCup(store: Store, account: string): void {
  const r = store.rank(account);
  if (!r?.cupPrize) return;
  const next = { ...r };
  delete next.cupPrize;
  store.putRank(next);
}

/** 大会の1試合の再生用の記録。作戦は自分の側だけ見せる（ADR-049） */
export function cupReplay(
  store: Store,
  id: number,
  round: number,
  i: number,
  account: string,
): { replay: Replay; game: CupGameView } {
  const c = store.cup(id);
  const g = c?.games?.[round - 1]?.[i];
  if (!c || !g || g.w === undefined || g.a === null || g.b === null || g.seed === undefined)
    throw new ServerError(404, '試合がない');
  const pa = c.players![g.a]!,
    pb = c.players![g.b]!;
  const replay = runReplay([pa.build, pb.build], g.stage!, g.seed, [pa.owner === account, pb.owner === account]);
  return { replay, game: gameView(c, account, g, round, i) };
}
