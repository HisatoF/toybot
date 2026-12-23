// 窓口の振り分け。HTTP から切り離してあるので、テストでは直接呼べる
import { decodeRecord, lagOf, RecordFormatError, type BattleRecord } from '@toybot/record';
import type { Build } from '@toybot/types';
import { devLogin, ServerError, takeDemoSave } from './accounts';
import {
  buyItem,
  enchantLoot,
  issueTickets,
  rollSpecial,
  scrapLoot,
  submitSolo,
  tradeLockFor,
  buyLookFor,
} from './solo';
import { replayOf } from './replay';
import { ghostCard, registerGhost } from './ghosts';
import { matchView, placeVote, scheduleMatch, settleDue } from './matches';
import { predictWeek, tradePointsFor } from './predict-week';
import { playRanked, rankedHome } from './ranked';
import { boutReplay, cupHome, enterCup, leaveCup, seenCup } from './cup';
import { runCupRound } from './cup-round';
import type { Store } from './store';
import { verifyRecord } from './verify';
import { throwIfMissing, withSims, type SimBatch } from './sim-runner';

export interface Req {
  method: string;
  path: string;
  token?: string;
  body?: unknown;
}
export interface Res {
  status: number;
  body: unknown;
}

export interface ApiEnv {
  store: Store;
  now: () => number;
  makeToken: () => string;
  /** 種を作る乱数（0 以上 2^32 未満の整数）。本番は crypto、テストは決まった列 */
  rand: () => number;
  /** 手元用の操作（試合をすぐ組む・締め切りを進める）を許すか */
  dev: boolean;
}

/**
 * 1つの要求を1つのまとまりとして書く。断る（ServerError）ときは、そこまでに書いた分を残す
 * （試合券は記録が正しくなくても使い切る）。思わぬ失敗のときだけ全部を巻き戻す
 */
export function handle(env: ApiEnv, req: Req): Res {
  return env.store.transaction(() => {
    try {
      const body = route(env, req);
      throwIfMissing();
      return { status: 200, body };
    } catch (e) {
      // 計算待ちの試合があれば、断る場合も含めて書き込みを全部捨ててやり直す（ADR-233）
      throwIfMissing();
      if (e instanceof ServerError) return { status: e.status, body: { error: e.message } };
      if (e instanceof RecordFormatError) return { status: 400, body: { error: e.message } };
      throw e;
    }
  });
}

/** 並びを覚えて、やり直しで同じ順に同じ値を返す（やり直しで相手や種が変わらないように） */
function replaying<T>(make: () => T): () => T {
  const seen: T[] = [];
  let i = 0;
  const f = () => (i < seen.length ? seen[i++]! : (seen.push(make()), seen[i++]!));
  return Object.assign(f, { rewind: () => (i = 0) });
}

/**
 * handle と同じ結果を返すが、試合の計算は batch（別のスレッド）で済ませる（ADR-233）。
 * 足りない試合があればその回の書き込みを捨て、計算を待ってから同じ要求をやり直す。
 * やり直しでも時刻・乱数・トークンは1回目と同じ値を使う
 */
export async function handleAsync(env: ApiEnv, req: Req, batch: SimBatch): Promise<Res> {
  const now = env.now();
  const rand = replaying(env.rand),
    token = replaying(env.makeToken);
  const fixed: ApiEnv = { ...env, now: () => now, rand, makeToken: token };
  return withSims(batch, () => {
    (rand as unknown as { rewind: () => void }).rewind();
    (token as unknown as { rewind: () => void }).rewind();
    return handle(fixed, req);
  });
}

const readRecord = (x: unknown): BattleRecord => decodeRecord(typeof x === 'string' ? x : JSON.stringify(x));

