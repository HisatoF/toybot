// node:http の薄い殻。JSON を読んで handle に渡し、JSON で返す
// batch を渡すと試合の計算を別のスレッドで済ませる（handleAsync、ADR-233）。そのときの store は巻き戻せるもの（SQLite）に限る
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { handle, handleAsync, type ApiEnv, type Res } from './api';
import type { SimBatch } from './sim-runner';
import { steamLoginRoute, type SteamVerify } from './steam-auth';

const MAX_BODY = 256 * 1024;

export interface HttpOptions {
  host?: string;
  batch?: SimBatch;
  /** 呼んでよい画面の出どころ（Origin）。'*' はどこからでも（手元用）。本体の Electron は app://toybot */
  origins?: '*' | string[];
  /** 1つの接続元が1分に送れる数。0 か未指定なら制限しない */
  perMinute?: number;
  /** Caddy などの後ろに置くときは true（接続元を X-Forwarded-For から読む） */
  trustProxy?: boolean;
  /** Steam のログイン（ADR-092）。なければ POST /login/steam は 404 */
  steam?: SteamVerify;
}

/** 接続元ごとの送りすぎの制限（1分の窓で数える） */
export function rateLimiter(perMinute: number, now: () => number = Date.now) {
  const seen = new Map<string, { start: number; n: number }>();
  return (key: string): boolean => {
    const t = now();
    const s = seen.get(key);
    if (!s || t - s.start >= 60_000) {
      if (seen.size > 50_000) seen.clear();
      seen.set(key, { start: t, n: 1 });
      return true;
    }
    return ++s.n <= perMinute;
  };
}

export function startHttp(env: ApiEnv, port: number, opts: HttpOptions = {}): Server {
  const { batch, origins = '*', perMinute = 0, trustProxy = false, steam } = opts;
  const allow = perMinute > 0 ? rateLimiter(perMinute) : () => true;
  const clientOf = (req: IncomingMessage) =>
    (trustProxy
      ? String(req.headers['x-forwarded-for'] ?? '')
          .split(',')[0]
          ?.trim()
      : '') ||
    req.socket.remoteAddress ||
    '?';
  const server = createServer((req, res) => {
    const origin = req.headers.origin;
    if (origins === '*') res.setHeader('access-control-allow-origin', '*');
    else if (origin && origins.includes(origin)) {
      res.setHeader('access-control-allow-origin', origin);
      res.setHeader('vary', 'origin');
    }
    res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type, authorization');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    if (!allow(clientOf(req))) return send(429, { error: '送る数が多すぎる。少し待ってからもう一度' });
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) req.destroy();
      else chunks.push(c);
    });
    req.on('end', () => {
      let body: unknown;
      try {
        body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : undefined;
      } catch {
        return send(400, { error: 'JSON が読めない' });
      }
      const auth = req.headers.authorization;
      const token = auth?.startsWith('Bearer ') ? auth.slice(7) : undefined;
      const url = new URL(req.url ?? '/', 'http://local');
      const q = { method: req.method ?? 'GET', path: url.pathname, token, body };
      const fail = (e: unknown) => {
        console.error(e);
        send(500, { error: 'サーバーの中で失敗した' });
      };
      try {
        if (q.method === 'POST' && q.path === '/login/steam') {
          if (!steam) return send(404, { error: 'ない' });
          steamLoginRoute(env, steam, body).then(reply, fail);
          return;
        }
        if (q.method === 'GET' && q.path === '/health') return send(200, { ok: true });
        if (!batch) return reply(handle(env, q));
        handleAsync(env, q, batch).then(reply, fail);
      } catch (e) {
        fail(e);
      }
    });
    function reply(r: Res) {
      send(r.status, r.body);
    }
    function send(status: number, body: unknown) {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
    }
  });
  server.listen(port, opts.host);
  return server;
}
