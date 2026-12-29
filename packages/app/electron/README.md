# Electron の殻（デスクトップ版）

`npm run electron -w @toybot/app` で、vite で作った画面を Electron の窓で開く（ADR-086）。

| ファイル | すること |
| --- | --- |
| `main.cjs` | 窓を作り、`app://` で `dist/` を配る。Steam・セーブの用事を受ける |
| `preload.cjs` | 画面に `window.toybotHost` だけを見せる（sandbox のまま） |
| `save.cjs` | セーブのファイル（下） |
| `steam.cjs` | Steam とのつなぎ（下） |

## 接続先を選んで遊ぶ（ADR-318）

リポジトリの一番上で実行する。窓のタイトルにも接続先が出る。

- `npm run app:dev` は 127.0.0.1 の 8787 番にサーバーを立て、仮ログインする。本体を閉じるとサーバーも止まる。DB は `packages/server/data/dev.db`。先に別のサーバーを立てる必要はない。
- `npm run app:prod` は運営者本人用。Oracle の本番で遊び、対戦や買い物が本番に残る。初回に専用アカウントを作り、次回から同じ進みで再開する。配布版の Steam アカウントへの引き継ぎは未対応。
- 保存先はそれぞれ `ToybotGambit-dev`、`ToybotGambit-prod`。通常版と分ける。ブラウザの `npm run app` は従来どおり既定でオフライン。

本人用の初回設定は、サーバーの SSH ホスト鍵を確認して登録し、リポジトリ直下に Git 対象外の `.toybot-owner.json` を置く。形式は `{"host":"ubuntu@VMのホスト名","key":"D:/鍵の場所/秘密鍵ファイル名"}`。鍵の中身は書かない。
起動ごとに SSH で VM の `/opt/toybot/packages/server/deploy` に入り、稼働中の server で専用コマンドを実行する。前のトークンは無効になる。新しいトークンは Electron が本番への通信にだけ付ける。配布物には本人用のランチャーも設定も入れない。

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

## 配る形（ADR-274）

`npm run app:dist`（＝ `npm run dist -w @toybot/app`）で、画面を組み立てて electron-builder で包む。設定は `packages/app/electron-builder.yml`。

- できる物: `packages/app/release/linux-unpacked/`（Linux・Steam Deck）、Windows で動かすと `release/win-unpacked/`。Steam にはインストーラーを使わず、このフォルダーをそのまま depot に上げる
- 作る OS の版だけできる（Steam のつなぎ koffi のネイティブ部品が OS ごとに入るため）。両方の版は CI の「配る形」（`.github/workflows/package.yml`）が Windows と Linux で作る。包みに関わる所が変わったときと、手で動かしたときだけ回る
- 実行ファイルは `ToybotGambit`、表示名（productName）は Toybot Gambit（ADR-276）。アイコンは `packages/app/build/icon.png`（512×512）
- 同梱物の権利表記: `scripts/third-party-licenses.mjs` が製品に入る依存と Electron の表記を `resources/THIRD_PARTY_LICENSES.txt` に書く。音は `dist/sounds/LICENSES.md`、Chromium は実行ファイルの横の `LICENSES.chromium.html`
- Steamworks の SDK（`packages/app/steamworks_sdk/`）が手元にあれば `resources/steamworks_sdk/` に入る。配る形では `steam.cjs` がそこを読む。App ID は実行ファイルの横の `steam_appid.txt`（テスト用）か、Steam から起動したときの値
- GPU のない所で起動を確かめるときは `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` を付ける（付けないと WebGL が作れず画面が出ない）。`TOYBOT_SMOKE=8000` で画面が出るまでの時間と描画の数字を出して閉じる
