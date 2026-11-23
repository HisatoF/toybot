'use strict';
// 試作と本番エンジンで共通の「結果の指紋」を作る。どちらの sim でも同じ形の結果を返すので、
// 同じ指紋になれば同じ結果（記録のフレーム・出来事まで一致）とみなせる。
const crypto = require('crypto');

const SEEDS = [1, 23762];
const STAGE_KEYS = ['open', 'blocks'];

function machineSummary(m) {
  return {
    hp: m.hp,
    dealt: m.dealt,
    taken: m.taken,
    blocked: m.blocked,
    shots: m.shots,
    hits: m.hits,
    reads: m.reads,
    uses: m.uses,
    fired: m.fired,
    tally: m.tally,
    maxChain: m.maxChain || 0,
  };
}
function fingerprint(x) {
  const body = JSON.stringify({ win: x.win, t: x.t, ko: x.ko, M: x.M.map(machineSummary), F: x.F, E: x.E });
  return crypto.createHash('sha256').update(body).digest('hex').slice(0, 16);
}
function cases(npcCount) {
  const out = [];
  for (let i = 0; i < npcCount; i++)
    for (let j = 0; j < npcCount; j++)
      if (i !== j) for (const stage of STAGE_KEYS) for (const seed of SEEDS) out.push({ a: i, b: j, stage, seed });
  return out;
}
module.exports = { fingerprint, cases };
