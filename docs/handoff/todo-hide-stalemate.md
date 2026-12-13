# 指示書: お互いが物陰に隠れたまま動かない膠着を直す

**状態: 済み（2026-12-13、[ADR-242](../adr/ADR-242.md)）。下は、頼んだときの指示のまま。**

2026-12-12 に書いた、別の開発者（とその Claude）向けの作業の指示書です。このプロジェクトの会話やメモは見られない前提で、必要なことはここに書きました。作業の前に [README.md](README.md) の読む順（decisions → working-agreements → status）と、リポジトリの [CLAUDE.md](../../CLAUDE.md) を読んでください。

## 一言でいうと

障害物のあるステージで、片方が「隠れる」、もう片方が「隠れる・下がる・射程を保つ」を選ぶと、どちらも撃てない位置で止まり、時間切れ（60 秒）まで傷が入らないことがある。経路探索（ADR-241）を入れた後に残った問題で、経路ではなく「作戦どうしの噛み合わせ」が原因。これを、試合が動く形に直す。

## 背景

- 試合はシード付きの決まった手順で進む（同じ入力なら同じ結果）。時間切れは残り耐久の割合で決まる（[wiki/遊びの決まり.md](../../wiki/遊びの決まり.md)）。
- 試合の長さは平均 21 秒前後で、hisato は「オートバトルとして丁度よい、延ばさない」と決めている（ADR-186 の追記）。膠着の試合はこれを 60 秒まで引き延ばし、見ている側には何も起きない時間になる。
- マシンの移動は、作戦チップ（条件 × 行動、上から最初に当てはまる物）で決まる。移動の行動には「詰める approach・射程を保つ keep・回り込む strafe・下がる retreat・隠れる hide」などがある（`packages/data/json/actions.json`）。
- 「隠れる」は、自分に一番近い障害物の、相手から見て裏側の点へ行く（`packages/engine/src/steer.ts` の `mv === 'hide'`）。相手が同じことをすると、両方が別々の物陰に入り、見通しがないまま止まる。
- 経路探索（ADR-241、PR #95、エンジン 0.66.0）で「障害物に引っかかって止まる」はかなり減った。ADR-241 の「後回し」に、この膠着が残りとして書いてある（例: 色鉛筆の通路のイレカエ 対 ヨミスケ改が 59 秒）。
- NPC で `hide` を持つのは 7 体（カクレンボ・カベウチ・マガリ・イレカエ・カクレンボ改・ヨミスケ改・マガリ改）。5 体は「自分の耐久が半分以下 `hp50` → 隠れる」で、残りの「射程を保つ」と組む。イレカエ・ヨミスケ改は「敵が射程外 `far` → 隠れる」が一番上にある（イレカエは 2 行目も `far` → 詰めるなので、2 行目に届くことはない）。プレイヤーも同じ作戦を組めるので、NPC のデータだけ直しても膠着は残る。

## 今の数字（エンジン 0.66.0、2026-12-12 に測った）

NPC 60 体の総当たりの 1/3（各ステージ 1,180 試合、シード 1）で、「どちらの耐久も 8 秒以上まったく減らない区間がある試合」の割合:

| ステージ | 割合 |
| --- | --- |
| open（障害物なし） | 1.6% |
| desk | 2.6% |
| factory | 3.6% |
| corridor（色鉛筆の通路） | 6.3% |
| blocks（積み木） | 6.7% |
| town（積み木の町） | 9.8% |

- その区間の真ん中で両者が選んでいた移動の行動（数の多い順）: keep/keep 46、hide/keep・keep/hide 81、keep/retreat・retreat/keep 50、hide/retreat・retreat/hide 40、hide/strafe・strafe/hide 38、retreat/retreat 19、hide/hide 5。隠れる側と「射程を保つ・下がる」側の組が大半。keep/keep・retreat/retreat も多いので、hide だけの問題ではない可能性がある（まず中身を見ること）。
- 長い例（すべて最後の 40〜60 秒が無傷）:
  - blocks: ドッカン改 対 ヨミスケ改（60 秒すべて、retreat/hide）、ハネカエシ 対 イレカエ（58 秒、strafe/hide）
  - corridor: カクレンボ 対 イレカエ（47 秒、hide/hide）
  - factory: カクレンボ 対 イレカエ（44 秒）、オトリン改 対 オトリン（40 秒、retreat/retreat）
  - town: オトリン改 対 イレカエ（43 秒）、カクレンボ 対 ネライ（41 秒、hide/keep）

測った一時スクリプト（コミットしていない。`packages/tools/src/` に置いて `npx tsx` で動かした。全 6 ステージで 2 分半）:

```ts
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
const FPS = 30, WIN = 8 * FPS;
for (const st of Object.keys(GAME_DATA.stages)) {
  let n = 0, stall = 0;
  for (let i = 0; i < NPCS.length; i++)
    for (let j = 0; j < NPCS.length; j++) {
      if (i === j || (i + j) % 3) continue;
      const F = sim(GAME_DATA, NPCS[i], NPCS[j], st, 1, true).F as any[];
      n++;
      // フレームの a・b は [x, y, 耐久, 移動の行動, ...]（engine/src/frame-record.ts）
      let run = 0, best = 0;
      for (let f = 1; f < F.length; f++) {
        const same = F[f].a[2] === F[f - 1].a[2] && F[f].b[2] === F[f - 1].b[2];
        run = same ? run + 1 : 0;
        best = Math.max(best, run);
      }
      if (best >= WIN) stall++;
    }
  console.log(st, n, stall, ((100 * stall) / n).toFixed(1) + '%');
}
```

直す PR では、これを物差しとして `packages/tools/src/` の道具（例: `npm run stall`）にしてよい。その場合は package.json の scripts を足すので、同じ PR で `npm run wiki:gen` を回す（CLAUDE.md の Wiki の決まり）。

## やること

1. **原因を見る**: 上の長い例を画面で再生し（下の「確かめ方」）、どちらが何を選んで止まっているかを確かめる。「隠れる」の陰の点の選び方、「射程を保つ」が見通しのない相手に対してどう動くか（ADR-241 で道をたどるようになった）、下がる側が壁で止まっていないかを見る。
2. **直し方の案を作って測る**: 案ごとに試しを入れて、上の物差しの割合と、試合の決着までの秒数（中央値）がどう動くかを比べる。案の例（これに縛られない）:
   - A. 「隠れる」に終わりを作る（エンジンの決まり）: 隠れてから一定の時間、どちらにも傷が入らなければ、陰から出て見通しを取りに行く（顔を出して撃ち、また隠れる、の往復でもよい）。プレイヤーの組んだ作戦にも効く。数値は `rules.motion` に置く。
   - B. 試合の流れで場が動く（遊びの決まり）: 長く傷が入らないと場が縮む・物陰が崩れるなど。縮むステージの仕組み（条件 `shrink`）がすでにある。遊びの決まりそのものを変えるので影響が大きい。
   - C. NPC の作戦だけ直す（データ）: 条件「敵に届かない時間が続く（3 秒）`noreach`」→ 詰める、を足す。プレイヤーの組んだ作戦の膠着は残る。
   - おすすめの考え方: 作戦の言葉どおりに動いた結果として「隠れ続ける」のは本来の動きではない（隠れるのは撃たれないためで、勝つためには撃ちに出る）。正しい挙動を先に作り、勝率は後から数値で合わせる（下の「守る決まり」）。
3. **hisato に決めてもらう**: 遊び方・遊びの決まりを変える選択（どの案にするか）は hisato の判断。2〜4 個の選択肢に、おすすめと理由、測った数字を付けて1問で聞く（[working-agreements.md](working-agreements.md) の「判断の分担」）。試しの実装と計測は聞かずに進めてよい。
4. **選ばれた案を実装する**: 1 本の PR で、実装・ADR・Wiki・一致テストの基準をそろえる（下の「完了の条件」）。

## 関わるファイル

| 場所 | 中身 |
| --- | --- |
| `packages/engine/src/steer.ts` | 移動の行動ごとの向き。`hide`・`keep`・`strafe`・`retreat` の分岐 |
| `packages/engine/src/nav.ts` | 経路探索（10 px のます目の A*、ADR-241） |
| `packages/engine/src/think.ts` | 作戦チップの選び方、溜め・踏み込みなどの一気の動き |
| `packages/engine/src/chips.ts` | 行動が使えるか（`hide` は障害物のあるステージだけ） |
| `packages/data/json/rules.json` | `motion`（`hideCreep`・`detour`・`keepBand` など動きの数値） |
| `packages/data/json/conditions.json`・`actions.json` | 条件と行動の名前（`far`・`noreach`・`late`・`shrink`、`hide` など） |
| `packages/data/json/npcs.json` | NPC の作戦。`hide` を持つ 7 体 |
| `packages/data/json/stages.json` | ステージの障害物 |
| `packages/engine/test/stage-nav.test.ts` | ステージの隙間の決まりの点検（ADR-241） |
| `packages/tools/src/motion.ts`・`loops.ts`・`swing.ts` | 動き・繰り返し・山場の物差し |
| `wiki/遊びの決まり.md` | 動きの決まりの表（「道のたどり方」の行など） |

## 関連する ADR（`docs/adr/`）

- ADR-241: 経路探索とステージの隙間の決まり。「後回し」にこの膠着が書いてある。
- ADR-128・129: 障害物を回る・見通しを取りに行く・陰の縁でゆっくり動く（`hideCreep`）。
- ADR-142: 距離の境目での行き来、隅での固まりを直した。
- ADR-181: 動かせる・壊れる物は、攻撃の判断では無いものとして見る。
- ADR-186: 一方的な組は残し、起伏をなくす型を直す。試合の長さ 21 秒は延ばさない。
- ADR-187・225: 試合の平坦さを AI の作戦で崩す試みと、「AI ロジックはここで止め、組の相性で崩す」決定。今回の膠着は「何も起きない」不具合で、平坦さ（起伏が少ない）とは別の問題として扱ってよい。ただし ADR-225 と食い違って見える案（AI の腕前を上げるなど）にするときは、決定のときにそのことを hisato に伝える。

