// Wiki の点検（npm run check:wiki）。npm run check と GitHub の点検に入っている。
// 止める物: 一覧のページが古い・リンク切れ・頭の札の抜け・横の目次から行けないページ・コマンドの説明の抜け。
// 止めない物: 「元になるファイル」が「最後に確かめた日」より後に変わっているページ（見直し候補として一覧で出す）。
// 使い方: node scripts/wiki-check.mjs            いつもの点検
//         node scripts/wiki-check.mjs --since <枝や版>  その時点からの変更で、見直すページを出す（PR 用。止めない）
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { COMMANDS, generate } from './wiki-gen.mjs';
import { RULE_LABELS } from './wiki-pages.mjs';
import {
  GEN_MARK,
  PARTS,
  ROOT,
  WIKI,
  anchors,
  git,
  links,
  matchSource,
  pageFiles,
  parseHead,
  prose,
  read,
  sourceHits,
} from './wiki-lib.mjs';

/** 止める物を集める（文の配列。空なら通る） */
export function problems() {
  const errs = [];
  const files = pageFiles();
  const text = Object.fromEntries(files.map((f) => [f, read(join(WIKI, f))]));

  // (a) 一覧のページが最新か
  const want = generate();
  for (const [f, body] of want) {
    if (!(f in text)) errs.push(`${f}: 一覧のページがない → npm run wiki:gen`);
    else if (text[f] !== body) errs.push(`${f}: 一覧のページが古い（元のデータが変わった）→ npm run wiki:gen`);
  }
  for (const f of files)
    if (text[f].startsWith(GEN_MARK) && !want.has(f))
      errs.push(`${f}: もう作っていない一覧のページ → npm run wiki:gen（消える）`);

  // (b) リンク切れ
  for (const f of files) {
    for (const l of links(text[f])) {
      const to = decodeURI(l.to);
      if (/^(https?:|mailto:)/.test(to)) continue;
      if (to.startsWith('[[')) errs.push(`${f}: ${to} の形のリンクは使わない → [文字](ページ名.md)`);
      else if (to.startsWith('#')) {
        if (!anchors(text[f]).has(to.slice(1))) errs.push(`${f}: 見出し ${to} がない`);
      } else if (to.startsWith('../')) {
        if (!existsSync(join(ROOT, to.slice(3).replace(/#.*$/, ''))))
          errs.push(`${f}: リポジトリに ${to.slice(3)} がない`);
      } else if (/\.md(#.*)?$/.test(to)) {
        const [page, hash] = to.split('#');
        if (!(page in text)) errs.push(`${f}: ページ ${page} がない`);
        else if (hash && !anchors(text[page]).has(hash)) errs.push(`${f}: ${page} に見出し #${hash} がない`);
      } else
        errs.push(`${f}: リンク ${to} の書き方が違う → ほかのページは「ページ名.md」、リポジトリのファイルは「../道」`);
    }
  }

  // (c) 頭の札（目的・読む人・元になるファイル・最後に確かめた日）
  for (const f of files) {
    if (PARTS.includes(f)) continue;
    const h = parseHead(text[f]);
    if (h.missing.length) errs.push(`${f}: 頭の札に ${h.missing.join('・')} がない`);
    if (!h.sources.length) errs.push(`${f}: 「元になるファイル」を \` で囲んだ道で書く`);
    for (const s of h.sources)
      if (!matchSource(s).length) errs.push(`${f}: 元になるファイル ${s} が見つからない（名前が変わった・消えた）`);
    if (!h.generated && !h.reviewed) errs.push(`${f}: 「最後に確かめた日」を 2026-01-31 の形で書く`);
  }

  // 横の目次から、どのページにも行ける
  const side = new Set(links(text['_Sidebar.md'] ?? '').map((l) => decodeURI(l.to).replace(/#.*$/, '')));
  if (!('_Sidebar.md' in text)) errs.push('_Sidebar.md がない');
  if (!('Home.md' in text)) errs.push('Home.md がない');
  for (const f of files) if (!PARTS.includes(f) && !side.has(f)) errs.push(`${f}: 横の目次（_Sidebar.md）にない`);

  // コマンドと決まりの説明が、元と揃っている
  const scripts = Object.keys(JSON.parse(read(join(ROOT, 'package.json'))).scripts);
  for (const k of scripts) if (!COMMANDS[k]) errs.push(`コマンド ${k} の説明がない → scripts/wiki-gen.mjs の COMMANDS`);
  for (const k of Object.keys(COMMANDS))
    if (!scripts.includes(k)) errs.push(`コマンド ${k} はもうない → COMMANDS から消す`);
  const flat = (o, pre = '') =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === 'object' && !Array.isArray(v) ? flat(v, `${pre}${k}.`) : [`${pre}${k}`],
    );
  const keys = flat(JSON.parse(read(join(ROOT, 'packages/data/json/rules.json'))));
  for (const k of Object.keys(RULE_LABELS))
    if (!keys.includes(k)) errs.push(`決まり ${k} はもうない → scripts/wiki-pages.mjs の RULE_LABELS から消す`);

  // 載せない物: マスクデータ（見立てと根拠）を一覧に読み込んでいない・個人の連絡先を書いていない
  for (const g of ['scripts/wiki-gen.mjs', 'scripts/wiki-pages.mjs']) {
    const body = read(join(ROOT, g)).replace(/^\s*\/\/.*$/gm, '');
    if (/json\/analysis|part-profiles|part-evidence|chip-evidence/.test(body))
      errs.push(`${g}: 見立てと根拠（マスクデータ）は Wiki に載せない`);
  }
  for (const f of files)
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(prose(text[f])))
      errs.push(`${f}: メールアドレスらしい物がある（個人の情報は載せない）`);
  return errs;
}

const hand = () =>
  pageFiles()
    .filter((f) => !PARTS.includes(f))
    .map((f) => [f, parseHead(read(join(WIKI, f)))])
    .filter(([, h]) => !h.generated && h.reviewed);

/** 見直し候補: 元になるファイルが、最後に確かめた日より後に変わっているページ。git が使えない・履歴が浅い所では null */
export function stale() {
  if (git(['rev-parse', '--is-inside-work-tree']) !== 'true') return null;
  if (git(['rev-parse', '--is-shallow-repository']) === 'true') return null;
  const out = [];
  for (const [f, h] of hand()) {
    const page = `wiki/${f}`;
    const pageT = Number(git(['log', '-1', '--format=%ct', '--', page]) || 0);
    const pageDirty = !!git(['status', '--porcelain', '--', page]);
    for (const s of h.sources) {
      const last = git(['log', '-1', '--format=%ct%x09%cs%x09%s', '--', s]);
      const [t, day, subject] = last ? last.split('\t') : [];
      // 確かめた日より後の日に変わった。同じ日なら、ページを取り込んだ後に変わった
      if (day && (day > h.reviewed || (day === h.reviewed && pageT && Number(t) > pageT)))
        out.push({ page: f, reviewed: h.reviewed, source: s, when: day, what: subject });
      else if (!pageDirty && git(['status', '--porcelain', '--', s]))
        out.push({ page: f, reviewed: h.reviewed, source: s, when: '作業中', what: 'まだ取り込んでいない変更' });
    }
  }
  return out;
}

/** その時点（枝や版）からの変更で、見直すページ（元になるファイルが変わったのに、ページは変わっていない物） */
export function touched(since) {
  const base = git(['merge-base', since, 'HEAD']);
  if (!base) return null;
  const changed = new Set(
    [
      git(['diff', '--name-only', base, 'HEAD']),
      git(['diff', '--name-only', 'HEAD']),
      git(['ls-files', '--others', '--exclude-standard']),
    ]
      .flatMap((x) => (x ? x.split('\n') : []))
      .filter(Boolean),
  );
  const out = [];
  for (const [f, h] of hand()) {
    if (changed.has(`wiki/${f}`)) continue;
    const hits = [...changed].filter((c) => h.sources.some((s) => sourceHits(s, c)));
    if (hits.length) out.push({ page: f, files: hits });
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--since');
  if (i > 0) {
    const list = touched(process.argv[i + 1] ?? 'origin/main');
    if (!list) console.log('（git の履歴が読めないので、見直すページは出せません）');
    else if (!list.length) console.log('この変更で見直す Wiki のページはありません。');
    else {
      console.log('### この変更で見直す Wiki のページ\n');
      console.log(
        '元になるファイルが変わっています。読んで直し、直す所がなくても「最後に確かめた日」を今日にしてください。\n',
      );
      for (const x of list) console.log(`- wiki/${x.page} ← ${x.files.map((c) => '`' + c + '`').join('、')}`);
    }
    process.exit(0);
  }
  const errs = problems();
  for (const e of errs) console.error('Wiki: ' + e);
  const list = stale();
  if (list === null) console.log('Wiki: 見直し候補は出しません（git の履歴が読めない・浅い）');
  else if (list.length) {
    console.log(
      `Wiki の見直し候補 ${list.length} 件（止めません）: 元になるファイルが、最後に確かめた日より後に変わっています`,
    );
    for (const x of list)
      console.log(`  - wiki/${x.page}（確かめた日 ${x.reviewed}）← ${x.source}（${x.when}「${x.what}」）`);
    console.log('  読んで直し、直す所がなくても「最後に確かめた日」を今日にしてください');
  }
  if (errs.length) process.exit(1);
  console.log(`Wiki の点検: 通過（${pageFiles().length} ページ）`);
}
