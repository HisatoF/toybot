// 配る形に同梱する物の権利表記をまとめる（ADR-274）。
// 製品に入る依存（server・tools 以外のパッケージの dependencies とその先）と Electron の名前・版・ライセンス・本文を
// packages/app/release-extra/THIRD_PARTY_LICENSES.txt に書く。音の出どころは public/sounds/LICENSES.md、
// アイコンは public/licenses/ に別にあるので、ここでは場所だけ書く。Chromium の表記は Electron が LICENSES.chromium.html を同梱する。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(import.meta.dirname, '..');
const SHIPPED = ['app', 'data', 'economy', 'engine', 'record', 'render', 'types'];
const out = path.join(root, 'packages/app/release-extra/THIRD_PARTY_LICENSES.txt');

/** パッケージの置き場所を、依存する側の場所から探す（npm の hoist を含む） */
function locate(name, fromDir) {
  try {
    const req = createRequire(path.join(fromDir, 'package.json'));
    return path.dirname(req.resolve(`${name}/package.json`));
  } catch {
    // exports で package.json を出していない物は、上のフォルダーへたどって探す
    for (let d = fromDir; ; d = path.dirname(d)) {
      const cand = path.join(d, 'node_modules', name);
      if (fs.existsSync(path.join(cand, 'package.json'))) return cand;
      if (d === path.dirname(d)) return null;
    }
  }
}

function licenseText(dir) {
  const f = fs.readdirSync(dir).find((n) => /^(licen[cs]e|copying)(\.|$)/i.test(n));
  return f ? fs.readFileSync(path.join(dir, f), 'utf8').trim() : null;
}

const seen = new Map();
function walk(name, fromDir, deep = true) {
  const dir = locate(name, fromDir);
  if (!dir) throw new Error(`依存 ${name} が見つからない（npm ci 済み？）`);
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const key = `${pkg.name}@${pkg.version}`;
  if (seen.has(key)) return;
  seen.set(key, { name: pkg.name, version: pkg.version, license: pkg.license ?? '(不明)', text: licenseText(dir) });
  if (deep) for (const dep of Object.keys(pkg.dependencies ?? {})) walk(dep, dir);
}

for (const p of SHIPPED) {
  const dir = path.join(root, 'packages', p);
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  for (const dep of Object.keys(pkg.dependencies ?? {})) walk(dep, dir);
}
// 画面に vite で焼き込む物（devDependencies だが配る形に入る）
for (const dep of ['@fontsource/m-plus-rounded-1c']) walk(dep, path.join(root, 'packages/app'));
// Electron の dependencies は本体を落とすための物で、配る形には入らない
walk('electron', path.join(root, 'packages/app'), false);

const missing = [...seen.values()].filter((e) => !e.text);
const lines = [
  'Third-party software / 同梱しているソフトウェアの権利表記',
  '',
  'Sounds / 音: sounds/LICENSES.md (resources/app.asar/dist/sounds/LICENSES.md)',
  'Icons / アイコン: licenses/lucide.txt, licenses/tabler.txt (resources/app.asar/dist/licenses/)',
  'Chromium: LICENSES.chromium.html (next to the executable / 実行ファイルの横)',
  '',
];
for (const e of [...seen.values()].sort((a, b) => a.name.localeCompare(b.name))) {
  lines.push(
    '='.repeat(72),
    `${e.name} ${e.version} (${e.license})`,
    '='.repeat(72),
    e.text ?? '(license file not found)',
    '',
  );
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join('\n'));
console.log(`権利表記: ${seen.size} 件を ${path.relative(root, out)} に書いた`);
if (missing.length) console.log(`本文が見つからない: ${missing.map((e) => e.name).join(', ')}`);
