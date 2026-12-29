# @toybot/server

財布と進みの確かめ・賭け試合・ゴーストのサーバー（ADR-124〜127）。手元では `npm run server` で動く。
環境変数は `src/main.ts` の先頭を参照。

## 試合の計算（ADR-233）

窓口の処理は試合を `runSim`（`src/sim-runner.ts`）で計算する。HTTP と世界大会の定期の処理では、足りない試合を控えて
その回の書き込みを捨て、別のスレッド（`src/sim-pool.ts`、CPU の数だけ）で計算してから同じ処理をやり直す。
やり直しでも時刻・乱数・トークンは1回目と同じ値を使うので、その場で計算したのと同じ結果になる（`test/sim-async.test.ts`）。
1試合 約20ms の計算が受付を止めないための作り。`SIM_THREADS=0` でその場で計算する。
書き込みを捨てられる保存先（SQLite）が前提で、メモリの保存先（テスト用）は巻き戻さないので `handle` をそのまま使う。

## ランクマッチ（ネットの対人戦）

相手の都合を待たない対人戦。相手は、ほかの人が出した構成（ゴースト）で、対戦はサーバーが計算する（`src/ranked.ts`）。

| 窓口 | すること |
| --- | --- |
| `GET /ranked` | 自分の成績（レート・勝ち負け）と順位、上位 10 人 |
| `POST /ranked/play`（`{ build }`） | 1試合する。相手・ステージ・種はサーバーが決めて計算し、再生用の記録（相手の作戦チップは抜く、ADR-049）とレートの動きを返す |

- 構成は、形が正しいこと（`validateBuild`）と、サーバーの持ち物で組めること（`missingItem`）を確かめてから計算する
- レートはイロレーティング（最初 1000、1試合で動く大きさ 32）。守った側（ゴースト）のレートも、半分の大きさ（16）で動く。留守のあいだの守りの結果は、次に自分で対戦するまで `GET /ranked` の `away` に貯まる
- 相手はレートの近い順に 6 人までから選ぶ（直前と同じ相手は外す）。人がそろうまでは、リーグの NPC が混ざる
  （いちばん下のリーグの NPC が 820、リーグ1つごとに +70）
- 出した構成は自分のゴーストとして登録される（ほかの人の相手・賭け試合の出場に使う）
- コインは動かさない。成績は `ranks` の表、試合は戦績の記録に `mode` = ranked で残る

## 世界大会（エントリー制の自動マッチ、ADR-183）

遊ぶ人は機体を**エントリーしておくだけ**で、試合はサーバーが 15 分の区切りごとに組んで計算する。
`src/main.ts` が区切りごとに `runCupRound`（`src/cup-round.ts`）を呼ぶ。数値はデータ（`packages/data/json/cup.json`）、
時刻・報酬の段・財布に入れる計算は `@toybot/economy`（`cup.ts`）。

| 窓口 | すること |
| --- | --- |
| `GET /cup` | 今の回（始まり・終わり）・次の組み合わせの時刻・自分のスコアと順位・上位 10 人・エントリー・最近の試合 12 件・届いた報酬の知らせ・勲章・報酬の段（週の終わり・日ごと）・今日の試合数・前回の上位 |
| `POST /cup/entry`（`{ build }`）／`POST /cup/leave` | エントリー（出し直しも同じ。構成を写して持つ。次の回にもそのまま出る）／取り下げ |
| `POST /cup/seen` | 見た印（新しい試合の印と報酬の知らせを消す） |
| `GET /cup/bouts/:id/replay` | 試合の再生用の記録（作戦は自分の側だけ、ADR-049） |
| `POST /dev/cup-round`（`{ at }`） | 手元用: その時刻の区切りとして試合を組む（日と回の締めも） |

- 構成は `validateBuild` と `missingItem` で確かめてから受け付ける
- 組み方: エントリー中の全員を、スコアに ±jitter の揺れを足して並べ、隣どうしで組む（直前と同じ相手は避ける、1回 maxPairs 組まで、あふれた人は次の回で先）。
  参加台数が minEntrants 未満ならリーグから幅広く NPC を補充。名前と構成を固定し、NPC 同士も人と同じイロレーティング（最初 1000、K=32）で戦う。週の途中では減らさず、翌週に必要数を選び直す（ADR-321）。
  順位と日次・週次の報酬の計算には NPC を含める。NPC には財布や報酬を作らない。奇数のときだけ入る補欠は別の機体を選び、順位外とする。
  同じ区切りで2回呼んでも2回目は何もしない（試合の id `w<区切り>-<番号>`）
- 日の締め（毎日 0 時、日本）: その日 daily.minGames 試合以上した人へ、その時の順位で日ごとの報酬
- 回の締め（月曜 0 時、日本、days 日ごと）: minGames 試合以上した人へ、順位で報酬と勲章。スコアは start から始め直す。上位は `cup_results` に残す
- 報酬の癖付きパーツは締めの種から抽選。試合は戦績の記録に `mode` = cup で残る。保存は `cup_ranks`（成績・エントリー・今日の試合数・勲章・知らせ）、`cup_bouts`、`cup_results`

## 置き場所に出す形（ADR-277・279）

`packages/server/deploy/` に、ゲームのサーバー・入口の Caddy（HTTPS）・控えの Litestream を一緒に起こす一式がある。
まず手元で本番と同じ形で試し、問題がなければ Oracle の VM へ同じものを移す（ADR-277）。

```sh
npm run server:build                 # dist/main.js と dist/sim-worker.js にまとめる（Docker の中でも同じことをする）
cd packages/server/deploy
cp env.example .env                  # 書き換える。.env はリポジトリに入れない
docker compose up --build -d         # http://localhost:8080/health が {"ok":true} なら動いている
```

