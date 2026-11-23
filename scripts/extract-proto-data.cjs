'use strict';
// 使い方: node scripts/extract-proto-data.cjs proto/v013.html
// 試作のデータ（車体・パーツ・条件・行動・ステージ・NPC など）を packages/data/json に書き出す。
const fs = require('fs');
const path = require('path');
const { loadProto } = require('./proto-load.cjs');

const src = process.argv[2] || 'proto/v013.html';
const P = loadProto(src);
const out = path.join(__dirname, '..', 'packages', 'data', 'json');
fs.mkdirSync(out, { recursive: true });
const plain = (o) => JSON.parse(JSON.stringify(o));
// NPC の塗り（ADR-054・055）は試作では描画の側にあるので、HTML から読み出して NPC の構成に添える
const html = fs.readFileSync(src, 'utf8');
const paintSrc = html.match(/const NPC_PAINT=(\{[\s\S]*?\n\});/);
if (!paintSrc) throw new Error('NPC_PAINT が見つからない: ' + src);
const NPC_PAINT = Function('return ' + paintSrc[1])();
const npcs = plain(P.NPCS).map((b) => (NPC_PAINT[b.name] ? { ...b, paint: NPC_PAINT[b.name] } : b));
const files = {
  'frames.json': P.FR,
  'size-scale.json': P.SZ,
  'parts.json': P.PT,
  'chassis.json': P.CH,
  'conditions.json': P.CONDS,
  'actions.json': P.ACTS,
  'stages.json': P.STAGES,
  'npcs.json': npcs,
  'presets.json': P.SETS,
  'ghosts.json': P.GHOSTS,
  'default-build.json': P.DEF,
  'rules.json': {
    justWindow: P.JUST,
    guardMax: P.GUARD_MAX,
    maxChips: P.MAXCHIPS,
    defaultAction: P.DEFAULT_ACT,
    betTake: P.TAKE,
  },
};
for (const [name, value] of Object.entries(files)) {
  fs.writeFileSync(path.join(out, name), JSON.stringify(plain(value), null, 2) + '\n');
}
console.log('wrote', Object.keys(files).length, 'files from', src);
