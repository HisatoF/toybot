/**
 * 勝ち抜き戦（試作）の中身。画面を知らない（描くのは run-screen.ts）。
 * hisato:「今のプロダクトを、売れる面白いものにしたい」→ 主役にする楽しさは「動かす」
 * （動かすのは自分、撃つのは組んだ作戦。60 秒の決闘を、強化を選びながら勝ち抜く）。
 *
 * - 1 回（ラン）= 決まった数の連戦。相手はリーグの弱い方から順に強くなる
 * - 勝つたびに、3 つの強化から 1 つ選ぶ（特殊チップ・癖・強化・パーツ・作戦）
 * - 負けたら終わり（最初から）。引き分けは同じ相手とやり直し
 * - 同じ種（seed）からは、同じ相手・同じ 3 択が出る（確かめ直せるように、乱数は種から作る）
 * - 対戦の計算（engine）は変えない。構成（Build）に癖・強化・特殊チップを足して渡すだけ
 *
 * 相手の並びや強化の重みは、試作の間はここに置く（形が固まったら data の JSON へ移す）。
 */
import type { Build, EnchStat, Slot, StageKey, Winner } from '@toybot/types';
import { DEFAULT_BUILD, GAME_DATA as D, LEAGUES, NPCS, PRESETS, presetChips, validateBuild } from '@toybot/data';
import { comboOf, stats } from '@toybot/engine';
import { lackingActs } from './tactics-needs';

/**
 * 何戦目に、どのリーグの相手から選ぶか（最後がいちばん強い）。
 * top = そのリーグの弱い方から何台までを候補にするか、stage = ステージを決める（なければ、でたらめ）。
 * 最初の 1 戦は、いちばん弱い 1 台（リーグの並びはやさしい順、ADR-177）と、ひらけた広場（まず 1 回勝って、強化を選ぶ所まで行けるように）
 */
export const RUN_ROUNDS: readonly { league: string; top?: number; stage?: StageKey }[] = [
  { league: 'tin', top: 1, stage: 'open' },
  { league: 'tin' },
  { league: 'windup', top: 3 },
  { league: 'windup' },
  { league: 'rc', top: 4 },
  // 最後は机のはし（落とせば勝ち）
  { league: 'champ', top: 4, stage: 'desk' },
];
/** 強化 1 つで伸びる割合 */
export const ENCH_V = 0.15;
/** 1 つの枠に付けられる癖・強化の数 */
const PER_SLOT = 2;
/** 付け替え・強化の対象になる枠 */
const UP_SLOTS: readonly Slot[] = ['main', 'sub', 'device'];

export type OfferKind = 'special' | 'quirk' | 'ench' | 'part' | 'tactics';
/** 強化の候補 1 つ。key はデータの名前（特殊チップ・癖・パーツ。作戦は見本の名前） */
export interface Offer {
  kind: OfferKind;
  key: string;
  /** 癖・強化・パーツ: 付ける枠 */
  slot?: Slot;
  /** 強化: 伸ばす数値 */
  stat?: EnchStat;
  /** 癖: 付けると「化ける組」がそろう（その組の名前） */
  combo?: string;
}

export interface RunState {
  v: 1;
  seed: number;
  /** 次に戦うのは何戦目か（0 から） */
  step: number;
  build: Build;
  /** 相手の名前（NPC）・ステージ・試合の種。戦う順 */
  foes: string[];
  stages: StageKey[];
  seeds: number[];
  /** 勝った後、まだ選んでいない 3 択（選んだら null） */
  offers: Offer[] | null;
  /** 選んだ強化（選んだ順） */
  picks: Offer[];
  over: null | 'lost' | 'clear';
}

/** 種から作る乱数（0 以上 1 未満。同じ種なら同じ並び） */
export function rand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const pickOf = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** 新しいラン。最初の構成は、いつも同じ（最初から持っている構成）。名前と塗りだけ、自分のマシンの物を使う */
export function newRun(seed: number, mine?: Pick<Build, 'name' | 'paint'>): RunState {
  const r = rand(seed);
  const used = new Set<string>();
  const foes = RUN_ROUNDS.map((round) => {
    const all = LEAGUES.find((l) => l.key === round.league)?.npcs ?? [];
    const pool = all.slice(0, round.top ?? all.length).filter((n) => !used.has(n));
    const name = pool.length ? pickOf(r, pool) : pickOf(r, NPCS).name;
    used.add(name);
    return name;
  });
  const all = Object.keys(D.stages);
  const stages = RUN_ROUNDS.map((round) => (round.stage && D.stages[round.stage] ? round.stage : pickOf(r, all)));
  const build: Build = structuredClone(DEFAULT_BUILD);
  if (mine?.name) build.name = mine.name;
  if (mine?.paint) build.paint = mine.paint;
  return {
    v: 1,
    seed,
    step: 0,
    build,
    foes,
    stages,
    seeds: RUN_ROUNDS.map(() => Math.floor(r() * 1e9)),
    offers: null,
    picks: [],
    over: null,
  };
}

