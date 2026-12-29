'use strict';
// Electron の殻（ADR-086）。画面は vite で作った dist/index.html をそのまま読む。
// Steam とのつなぎは steam.cjs、セーブのファイルは save.cjs、画面への窓口は preload.cjs（ADR-233）
const { app, BrowserWindow, ipcMain, net, protocol } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const { saveStore } = require('./save.cjs');
const { startSteam } = require('./steam.cjs');

// 置き場所の名前を固定する（パッケージ名 @toybot/app のままだと分かりにくい）。
// Steam のクラウドセーブ（Auto-Cloud）はこのフォルダーの save/toybot-save.json を指す
const target = !app.isPackaged && ['dev', 'prod'].find((t) => process.argv.includes('--toybot-' + t));
app.setPath('userData', path.join(app.getPath('appData'), 'ToybotGambit' + (target ? '-' + target : '')));
if (target && !app.requestSingleInstanceLock()) process.exit(0);
let ownerToken = null;
if (target === 'prod') {
  try {
    ownerToken = require('../../../scripts/owner.cjs')();
  } catch {
    console.error('[toybot] 本番の本人確認に失敗しました。.toybot-owner.json と SSH 接続を確認してください。');
    process.exit(1);
  }
}
ipcMain.on('owner:available', (e) => (e.returnValue = !!ownerToken));
const save = saveStore(path.join(app.getPath('userData'), 'save'));

// Steam は窓を作る前に（オーバーレイのため）。つながらなければ何もしない
const steam = target ? null : startSteam(path.join(__dirname, '..'));
if (steam && steam.restart) app.exit(0);
ipcMain.on('host:lang', (e) => {
  try {
    e.returnValue = steam ? steam.lang() : '';
  } catch {
    e.returnValue = '';
  }
});
ipcMain.on('steam:available', (e) => (e.returnValue = !!steam));
ipcMain.handle('steam:unlock', (_e, name) => (steam ? steam.unlock(name) : false));
ipcMain.handle('steam:ticket', () => (steam ? steam.webTicket() : null));
ipcMain.on('save:load', (e) => (e.returnValue = save.load()));
ipcMain.on('save:write', (_e, items) => {
  try {
    save.write(items);
  } catch (err) {
    console.error('[toybot] セーブを書けなかった', err);
  }
});

// file:// では module の script が読めないので、dist を app:// で配る
const DIST = path.join(__dirname, '..', target ? '.play/' + target : 'dist');
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);
function serveDist() {
  protocol.handle('app', async (req) => {
    const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.normalize(path.join(DIST, rel));
    if (new URL(req.url).host !== 'toybot' || !file.startsWith(DIST + path.sep))
      return new Response('not found', { status: 404 });
    const response = await net.fetch(pathToFileURL(file).toString());
    if (!target || rel !== 'index.html') return response;
    const headers = new Headers(response.headers);
    const api = target === 'dev' ? 'http://127.0.0.1:8787' : 'https://toybot-api.tokotoko.uk';
    headers.set(
      'Content-Security-Policy',
      "default-src 'self'; object-src 'none'; base-uri 'none'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self' " +
        api,
    );
    return new Response(response.body, { status: response.status, headers });
  });
}

const t0 = Date.now();
function open() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: '#22303A',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload.cjs') },
  });
  // 本人用のトークンはメインプロセスだけで扱う。画面にもセーブにも渡さない。
  if (ownerToken) {
    win.webContents.session.webRequest.onBeforeSendHeaders(
      { urls: ['https://toybot-api.tokotoko.uk/*'] },
      ({ requestHeaders, webContentsId, method, url }, done) => {
        if (
          webContentsId === win.webContents.id &&
          method !== 'OPTIONS' &&
          new URL(url).origin === 'https://toybot-api.tokotoko.uk' &&
          (requestHeaders.Origin ?? requestHeaders.origin) === 'app://toybot'
        ) {
          requestHeaders.Authorization = 'Bearer ' + ownerToken;
        }
        done({ requestHeaders });
      },
    );
  }
  if (process.env.TOYBOT_SMOKE)
    win.webContents.on('console-message', (e) => console.log(`[page] ${e.level}: ${e.message}`));
  if (target) {
    win.webContents.session.webRequest.onCompleted(({ url, method, statusCode }) => {
      const { origin, pathname } = new URL(url);
      if (method !== 'OPTIONS' && ['/me', '/login', '/tickets', '/solo'].includes(pathname))
        console.log(`[toybot] ${origin}${pathname} ${statusCode}`);
    });
  }
  win.once('ready-to-show', () => {
    if (target) win.setTitle(`Toybot Gambit [${target}]`);
    win.show();
    // 起動から画面が出るまで（ADR-095 の起動10秒の確認用）
    console.log(`[toybot] ready-to-show ${Date.now() - t0} ms`);
    if (process.env.TOYBOT_SMOKE) {
      setTimeout(
        async () => {
          const s = await win.webContents.executeJavaScript('JSON.stringify(window.__toybot)');
          console.log(`[toybot] stats ${s}`);
          app.quit();
        },
        Number(process.env.TOYBOT_SMOKE) || 4000,
      );
    }
  });
  const q = process.env.TOYBOT_QUERY ? `?${process.env.TOYBOT_QUERY}` : '';
  win.loadURL(`app://toybot/index.html${q}`);
}
app.whenReady().then(() => {
  serveDist();
  open();
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => steam && !steam.restart && steam.stop());
