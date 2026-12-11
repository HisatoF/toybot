/**
 * 似たものチェック（ADR-132）。同じ枠のパーツどうしを4つの面で比べる（0〜1、1 がそっくり）。
 *   要件: 見立ての得意・苦手が重なる割合（コンセプトの段階で比べられる）
 *   仕組み: 持っている仕組みの項目（足止め・引き寄せ・跳ね返り・追尾・爆発など）と弾の形が重なる割合
 *   数値: parts.json の数値（射程・威力・待ち・溜め・重さ・出力など）の近さ
 *   戦い方: 自動対戦で測った物差しごとの得意苦手の向きの近さ（根拠があるときだけ）
 * 使い方: npm run parts:similar -- <パーツ…>（省略で、似すぎの組の一覧）
 */
import { GAME_DATA } from '@toybot/data';
import { PART_EVIDENCE, PART_PROFILES, profileKeys } from '@toybot/data/analysis';
import type { Part, PartEvidence, PartProfile, Slot } from '@toybot/types';

/** 似すぎとみなす総合点 */
export const TOO_CLOSE = 0.7;

export interface Similarity {
  a: string;
  b: string;
  req: number;
  mech: number;
  num: number;
  /** 根拠がないときは null */
  play: number | null;
  total: number;
}

function reqSim(a: PartProfile, b: PartProfile): number {
  const set = (p: PartProfile) => new Set([...p.goodVs.map((g) => `+${g}`), ...p.badVs.map((g) => `-${g}`)]);
  const x = set(a),
    y = set(b);
  if (!x.size && !y.size) return 1;
  const both = [...x].filter((t) => y.has(t)).length;
  // 得意と苦手が入れ替わっているものは、正反対として引く
  const opp = [...x].filter((t) => y.has((t[0] === '+' ? '-' : '+') + t.slice(1))).length;
  return Math.max(0, (both - opp) / new Set([...x, ...y]).size);
}

/** どのパーツにもある項目（数の大小は数値の近さで見る） */
const COMMON = new Set([
  'name',
  'd',
  'bt',
  'fit',
  'bonus',
  'w',
  'o',
  'range',
  'dmg',
  'cd',
  'spd',
  'n',
  'size',
  'acc',
  'sh',
  'shape',
]);

/** 仕組みの近さ：持っている仕組みの項目と弾の形の重なり */
function mechSim(a: Part, b: Part): number {
  const set = (p: Part) =>
    new Set([
      ...Object.keys({ ...p, ...(p.sh ?? {}) }).filter((k) => !COMMON.has(k)),
      ...(p.sh?.shape ? [`shape:${p.sh.shape}`] : []),
    ]);
  const x = set(a),
    y = set(b);
  if (!x.size && !y.size) return 1;
  return [...x].filter((t) => y.has(t)).length / new Set([...x, ...y]).size;
}

/** 数値の近さ。両方にある数の項目を、その枠での幅で割った差から出す。片方にしかない項目（仕組みの違い）は大きく離す */
function numSim(slot: Slot, a: Part, b: Part): number {
  const all = Object.values(GAME_DATA.parts[slot]);
  const flat = (p: Part): Record<string, number | boolean> => {
    const o: Record<string, number | boolean> = {};
    for (const [k, v] of Object.entries({ ...p, ...(p.sh ?? {}) }))
      if ((typeof v === 'number' || typeof v === 'boolean') && !['bonus'].includes(k)) o[k] = v;
    return o;
  };
  const fa = flat(a),
    fb = flat(b);
  const keys = new Set([...Object.keys(fa), ...Object.keys(fb)]);
  let d = 0;
  for (const k of keys) {
    const x = fa[k],
      y = fb[k];
    if (x === undefined || y === undefined || typeof x !== typeof y) d += 1;
    else if (typeof x === 'boolean') d += x === y ? 0 : 1;
    else {
      const vals = all.map((p) => flat(p)[k]).filter((v): v is number => typeof v === 'number');
      const span = Math.max(...vals) - Math.min(...vals) || 1;
      d += Math.min(1, Math.abs(x - (y as number)) / span);
    }
  }
  return keys.size ? 1 - d / keys.size : 1;
}

