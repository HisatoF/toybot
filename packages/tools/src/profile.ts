/**
 * パーツの見立て（マスクデータ）の根拠と、強さの分析を自動対戦で取り直す（ADR-121・132）。
 *   npm run parts:profile -- curve hack   … 名前を挙げたパーツだけ測り、今の根拠に足す（パーツを足したとき。十数秒）
 *   npm run parts:profile                 … パーツ全部（数分）。チップ1枚ずつの結果は前回のものを使う
 *   npm run parts:profile -- --chips      … チップ1枚ずつも測り直す（条件や行動を足したとき・エンジンの版が上がったとき）
 *   npm run parts:profile -- --report     … 測らず、見立てを直したあと表だけ作り直す
 *   試合の結果は match-cache.ts に保存して使い回す（数値を変えたパーツを積んだ側の試合だけ測り直す。途中で止まっても続きから）
 *   N=6（得意苦手のシード。2 では差 5〜7 点のゆらぎが違反に出た）、CN=1（チップのシード）、SN=1（強さスコアのシード）、WORKERS（並列の数）
 * 書き出し: packages/data/json/analysis/ の part-evidence.json・chip-evidence.json と、表の .md
 *
 * 1. AIチップ1枚ずつ（条件 × 行動）: 標準の構成のその役割の一番上に足し、足さないときとの差を測る（chip-jobs.ts）
 * 2. パーツの得意苦手: 標準の構成の1枠だけ差し替え（大きさは相性の大きさ）、同じ大きさの標準の構成との差を物差しごとに出す
 * 3. 強さスコア: 差し替えた構成に、1. で効いたチップを役割ごとに上位2枚ずつ、1枚ずつ足して勝率を測る（足さないときも含む）
 * 4. マシンスペック: 差し替えた構成の耐久・速さ・机上の火力・射程・重さと出力の余り（対戦しない）
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { PART_PROFILES, profileKeys } from '@toybot/data/analysis';
import { ENGINE_VERSION } from '@toybot/engine';
import type { Build, Chip, ChipEvidence, FrameSize, PartEvidence, Role, Slot } from '@toybot/types';
import base from '../../data/json/default-build.json' with { type: 'json' };
import { chipJobs, chipKey, withChip } from './chip-jobs';
import { compactCache, runCached } from './match-cache';
import { isWorker } from './pool';
import { report } from './profile-report';
import { type Job, diff, r2, spec, tagOpponents } from './strength';

const N = Number(process.env.N ?? 6),
  CN = Number(process.env.CN ?? 1),
  SN = Number(process.env.SN ?? 1);
/** 相手がこれより少ない物差しは測らない（数体の癖で大きく振れるため） */
const MIN_OPP = 4;
/** 強さスコアに使うチップ: 役割ごとに効いた上位の枚数と、空振りとみなす発動率 */
const PANEL = 2,
  MIN_FIRE = 0.2;
const DIR = 'packages/data/json/analysis';
const parts = GAME_DATA.parts;

/** 仕組みに要るチップを足す（置く・踏み込み・締めの一発・回避） */
function withNeeds(b: Build, slot: Slot, key: string): Build {
  const p = parts[slot][key];
  const at = [...b.chips.at],
    df = [...b.chips.df];
  if (slot === 'device') at.push({ if: 'always', do: 'place' });
  if (slot === 'main' && p.act === 'lunge') at.push({ if: 'near', do: 'lunge' });
  if (slot === 'sub' && p.act === 'finish') at.push({ if: 'chain3', do: 'finish' });
  if (slot === 'legs' && p.act === 'dodge') df.unshift({ if: 'near', do: 'dodge' });
  if (slot === 'defense' && !p.act) df.splice(0, df.length);
  return { ...b, chips: { ...b.chips, at, df } };
}

/** 比べる基準: 標準の構成をその大きさにし、見立ての measureWith があれば一緒に積む */
function hostOf(slot: Slot, key: string): Build {
  const p = parts[slot][key];
  let b: Build = { ...(base as Build), frame: p.fit ?? (base.frame as FrameSize) };
  for (const [s, k] of Object.entries(PART_PROFILES[`${slot}.${key}`]?.measureWith ?? {}))
    b = withNeeds({ ...b, [s]: k }, s as Slot, k);
  return b;
}

/** 差し替えた構成。仕組みに要るチップを足す */
function variant(slot: Slot, key: string): Build {
  return withNeeds({ ...hostOf(slot, key), [slot]: key }, slot, key);
}

const progress = (label: string) => (d: number, all: number) => {
  if (d === all || d % 20 === 0) process.stderr.write(`\r${label} ${d}/${all}`);
  if (d === all) process.stderr.write('\n');
};