/** 次に戦う相手（もう戦う相手がなければ undefined） */
export const runFoe = (run: RunState): Build | undefined => NPCS.find((n) => n.name === run.foes[run.step]);

/** 重さと出力に収まっているか（出力の超過は出撃できるが、差し出す候補では鈍らせない。ADR-184） */
function fits(b: Build): boolean {
  const s = stats(D, b);
  return s.valid && !s.overO;
}
/** 足止めできるパーツ（網など）を付けているか */
const hasSlow = (b: Build): boolean => UP_SLOTS.some((s) => (D.parts[s][b[s]] as { slow?: number }).slow);
/** きっかけ・効き目が、今の構成で起こせるか（盾がないのに「構えで受けた直後」などを出さない） */
function usable(q: { when: string; eff: string }, b: Build, acts: readonly string[]): boolean {
  if (q.when === 'dodge' && !acts.includes('dodge')) return false;
  if (q.when === 'guarded' && !acts.includes('guard')) return false;
  if ((q.when === 'eslow' || q.eff === 'slow') && !hasSlow(b)) return false;
  if (q.eff === 'place' && b.device === 'none') return false;
  return true;
}

/** 強化を構成に当てる（元の構成は変えない） */
export function applyOffer(b: Build, o: Offer): Build {
  if (o.kind === 'special') {
    const nb = { ...b, special: o.key };
    delete nb.specialSub;
    return nb;
  }
  if (o.kind === 'tactics') {
    const p = PRESETS.find((x) => x.name === o.key);
    const chips = p && presetChips(p);
    return chips ? { ...b, chips: structuredClone(chips) } : b;
  }
  const slot = o.slot!;
  if (o.kind === 'part') return { ...b, [slot]: o.key };
  if (o.kind === 'quirk') return { ...b, opts: { ...b.opts, [slot]: [...(b.opts?.[slot] ?? []), o.key] } };
  return {
    ...b,
    ench: { ...b.ench, [slot]: [...(b.ench?.[slot] ?? []), { k: 'stat' as const, stat: o.stat!, v: ENCH_V }] },
  };
}

/** 今の構成に出せる強化を、種類ごとに全部（重さ・出力に収まり、今の構成で意味のある物だけ） */
export function candidates(b: Build): Record<OfferKind, Offer[]> {
  const acts = stats(D, b).acts;
  const ok = (o: Offer) => fits(applyOffer(b, o));
  const special = Object.entries(D.specials ?? {})
    // サイズの技（ADR-216）は、その大きさの車体にだけ
    .filter(([k, s]) => k !== b.special && (!s.frame || s.frame === b.frame) && usable(s, b, acts))
    .map(([key]): Offer => ({ kind: 'special', key }));

  // 癖は主武器から埋める（同じ枠に 2 つそろうと「化ける組」になるので、そろえやすくする）
  const have = new Set(Object.values(b.opts ?? {}).flatMap((l) => l ?? []));
  const qslot = UP_SLOTS.find((s) => b[s] !== 'none' && (b.opts?.[s]?.length ?? 0) < PER_SLOT);
  const quirk = qslot
    ? Object.entries(D.quirks ?? {})
        .filter(([k, q]) => !have.has(k) && usable(q, b, acts))
        .map(([key]): Offer => {
          const combo = comboOf(D, [...(b.opts?.[qslot] ?? []), key])?.name;
          return combo ? { kind: 'quirk', key, slot: qslot, combo } : { kind: 'quirk', key, slot: qslot };
        })
        .filter(ok)
    : [];

  const ench = (['main', 'sub'] as const)
    .filter((s) => b[s] !== 'none' && (b.ench?.[s]?.length ?? 0) < PER_SLOT)
    .flatMap((slot) =>
      (['dmg', 'range', 'cd'] as const)
        .filter((stat) => (D.parts[slot][b[slot]] as Partial<Record<EnchStat, number>>)[stat])
        .filter((stat) => !b.ench?.[slot]?.some((e) => e.k === 'stat' && e.stat === stat))
        .map((stat): Offer => ({ kind: 'ench', key: stat, slot, stat })),
    )
    .filter(ok);

  // パーツの付け替え: 今の作戦がそのまま使える物だけ（盾を外して「構える」が空振りになる、などを出さない）
  const part = UP_SLOTS.flatMap((slot) =>
    Object.keys(D.parts[slot])
      .filter((key) => key !== 'none' && key !== b[slot])
      .map((key): Offer => ({ kind: 'part', key, slot })),
  ).filter((o) => {
    const nb = applyOffer(b, o);
    return fits(nb) && !lackingActs(D, b.chips, stats(D, nb).acts).length;
  });

  const now = JSON.stringify(b.chips);
  const tactics = PRESETS.filter((p) => {
    const chips = presetChips(p);
    return chips && JSON.stringify(chips) !== now && !lackingActs(D, chips, acts).length;
  }).map((p): Offer => ({ kind: 'tactics', key: p.name }));

  return { special, quirk, ench, part, tactics };
}