/** 戦い方の近さ：物差しごとの得意苦手のベクトルの向き（コサイン）を 0〜1 にしたもの */
function playSim(a: PartEvidence, b: PartEvidence): number {
  const tags = Object.keys(a.byTag).filter((g) => g in b.byTag);
  let ab = 0,
    aa = 0,
    bb = 0;
  for (const g of tags) {
    ab += a.byTag[g] * b.byTag[g];
    aa += a.byTag[g] ** 2;
    bb += b.byTag[g] ** 2;
  }
  return aa && bb ? (1 + ab / Math.sqrt(aa * bb)) / 2 : 0.5;
}

export function similarity(
  a: string,
  b: string,
  evidence: Record<string, PartEvidence> = PART_EVIDENCE.parts,
): Similarity {
  const slot = a.split('.')[0] as Slot;
  const pa = GAME_DATA.parts[slot][a.split('.')[1]],
    pb = GAME_DATA.parts[slot][b.split('.')[1]];
  const req = reqSim(
    PART_PROFILES[a] ?? { goodVs: [], badVs: [] },
    PART_PROFILES[b] ?? { goodVs: [], badVs: [] },
  ) as number;
  const num = numSim(slot, pa, pb),
    mech = mechSim(pa, pb);
  const play = evidence[a] && evidence[b] ? playSim(evidence[a], evidence[b]) : null;
  const xs = [req, mech, num, ...(play == null ? [] : [play])];
  const r = (x: number) => Math.round(x * 100) / 100;
  return {
    a,
    b,
    req: r(req),
    mech: r(mech),
    num: r(num),
    play: play == null ? null : r(play),
    total: r(xs.reduce((s, x) => s + x, 0) / xs.length),
  };
}

/** そのパーツと同じ枠のほかのパーツを、似ている順に */
export function nearest(key: string, evidence?: Record<string, PartEvidence>): Similarity[] {
  const slot = key.split('.')[0];
  return profileKeys(GAME_DATA)
    .filter((k) => k !== key && k.startsWith(`${slot}.`))
    .map((k) => similarity(key, k, evidence))
    .sort((x, y) => y.total - x.total);
}

/** 似すぎの組（同じ枠、総合点が TOO_CLOSE 以上） */
export function tooClose(evidence?: Record<string, PartEvidence>): Similarity[] {
  const keys = profileKeys(GAME_DATA);
  const out: Similarity[] = [];
  keys.forEach((a, i) => {
    for (const b of keys.slice(i + 1))
      if (a.split('.')[0] === b.split('.')[0]) {
        const s = similarity(a, b, evidence);
        if (s.total >= TOO_CLOSE) out.push(s);
      }
  });
  return out.sort((x, y) => y.total - x.total);
}

const name = (k: string) => GAME_DATA.parts[k.split('.')[0] as Slot][k.split('.')[1]].name;
export const simRow = (s: Similarity) =>
  `| ${name(s.a)}（${s.a}） | ${name(s.b)}（${s.b}） | **${s.total}** | ${s.req} | ${s.mech} | ${s.num} | ${s.play ?? '-'} |`;
export const SIM_HEAD = [
  '| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |',
  '|---|---|---:|---:|---:|---:|---:|',
];

// コマンドとして呼ばれたとき
if (process.argv[1]?.endsWith('similar.ts')) {
  const want = process.argv.slice(2);
  const keys = profileKeys(GAME_DATA).filter((k) => want.includes(k) || want.includes(k.split('.')[1]));
  if (want.length && !keys.length) throw new Error(`パーツ ${want.join(' ')} がない`);
  const rows = want.length ? keys.flatMap((k) => nearest(k).slice(0, 5)) : tooClose();
  console.log(
    [
      want.length ? `似ている順（同じ枠の上位5つ、似すぎの目安 ${TOO_CLOSE}）` : `似すぎの組（総合 ${TOO_CLOSE} 以上）`,
      ...SIM_HEAD,
      ...rows.map(simRow),
    ].join('\n'),
  );
}
