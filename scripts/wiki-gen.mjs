// Wiki の「一覧」のページを、データから作る（npm run wiki:gen）。
// 手で書くと必ず古くなる物（車体・パーツ・チップ・ステージ・リーグ・NPC・店・決まりの数値・コマンド・版）はここで作り、手では直さない。
// 最新かどうかは wiki-check.mjs が確かめる（作り直して差があれば止める）。データから作るページの中身は wiki-pages.mjs。
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { GEN_MARK, PARTS, ROOT, WIKI, pageFiles, parseHead, read, table } from './wiki-lib.mjs';
import { code, dataPages, page } from './wiki-pages.mjs';

/**
 * コマンドの説明（package.json の scripts と 1 対 1）。
 * コマンドを足した・消したのにここを直していないと、wiki-check.mjs が止める。
 */
export const COMMANDS = {
  check: '取り込む前の点検をまとめて（型・整形・依存の向き・純粋さ・行数・デザインの値・Wiki・テスト）',
  typecheck: '型の点検（エンジンなど・Node の道具・画面の 3 つの設定）',
  'format:check': '整形の点検（prettier）',
  format: '整形をかける（prettier）',
  deps: '依存の向きと循環の点検（dependency-cruiser）。マスクデータを画面から読んでいないかも見る',
  'check:purity': 'engine などで Math.random・Date・タイマーを使っていないか',
  'check:size': 'ファイルの行数（500 行が基準。超えている既存の物は増やさない）',
  'check:tokens':
    'CSS に文字の大きさ・角の丸み・色を直書きしていないか（tokens.css の名前を使う）。細い画面用の並べ替え（幅 1280px 以下の @media）も止める',
  'check:wiki': 'Wiki の点検（一覧のページが最新か・リンク切れ・頭の札）と、見直し候補の一覧',
  test: 'テスト（vitest）。一致テスト（同じ入力なら同じ結果か）を含む',
  golden: '一致テストの基準を作り直す。対戦の結果が変わる変更をしたときだけ、意図して実行する',
  bal: '総当たりの勝率表（例: npm run bal -- 20）',
  'team:bal':
    '2 対 2 の総当たり（チーム戦の釣り合い。狙いの札の効き目・チーム向けの条件が成り立つ割合。例: npm run team:bal -- 600。--chips で条件 × 行動も）',
  parts: 'パーツの試し打ち（新しいパーツが動いているか。例: npm run parts -- <パーツ>）',
  'parts:profile': 'パーツの見立ての根拠を自動対戦で取り直す（保存した試合を使い回す。足した物だけなら 30 秒前後）',
  'parts:similar': '似たものチェック（同じ枠の既存パーツと役割がかぶらないか。対戦しない）',
  'parts:counter':
    '返し手の物差し（NPC の構成にパーツを差して、強い組への返し手が増えたか・一方的な組が崩れたかを見る）',
  quirks: 'オプションの「化ける組」が、1 つずつより大きく効くかを見る',
  motion: '試合の動きの物差し（止まっている時間・急な折り返しなど）',
  drive:
    '車体の向きとバックの物差し（バックで走る時間の割合・回数と、決まりの有り無しでの勝率の動き。約 7 分。例: npm run drive -- 1 18）',
  arms: '近接主武器の腕の向きの物差し（張り付いている間に腕が相手へ向いていた割合・勝率。約 1 分。例: npm run arms -- drill）',
  loops: '同じ動きの繰り返しの物差し（数分かかる）',
  stall: '膠着の物差し（どちらの耐久も 8 秒以上減らない区間がある試合の割合と、その中身。約 5 分）',
  swing:
    '試合の山場と逆転・相性・起伏の物差し（逆転率・リード交代・一方的な組・大きさごとの勝率・返し手の数・起伏のない組と型。約40秒）',
  reads: '作戦の読みの物差し（溜めの回数・読めた割合・読み勝ちで防いだ傷・同じ組の中での勝率差。約45秒）',
  tempo: '試合の緩急の物差し（静と動の割合・速さの波・間からの一気・傷の山。約30秒）',
  'npc:tune':
    'NPC の組み方（作戦チップ）の手直し候補を探す（パーツは替えず、チップ1枚の足し・外しで勝率が上がる順。1体約2分）',
  lessons:
    'リーグ前半の相手が、解かせたいコンセプトどおりに効くかを測る（前の構成では負け・狙いの答えで勝つ。--tune <NPC> で作戦チップの手直し案。約15秒）',
  'data:extract': '試作（proto/）からデータを書き出す',
  app: '画面をブラウザで動かす（http://localhost:5173/）',
  'app:dev': '手元のサーバーと開発用の本体を一緒に起動する',
  'app:prod': 'SSH で本人確認し、Oracle の本番につなぐ本体を起動する',
  'app:build': '画面を組み立てる（vite build）',
  'app:dist': '配る形（Windows・Linux の版）を packages/app/release/ に作る。作る OS の版だけできる（ADR-274）',
  server: '財布・賭け試合・ランクマッチのサーバーを手元に立てる（http://localhost:8787）',
  'server:build':
    'サーバーを置き場所に出す形（dist/main.js）にまとめる。入れ物と Caddy・控えの一式は packages/server/deploy',
  'wiki:gen': 'Wiki の一覧のページをデータから作り直す',
};

