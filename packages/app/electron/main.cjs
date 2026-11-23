'use strict';
// Electron の殻（ADR-086）。画面は vite で作った dist/index.html をそのまま読む。
// Steam への組み込み（steamworks）は段階2の次の手順で足す。
const { app, BrowserWindow, net, protocol } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

// file:// では module の script が読めないので、dist を app:// で配る
const DIST = path.join(__dirname, '..', 'dist');
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);
function serveDist() {
  protocol.handle('app', (req) => {
    const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.normalize(path.join(DIST, rel));
    if (!file.startsWith(DIST)) return new Response('not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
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
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  if (process.env.TOYBOT_SMOKE)
    win.webContents.on('console-message', (e) => console.log(`[page] ${e.level}: ${e.message}`));
  win.once('ready-to-show', () => {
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
