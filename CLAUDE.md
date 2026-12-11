# CLAUDE.md

## 最初に読む
- 新しく加わった人とその Claude は、作業の前に `docs/handoff/README.md` から順に読む（企画の決定と考え方、hisato の好みとルール、今の状況）。決定は `docs/adr/`。下にある claude.ai のリンクは hisato だけが開ける。

## このリポジトリ
- 本人＋AIで作るゲーム。MVP（体験価値の検証、ADR-022）の間は UI の作り込みを後回しにしていた。数値の偏り調整はパーツが揃ってからまとめて行う。
- MVPは完了とみなし、本番構成（TypeScript のモノレポ）へ移行中（ADR-088、ADR-085 の時期を置き換え）。製品は商用クオリティを目指す（ADR-089）。段階は製品化ロードマップに従う。
- 本番は Web 技術（TypeScript＋Three.js＋Electron）で、コンポーネント化を綿密に行う（ADR-086）。依存の向きは技術整理文書の「コンポーネントの分け方」の表に従い一方向にする。engine は描画もNodeも知らず、同じ入力なら同じ結果を返す。

## 本番構成（packages/）を直すとき
- 依存の向きは types ← data ← engine ← tools、types ← record ← tools、types・data ← economy ← app・server（README の表）。engine・data・types・record・economy は Node・画面・外部ライブラリを使わない。
- engine で使ってよい乱数は `rngF` だけ。Math.random・Date・タイマーは禁止（`npm run check:purity` が止める）。
- 取り込む前に `npm run check` を通す（型・整形・依存の向き・純粋さ・肥大化・テスト）。CI でも同じものが走る。
- ファイルは500行が基準。超えている既存ファイルは scripts/size-baseline.json の行数より増やさない（割るのは歓迎）。
- 対戦の結果が変わる変更（数値調整・仕様変更）をしたら、一致テストの基準を `npm run golden` で意図して作り直し（0.14.0 からはエンジン自身が基準、ADR-115）、PR に理由を書く。結果を変えない書き換え（型付け・分割）では一致テストが通り続けること。
- 対戦の結果が変わる変更をしたら engine の ENGINE_VERSION を上げる（記録の再計算の可否に使う）。
- パーツ・チップの追加は data の JSON と engine の行動の登録で済ませる。それ以外を触ったら節目の見直し（ADR-087）。

## パーツのコンセプトを受けたとき（ADR-121・132）
- コンセプトは hisato が伝え、分析から先（分析 → 要件化 → パラメータ化 → 調整）は Claude が落とし込む。手順は packages/data/json/analysis/README.md の「運用の流れ」。
- 言葉のまま packages/data/json/analysis/concepts.md に記録し、要件（part-profiles.json の goodVs・badVs・score）に落とす。分析は `npm run parts:profile`（マシンスペック・AIチップ1枚ずつ・強さスコア。試合の結果は保存して使い回し、変わった所だけ測り直す）。
- 新しいパーツはスキル「パーツ生産」（`.claude/skills/part-production/SKILL.md`、Wiki の手引き-パーツを足す と同じ流れ、ADR-232）の手順で作る。武器は今の強い組への返し手として役割を決め、似たものチェック（`npm run parts:similar`）、足したパーツだけの測り（`npm run parts:profile -- <パーツ>`、10秒前後）、返し手の物差し（`npm run parts:counter -- <パーツ>`）まで、狙いどおりに効くまで同じ PR で回す。
- 要件と数字が食い違っても、見立てを数字に合わせて消さない。直すのは数値・挙動の側。狙いを変えるのは hisato の決定（決定カード）。
- 見立てと根拠は画面に出さないマスクデータ。使ってよいのは tools だけ。

