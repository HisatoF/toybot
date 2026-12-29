'use strict';
// このファイルと SSH の接続設定は配布物の外に置く。標準出力をログに出さない。
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const path = require('node:path');

module.exports = function ownerLogin() {
  const { host, key } = JSON.parse(readFileSync(path.join(__dirname, '..', '.toybot-owner.json'), 'utf8'));
  if (!/^ubuntu@[\w.-]+$/.test(host) || !path.isAbsolute(key)) throw Error('SSH の接続設定を確認してください');
  const token = execFileSync(
    'ssh',
    [
      '-T',
      '-o',
      'StrictHostKeyChecking=yes',
      '-o',
      'BatchMode=yes',
      '-o',
      'IdentitiesOnly=yes',
      '-i',
      key,
      host,
      'cd /opt/toybot/packages/server/deploy && docker compose exec -T server node --disable-warning=ExperimentalWarning dist/owner.js',
    ],
    { encoding: 'utf8', timeout: 20000, windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'] },
  );
  if (!/^[\w-]{43}$/.test(token)) throw Error('本人確認に失敗しました');
  return token;
};
