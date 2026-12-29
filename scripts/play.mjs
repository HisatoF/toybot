// 開発者の PC 専用。配布用の dist とビルド・セーブを共有しない。
import { fork, spawn } from 'node:child_process';
import { once } from 'node:events';
import { build } from 'vite';
import electron from 'electron';

const target = process.argv[2];
if (!['dev', 'prod'].includes(target)) throw Error('dev または prod を指定してください');
const local = target === 'dev';
const base = local ? 'http://127.0.0.1:8787' : 'https://toybot-api.tokotoko.uk';
console.log(`[toybot] ${target}  ${base}`);
process.env.VITE_SERVER_URL = base;
await build({
  root: 'packages/app',
  build: { outDir: '.play/' + target },
  logLevel: 'warn',
});

let server;
try {
  if (local) {
    server = fork('dist/main.js', [], {
      cwd: 'packages/server',
      env: {
        ...process.env,
        TOYBOT_ENV: 'development',
        PORT: '8787',
        DB: 'data/dev.db',
        SNAPSHOT_DIR: 'data/dev-snapshots',
        ALLOWED_ORIGINS: 'app://toybot',
      },
    });
    await Promise.race([
      once(server, 'message'),
      once(server, 'exit').then(() => {
        throw Error('ローカルサーバーを起動できません。8787 番の使用状況を確認してください');
      }),
    ]);
  }
  const game = spawn(electron, ['packages/app', '--toybot-' + target], { stdio: 'inherit' });
  const [code] = await once(game, 'exit');
  process.exitCode = code ?? 1;
} finally {
  server?.kill();
}
