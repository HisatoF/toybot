// 窓口の振り分け。HTTP から切り離してあるので、テストでは直接呼べる
import { decodeRecord, RecordFormatError, type BattleRecord } from '@toybot/record';
import type { Build } from '@toybot/types';
import { devLogin, ServerError } from './accounts';
import { ghostCard, registerGhost } from './ghosts';
import { matchView, placeBet, scheduleMatch, settleDue } from './matches';
import type { Store } from './store';
import { verifyRecord } from './verify';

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
  /** 手元用の操作（試合をすぐ組む・締め切りを進める）を許すか */
  dev: boolean;
}

export function handle(env: ApiEnv, req: Req): Res {
  try {
    return { status: 200, body: route(env, req) };
  } catch (e) {
    if (e instanceof ServerError) return { status: e.status, body: { error: e.message } };
    if (e instanceof RecordFormatError) return { status: 400, body: { error: e.message } };
    throw e;
  }
}

function route(env: ApiEnv, req: Req): unknown {
  const { store } = env;
  const body = (req.body ?? {}) as Record<string, unknown>;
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
  if (key === 'POST /ghost') return ghostCard(registerGhost(store, me().id, body.build as Build));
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
      .map((m) => matchView(store, m));
  }
  const bet = /^POST \/matches\/([\w-]+)\/bets$/.exec(key);
  if (bet) {
    const side = body.side === 1 ? 1 : body.side === 0 ? 0 : -1;
    return placeBet(store, bet[1]!, me().id, side as 0 | 1, Number(body.amount), env.now());
  }
  if (env.dev && key === 'POST /dev/schedule') {
    const now = env.now();
    const id = `m${now.toString(36)}${store.matches().length}`;
    return matchView(
      store,
      scheduleMatch(store, id, Number(body.seed ?? now) >>> 0, now + Number(body.closeIn ?? 60_000)),
    );
  }
  if (env.dev && key === 'POST /dev/settle')
    return settleDue(store, Number(body.at ?? env.now())).map((m) => matchView(store, m));
  throw new ServerError(404, 'ない');
}
