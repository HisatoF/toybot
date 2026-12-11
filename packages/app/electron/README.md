# Electron の殻（デスクトップ版）

`npm run electron -w @toybot/app` で、vite で作った画面を Electron の窓で開く（ADR-086）。

| ファイル | すること |
| --- | --- |
| `main.cjs` | 窓を作り、`app://` で `dist/` を配る。Steam・セーブの用事を受ける |
| `preload.cjs` | 画面に `window.toybotHost` だけを見せる（sandbox のまま） |
| `save.cjs` | セーブのファイル（下） |
| `steam.cjs` | Steam とのつなぎ（下） |

## セーブのファイル（ADR-233）

画面は今までどおり `localStorage` を読み書きし、`src/save-file.ts` が `toybot.*` の値を1つの JSON に写す。

- 置き場所: Electron の userData（`<appData>/ToybotGambit`）の `save/toybot-save.json`。Windows なら `%APPDATA%\ToybotGambit\save\`
- 起動時はファイルが正（Steam のクラウドで別の PC から来た分を使う）。ファイルがまだなければ今の `localStorage` で作る
- 書くときは別名で書いてから置き換える（途中で落ちても壊れない）
- Steam のクラウドは **Auto-Cloud** で、Steamworks の画面で上のフォルダーを指す（Windows を元にして、macOS・Linux は Root Override で同じ場所に寄せる）
- コインと進みの正はサーバー（ADR-125）。ファイルに入るのは手元の分（確認待ち・設定・機体の並びなど）

## Steam につなぐ（ADR-233）

`steamworks-ffi-node` を使う。App ID と SDK がそろったときだけつなぎ、ないときは Steam なしで動く。

1. Steamworks の SDK から `redistributable_bin` を `packages/app/steamworks_sdk/` に置く（Valve の決まりで配れないので、リポジトリには入れない。`.gitignore` 済み）
2. App ID を渡す: 環境変数 `TOYBOT_STEAM_APPID`、または `packages/app/steam_appid.txt`。試すときは `480`（Valve のテスト用）
3. Steam を起動してから `TOYBOT_STEAM_APPID=480 npm run electron -w @toybot/app`

画面からは `window.toybotHost` で使う。

| 窓口 | すること |
| --- | --- |
| `lang()` | Steam のゲームの言語（`i18n.ts` の `platformLang` が読む） |
| `steam.available()` | Steam につながっているか |
| `steam.unlock(name)` | 実績の解除。サーバーが確かめた結果だけで呼ぶ |
| `steam.webTicket()` | サーバーのログイン用の券（16進）。サーバーが `ISteamUserAuth/AuthenticateUserTicket` で確かめる（ADR-092） |

- 製品の App ID では、Steam を通さずに起動されたら Steam から起動し直す（`TOYBOT_STEAM_NO_RESTART=1` で止める）
- Windows のオーバーレイ（Shift+Tab）は Chromium の描画に入りにくい。発売に必須ではないので後回し（ADR-233）
