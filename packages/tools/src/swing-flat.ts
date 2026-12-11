/**
 * 起伏の物差し（ADR-186）。swing の 1 試合ずつの結果から数える:
 * - 起伏のない試合: 勝負の決まった時刻（負けた側が最後に 1 割差の内にいた時刻）が試合の前半にある試合
 * - 起伏のない組: 組の試合の決まった時刻の平均が前半にある組（一方的な組＝本命が 85% 以上勝つ組）
 * - 型（負ける側に起きていること、上から順に当てはめる）: 届かない（撃つ数が普段の 6 割未満）・
 *   当たらない（命中 6 割未満）・防がれる（与えるはずの傷の 35% 以上が構えで消える）・読み負け（差 2 回以上）・
 *   地力の差（総当たりの勝率の差 25 点以上）・削り合い
 * SWING_FLAT_LIST=1 で、起伏のない一方的な組を型ごとに数組ずつ出す。
 */
import { NPCS } from '@toybot/data';

/** swing の 1 試合ずつの結果 */
export interface Row {
  st: string;
  i: number;
  j: number;
  win: number;
  dur: number;
  ko: boolean;
  midBehindWon: number; // -1 = 半分の時点で差なし、1 = 負けていた側が勝った、0 = 勝っていた側が勝った
  deepBehindWon: boolean;
  changes: number;
  decided: number; // 0..1
  winHp: number;
  readsW: number;
  readsL: number;
  /** 左右のマシンの撃った数・当てた数・与えた傷・構えで消した傷（起伏の型分け用、swing-flat.ts） */
  m: [number, number, number, number][];
}

const TYPES = ['届かない', '当たらない', '防がれる', '読み負け', '地力の差', '削り合い'] as const;

interface Pair {
  a: number;
  b: number;
  rows: Row[];
  /** a の勝率 */
  rate: number;
}

export function flatReport(rows: Row[]): Record<string, string> {
  // NPC ごとの普段の撃つ速さ（1 秒あたり）と総当たりの勝率
  const shots = NPCS.map(() => 0),
    secs = NPCS.map(() => 0),
    wins = NPCS.map(() => 0),
    games = NPCS.map(() => 0);
  const pairs = new Map<string, Pair>();
  for (const r of rows) {
    const s = r.win === 0 ? 1 : r.win === 1 ? 0 : 0.5;
    for (const [k, n] of [r.i, r.j].entries()) {
      shots[n] += r.m[k][0];
      secs[n] += r.dur;
      wins[n] += k === 0 ? s : 1 - s;
      games[n]++;
    }
    const [a, b] = r.i < r.j ? [r.i, r.j] : [r.j, r.i];
    const key = `${a}-${b}`;
    const p = pairs.get(key) ?? { a, b, rows: [], rate: 0 };
    p.rows.push(r);
    pairs.set(key, p);
  }
  const shotRate = shots.map((v, k) => v / Math.max(1, secs[k]));
  const str = wins.map((v, k) => v / Math.max(1, games[k]));
  const dec = rows.filter((r) => r.win !== -1);
  const tally = Object.fromEntries(TYPES.map((t) => [t, { n: 0, flat: 0 }]));
  const list: Record<string, string[]> = Object.fromEntries(TYPES.map((t) => [t, []]));
  let lop = 0,
    lopFlat = 0,
    all = 0,
    allFlat = 0,
    close = 0,
    closeFlat = 0;
  for (const p of pairs.values()) {
    let w = 0;
    for (const r of p.rows) w += r.win === -1 ? 0.5 : (r.win === 0) === (r.i === p.a) ? 1 : 0;
    p.rate = w / p.rows.length;
    const ds = p.rows.filter((r) => r.win !== -1);
    if (!ds.length) continue;
    const flat = ds.reduce((s, r) => s + r.decided, 0) / ds.length < 0.5;
    all++;
    if (flat) allFlat++;
    const fav = p.rate >= 0.5 ? p.a : p.b,
      top = Math.max(p.rate, 1 - p.rate);
    if (top < 0.65) (close++, flat && closeFlat++);
    if (top < 0.85) continue;
    lop++;
    if (flat) lopFlat++;
    const t = typeOf(p, fav, shotRate, str);
    tally[t].n++;
    if (flat) {
      tally[t].flat++;
      if (list[t].length < 4) list[t].push(`${NPCS[fav].name}>${NPCS[fav === p.a ? p.b : p.a].name}`);
    }
  }
  const pct = (a: number, b: number) => `${((a / Math.max(1, b)) * 100).toFixed(1)}%`;
  const out: Record<string, string> = {
    起伏のない試合_前半で決まる: pct(dec.filter((r) => r.decided < 0.5).length, dec.length),
    起伏のない組_全体: pct(allFlat, all),
    起伏のない組_拮抗した組: pct(closeFlat, close),
    起伏のない組_一方的な組: pct(lopFlat, lop),
    起伏のない一方的な組_全組あたり: pct(lopFlat, all),
  };
  for (const t of TYPES) out[`型_${t}_割合と起伏なし`] = `${pct(tally[t].n, lop)} / ${pct(tally[t].flat, tally[t].n)}`;
  if (process.env.SWING_FLAT_LIST) for (const t of TYPES) out[`例_${t}`] = list[t].join('、');
  return out;
}

/** 一方的な組の型: 負ける側（本命でない側）に起きていることを、組の全試合の合計で見る */
function typeOf(p: Pair, fav: number, shotRate: number[], str: number[]): (typeof TYPES)[number] {
  const und = fav === p.a ? p.b : p.a;
  let uShots = 0,
    uHits = 0,
    uDealt = 0,
    fBlocked = 0,
    secs = 0,
    readDiff = 0,
    favWins = 0;
  for (const r of p.rows) {
    const u = r.i === und ? 0 : 1;
    uShots += r.m[u][0];
    uHits += r.m[u][1];
    uDealt += r.m[u][2];
    fBlocked += r.m[1 - u][3];
    secs += r.dur;
    if (r.win === 1 - u) ((readDiff += r.readsW - r.readsL), favWins++);
  }
  if (uShots / Math.max(1, secs) < shotRate[und] * 0.6) return '届かない';
  if (uHits / Math.max(1, uShots) < 0.6) return '当たらない';
  if (fBlocked / Math.max(1, fBlocked + uDealt) >= 0.35) return '防がれる';
  if (readDiff / Math.max(1, favWins) >= 2) return '読み負け';
  if (str[fav] - str[und] >= 0.25) return '地力の差';
  return '削り合い';
}
