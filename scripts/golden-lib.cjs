'use strict';
// 試作と本番エンジンで共通の「結果の指紋」を作る。どちらの sim でも同じ形の結果を返すので、
// 同じ指紋になれば同じ結果（記録のフレーム・出来事まで一致）とみなせる。
const crypto = require('crypto');

const SEEDS = [1, 23762];
/** 1 対 1 で、どの NPC も当たる相手（並びで何人先か）。近い番号・離れた番号の両方を混ぜる */
const OFFSETS = [1, 7, 23];
/** 2 対 2 の試合を、ステージごとに何試合入れるか */
const TEAMS_PER_STAGE = 5;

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
/**
 * 基準の試合の並び（ADR-231）。NPC は名前で持つので、NPC を足しても今の基準はそのまま使える。
 * 1 対 1: どの NPC も OFFSETS の相手と、全ステージで 1 試合ずつ（シードは交互）。
 * 2 対 2: ステージごとに TEAMS_PER_STAGE 試合（4 人ずつ、並びをずらして選ぶ）。
 */
function cases(npcNames, stageKeys) {
  const n = npcNames.length,
    out = [];
  for (let i = 0; i < n; i++)
    for (const off of OFFSETS)
      stageKeys.forEach((stage, k) =>
        out.push({ a: npcNames[i], b: npcNames[(i + off) % n], stage, seed: SEEDS[(i + k) % SEEDS.length] }),
      );
  stageKeys.forEach((stage, k) => {
    for (let t = 0; t < TEAMS_PER_STAGE; t++) {
      const i = (k * TEAMS_PER_STAGE + t) * 4;
      const pick = (d) => npcNames[(i + d * 13) % n];
      out.push({ a: pick(0), b: pick(1), mates: [pick(2), pick(3)], stage, seed: SEEDS[t % SEEDS.length] });
    }
  });
  return out;
}
module.exports = { fingerprint, cases };
