// Wiki（wiki/）の共通の道具: ページの読み込み・頭の札の読み取り・リンクの抜き出し・公開用の書き換え。
// 直すのはリポジトリの wiki/（PR で見る）。GitHub の Wiki は「読む場所」で、wiki-publish.mjs が一方向に反映する。
// 決まりは wiki/このWikiの育て方.md と CLAUDE.md の「Wiki を直すとき」。
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const WIKI = join(ROOT, 'wiki');
/** 生成したページの 1 行目に入れる印（これがあるページは手で直さない） */
export const GEN_MARK = '<!-- 自動生成: npm run wiki:gen（scripts/wiki-gen.mjs）。手で直さない -->';
/** ページの頭の札に要る行（この順で書く） */
export const HEAD_KEYS = ['目的', '読む人', '元になるファイル', '最後に確かめた日'];
/** 頭の札が要らないページ（GitHub Wiki の決まった部品） */
export const PARTS = ['_Sidebar.md', '_Footer.md'];

export const read = (p) => readFileSync(p, 'utf8');
export const pageFiles = () =>
  readdirSync(WIKI)
    .filter((f) => f.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b, 'ja'));

/** 表の 1 ます用に、縦棒と改行をつぶす */
export const cell = (v) =>
  String(v ?? '')
    .replace(/\|/g, '｜')
    .replace(/\s*\n\s*/g, ' ');
/** Markdown の表 */
export function table(head, rows) {
  const line = (r) => `| ${r.map(cell).join(' | ')} |`;
  return [line(head), line(head.map(() => '---')), ...rows.map(line)].join('\n');
}
/** 頭の札（決まった 4 行の表）を作る */
export function headCard(purpose, reader, sources, reviewed) {
  return table(
    ['このページについて', ''],
    [
      ['目的', purpose],
      ['読む人', reader],
      ['元になるファイル', sources.map((s) => '`' + s + '`').join('、')],
      ['最後に確かめた日', reviewed],
    ],
  );
}

/**
 * ページの頭の札を読む。
 * 返す物: { 目的, 読む人, sources: 元になるファイル（` で囲んだ道。* が使える）, reviewed: 日付か null, generated, missing: 足りない行 }
 */
export function parseHead(text) {
  const head = text.split('\n').slice(0, 14);
  const out = { sources: [], reviewed: null, generated: text.startsWith(GEN_MARK), missing: [] };
  for (const key of HEAD_KEYS) {
    const row = head.find((l) => l.startsWith(`| ${key} |`));
    const val = row
      ? row
          .slice(`| ${key} |`.length)
          .replace(/\|\s*$/, '')
          .trim()
      : '';
    if (!val) out.missing.push(key);
    out[key] = val;
  }
  out.sources = [...(out['元になるファイル'] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  out.reviewed = /\d{4}-\d{2}-\d{2}/.exec(out['最後に確かめた日'] ?? '')?.[0] ?? null;
  return out;
}

/** コード（``` の囲みと ` の中）を消した本文（リンクを探すときに、コードの中を拾わないため） */
export const prose = (text) => text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
/** 本文のリンク [文字](行き先) を全部返す */
export function links(text) {
  const body = prose(text);
  const out = [...body.matchAll(/\[([^\]]*)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], to: m[2] }));
  for (const m of body.matchAll(/\[\[([^\]]+)\]\]/g)) out.push({ text: m[1], to: `[[${m[1]}]]` });
  return out;
}
/** 見出しを GitHub と同じ決まりでアンカーにする（小文字・記号を消す・空白は -） */
export const slug = (h) =>
  h
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
    .replace(/\s/g, '-');
export const anchors = (text) =>
  new Set([...text.replace(/```[\s\S]*?```/g, '').matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1])));

/** * と ** が使える道の形を、正規表現にする */
const globRe = (g) =>
  new RegExp(
    '^' +
      g
        .split('**')
        .map((s) =>
          s
            .split('*')
            .map((x) => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
            .join('[^/]*'),
        )
        .join('.*') +
      '$',
  );
function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    if (f === 'node_modules' || f === '.git' || f === 'dist') continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(relative(ROOT, p).split('\\').join('/'));
  }
  return out;
}
/** 「元になるファイル」の 1 つ（道か、* を使った形）に当たる、リポジトリの中のファイル */
export function matchSource(src) {
  if (!src.includes('*')) return existsSync(join(ROOT, src)) ? [src] : [];
  const base = src.slice(0, src.indexOf('*')).replace(/[^/]*$/, '');
  const dir = join(ROOT, base);
  if (!existsSync(dir)) return [];
  const re = globRe(src);
  return walk(dir).filter((f) => re.test(f));
}

/** 変わったファイル file が、「元になるファイル」の 1 つ src に当たるか（src がフォルダーなら、その中の物も当たる） */
export const sourceHits = (src, file) =>
  src.includes('*') ? globRe(src).test(file) : file === src || file.startsWith(src.replace(/\/$/, '') + '/');

/** git を呼ぶ。使えない所（git がない・リポジトリでない）では null */
export function git(args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}
/** リポジトリの場所（owner/repo）を git remote から読む。読めなければ null */
export function repoSlug() {
  const fromEnv = process.env.GITHUB_REPOSITORY;
  if (fromEnv) return fromEnv;
  const url = git(['remote', 'get-url', 'origin']);
  const m = url && /[/:]([^/:]+)\/([^/]+?)(?:\.git)?\/?$/.exec(url);
  return m ? `${m[1]}/${m[2]}` : null;
}

/**
 * 公開用に書き換える: wiki/ の中では「リポジトリの画面でもたどれる書き方」（ページ名.md・../道）にしておき、
 * GitHub の Wiki へ出すときに、Wiki の書き方（ページ名）とリポジトリの絶対の場所に直す。
 */
export function forWiki(text, repo, branch = 'main') {
  return text
    .split(/(```[\s\S]*?```)/)
    .map((part, i) => (i % 2 ? part : rewrite(part, repo, branch)))
    .join('');
}
function rewrite(text, repo, branch) {
  return text.replace(/(\]\()([^)\s]+)(\))/g, (all, a, to, z) => {
    if (/^(https?:|#|mailto:)/.test(to)) return all;
    if (to.startsWith('../')) {
      const path = to.slice(3);
      const clean = path.replace(/#.*$/, '');
      const isDir = existsSync(join(ROOT, clean)) && statSync(join(ROOT, clean)).isDirectory();
      return `${a}https://github.com/${repo}/${isDir ? 'tree' : 'blob'}/${branch}/${encodeURI(path)}${z}`;
    }
    return a + to.replace(/\.md(#|$)/, '$1') + z;
  });
}