function route(env: ApiEnv, req: Req): unknown {
  const { store } = env;
  const body = (req.body ?? {}) as Record<string, unknown>;
  const viewer = () => (req.token ? store.accountByToken(req.token)?.id : undefined);
  const me = () => {
    const a = req.token ? store.accountByToken(req.token) : undefined;
    if (!a) throw new ServerError(401, 'ログインしていない');
    return a;
  };
  const key = `${req.method} ${req.path}`;
  if (key === 'POST /login') {
    if (!env.dev) throw new ServerError(404, 'ない');
    return devLogin(store, String(body.name ?? ''), env.makeToken);
  }
  if (key === 'GET /me') {
    const a = me();
    const g = store.ghost(a.id);
    return { account: a, ghost: g ? ghostCard(g) : null };
  }
  if (key === 'POST /demo-save') return takeDemoSave(store, me().id, body.save);
  if (key === 'POST /tickets')
    return issueTickets(store, me().id, env.rand, env.makeToken).map(({ id, seed, dropSeed }) => ({
      id,
      seed,
      dropSeed,
    }));
  if (key === 'POST /solo') {
    const rec = readRecord(body.record);
    const kind = body.kind === 'free' ? 'free' : 'league';
    // 遊んだ時刻と送った時刻はどちらも手元の時計。差だけを見るので時計のずれは効かない（ADR-133）
    const x = submitSolo(store, me().id, String(body.ticket ?? ''), rec, kind, {
      now: env.now(),
      ...lagOf(body.playedAt, body.sentAt),
    });
    return { save: x.state, coins: x.coins, drop: x.drop, rewards: x.rewards };
  }
  if (key === 'POST /buy') return buyItem(store, me().id, String(body.key ?? ''));
  if (key === 'POST /scrap') return scrapLoot(store, me().id, Number(body.loot));
  if (key === 'POST /lock') return tradeLockFor(store, me().id);
  if (key === 'POST /look') return buyLookFor(store, me().id, String(body.key ?? ''));
  if (key === 'POST /enchant')
    return enchantLoot(
      store,
      me().id,
      Number(body.loot),
      Array.isArray(body.lock) ? body.lock.map(Number) : [],
      env.rand,
    );
  if (key === 'POST /special-roll') return rollSpecial(store, me().id, String(body.key ?? ''), env.rand);
  if (key === 'POST /ghost') return ghostCard(registerGhost(store, me().id, body.build as Build));
  // ランクマッチ: 入口（成績と上位）と、1試合（相手・種はサーバーが決め、計算して返す）
  if (key === 'GET /ranked') return rankedHome(store, me().id, env.now());
  if (key === 'POST /ranked/play')
    return playRanked(store, me().id, body.build as Build, env.rand, env.now(), env.makeToken);
  // 世界大会（ADR-183）: 入口・エントリー・取り下げ・見た印・試合の再生。試合はサーバーが決まった間隔で組む
  if (key === 'GET /cup') return cupHome(store, me().id, env.now());
  if (key === 'POST /cup/entry') return enterCup(store, me().id, body.build as Build, env.now());
  if (key === 'POST /cup/leave') return leaveCup(store, me().id, env.now());
  if (key === 'POST /cup/seen') return (seenCup(store, me().id, env.now()), { ok: true });
  const cb = /^GET \/cup\/bouts\/([\w-]+)\/replay$/.exec(key);
  if (cb) return boutReplay(store, cb[1]!, me().id);
  if (key === 'POST /records') {
    me();
    const rec: BattleRecord =
      typeof body.record === 'string' ? decodeRecord(body.record) : decodeRecord(JSON.stringify(body.record));
    return verifyRecord(rec);
  }
  if (key === 'GET /matches') {
    settleDue(store, env.now());
    return store
      .matches()
      .sort((a, b) => b.closesAt - a.closesAt)
      .slice(0, 20)
      .map((m) => matchView(store, m, viewer()));
  }
  if (key === 'POST /predict/trade') return tradePointsFor(store, me().id, String(body.key ?? ''));
  if (key === 'GET /predict/week') return predictWeek(store, env.now(), viewer());
  const bet = /^POST \/matches\/([\w-]+)\/bets$/.exec(key);
  if (bet) {
    const side = body.side === 1 ? 1 : body.side === 0 ? 0 : -1;
    const id = me().id;
    const match = placeVote(store, bet[1]!, id, side as 0 | 1, env.now());
    return { match, save: store.accountById(id)!.save };
  }
  const rp = /^GET \/matches\/([\w-]+)\/replay$/.exec(key);
  if (rp) return replayOf(store, rp[1]!);
  if (env.dev && key === 'POST /dev/schedule') {
    const now = env.now();
    const id = `m${now.toString(36)}${store.matches().length}`;
    return matchView(
      store,
      scheduleMatch(store, id, Number(body.seed ?? now) >>> 0, now + Number(body.closeIn ?? 60_000)),
    );
  }
  if (env.dev && key === 'POST /dev/cup-round')
    return runCupRound(store, Number(body.at ?? env.now()), env.rand()).length;
  if (env.dev && key === 'POST /dev/settle')
    return settleDue(store, Number(body.at ?? env.now())).map((m) => matchView(store, m));
  throw new ServerError(404, 'ない');
}
