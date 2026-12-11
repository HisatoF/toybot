// 予想試合（ADR-017）: 組み合わせ・予想の受付・締め切り後の計算と配りもの
// 予想はコインを賭けず、1 試合に 1 票を無料で入れる。当てると、票の割合に応じた予想ポイント（ADR-222、economy の votePoints）。
// 持ち主には勝ち負けに関係なくコインの報酬（ADR-008）
import { GAME_DATA, NPCS, SHOP } from '@toybot/data';
import { votePoints } from '@toybot/economy';
import { ENGINE_VERSION, rngF } from '@toybot/engine';
import { runSim } from './sim-runner';
import { addCoins, addPoints, ServerError } from './accounts';
import { logBattle } from './battle-log';
import { ghostCard, type GhostCard } from './ghosts';
import type { Match, Store } from './store';

/** NPC のゴーストの持ち主の頭につける印 */
export const NPC_OWNER = 'npc:';
/** 持ち主への報酬（仮の値） */
export const OWNER_REWARD = 50;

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

/** 票の数 [A, B] */
export function votesOf(m: Match): [number, number] {
  const v: [number, number] = [0, 0];
  for (const b of m.bets) v[b.side]++;
  return v;
}

/** 今の票で、その側を当てたらもらえる予想ポイント [A, B]（ADR-222） */
export function pointsIf(m: Match): [number, number] {
  const v = votesOf(m);
  return [votePoints(SHOP, v, 0), votePoints(SHOP, v, 1)];
}

export interface MatchView {
  id: string;
  stage: string;
  closesAt: number;
  cards: [GhostCard, GhostCard];
  /** 票の数 [A, B] */
  pools: [number, number];
  /** 今の票で、その側を当てたらもらえる予想ポイント（ADR-222） */
  points: [number, number];
  result?: Match['result'];
  /** 見ている人の票と、もらった予想ポイント（ログインしているときだけ） */
  mine?: { bets: { side: 0 | 1; amount: number }[]; payout: number };
}

export function matchView(store: Store, m: Match, me?: string): MatchView {
  const pools = votesOf(m);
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
    points: pointsIf(m),
  };
  if (m.result) v.result = m.result;
  if (me) {
    const bets = m.bets.filter((b) => b.account === me).map(({ side, amount }) => ({ side, amount }));
    v.mine = { bets, payout: m.payouts?.[me] ?? 0 };
  }
  return v;
}

/** 1 票を入れる（無料、1 試合に 1 票。ADR-222） */
export function placeVote(store: Store, matchId: string, account: string, side: 0 | 1, now: number) {
  const m = store.match(matchId);
  if (!m) throw new ServerError(404, '試合がない');
  if (m.result || now >= m.closesAt) throw new ServerError(409, '締め切りを過ぎている');
  if (m.owners.includes(account)) throw new ServerError(403, '自分のマシンの試合には予想できない');
  if (side !== 0 && side !== 1) throw new ServerError(400, 'side は 0 か 1');
  if (!store.accountById(account)) throw new ServerError(401, 'ログインしていない');
  if (m.bets.some((b) => b.account === account)) throw new ServerError(409, '予想は 1 試合に 1 票');
  m.bets.push({ account, side, amount: 1 });
  store.putMatch(m);
  return matchView(store, m, account);
}

/** 締め切り後に試合を計算し、当てた人に予想ポイントを配る（引き分けは誰も当たらない）。持ち主にはコイン */
export function settleMatch(store: Store, matchId: string, now: number): Match {
  const m = store.match(matchId);
  if (!m) throw new ServerError(404, '試合がない');
  if (m.result) return m;
  if (now < m.closesAt) throw new ServerError(409, 'まだ締め切り前');
  const x = runSim(GAME_DATA, m.builds[0], m.builds[1], m.stage, m.seed, false);
  m.result = { win: x.win, t: x.t, ko: x.ko };
  const pay: Record<string, number> = {};
  if (x.win !== -1) {
    const got = votePoints(SHOP, votesOf(m), x.win);
    for (const b of m.bets) if (b.side === x.win) pay[b.account] = got;
  }
  for (const [id, n] of Object.entries(pay)) addPoints(store, id, n);
  for (const o of m.owners) addCoins(store, o, OWNER_REWARD);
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
