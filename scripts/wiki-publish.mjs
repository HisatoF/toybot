// wiki/ の中身を GitHub の Wiki へ反映する（npm run wiki:publish）。
// 一方向: 直すのはリポジトリの wiki/（PR で見る）。GitHub の Wiki は読む場所で、ここから上書きする。
// 使い方: npm run wiki:publish -- --dry-run   手元で組み立てるだけ（ネットワークに触らない）
//         npm run wiki:publish                 点検 → 組み立て → Wiki のリポジトリへ反映
//         npm run wiki:publish -- --force      GitHub の画面で直された跡があっても上書きする（最初の 1 回もこれ）
// 行き先は git remote（origin）から決める。環境変数 WIKI_REMOTE で変えられる。GitHub Actions では GITHUB_TOKEN を使う。
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { problems } from './wiki-check.mjs';
import { ROOT, WIKI, forWiki, git, pageFiles, read, repoSlug } from './wiki-lib.mjs';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, dflt) => (args.includes(name) ? args[args.indexOf(name) + 1] : dflt);
const dry = flag('--dry-run');
/** 反映した印（Wiki 側のコミットの先頭）。これがない最新のコミットは、画面で直された跡とみなす */
const MARK = 'wiki: ';
const die = (msg) => {
  console.error('Wiki の反映: ' + msg);
  process.exit(1);
};
/** 合言葉の入った場所を、そのまま表示しない */
const mask = (url) => url.replace(/\/\/[^@/]+@/, '//***@');

// 1. 点検（通らない物は出さない）
const errs = problems();
if (errs.length) {
  for (const e of errs) console.error('Wiki: ' + e);
  die('点検が通っていません（npm run check:wiki）');
}

// 2. 組み立て: リンクを Wiki の書き方と GitHub の場所に書き換える
const repo = repoSlug();
if (!repo) die('リポジトリの場所が読めません（git remote の origin か、環境変数 GITHUB_REPOSITORY）');
const branch = opt('--branch', process.env.GITHUB_REF_NAME || 'main');
const out = opt('--out', mkdtempSync(join(tmpdir(), 'wiki-out-')));
const files = pageFiles();
let rewritten = 0;
for (const f of files) {
  const before = read(join(WIKI, f));
  const after = forWiki(before, repo, branch);
  if (after !== before) rewritten++;
  writeFileSync(join(out, f), after);
}

// 3. 行き先
const origin = git(['remote', 'get-url', 'origin']);
const remote =
  process.env.WIKI_REMOTE ||
  (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY
    ? `https://x-access-token:${process.env.GITHUB_TOKEN}@github.com/${process.env.GITHUB_REPOSITORY}.wiki.git`
    : origin
      ? origin.replace(/\/$/, '').replace(/\.git$/, '') + '.wiki.git'
      : null);
if (!remote) die('Wiki の行き先が決まりません（git remote の origin か、環境変数 WIKI_REMOTE）');

if (dry) {
  console.log(`Wiki の反映（手元で組み立てるだけ）`);
  console.log(`  リポジトリ: ${repo}（リンクの行き先の枝: ${branch}）`);
  console.log(`  行き先: ${mask(remote)}`);
  console.log(`  組み立てた所: ${out}`);
  console.log(`  ページ: ${files.length}（リンクを書き換えたページ ${rewritten}）`);
  process.exit(0);
}

// 4. 反映: Wiki のリポジトリを取ってきて、中身を入れ替えて送る
const work = mkdtempSync(join(tmpdir(), 'wiki-remote-'));
const run = (cmd, a, cwd = work) =>
  execFileSync(cmd, a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
try {
  run('git', ['clone', '--depth', '1', remote, work], ROOT);
} catch {
  die(
    'Wiki のリポジトリを取れません。GitHub の設定で Wiki を有効にし、画面で最初の 1 ページを作ってから実行してください（権限がない場合も同じ表示になります）',
  );
}
const lastSubject = run('git', ['log', '-1', '--format=%s']);
if (!lastSubject.startsWith(MARK) && !flag('--force'))
  die(
    `GitHub の画面で直された跡があります（最新のコミット:「${lastSubject}」）。中身を wiki/ に取り込んでから、--force を付けて実行してください（最初の 1 回も --force）`,
  );
for (const f of readdirSync(work)) if (f !== '.git') rmSync(join(work, f), { recursive: true, force: true });
cpSync(out, work, { recursive: true });
run('git', ['add', '-A']);
if (!run('git', ['status', '--porcelain'])) {
  console.log('Wiki の反映: 変わりなし');
  process.exit(0);
}
const from = git(['rev-parse', '--short', 'HEAD']) ?? '?';
run('git', ['commit', '-m', `${MARK}${from} から反映`]);
run('git', ['push', 'origin', 'HEAD']);
console.log(`Wiki の反映: ${files.length} ページを送りました（${repo} の ${from} から）`);
