/**
 * パーツの見立て（マスクデータ、ADR-121）の根拠を自動対戦で取り直す。使い方: npm run parts:profile
 *   N=6（シードの数、既定 6）。--report で測り直さず表だけ作り直す。書き出し: packages/data/json/analysis/part-evidence.json と part-evidence.md
 *
 * やり方: 標準の構成のうち1か所だけ差し替え（大きさはパーツの相性の大きさに合わせる）、
 * 全 NPC × 全ステージで戦わせる。同じ大きさの標準の構成との差を「伸び」とし、
 * 相手・場面の物差し（MatchTag）ごとの伸びから全体の伸びを引いて、得意・苦手を出す。
 * 仕組みを動かすのに要るチップ（置く・踏み込み・締め・回避）は差し替えと一緒に1枚足す。
 *
 * 最後に、人が書いた見立て（part-profiles.json）の得意・苦手と数字が食い違うものを並べる。
 * 数字は「この標準の構成に積んだとき」のもの。偏りの調整はパーツが揃ってからまとめて行う。
 */
import { writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { PART_EVIDENCE, PART_PROFILES, matchTags, profileKeys } from '@toybot/data/analysis';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import type { Build, FrameSize, MatchTag, PartEvidence, Slot } from '@toybot/types';
import base from '../../data/json/default-build.json' with { type: 'json' };

const N = Number(process.env.N ?? 6);
/** 相手がこれより少ない物差しは測らない（数体の癖で大きく振れるため） */
const MIN_OPP = 4;
const OUT = 'packages/data/json/analysis/part-evidence';
const stages = Object.keys(GAME_DATA.stages);
const parts = GAME_DATA.parts;

/** 差し替えた構成。仕組みに要るチップを足す */
function variant(slot: Slot, key: string): Build {
  const p = parts[slot][key];
  const b: Build = { ...(base as Build), frame: p.fit ?? (base.frame as FrameSize), [slot]: key };
  const at = [...b.chips.at],
    df = [...b.chips.df];
  if (slot === 'device') at.push({ if: 'always', do: 'place' });
  if (slot === 'main' && p.act === 'lunge') at.push({ if: 'near', do: 'lunge' });
  if (slot === 'sub' && p.act === 'finish') at.push({ if: 'chain3', do: 'finish' });
  if (slot === 'legs' && p.act === 'dodge') df.unshift({ if: 'near', do: 'dodge' });
  if (slot === 'defense' && !p.act) df.splice(0, df.length);
  b.chips = { ...b.chips, at, df };
  return b;
}

interface Tally {
  w: number;
  n: number;
  dealt: number;
  taken: number;
  hits: number;
  shots: number;
  ko: number;
  tag: Record<MatchTag, [number, number]>;
}

function run(me: Build): Tally {
  const t: Tally = { w: 0, n: 0, dealt: 0, taken: 0, hits: 0, shots: 0, ko: 0, tag: {} };
  for (const npc of NPCS) {
    const tags = matchTags(GAME_DATA, npc);
    for (const st of stages)
      for (let s = 1; s <= N; s++) {
        const x = sim(GAME_DATA, me, npc, st, s * 7919 + t.n, false);
        const w = x.win === 0 ? 1 : x.win === -1 ? 0.5 : 0;
        t.w += w;
        t.n++;
        t.dealt += x.M[0].dealt;
        t.taken += x.M[0].taken;
        t.hits += x.M[0].hits;
        t.shots += x.M[0].shots;
        if (x.win === 0 && x.ko) t.ko++;
        for (const g of [...tags, `stage.${st}`]) {
          const c = (t.tag[g] ??= [0, 0]);
          c[0] += w;
          c[1]++;
        }
      }
  }
  return t;
}

/** 物差しごとの相手の数（ステージは数えない） */
function tagOpponents(): Record<MatchTag, number> {
  const c: Record<MatchTag, number> = {};
  for (const n of NPCS) for (const g of matchTags(GAME_DATA, n)) c[g] = (c[g] ?? 0) + 1;
  return c;
}

const r2 = (x: number) => Math.round(x * 100) / 100;
const rate = (c: [number, number] | undefined) => (c ? c[0] / c[1] : 0);

/** 全パーツを測る。大きさごとの標準の構成を比べる相手にする */
function measure(): Record<string, PartEvidence> {
  const baseRun = {} as Record<FrameSize, Tally>;
  for (const f of ['S', 'M', 'L'] as FrameSize[]) baseRun[f] = run({ ...(base as Build), frame: f });
  const opp = tagOpponents();
  const evidence: Record<string, PartEvidence> = {};
  for (const key of profileKeys(GAME_DATA)) {
    const [slot, k] = key.split('.') as [Slot, string];
    const me = variant(slot, k);
    const t = run(me),
      b = baseRun[me.frame];
    const lift = t.w / t.n - b.w / b.n;
    const byTag: Record<MatchTag, number> = {};
    for (const g of Object.keys(t.tag).sort()) if ((opp[g] ?? Infinity) >= MIN_OPP) byTag[g] = r2(rate(t.tag[g]) - rate(b.tag[g]) - lift);
    evidence[key] = {
      win: r2(t.w / t.n),
      lift: r2(lift),
      dealt: Math.round(t.dealt / t.n),
      taken: Math.round(t.taken / t.n),
      hitRate: t.shots ? r2(t.hits / t.shots) : null,
      koWin: r2(t.ko / t.n),
      byTag,
    };
    process.stderr.write(`${key} `);
  }
  process.stderr.write('\n');
  // 標準の構成に入っているパーツは差し替えても基準と同じになる。代わりに「同じ枠のほかのパーツの平均」の裏返しを入れる
  for (const key of Object.keys(evidence)) {
    const [slot, k] = key.split('.') as [Slot, string];
    const me = variant(slot, k);
    if (JSON.stringify(me) !== JSON.stringify({ ...(base as Build), frame: me.frame })) continue;
    const others = Object.entries(evidence).filter(([o]) => o.startsWith(`${slot}.`) && o !== key && !evidence[o].host);
    const mean = (f: (e: PartEvidence) => number) => others.reduce((a, [, e]) => a + f(e), 0) / others.length;
    const e = evidence[key];
    e.host = true;
    e.lift = r2(-mean((x) => x.lift));
    for (const g of Object.keys(e.byTag)) e.byTag[g] = r2(-mean((x) => x.byTag[g] ?? 0));
  }
  return evidence;
}

// --report: 測り直さず、今の根拠と見立てから表だけ作り直す（見立てを書き換えたとき）
const REPORT = process.argv.includes('--report');
const evidence = REPORT ? PART_EVIDENCE.parts : measure();
const meta = REPORT ? PART_EVIDENCE.meta : {
  engine: ENGINE_VERSION,
  seeds: N,
  opponents: NPCS.length,
  tagOpponents: tagOpponents(),
  minOpponents: MIN_OPP,
  stages,
  note: '標準の構成（default-build.json）の1枠だけ差し替え、相性の大きさで全 NPC と戦わせた数字。npm run parts:profile で作り直す',
};
if (!REPORT) writeFileSync(`${OUT}.json`, JSON.stringify({ meta, parts: evidence }, null, 2) + '\n');

// 相手がまったく同じ顔ぶれになる物差し（今は frame.L と treads など）は、どちらかを書けば見立てにあるとみなす
const sets: Record<MatchTag, string> = {};
for (const g of Object.keys(meta.tagOpponents))
  sets[g] = NPCS.filter((n) => matchTags(GAME_DATA, n).includes(g))
    .map((n) => n.name)
    .join();
const alias: Record<MatchTag, MatchTag[]> = {};
for (const g of Object.keys(sets)) alias[g] = Object.keys(sets).filter((h) => h !== g && sets[h] === sets[g]);
const aliasNote = Object.entries(alias)
  .filter(([g, v]) => v.length && g < v[0])
  .map(([g, v]) => [g, ...v].join(' = '))
  .join('、');

// 見立てと数字の食い違い（得意なのに数字は下がる・苦手なのに上がる）と、見立てにない大きな傾向
const GAP = 0.05,
  BIG = 0.12;
const pct = (x: number) => `${x > 0 ? '+' : ''}${Math.round(x * 100)}`;
const md: string[] = [
  `# パーツの根拠（自動対戦、エンジン ${meta.engine}）`,
  '',
  `> 生成物。手で直さない（\`npm run parts:profile\`）。相手 ${meta.opponents} 体 × ステージ ${meta.stages.length} × シード ${meta.seeds}。`,
  '> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸び。',
  '> 要件との差: **違反** は見立て（要件）の得意・苦手と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。',
  '> 標準の構成に入っているパーツ（※印）は、同じ枠のほかのパーツに替えたときの平均の裏返し。',
  `> 相手の顔ぶれが同じ物差し（どちらかの見立てで足りる）: ${aliasNote || 'なし'}。`,
  `> 相手が ${meta.minOpponents} 体より少ない物差しは測っていない: ${
    Object.entries(meta.tagOpponents)
      .filter(([, v]) => v < meta.minOpponents)
      .map(([g, v]) => `${g}（${v}体）`)
      .join('、') || 'なし'
  }。`,
  '',
  '| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |',
  '|---|---:|---:|---:|---:|---:|---|---|---|',
];
let gaps = 0;
for (const [key, e] of Object.entries(evidence)) {
  const pr = PART_PROFILES[key] ?? { goodVs: [], badVs: [] };
  const sorted = Object.entries(e.byTag).sort((a, b) => b[1] - a[1]);
  const top = sorted.filter(([, v]) => v >= GAP).slice(0, 3);
  const low = sorted.filter(([, v]) => v <= -GAP).slice(-3).reverse();
  const off: string[] = [];
  for (const g of pr.goodVs) if ((e.byTag[g] ?? 0) <= -GAP) off.push(`**違反** 得意 ${g} が ${pct(e.byTag[g])}`);
  for (const g of pr.badVs) if ((e.byTag[g] ?? 0) >= GAP) off.push(`**違反** 苦手 ${g} が ${pct(e.byTag[g])}`);
  const claimed = (g: MatchTag) => [g, ...(alias[g] ?? [])].some((x) => pr.goodVs.includes(x) || pr.badVs.includes(x));
  for (const [g, v] of sorted) if (Math.abs(v) >= BIG && !claimed(g)) off.push(`要件にない ${g} ${pct(v)}`);
  gaps += off.length;
  const name = parts[key.split('.')[0] as Slot][key.split('.')[1]].name;
  md.push(
    `| ${name}（${key}）${e.host ? '※' : ''} | ${pct(e.win).replace('+', '')}% | ${pct(e.lift)} | ${e.dealt} | ${e.taken} | ${
      e.hitRate == null ? '-' : `${Math.round(e.hitRate * 100)}%`
    } | ${top.map(([g, v]) => `${g} ${pct(v)}`).join('<br>')} | ${low.map(([g, v]) => `${g} ${pct(v)}`).join('<br>')} | ${off.join('<br>')} |`,
  );
}
writeFileSync(`${OUT}.md`, md.join('\n') + '\n');
console.log(`書き出し: ${OUT}.json / .md（要件との差 ${gaps} 件）`);
