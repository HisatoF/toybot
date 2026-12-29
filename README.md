# マシン育成オートバトル（仮）

**作戦を組んで勝つ。** 車体・武装・作戦チップを組んだおもちゃマシンが、机の上で完全オートで戦う。負けたら理由を見て、作戦を直して、もう一度。Steam 向けゲーム。初回EAは1on1＋ゲーム内通貨の賭け試合。

## 構成

本番構成（TypeScript のモノレポ、ADR-086・088）への移行中。依存は一方向で、左のものだけを使える。

| パッケージ | 役割 | 使ってよい先 |
| --- | --- | --- |
| `packages/types` | 構成・パーツ・チップ・対戦記録の型 | なし |
| `packages/data` | 車体・パーツ・チップ・NPC の JSON と検証 | types |
| `packages/engine` | 対戦計算。画面も Node も知らず、同じ入力なら同じ結果 | types, data |
| `packages/record` | 対戦記録の形と版番号（入力＝構成・ステージ・シード・エンジンの版、結果、任意でフレーム） | types |
| `packages/economy` | お金・店・拾うパーツ・リーグの進み・世界大会の時刻と報酬の計算。本体とサーバーで同じものを使う（ADR-127）。乱数は引数で受け取る | types, data |
| `packages/tools` | 総当たり・勝率表などの道具（Node） | types, data, engine, record |
| `packages/render` | 対戦記録を Three.js で立体に再生（記録だけを見て描く。エンジンは知らない） | types, record, three |
| `packages/app` | 画面（ブラウザ／Electron の殻）。試合を計算して記録にし、render で再生 | server 以外すべて |
| `packages/server` | 財布・賭け試合・ゴースト・ランクマッチ・世界大会のサーバー（Node）。ログイン（手元用）・試合券（種の前渡し）・記録を計算し直して賞金とドロップを反映・買い物・予想と払い戻し（ADR-125〜127）。保存先は SQLite（node:sqlite、ADR-093）。`npm run server` で手元に立つ | types, data, engine, record, economy |

ui（画面部品）は作るときに足す。server はほかのパッケージから使わず、本体とは HTTP でだけつながる。

- `proto/` 試作（単一HTML）。最新は一番大きい番号のファイル。ブラウザで開けば遊べる
- `tools/` 試作用の自動対戦スクリプト（`node tools/harness.js proto/v013.html` → `node tools/bal.js`）
- `scripts/` 試作からのデータ書き出し、一致テストの指紋の作り方、点検スクリプト（基準づくりは packages/tools/src/golden.ts）
- `wiki/` Wiki（入口・手引き・一覧）。GitHub のリポジトリの画面でそのまま読む（入口は wiki/README.md。GitHub の Wiki 機能は使わない）。一覧のページは `npm run wiki:gen` がデータから作る（決まりは wiki/このWikiの育て方.md）

## 使い方

```sh
npm ci
npm run check      # 型・整形・依存の向き・純粋さ・肥大化・Wiki・テストをまとめて
npm test           # 本番エンジンが試作 v0.13 と同じ結果か（NPC総当たり1,224試合を記録まで照合）
npm run bal -- 20  # 総当たり勝率表
npm run parts:profile  # パーツの強み・弱み（マスクデータ）の根拠を自動対戦で取り直す（packages/data/json/analysis/）
npm run app        # 画面をブラウザで（http://localhost:5173/?dev=1 で fps と起動時間を表示）
npm run app:dev    # ローカルサーバーと Electron 本体を一緒に起動
npm run app:prod   # Oracle の本番で遊ぶ（本人専用。初回設定は packages/app/electron/README.md）
npm run server     # 財布と予想のサーバーを手元に立てる（http://localhost:8787、保存は packages/server/data/toybot.db の SQLite。DB=:memory: でメモリ）
VITE_SERVER_URL=http://localhost:8787 npm run app  # サーバーにつないで遊ぶ（コインはサーバーが確定、つながらない間は「確認待ち」）
npm run electron -w @toybot/app  # Electron の殻で起動
```

画面の URL で試合を選べる: `?a=ドスコイ&b=ネライ&stage=blocks&seed=7&lang=en&dev=1`

普段の画質でカクつきを調べるには `?perf=1` で開き、左下の数値を押す。[同じ試合で測る手順と数値の読み方](wiki/はじめかた.md#試合のカクつきを調べる)

決定事項は `docs/adr/`（ADR、1件1ファイル）、技術の整理は「開発環境と技術スタックの整理」文書、製品化の段階は「製品化ロードマップ」にある（リンクは CLAUDE.md）。新しく加わる人は `docs/handoff/README.md` から読む。
