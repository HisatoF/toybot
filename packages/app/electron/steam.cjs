'use strict';
// Steam とのつなぎ（ADR-233、steamworks-ffi-node）。App ID と SDK がそろったときだけ動き、ないときは何もしない
// （ブラウザ版・手元の確かめと同じに動く）。App ID は環境変数 TOYBOT_STEAM_APPID か、実行ファイルの横の steam_appid.txt。
// テスト用の App ID は 480。SDK の redistributable_bin は配れないので、steamworks_sdk/ に各自で置く（README）
const fs = require('fs');
const path = require('path');

function readAppId(base) {
  if (process.env.TOYBOT_STEAM_APPID) return Number(process.env.TOYBOT_STEAM_APPID) || 0;
  for (const dir of [base, path.dirname(process.execPath)]) {
    try {
      return Number(fs.readFileSync(path.join(dir, 'steam_appid.txt'), 'utf8').trim()) || 0;
    } catch {
      // ない
    }
  }
  return 0;
}

/**
 * Electron の準備より前に呼ぶ（オーバーレイが画面をつかむため）。
 * 返り値: null（Steam なし）／{ restart: true }（Steam から起動し直す）／つないだ窓口
 */
function startSteam(base) {
  const appId = readAppId(base);
  if (!appId) return null;
  let SteamworksSDK;
  try {
    ({ SteamworksSDK } = require('steamworks-ffi-node'));
  } catch (e) {
    console.warn('[toybot] steamworks-ffi-node が読めないので Steam なしで動く', e.message);
    return null;
  }
  const steam = SteamworksSDK.getInstance();
  // 手元では packages/app/steamworks_sdk、配る形では resources/steamworks_sdk（electron-builder.yml の extraResources）
  const sdk = [path.join(base, 'steamworks_sdk'), path.join(process.resourcesPath || '', 'steamworks_sdk')].find((d) =>
    fs.existsSync(d),
  );
  if (sdk) steam.setSdkPath(sdk);
  try {
    // 製品版で Steam を通さず起動されたら、Steam から起動し直してもらう（テスト用の 480 では見ない）
    if (appId !== 480 && !process.env.TOYBOT_STEAM_NO_RESTART && steam.restartAppIfNecessary(appId))
      return { restart: true };
    if (!steam.init({ appId })) {
      console.warn('[toybot] Steam につながらないので Steam なしで動く（Steam は起動している？）');
      return null;
    }
  } catch (e) {
    console.warn('[toybot] Steam の準備に失敗したので Steam なしで動く', e.message);
    return null;
  }
  const timer = setInterval(() => steam.runCallbacks(), 250);
  timer.unref();
  return {
    restart: false,
    appId,
    /** Steam のゲームの言語（"japanese" など）。i18n.ts の platformLang が読む */
    lang: () => steam.apps.getCurrentGameLanguage(),
    deck: () => steam.utils.isSteamRunningOnSteamDeck(),
    /** 実績の解除。サーバーが確かめた結果だけで呼ぶ（コインと同じ考え、ADR-125） */
    unlock: (name) => steam.achievements.unlockAchievement(String(name)),
    /** サーバーのログイン用の券（16進）。サーバーが ISteamUserAuth/AuthenticateUserTicket で確かめる（ADR-092）。用途の名前はサーバーの STEAM_IDENTITY と同じ */
    webTicket: async () => {
      const r = await steam.user.getAuthTicketForWebApi('toybot-server');
      return r.success ? r.ticketHex : null;
    },
    stop: () => {
      clearInterval(timer);
      steam.shutdown();
    },
  };
}

module.exports = { startSteam };
