# @toybot/server

財布と進みの確かめ・賭け試合・ゴーストのサーバー（ADR-124〜127）。手元では `npm run server` で動く。
環境変数は `src/main.ts` の先頭を参照。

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
- `mode` は league・free・bet（ranked は今後）。`offline` = 1 は確認待ちで遊んで後から送られた試合
- 容量の目安: 遊ぶ人2,000人が1日15試合なら、生の試合で1年に約1.6GB。増えすぎたら古い月を別ファイルへ移す（集計 `daily_stats` は小さいので残す）
- 版（`engine`）をまたいで混ぜない。エンジンの版が違うと同じ構成でも結果が変わる
- 一人遊びの相手は NPC なので、生の勝率はリーグが進むほど下がって見える。リーグ（`league`）で絞るか、相手で補正した伸び（ADR-134）で比べる
- 要件（得意・苦手）との差は、要件をサーバーに置かないため、写しを tools で読んで出す（集計の PR で追加）
