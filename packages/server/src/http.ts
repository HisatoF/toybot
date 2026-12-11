// node:http の薄い殻。JSON を読んで handle に渡し、JSON で返す
// batch を渡すと試合の計算を別のスレッドで済ませる（handleAsync、ADR-233）。そのときの store は巻き戻せるもの（SQLite）に限る
import { createServer, type Server } from 'node:http';
import { handle, handleAsync, type ApiEnv, type Res } from './api';
import type { SimBatch } from './sim-runner';

const MAX_BODY = 256 * 1024;

export function startHttp(env: ApiEnv, port: number, batch?: SimBatch): Server {
  const server = createServer((req, res) => {
    // 本体（ブラウザ・Electron）から呼べるようにする。置き場所に出すときは許す先を絞る
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type, authorization');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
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
  server.listen(port);
  return server;
}