/** 版の履歴を packages/engine/src/version.ts の頭の説明から読む */
function versions() {
  const text = read(join(ROOT, 'packages/engine/src/version.ts'));
  const now = /ENGINE_VERSION = '([^']+)'/.exec(text)?.[1] ?? '?';
  const list = [];
  for (const line of text.split('\n')) {
    const m = /^ \* (\d+\.\d+\.[\dx]+) = (.*)$/.exec(line);
    if (m) list.push([m[1], m[2].trim()]);
    else if (list.length && /^ \* {6,}\S/.test(line)) list[list.length - 1][1] += line.replace(/^ \*\s+/, '');
  }
  return { now, list };
}

/** 一覧のページをすべて作る（ファイル名 → 中身）。ファイルには書かない */
export function generate() {
  const out = dataPages();
  const pkg = JSON.parse(read(join(ROOT, 'package.json')));

  // ---- コマンドと版
  const v = versions();
  out.set(
    '一覧-コマンドと版.md',
    page(
      'よく使うコマンドと、エンジンの版ごとに変わったことを確かめる',
      ['package.json', 'packages/engine/src/version.ts'],
      `
## コマンド

${table(
  ['コマンド', 'すること'],
  Object.keys(pkg.scripts).map((k) => [code(`npm run ${k}`), COMMANDS[k] ?? '（説明が未記入）']),
)}

## エンジンの版

今の版は **${v.now}**（${code('ENGINE_VERSION')}）。対戦の結果が変わる変更をしたら上げる。

${table(['版', '変わったこと'], [...v.list].reverse())}

## ADR がまだ付いていない版

${code('version.ts')} に「ADR は未採番」と書いてある版。取り込むときに番号を付け、その一言を消す。

${table(
  ['版', '中身'],
  v.list.filter(([, d]) => d.includes('未採番')).map(([ver, d]) => [ver, d.split('。')[0]]),
)}
`,
    ),
  );

  // ---- Wiki の対応表（手で書いたページの頭の札から作る）
  const hand = pageFiles().filter((f) => !PARTS.includes(f) && !read(join(WIKI, f)).startsWith(GEN_MARK));
  const heads = hand.map((f) => [f, parseHead(read(join(WIKI, f)))]);
  const link = (f) => `[${f.replace(/\.md$/, '')}](${f})`;
  const bySource = new Map();
  for (const [f, h] of heads) for (const s of h.sources) bySource.set(s, [...(bySource.get(s) ?? []), f]);
  for (const [f, text] of out)
    for (const s of parseHead(text).sources) bySource.set(s, [...(bySource.get(s) ?? []), f]);
  out.set(
    '一覧-Wikiの対応表.md',
    page(
      '何を変えたら Wiki のどのページを見直すかを確かめる',
      ['wiki/*.md'],
      `
各ページの頭の札の「元になるファイル」を集めた表。左のファイルを変えたら、右のページを見直す。
一覧のページ（名前が「一覧-」で始まる）は ${code('npm run wiki:gen')} で作り直す。

## 変えた物 → 見直すページ

${table(
  ['変えた物', '見直すページ'],
  [...bySource.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([s, fs]) => [code(s), fs.map(link).join('、')]),
)}

## 手で書いているページ

${table(
  ['ページ', '目的', '読む人', '最後に確かめた日'],
  heads.map(([f, h]) => [link(f), h['目的'], h['読む人'], h.reviewed ?? '']),
)}
`,
    ),
  );
  return out;
}

/** 一覧のページをファイルに書く。生成の印があるのに、もう作っていないページは消す */
export function write() {
  const out = generate();
  for (const [f, text] of out) writeFileSync(join(WIKI, f), text);
  for (const f of pageFiles())
    if (!out.has(f) && read(join(WIKI, f)).startsWith(GEN_MARK) && existsSync(join(WIKI, f))) rmSync(join(WIKI, f));
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = write();
  console.log(`Wiki の一覧のページを作りました（${out.size} ページ）: ${[...out.keys()].join('、')}`);
}