/** 種類ごとの出やすさ。足すだけの強化（特殊チップ・癖・強化）を多めに、作戦の差し替えは少なめに */
const WEIGHT: Record<OfferKind, number> = { special: 3, quirk: 3, ench: 2, part: 3, tactics: 1.5 };
const idOf = (o: Offer) => `${o.kind}:${o.slot ?? ''}:${o.key}`;

/** 勝った後に出す 3 択。できるだけ違う種類から 1 つずつ（同じ種と何戦目かから、同じ 3 択が出る） */
export function offersFor(run: RunState, n = 3): Offer[] {
  const r = rand((run.seed ^ Math.imul(run.step + 1, 0x9e3779b1)) >>> 0);
  const c = candidates(run.build);
  // 特殊チップをもう付けているなら、付け替えは出にくくする
  const w = { ...WEIGHT, special: run.build.special ? 1 : WEIGHT.special };
  const kinds = (Object.keys(c) as OfferKind[]).filter((k) => c[k].length);
  const out: Offer[] = [];
  while (out.length < n && kinds.length) {
    let x = r() * kinds.reduce((s, k) => s + w[k], 0);
    const i = kinds.findIndex((k) => (x -= w[k]) < 0);
    const kind = kinds.splice(i < 0 ? kinds.length - 1 : i, 1)[0];
    // そろえると化ける癖があれば、それを優先して出す
    const pool = c[kind].some((o) => o.combo) ? c[kind].filter((o) => o.combo) : c[kind];
    out.push(pickOf(r, pool));
  }
  // 種類が足りないときは、残りの候補から重ならないように埋める
  const rest = (Object.values(c) as Offer[][]).flat().filter((o) => !out.some((p) => idOf(p) === idOf(o)));
  while (out.length < n && rest.length) out.push(rest.splice(Math.floor(r() * rest.length), 1)[0]);
  return out;
}

/** 試合の結果を受け取る: 勝ち = 次へ（最後なら勝ち抜き）、負け = 終わり、引き分け = 同じ相手とやり直し */
export function afterBattle(run: RunState, win: Winner): RunState {
  if (run.over || run.offers) return run;
  if (win === 1) return { ...run, over: 'lost' };
  if (win === -1) {
    const seeds = run.seeds.slice();
    seeds[run.step] = (Math.imul(seeds[run.step], 31) + 7) >>> 0;
    return { ...run, seeds };
  }
  const next = { ...run, step: run.step + 1 };
  if (next.step >= run.foes.length) return { ...next, over: 'clear' };
  return { ...next, offers: offersFor(next) };
}

/** 3 択から 1 つ選ぶ */
export function pickOffer(run: RunState, i: number): RunState {
  const o = run.offers?.[i];
  if (!o) return run;
  return { ...run, build: applyOffer(run.build, o), picks: [...run.picks, o], offers: null };
}

/** 保存してあったランを確かめて返す（形が違う・データにない名前があるときは null = 最初から） */
export function sanitizeRun(x: unknown): RunState | null {
  const r = x as Partial<RunState> | null;
  const n = RUN_ROUNDS.length;
  if (!r || r.v !== 1 || typeof r.seed !== 'number' || typeof r.step !== 'number' || !r.build) return null;
  if (![r.foes, r.stages, r.seeds].every((a) => Array.isArray(a) && a.length === n)) return null;
  if (r.step < 0 || r.step > n || validateBuild(r.build).length) return null;
  if (!r.foes!.every((f) => NPCS.some((p) => p.name === f)) || !r.stages!.every((s) => D.stages[s])) return null;
  if (!Array.isArray(r.picks) || (r.offers !== null && !Array.isArray(r.offers))) return null;
  if (r.over !== null && r.over !== 'lost' && r.over !== 'clear') return null;
  return r as RunState;
}