本体は `VITE_SERVER_URL=http://localhost:8080` を付けて作るとこのサーバーにつながる。配る形（`npm run app:dist`）は `packages/app/.env.steam` の本番の宛先（`https://toybot-api.tokotoko.uk`）で作る。遊べるページ（`npm run app:build`）は宛先なしで、手元だけで遊ぶ。

| 環境変数 | 役目 |
| --- | --- |
| `TOYBOT_ENV=production` | 本番の形（入れ物では既定）。仮ログイン・`/dev/` を閉じ、出どころと送る数を絞る |
| `TOYBOT_DEV=1` | 本番の形のまま仮ログインと `/dev/` を開く（手元で試すときだけ） |
| `ALLOWED_ORIGINS` | 呼んでよい出どころ（カンマ区切り）。本体の Electron は `app://toybot` |
| `RATE_PER_MIN` | 1 つの接続元が 1 分に送れる数（本番の既定 120）。超えると 429 |
| `TRUST_PROXY=1` | Caddy の後ろで接続元を `X-Forwarded-For` から読む（入れ物では既定） |
| `STEAM_APP_ID`・`STEAM_WEB_API_KEY` | そろうと `POST /login/steam`（`{ ticket }`）を開く。本体は Steam で動いているとき券でログインし、ないときは仮ログイン |
| `SITE_ADDRESS` | Caddy の名前。ドメイン（例: `toybot-api.tokotoko.uk`）なら証明書を自動で取る。手元は `:80` |
| `REPLICA_URL` | Litestream の控えの先。手元は `file:///backup/toybot`、本番は R2（`s3://…?endpoint=…`） |

- `GET /health` は死活の見張り用（ログイン不要）。
- 控えから戻す: `docker run --rm -v $PWD/backup:/backup -v $PWD/out:/out litestream/litestream:0.5.21 restore -o /out/toybot.db file:///backup/toybot`
- 控えの先（`REPLICA_URL`）を変えたときは、Litestream が前の先へ送った記録（データの保存領域の `toybot.db-litestream`）を脇へ移してから入れ直す。残っていると新しい先へ最初の 1 回分しか送られない（2026-12-20 に R2 へ切り替えたときに起きた）。切り替えた後は、目印を書いて約 1 分後に新しい先から戻し、入っているかを確かめる。
- 本番（2026-12-20〜）: `https://toybot-api.tokotoko.uk`、Oracle の VM の `/opt/toybot`、控えは R2 の `tokotoko-backup`。外の入口だけ止めるときは VM で `docker compose stop caddy`（データは残る）。
- Steam の券の確かめは `src/steam-auth.ts`。用途の名前 `toybot-server` は本体の `electron/steam.cjs` と同じにしておく。
- 一つ前の版の試合を 2 週間受け付ける仕組み（ADR-278）はまだ作っていない。

## 戦績を見る（ADR-133・136）

サーバーは確かめ終わった試合を SQLite に記録し（入力＋結果の要約だけ、ADR-133）、**生の試合も日ごとの集計も消さずに**
持ち続ける。1日に1回その写しを `SNAPSHOT_DIR`（既定 `packages/server/data/snapshots/toybot-YYYY-MM-DD.db`）に置く。
写しはどれも全期間の戦績を持つので、ファイルは新しい7日分だけ残す。写しを手元に持ってきて
[Datasette](https://datasette.io/) で開く。

```sh
pip install datasette datasette-vega   # 初回だけ。datasette-vega はグラフ
datasette data/snapshots/toybot-2026-11-26.db --open
```

写しは読むだけなので、手元で何をしても本番には影響しない。

### 見る表（ビュー）

| ビュー | 1行 | 使い方の例 |
| --- | --- | --- |
| `part_daily` | 日 × 版 × 遊び方 × オフラインか × リーグ × 索引 | `key` で絞り `day` で並べると、パーツの勝率や採用の移り変わりを全期間で見られる（日ごとの集計 `daily_stats` から。NPC 側は除く） |
| `part_stats` | 版 × 遊び方 × オフラインか × 索引 | `kind` = part、`engine` = 今の版で絞り、`offline` で並べるとパーツごとの勝率をオフラインとオンラインで比べられる |
| `battle_parts` | 試合 × 左右 × 索引（パーツ・大きさ・チップ・癖・エンチャント） | `key` = main.blaster で絞り、`stage` や `league` で集計（facet） |
| `battle_sides` | 試合 × 左右 | `npc` = 0 でプレイヤー側だけ。`won`・`ko`・`dealt` など |
| `battles` | 試合（元の表） | `id` は試合券または賭け試合の id。構成は `builds` の `hash` |

- 索引の名前は自動対戦の分析（`packages/data/json/analysis`）にそろえてある：パーツ `main.blaster`、大きさ `frame.M`、チップ `far>approach`、癖 `main:renda`、エンチャント `sub:stat.dmg`
- `mode` は league・free・bet・ranked。`offline` = 1 は確認待ちで遊んで後から送られた試合
- 容量の目安: 遊ぶ人2,000人が1日15試合なら、生の試合で1年に約1.6GB。増えすぎたら古い月を別ファイルへ移す（集計 `daily_stats` は小さいので残す）
- 版（`engine`）をまたいで混ぜない。エンジンの版が違うと同じ構成でも結果が変わる
- 一人遊びの相手は NPC なので、生の勝率はリーグが進むほど下がって見える。リーグ（`league`）で絞るか、相手で補正した伸び（ADR-134）で比べる
- 要件（得意・苦手）との差は、要件をサーバーに置かないため、写しを tools で読んで出す（集計の PR で追加）
