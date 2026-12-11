// ランクマッチ（ネットの対人戦）。hisato:「1人で遊ぶ予想はいらない。代わりにネットのランクマッチを入れたい」
// - 相手は、ほかの人が出した構成（ゴースト）。相手の都合を待たずにいつでも遊べる（非同期の対人戦）
// - 対戦はサーバーが計算する（相手・ステージ・種もサーバーが決める）ので、手元で結果を選び直せない
// - 勝ち負けでレートが動く（イロレーティング）。出した構成は自分のゴーストになり、ほかの人の相手として出る
// - 守った側のレートも動く（hisato:「守った側のレートも動かして良いのではないか」）。自分で選んだ試合ではないので、動く大きさは半分
// - 人がそろうまでは、リーグの NPC が相手に混ざる（リーグが上の NPC ほどレートが高い）
// - 相手の作戦チップは見せない（ADR-049）
// - 勝つとフリー対戦と同じコインが入るが、1 日の最初の数勝だけ（ADR-221。主な報酬はレートと勲章）
import { CUP, GAME_DATA, LEAGUES, NPCS, SHOP, validateBuild } from '@toybot/data';
import { dayOf, missingItem, prize, rankCoins, rankCoinsLeft, seasonStep } from '@toybot/economy';
import { ENGINE_VERSION } from '@toybot/engine';
import { runSim } from './sim-runner';
import type { Build } from '@toybot/types';
import { ServerError } from './accounts';
import { logBattle } from './battle-log';
import { ghostCard, registerGhost, type GhostCard } from './ghosts';
import { NPC_OWNER } from './matches';
import { closeRankSeasons, seasonNow, seasonView } from './rank-season';
import { runReplay, type Replay } from './replay';
import type { Rank, SoloState, Store } from './store';

/** 最初のレートと、1試合で動く大きさ */
export const RANK_START = 1000;
export const RANK_K = 32;
/** 守った側（出してあるマシンが挑まれた）が動く大きさ。自分で選んだ試合ではないので半分 */
export const RANK_K_DEFENSE = 16;
/** 相手の候補: レートが近い順にこの数までから選ぶ */
const NEAR = 6;
/** NPC のレート: いちばん下のリーグの値と、リーグ1つぶんの差 */
const NPC_BASE = 820;
const NPC_STEP = 70;

export interface RankView {
  name: string;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
}
/** 留守のあいだに、出してあるマシンが守った結果（勝ち負けの数と、レートの動きの合計） */
export type Away = NonNullable<Rank['away']>;

interface Foe {
  owner: string;
  name: string;
  build: Build;
  rating: number;
}

const fresh = (account: string): Rank => ({ account, rating: RANK_START, wins: 0, losses: 0, draws: 0 });

/** イロレーティングで動く点（勝ち 1・引き分け 0.5・負け 0 と、勝つ見込みとの差） */
export function eloDelta(mine: number, theirs: number, score: number, k = RANK_K): number {
  const expect = 1 / (1 + 10 ** ((theirs - mine) / 400));
  return Math.round(k * (score - expect));
}

/** リーグの NPC を相手の候補にする（リーグが上ほどレートが高い） */
function houseFoes(): Foe[] {
  const out: Foe[] = [];
  LEAGUES.forEach((lg, i) => {
    for (const nm of lg.npcs) {
      const b = NPCS.find((n) => n.name === nm);
      if (b) out.push({ owner: `${NPC_OWNER}${nm}`, name: nm, build: b, rating: NPC_BASE + NPC_STEP * i });
    }
  });
  return out;
}

/** 相手の候補: ほかの人のゴースト（今のエンジンの版で出した物）と NPC */
function foes(store: Store, me: string): Foe[] {
  const players = store
    .ghosts()
    .filter((g) => g.owner !== me && g.engineVersion === ENGINE_VERSION)
    .map((g) => ({
      owner: g.owner,
      name: store.accountById(g.owner)?.name ?? g.build.name,
      build: g.build,
      rating: store.rank(g.owner)?.rating ?? RANK_START,
    }));
  return [...players, ...houseFoes()];
}

const view = (store: Store, r: Rank): RankView => ({
  name: store.accountById(r.account)?.name ?? '?',
  rating: r.rating,
  wins: r.wins,
  losses: r.losses,
  draws: r.draws,
});

/** ランクマッチの入口: 自分の成績・順位・上位の人 */
export function rankedHome(store: Store, account: string, now = 0) {
  closeRankSeasons(store, now);
  const all = store
    .ranks()
    .filter((r) => r.wins + r.losses + r.draws > 0)
    .sort((a, b) => b.rating - a.rating || (a.account < b.account ? -1 : 1));
  const mine = store.rank(account) ?? fresh(account);
  const at = all.findIndex((r) => r.account === account);
  return {
    me: view(store, mine),
    /** 留守のあいだに守った結果（次に自分で対戦するまで出す）。なければ null */
    away: mine.away ?? null,
    /** 順位（1 が一番上）。まだ1試合もしていなければ null */
    place: at < 0 ? null : at + 1,
    players: all.length,
    top: all.slice(0, 10).map((r) => view(store, r)),
    /** 今日あと何回、勝ってコインがもらえるか（ADR-221）と、その額 */
    coinsLeft: rankCoinsLeft(SHOP, dayOf(CUP, now), mine.coinDay),
    coinPrize: prize(SHOP, store.accountById(account)?.save.progress.league ?? 0, 0, 'free'),
    /** 季節と勲章（ADR-221） */
    season: seasonView(store, account, now),
  };
}

