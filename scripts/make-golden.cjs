'use strict';
// 使い方: node scripts/make-golden.cjs proto/v013.html
// 試作の sim で NPC 総当たり（両ステージ・2シード、記録あり）を回し、結果の指紋を保存する。
// packages/engine のテストがこれと比べ、本番エンジンが試作と同じ結果を返すことを確かめる。
const fs = require('fs');
const path = require('path');
const { loadProto } = require('./proto-load.cjs');
const { fingerprint, cases } = require('./golden-lib.cjs');

const src = process.argv[2] || 'proto/v013.html';
const P = loadProto(src);
const rows = cases(P.NPCS.length).map((c) => {
  const x = P.sim(P.NPCS[c.a], P.NPCS[c.b], c.stage, c.seed, true);
  return { ...c, win: x.win, fp: fingerprint(x) };
});
const out = path.join(__dirname, '..', 'packages', 'engine', 'test', 'golden-v013.json');
fs.writeFileSync(out, JSON.stringify({ source: path.basename(src), count: rows.length, rows }) + '\n');
console.log('wrote', rows.length, 'cases to', path.relative(process.cwd(), out));
