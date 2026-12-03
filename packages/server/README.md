# @toybot/server

財布と進みの確かめ・賭け試合・ゴーストのサーバー（ADR-124〜127）。手元では `npm run server` で動く。
環境変数は `src/main.ts` の先頭を参照。

## ランクマッチと世界大会（ADR-183）

どちらも、遊ぶ人は機体を**エントリーしておくだけ**で、試合はサーバーが決まった時刻に組んで計算する。
`src/main.ts` が 15 分の区切りごとに `runRankRound`（`src/rank-round.ts`）と `runCups`（`src/cup.ts`）を呼ぶ。
数値はデータ（`packages/data/json/ranked.json`・`cup.json`）、時刻・階級・表の形・報酬を財布に入れる計算は `@toybot/economy`（`ranked.ts`・`cup.ts`）。

| 窓口 | すること |
| --- | --- |
| `GET /ranked` | ランクマッチの成績（レート・シーズンの勝ち負け・届いた最高レート）・順位・上位 10 人・エントリー・最近の試合 12 件・シーズンの報酬の知らせ・階級の段 |
| `POST /ranked/entry`（`{ build }`）／`POST /ranked/leave` | エントリー（出し直しも同じ。構成を写して持つ）／取り下げ |
| `POST /ranked/seen` | 見た印（新しい試合の印と報酬の知らせを消す） |
| `GET /ranked/bouts/:id/replay` | 試合の再生用の記録（作戦は自分の側だけ） |
| `GET /cup` | 受付中の回（締め切り・人数・自分のエントリー）、いちばん新しい表（ベスト8から先・自分の勝ち上がり・勝ち残り）、大会の報酬の知らせ・勲章・報酬の段 |
| `POST /cup/entry`（`{ build }`）／`POST /cup/leave`／`POST /cup/seen` | 受付中の回へのエントリー・取り下げ・見た印 |
| `GET /cup/:id/games/:round/:i/replay` | 大会の1試合の再生用の記録 |
| `POST /dev/rank-round`（`{ at }`）／`POST /dev/cup`（`{ at }`） | 手元用: その時刻の区切りとして試合を組む・大会を進める |

- 構成は、形が正しいこと（`validateBuild`）と、サーバーの持ち物で組めること（`missingItem`）を確かめてから受け付ける。エントリーした構成は賭け試合のゴーストにもなる
- **ランクマッチ**: エントリー中の全員を、レートに ±jitter の揺れを足して並べ、隣どうしで組む（直前と同じ相手は避ける、1回 maxPairs 組まで、あふれた人は次の回で先）。奇数の余りはリーグの NPC と（NPC は 820＋リーグごとに 70、レートは動かない）。
  イロレーティング（最初 1000、K=32）で両側が動く。同じ区切りで2回呼んでも2回目は何もしない（試合の id `r<区切り>-<番号>`）
- **シーズン**: 28 日ごと。区切りを過ぎて最初の組み合わせの前に締め、届いた一番上の階級の報酬（10 試合以上）を財布に入れ、レートを 1000 との差の半分に戻す
- **世界大会**: 第 n 回の受付は `closeEpoch + (n−1) × 7日` まで（土曜 20 時、日本）。締めたらレートの高い順にシード、8 人に満たなければ NPC で埋め、2 の累乗の表（空き枠は不戦勝）。締めてから 15 分ごとに1回戦。引き分けは残りの耐久の割合で判定。終わったら勝ち残り（ベスト何）で報酬と勲章
- 報酬の癖付きパーツは締めの種から抽選（同じ締めは同じ結果）。試合は戦績の記録に `mode` = ranked／cup で残る。保存は `ranks`（成績・エントリー・勲章・知らせ）、`rank_bouts`、`cups`（1回を1つの JSON）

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