## 守る決まり

- **正しい挙動が先、勝率は後**: 仕組みが本来の動きに反するなら不具合として直し、勝率は後から数値で合わせる。勝率が崩れるからといって、間違った動きを残す案を勧めない。
- **決定は ADR に残す**: `docs/adr/ADR-NNN.md` を1件1ファイルで書き、`docs/adr/README.md` の一覧に1行足す。番号は書く直前に main の最新を読み直して決める（ほかの作業も足すので先に取らない）。書き方は `docs/adr/README.md`。
- **エンジンの結果が変わるので**: `ENGINE_VERSION`（`packages/engine/src/version.ts`）を上げ、`npm run golden` で一致テストの基準を作り直し、PR に理由を書く。エンジンの版を変えたら `npm run wiki:gen`（一覧-コマンドと版）。
- **engine の決まり**: 乱数は `rngF` だけ。`Math.random`・`Date`・タイマーは使わない（`npm run check:purity`）。同点の決め方も決まった順で。
- **ファイルの大きさ**: 500 行が基準。超えている物は `scripts/size-baseline.json` の行数より増やさない（`steer.ts`・`think.ts` が大きくなるなら分ける）。
- **UI を触ったらデザインシステムにも**: 画面の部品を直したら、見本ページ `packages/app/design.html` も同じ PR で直す。値は `tokens.css` だけに書く。今回は画面を触らない見込み。
- **言葉づかい**: 試合は決まった手順で進むので「運」と言わない（差を言うなら「引きの差」「入手時の当たり外れ」）。パーツやチップの付加効果は「癖」と書かず「オプション」と呼ぶ。PR・ADR・コメントは日本語で短い文に。
- **Wiki**: 動きの決まりを変えたら `wiki/遊びの決まり.md` の対応する行を直す。`npm run check:wiki` が見直し候補を出す。
- 作業は自分のブランチで PR にする。main への取り込みは hisato が決める。

## 確かめ方

- **物差し**: 上のスクリプト（または道具にした物）の割合。あわせて `npm run motion`（止まっている時間）、`npm run loops`（同じ動きの繰り返し）、`npm run swing`（試合の山場と決着の秒数）で、ほかの動きを悪くしていないかを見る。
- **点検**: `npm run check`（型・整形・依存の向き・純粋さ・肥大化・テスト）。CI でも同じものが走る。
- **画面で見る**（止めたフレームのスクリーンショット）:
  1. `cd packages/app && npx vite --port 5199 --strictPort` で開発用の画面を立てる（ルートの `npm run app -- --port …` は引数がずれて別の物が開くので使わない）。
  2. `http://localhost:5199/?a=<NPC名>&b=<NPC名>&stage=<ステージ>&seed=<シード>` を開くと、その試合の観戦が始まる（NPC 名は日本語、URL エンコード）。
  3. 下の帯のつまみ `#seek` に値（フレーム番号、30 フレームで 1 秒）を入れて `input` を送ると、止めたままそのフレームを描く。
  4. Playwright の例（Chromium は入っている。`require('playwright')` がどこからでも使える）:

     ```js
     const { chromium } = require('playwright');
     (async () => {
       const [, , url, frame, out] = process.argv;
       const b = await chromium.launch();
       const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
       await p.goto(url);
       await p.waitForFunction(() => Number(document.querySelector('#seek')?.max) > 0, null, { timeout: 60000 });
       await p.evaluate((f) => {
         const s = document.querySelector('#seek');
         s.value = f;
         s.dispatchEvent(new Event('input'));
       }, frame);
       await p.waitForTimeout(800);
       await p.screenshot({ path: out });
       await b.close();
     })();
     ```

  5. 膠着は止めた絵 1 枚では伝わりにくいので、直す前と後で同じ試合の数フレーム（例: 20 秒・30 秒・40 秒）を並べ、位置と耐久が動いているかを見せる。

## 完了の条件

- 上の物差しで、障害物のあるステージ（blocks・corridor・factory・desk・town）の割合が、障害物のない open と同じくらい（目安 2% 以下）まで下がる。目安を変えたいときは理由を書いて hisato に聞く。
- 上の長い例の試合が、それぞれ 8 秒以上の無傷の区間なしで進む（または、残るならその理由を説明できる）。
- `npm run motion`・`loops`・`swing` で、止まっている時間・繰り返し・決着の秒数の中央値が悪くなっていない（決着の秒数は 21 秒前後のまま）。
- 選んだ案について hisato の決定があり、ADR を書いて一覧に1行足してある。ADR-241 の「後回し」から、新しい ADR へ一言で触れる（古い ADR の本文は消さない）。
- `ENGINE_VERSION` を上げ、`npm run golden` で基準を作り直し、`npm run wiki:gen` と Wiki の対応ページを直し、`npm run check` が通っている。
- PR の説明（日本語）に、何を変えたか・なぜか・試合の結果が変わる理由・前後の数字・前後のスクリーンショットがある。
