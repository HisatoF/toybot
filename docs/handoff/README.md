# 引き継ぎ（最初に読む）

このリポジトリは hisato が AI（Claude）と作っているゲームです。これまでの検討は hisato の claude.ai のプロジェクトで進めてきたため、会話・メモ・決定の本文は外から見えません。ここに、新しく加わる人（とその人の Claude）が知っておくべきことを書き出しました。2026-11-26 時点の内容です。

## 読む順

1. [decisions.md](decisions.md): 何を作っているか、決まっていることと、その考え方
2. [working-agreements.md](working-agreements.md): hisato の好みと開発のルール（判断に迷ったらここ）
3. [status.md](status.md): 今動いている作業と残っている宿題
4. [evaluation-2026-12-08.md](evaluation-2026-12-08.md): 第三者評価（62/100）と改善（P0/P1/P2）の実施状況
5. [docs/adr/](../adr/README.md): 決定（ADR）の一覧と本文。正本はここ
6. [wiki/](../../wiki/README.md): 今の遊びの決まり・一覧・手順（データから作る一覧つき）
7. リポジトリの [README.md](../../README.md)（パッケージ構成と使い方）と [CLAUDE.md](../../CLAUDE.md)（コードを直すときの決まり）

## 宿題の指示書

別の開発者（とその Claude）に頼む作業を、1件1ファイルで自己完結に書いたもの。背景・関わるファイル・関連 ADR・守る決まり・確かめ方・完了の条件を含む。

- [todo-hide-stalemate.md](todo-hide-stalemate.md): お互いが物陰に隠れたまま動かない膠着を直す（ADR-241 の後回し）。済み（ADR-242）
- [todo-melee-look.md](todo-melee-look.md): ハンマー・くいうちバンカー・うちあげアームの見た目を当たりに合わせ、武器ごとの動きと当たった瞬間の演出を作る（ADR-240 の残り）。済み（ADR-243）

## 一言でいうと

おもちゃの車・重機のマシンを組み、AIチップで作戦を書き込んで完全オートで戦わせるビルドゲーム。Steam 向けで、初回の早期アクセスは 1on1 とゲーム内通貨の勝敗予想（賭け試合）。面白さの物差しは「組み合わせが化けるビルドの発見が増えるか」（ADR-073）。

## 外から見えない資料

次の資料は hisato の claude.ai にあり、リンクを開けるのは hisato だけです。中身が要るときは hisato に頼んでください。このフォルダはそれらの要約です。

| 資料 | 中身 | ここでの代わり |
| --- | --- | --- |
| ADR 文書（古い写し） | ADR-001〜145 の本文 | [docs/adr/](../adr/README.md)（正本、ADR-146） |
| 企画ドキュメント | 企画の観点ごとの問いと決定 | [decisions.md](decisions.md) |
| 検討の進め方 | 8トラック、体験の仮説 H1〜H5 | [decisions.md](decisions.md) の「検討の進め方」 |
| 技術の整理 | 技術選定とコンポーネントの分け方 | リポジトリの README の表、CLAUDE.md |
| 製品化ロードマップ | 段階0〜6と品質基準 | [status.md](status.md) |
| 遊べる最新版ページ | main のビルドを公開したもの | `npm run app` で手元で遊べる |

CLAUDE.md にある claude.ai のリンクも同じく hisato だけが開けます。

## 一緒に進めるときの基本

- 作業は必ずブランチを切って PR にする。main への取り込みは hisato が決める。
- 誰が何をやるかは GitHub の Issue で分ける。同じパッケージを同時に大きく触ると、特に `packages/engine` は一致テストの基準（golden）と ENGINE_VERSION がぶつかる。
- 企画に関わる判断（遊び方・見た目・数値の狙いを変える）は自分で決めず、おすすめ付きの選択肢にして hisato に聞く。