## 見た目（render）を直す・足すとき
- マシンの見た目は「データの名前 → 見た目」の表で決まる（表の一覧は packages/render/src/looks.ts）。パーツ・模様・エンブレムを足したら、同じ名前で表に1つ足す。手順と絵の決まり（世界観・材質・色の役割）は packages/render/README.md。
- 主武器は形と砲口を MAIN_LOOKS に並べて書く（形だけ直すと、発射の光と弾が口からずれる）。
- 足した物は開発用の見本 `/looks.html`（表から描く）で確かめる。データの名前と表が揃っているかは `npm run check`（packages/app/src/looks.test.ts）が止める。

## Wiki を直すとき
- Wiki はリポジトリの `wiki/` そのもので、GitHub のリポジトリの画面で読む（入口は `wiki/README.md`。GitHub の Wiki 機能は有料のため使わない、ADR-157）。ページを足したら `wiki/README.md` の目次に足す。決まりの全文は `wiki/このWikiの育て方.md`。
- Wiki の役目は「入口・手引き・一覧」。決めた理由は ADR、コンセプトは concepts.md、パッケージの中の細かい手順は各 README に置いたまま、Wiki からはリンクする（同じことを2か所に書かない）。
- 名前が「一覧-」で始まるページはデータから作る。手で直さず `npm run wiki:gen`。データ（packages/data/json）・コマンド（package.json の scripts）・エンジンの版を変えたら、同じ PR で作り直す（`npm run check` が古い一覧を止める）。
- 対戦の決まり・コマンド・フォルダーの役目・手順を変えたら、同じ PR で対応するページを直す。どれを直すかは点検（`npm run check:wiki`）が「見直し候補」として出す（対応は `wiki/一覧-Wikiの対応表.md`）。見直したら、直す所がなくても頭の札の「最後に確かめた日」を今日にする。
- 節目の見直し（ADR-087）のとき、見直し候補を0にする。
- 載せない物: 経緯・却下した案、一時的な計画や進み具合、パーツの見立てと根拠（マスクデータ）、秘密、個人の情報。分からない所は推測で埋めず「未記入」と書く。

## 試作を直すとき
- 必ず `proto/` の最新版を元に、新しい番号のファイル（例: v014.html）として追加する。古い版は消さない。
- 対戦計算 `sim()` は描画から切り離してある。sim の中で Math.random や時刻を使わず、シード付き乱数 `rngF` だけを使う（同じ入力なら同じ結果）。
- 遊びやすさの層（UXKEY を含む script ブロック）は残したまま重ねる。
- 変更後は `node tools/harness.js proto/<新ファイル>` → `node tools/bal.js` で総当たりが動くことを確かめる。

## コンポーネントの点検（ADR-087）
- 毎回（本番構成ではCIで自動）: 依存の向きの破れ、循環する依存、engine から画面・Node への参照、同じ入力で同じ結果か、ファイルや関数の肥大化。破れたら取り込まない。
- 節目ごとに見直す: コンポーネントを足したとき／パーツやチップの追加で data と行動の登録以外を触ったとき／試作やバージョンの区切り／本番移行の前。「割る・まとめる・境界を動かす」候補を短く報告し、変えるものは hisato に決定カードで聞く。
- 試作の間は、版の区切りごとに sim と描画の切り離しが保たれているかを軽く見る。

## 決定の記録
- 決定はすべて `docs/adr/` に1件1ファイル（`ADR-NNN.md`）で記録し、`docs/adr/README.md` の一覧にも1行足す（ADR-146、正本はリポジトリ）。決定を実装する PR に含める。
- ADR番号は書く直前に main と docs/adr の最新番号を読み直して決める（複数スレッドが並行で追記する）。ぶつかったら後から入る側がずらす。
- 古い claude.ai の ADR 文書（https://claude.ai/artifact/RR8sNck3hSz6SwVs3ECGge）は ADR-145 までの写しで、もう書き足さない。
- 技術の整理: https://claude.ai/artifact/8q1yG5pMSPEduJQMsMMP5W
- 製品化ロードマップ: https://claude.ai/artifact/TM9dMZbLGrhfPqHtKx1DfU

## 進め方
- 作業は枝を切って PR で取り込む。コミットは小さく、何を変えたかを日本語で書く。