export interface RankedResult {
  replay: Replay;
  opp: { card: GhostCard; rating: number; npc: boolean };
  win: -1 | 0 | 1;
  before: number;
  after: number;
  me: RankView;
  place: number | null;
  /** もらったコインと、今日あと何回もらえるか（ADR-221）。コインが入ったら新しい財布 */
  coins: number;
  coinsLeft: number;
  save: SoloState;
}

/**
 * ランクマッチを1試合する。build は今の自分の構成（持っている物だけで組んであること）。
 * rand は 0 以上 2^32 未満の整数（相手・ステージ・試合の種を決める）
 */
export function playRanked(
  store: Store,
  account: string,
  build: Build,
  rand: () => number,
  now: number,
  makeId: () => string,
): RankedResult {
  // 前の季節の勲章を先に渡す（財布が変わるので、そのあとで読む）
  closeRankSeasons(store, now);
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const errs = validateBuild(build);
  if (errs.length) throw new ServerError(400, `構成が正しくない: ${errs[0]}`);
  const miss = missingItem(acc.save.wallet, SHOP, GAME_DATA, build);
  if (miss) throw new ServerError(400, `持っていない物を使っている: ${miss}`);

  const mine = store.rank(account) ?? fresh(account);
  // レートが近い相手から選ぶ。直前と同じ相手は、ほかに候補がいれば外す
  const near = foes(store, account)
    .filter((f, _, all) => all.length <= 1 || f.owner !== mine.last)
    .sort((a, b) => Math.abs(a.rating - mine.rating) - Math.abs(b.rating - mine.rating) || (a.owner < b.owner ? -1 : 1))
    .slice(0, NEAR);
  const foe = near[rand() % near.length];
  if (!foe) throw new ServerError(503, '相手がいない');
  const stages = Object.keys(GAME_DATA.stages);
  const stage = stages[rand() % stages.length]!;
  const seed = rand() >>> 0;

  // 再生用の記録（自分の作戦は見せ、相手の作戦は抜く）
  const replay = runReplay([build, foe.build], stage, seed, [true, false]);
  const score = replay.win === 0 ? 1 : replay.win === 1 ? 0 : 0.5;
  const after = Math.max(0, mine.rating + eloDelta(mine.rating, foe.rating, score));
  const next: Rank = {
    ...mine,
    rating: after,
    wins: mine.wins + (replay.win === 0 ? 1 : 0),
    losses: mine.losses + (replay.win === 1 ? 1 : 0),
    draws: mine.draws + (replay.win === -1 ? 1 : 0),
    last: foe.owner,
    season: seasonStep(mine.season, seasonNow(now), after),
  };
  // 自分で対戦したので、留守のあいだの結果は見終わったことにする
  delete next.away;
  // コインは 1 日の最初の数勝だけ（ADR-221）
  const today = dayOf(CUP, now);
  const rc = rankCoins(SHOP, acc.save.progress.league, replay.win, today, mine.coinDay);
  next.coinDay = rc.got;
  store.putRank(next);
  const save = rc.coins
    ? { ...acc.save, wallet: { ...acc.save.wallet, money: acc.save.wallet.money + rc.coins } }
    : acc.save;
  if (rc.coins) store.setSave(account, save);
  // 出した構成が自分のゴーストになる（ほかの人の相手として出る）
  registerGhost(store, account, build);
  // 守った側（人のゴースト）: 戦績を残し、レートも動かす（動く大きさは半分）。留守のあいだの結果として貯める
  const g = foe.owner.startsWith(NPC_OWNER) ? undefined : store.ghost(foe.owner);
  if (g) {
    if (replay.win === 1) g.wins++;
    else if (replay.win === 0) g.losses++;
    store.putGhost(g);
    const theirs = store.rank(foe.owner) ?? fresh(foe.owner);
    const d = eloDelta(theirs.rating, mine.rating, 1 - score, RANK_K_DEFENSE);
    const away = theirs.away ?? { wins: 0, losses: 0, delta: 0 };
    store.putRank({
      ...theirs,
      rating: Math.max(0, theirs.rating + d),
      away: {
        wins: away.wins + (replay.win === 1 ? 1 : 0),
        losses: away.losses + (replay.win === 0 ? 1 : 0),
        delta: away.delta + d,
      },
    });
  }
  logBattle(store, {
    id: makeId(),
    at: now,
    mode: 'ranked',
    engineVersion: ENGINE_VERSION,
    stage,
    seed,
    builds: [build, foe.build],
    owners: [account, foe.owner],
    run: runSim(GAME_DATA, build, foe.build, stage, seed, false),
  });
  const card = ghostCard({
    owner: foe.owner,
    build: foe.build,
    wins: g?.wins ?? 0,
    losses: g?.losses ?? 0,
    engineVersion: ENGINE_VERSION,
  });
  const home = rankedHome(store, account, now);
  return {
    replay,
    opp: { card: { ...card, name: foe.name }, rating: foe.rating, npc: foe.owner.startsWith(NPC_OWNER) },
    win: replay.win,
    before: mine.rating,
    after,
    me: home.me,
    place: home.place,
    coins: rc.coins,
    coinsLeft: home.coinsLeft,
    save,
  };
}