/** 1. チップ1枚ずつ */
async function measureChips(): Promise<Record<string, ChipEvidence>> {
  const { hosts, chips } = chipJobs(CN);
  const hostKeys = Object.keys(hosts);
  const ts = await runCached([...hostKeys.map((a) => hosts[a]), ...chips.map(([, j]) => j)], progress('チップ'));
  const hostT = Object.fromEntries(hostKeys.map((a, i) => [a, ts[i]]));
  const out: Record<string, ChipEvidence> = {};
  chips.forEach(([c, j, hk], i) => {
    const t = ts[hostKeys.length + i];
    const { lift, byTag } = diff(t, hostT[hk], MIN_OPP);
    const needs = Object.entries(j.build)
      .filter(([s, k]) => ['main', 'sub', 'device', 'legs'].includes(s) && (base as Build)[s as Slot] !== k)
      .map(([s, k]) => `${s}.${k}`)
      .join(' ');
    out[chipKey(c)] = { lift, fireRate: r2(t.firedMatches / t.n), fires: r2(t.fires / t.n), needs, byTag };
  });
  return out;
}

/** 強さスコアに使うチップ（標準の構成のままで動き、よく効いたもの） */
function panel(chips: Record<string, ChipEvidence>): Chip[] {
  const out: Chip[] = [];
  for (const role of ['mv', 'at', 'df'] as Role[]) {
    const top = Object.entries(chips)
      .filter(([k, e]) => GAME_DATA.actions[k.split('>')[1]].role === role && !e.needs && e.fireRate >= MIN_FIRE)
      .sort((a, b) => b[1].lift - a[1].lift)
      .slice(0, PANEL);
    for (const [k] of top) out.push({ if: k.split('>')[0], do: k.split('>')[1] });
  }
  return out;
}

/** 2〜4. パーツ */
async function measureParts(pan: Chip[], keys: string[]): Promise<Record<string, PartEvidence>> {
  // 比べる基準（大きさごとの標準の構成と、measureWith を積んだもの）
  const hosts: Build[] = [];
  const hostAt = (b: Build) => {
    const j = JSON.stringify(b);
    let i = hosts.findIndex((h) => JSON.stringify(h) === j);
    if (i < 0) i = hosts.push(b) - 1;
    return i;
  };
  for (const f of ['S', 'M', 'L'] as FrameSize[]) hostAt({ ...(base as Build), frame: f });
  const hostIx = keys.map((key) => hostAt(hostOf(...(key.split('.') as [Slot, string]))));
  const jobs: Job[] = hosts.map((h) => ({ build: h, seeds: N }));
  for (const key of keys) {
    const me = variant(...(key.split('.') as [Slot, string]));
    jobs.push(
      { build: me, seeds: N },
      { build: me, seeds: SN },
      ...pan.map((c) => ({ build: withChip(me, c), seeds: SN })),
    );
  }
  const ts = await runCached(jobs, progress('パーツ'));
  const per = 2 + pan.length;
  const evidence: Record<string, PartEvidence> = {};
  keys.forEach((key, i) => {
    const [slot, k] = key.split('.') as [Slot, string];
    const me = variant(slot, k);
    const at = hosts.length + i * per;
    const t = ts[at],
      b = ts[hostIx[i]];
    const { lift, byTag, shareTags } = diff(t, b, MIN_OPP);
    const mw = PART_PROFILES[key]?.measureWith;
    const sc = ts
      .slice(at + 1, at + per)
      .map((x, j) => [j ? chipKey(pan[j - 1]) : 'なし', Math.round((x.w / x.n) * 100)] as const);
    const best = sc.reduce((a, x) => (x[1] > a[1] ? x : a));
    evidence[key] = {
      win: r2(t.w / t.n),
      lift,
      rawTag: byTag,
      dealt: Math.round(t.dealt / t.n),
      taken: Math.round(t.taken / t.n),
      hitRate: t.shots ? r2(t.hits / t.shots) : null,
      koWin: r2(t.ko / t.n),
      byTag: { ...byTag },
      ...(shareTags.length ? { shareTags } : {}),
      ...(mw
        ? {
            measuredWith: Object.entries(mw)
              .map(([s, x]) => `${s}.${x}`)
              .join(' '),
          }
        : {}),
      spec: spec(me),
      strength: {
        best: best[1],
        mean: Math.round(sc.reduce((a, x) => a + x[1], 0) / sc.length),
        bestChip: best[0],
        spread: best[1] - Math.min(...sc.map((x) => x[1])),
      },
    };
  });
  return evidence;
}

