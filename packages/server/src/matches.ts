// 賭け試合（ADR-017）: 組み合わせ・予想の受付・締め切り後の計算と払い戻し
// 払い戻しはパリミュチュエル（ADR-007）。胴元の取り分は rules.betTake。持ち主には勝ち負けに関係なく報酬（ADR-008）
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, rngF, sim } from '@toybot/engine';
import { addCoins, ServerError } from './accounts';
import { logBattle } from './battle-log';
import { ghostCard, type GhostCard } from './ghosts';
import type { Match, Store } from './store';

/** NPC のゴーストの持ち主の頭につける印 */
export const NPC_OWNER = 'npc:';
/** 持ち主への報酬（仮の値） */
export const OWNER_REWARD = 50;
/** 1回の予想の上限 */
export const MAX_BET = 500;

/** 登録済みのゴーストから2台を選んで試合を組む。seed で組み合わせとステージが決まる */
export function scheduleMatch(store: Store, id: string, seed: number, closesAt: number): Match {
  const pool = store.ghosts().filter((g) => g.engineVersion === ENGINE_VERSION);
  // 遊ぶ人のゴーストが2台そろうまでは、NPC を相手に入れて試合を組む（持ち主なし、報酬は出ない）
  if (pool.length < 2)
    for (const b of NPCS)
      pool.push({ owner: `${NPC_OWNER}${b.name}`, build: b, wins: 0, losses: 0, engineVersion: ENGINE_VERSION });
  const r = rngF(seed);
  const i = Math.floor(r() * pool.length);
  let j = Math.floor(r() * (pool.length - 1));
  if (j >= i) j++;
  const stages = Object.keys(GAME_DATA.stages);
  const a = pool[i]!,
    b = pool[j]!;
  const m: Match = {
    id,
    owners: [a.owner, b.owner],
    builds: [a.build, b.build],
    stage: stages[Math.floor(r() * stages.length)]!,
    seed,
    engineVersion: ENGINE_VERSION,
    closesAt,
    bets: [],
  };
  store.putMatch(m);
  return m;
}

/** 今の配当（1枚あたりの戻り）。どちらかに予想がないときは null */
export function odds(m: Match, take = GAME_DATA.rules.betTake): [number | null, number | null] {
  const side = [0, 0];
  for (const b of m.bets) side[b.side]! += b.amount;
  const pot = (side[0]! + side[1]!) * (1 - take);
  return [side[0] ? pot / side[0] : null, side[1] ? pot / side[1] : null];
}

export interface MatchView {
  id: string;
  stage: string;
  closesAt: number;
  cards: [GhostCard, GhostCard];
  pools: [number, number];
  odds: [number | null, number | null];
  result?: Match['result'];
  /** 見ている人の予想と、配られた額（ログインしているときだけ） */
  mine?: { bets: { side: 0 | 1; amount: number }[]; payout: number };
}

export function matchView(store: Store, m: Match, me?: string): MatchView {
  const pools: [number, number] = [0, 0];
  for (const b of m.bets) pools[b.side] += b.amount;
  const card = (k: 0 | 1) => {
    const g = store.ghost(m.owners[k]);
    // 試合に出るのは組んだときの構成。戦績だけ今のものを見せる
    return ghostCard({
      owner: m.owners[k],
      build: m.builds[k],
      wins: g?.wins ?? 0,
      losses: g?.losses ?? 0,
      engineVersion: m.engineVersion,
    });
  };
  const v: MatchView = {
    id: m.id,
    stage: m.stage,
    closesAt: m.closesAt,
    cards: [card(0), card(1)],
    pools,
    odds: odds(m),
  };
  if (m.result) v.result = m.result;
  if (me) {
    const bets = m.bets.filter((b) => b.account === me).map(({ side, amount }) => ({ side, amount }));
    v.mine = { bets, payout: m.payouts?.[me] ?? 0 };
  }
  return v;
}

export function placeBet(store: Store, matchId: string, account: string, side: 0 | 1, amount: number, now: number) {
  const m = store.match(matchId);
  if (!m) throw new ServerError(404, '試合がない');
  if (m.result || now >= m.closesAt) throw new ServerError(409, '締め切りを過ぎている');
  if (m.owners.includes(account)) throw new ServerError(403, '自分のマシンの試合には予想できない');
  if (side !== 0 && side !== 1) throw new ServerError(400, 'side は 0 か 1');
  if (!Number.isInteger(amount) || amount < 1 || amount > MAX_BET) throw new ServerError(400, `額は 1〜${MAX_BET}`);
  if (!store.accountById(account)) throw new ServerError(401, 'ログインしていない');
  if (!addCoins(store, account, -amount)) throw new ServerError(409, 'コインが足りない');
  m.bets.push({ account, side, amount });
  store.putMatch(m);
  return matchView(store, m, account);
}

/** 締め切り後に試合を計算し、当てた人に配る。引き分けや片側にしか予想がないときは全額返す */
export function settleMatch(store: Store, matchId: string, now: number, take = GAME_DATA.rules.betTake): Match {
  const m = store.match(matchId);
  if (!m) throw new ServerError(404, '試合がない');
  if (m.result) return m;
  if (now < m.closesAt) throw new ServerError(409, 'まだ締め切り前');
  const x = sim(GAME_DATA, m.builds[0], m.builds[1], m.stage, m.seed, false);
  m.result = { win: x.win, t: x.t, ko: x.ko };
  const pay: Record<string, number> = {};
  const add = (id: string, n: number) => {
    if (n > 0) pay[id] = (pay[id] ?? 0) + n;
  };
  const side = [0, 0];
  for (const b of m.bets) side[b.side]! += b.amount;
  if (x.win === -1 || !side[0] || !side[1]) {
    for (const b of m.bets) add(b.account, b.amount);
  } else {
    const pot = (side[0]! + side[1]!) * (1 - take);
    // 端数は切り捨て（胴元に残る）
    for (const b of m.bets) if (b.side === x.win) add(b.account, Math.floor((b.amount * pot) / side[x.win]!));
  }
  for (const o of m.owners) add(o, OWNER_REWARD);
  for (const [id, n] of Object.entries(pay)) addCoins(store, id, n);
  m.payouts = pay;
  store.putMatch(m);
  // 戦績の記録（ADR-133）。賭け試合はゴースト同士なので、両側をプレイヤーの構成として数える（NPC は持ち主で見分ける）
  logBattle(store, {
    id: m.id,
    at: now,
    mode: 'bet',
    engineVersion: m.engineVersion,
    stage: m.stage,
    seed: m.seed,
    builds: m.builds,
    owners: m.owners,
    run: x,
  });
  if (x.win !== -1) {
    m.owners.forEach((o, k) => {
      const g = store.ghost(o);
      if (!g) return;
      if (k === x.win) g.wins++;
      else g.losses++;
      store.putGhost(g);
    });
  }
  return m;
}

/** 締め切りを過ぎてまだ計算していない試合をまとめて片づける */
export function settleDue(store: Store, now: number): Match[] {
  return store
    .matches()
    .filter((m) => !m.result && now >= m.closesAt)
    .map((m) => settleMatch(store, m.id, now));
}