/**
 * 同じ枠のほかのパーツと比べた値にそろえる。
 * 得意苦手（byTag）は「その枠のパーツの平均」からのずれにする（標準の構成のパーツの癖を基準に持ち込まないため。
 * 例: 標準のブラスターは S にとても強いので、そのままだと主武器はどれも S に弱く見える）。
 * 標準の構成に入っているパーツは差し替えても基準と同じになるので、伸びは同じ枠のほかのパーツの平均の裏返しにする。
 */
function relate(evidence: Record<string, PartEvidence>): void {
  const keys = Object.keys(evidence);
  for (const e of Object.values(evidence)) e.rawTag ??= { ...e.byTag };
  for (const key of keys) {
    const [slot, k] = key.split('.') as [Slot, string];
    const me = variant(slot, k);
    const isHost = JSON.stringify(me) === JSON.stringify(hostOf(slot, k));
    // 別の構成（measureWith）で測ったパーツは、ほかのパーツの平均には入れない
    const mates = keys
      .filter((o) => o.startsWith(`${slot}.`) && (o === key || !evidence[o].measuredWith))
      .map((o) => evidence[o]);
    const e = evidence[key];
    if (isHost) {
      const others = mates.filter((x) => x !== e);
      e.host = true;
      e.lift = r2(-others.reduce((a, x) => a + x.lift, 0) / others.length);
    }
    for (const g of Object.keys(e.rawTag!))
      e.byTag[g] = r2(e.rawTag![g] - mates.reduce((a, x) => a + (x.rawTag![g] ?? 0), 0) / mates.length);
  }
}

const args = process.argv.slice(2);
const want = args.filter((a) => !a.startsWith('--'));
const read = <T>(f: string): T | null => (existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as T) : null);

if (!isWorker && !args.includes('--report')) {
  const all = profileKeys(GAME_DATA);
  const keys = want.length ? all.filter((k) => want.includes(k) || want.includes(k.split('.')[1])) : all;
  if (want.length && !keys.length) throw new Error(`パーツ ${want.join(' ')} がない`);
  // チップ1枚ずつ: 前回の結果が今のエンジンのものなら使う
  const oldChips = read<{ meta: { engine: string }; chips: Record<string, ChipEvidence> }>(`${DIR}/chip-evidence.json`);
  const fresh = oldChips?.meta.engine === ENGINE_VERSION && Object.keys(oldChips.chips).length > 0;
  const chips = args.includes('--chips') || !fresh ? await measureChips() : oldChips!.chips;
  if (!fresh && !args.includes('--chips')) process.stderr.write('チップ1枚ずつの結果が古いので測り直した\n');
  const pan = panel(chips);
  // 名前を挙げたときは、同じエンジン・同じチップで測った前回の根拠に足す
  const old = read<{ meta: { engine: string; strength?: { chips: string[] } }; parts: Record<string, PartEvidence> }>(
    `${DIR}/part-evidence.json`,
  );
  const same =
    old?.meta.engine === ENGINE_VERSION && old.meta.strength?.chips.join() === ['なし', ...pan.map(chipKey)].join();
  if (want.length && !same) process.stderr.write('前回の根拠と条件が違うので、パーツ全部を測る\n');
  const evidence = {
    ...(want.length && same ? old!.parts : {}),
    ...(await measureParts(pan, want.length && same ? keys : all)),
  };
  relate(evidence);
  const ordered = Object.fromEntries(all.filter((k) => evidence[k]).map((k) => [k, evidence[k]]));
  const meta = {
    engine: ENGINE_VERSION,
    seeds: N,
    opponents: NPCS.length,
    tagOpponents: tagOpponents(),
    minOpponents: MIN_OPP,
    stages: Object.keys(GAME_DATA.stages),
    note: '標準の構成（default-build.json）の1枠だけ差し替え、相性の大きさで全 NPC と戦わせた数字。npm run parts:profile で作り直す',
    strength: { seeds: SN, chips: ['なし', ...pan.map(chipKey)] },
  };
  writeFileSync(`${DIR}/part-evidence.json`, JSON.stringify({ meta, parts: ordered }, null, 2) + '\n');
  writeFileSync(
    `${DIR}/chip-evidence.json`,
    JSON.stringify(
      {
        meta: {
          engine: ENGINE_VERSION,
          seeds: fresh && !args.includes('--chips') ? ((oldChips!.meta as { seeds?: number }).seeds ?? CN) : CN,
          minFire: MIN_FIRE,
        },
        chips,
      },
      null,
      2,
    ) + '\n',
  );
  // 全部を測り直したときは、保存した試合の結果を今回使った分だけに絞る（古い版の結果を捨てる）
  if (!want.length && (args.includes('--chips') || !fresh)) compactCache();
}
if (!isWorker) console.log(report());
