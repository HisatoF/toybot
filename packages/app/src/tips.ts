/**
 * ヒント集の中身（ADR-170）。よくあるゲームの「Tips」のページに並べる、遊びの決まりの要点。
 * - 1 つのヒント = 絵（tips-art.ts）＋ 見出し ＋ 短い 2 文。要の数字は見出しの横の札にも出す（ADR-102: 絵と数字が先）
 * - 数字はデータ（rules・frames）から計算する。決まりを変えれば、ヒントの数字もそのまま変わる
 * - その決まりがデータに無い（試し規則を切った）ときは、ヒントごと出さない
 * - 読んだかどうかは手元に覚え、まだ読んでいない物に NEW を付ける（新しいヒントを足すと、そこだけ NEW になる）
 * 並びは分類ごとに、よく効く物を先に。足すときは i18n-tips.ts に文言、tips-art.ts に絵を 1 つずつ。
 */
import { GAME_DATA } from '@toybot/data';
import { MATCH_SEC } from '@toybot/engine';
import type { ShrinkRule } from '@toybot/types';
import { actionName, stageName, t, type UiKey } from './i18n';

/**
 * 分類（左の一覧の開閉する見出し）。遊ぶ人が引く入口で分ける（hisato「カテゴリ(戦闘, ステータスみたいな)ごとに整理」）:
 * 戦闘 = 撃ち合いの決まり、ステータス = 大きさごとの数値、ステージ = 場の決まり、作戦・パーツ・遊び方
 */
export type TipCat = 'battle' | 'stats' | 'stage' | 'tactics' | 'parts' | 'play';
export const TIP_CATS: TipCat[] = ['battle', 'stats', 'stage', 'tactics', 'parts', 'play'];
export const CAT_LABEL: Record<TipCat, UiKey> = {
  battle: 'tipsCatBattle',
  stats: 'tipsCatStats',
  stage: 'tipsCatStage',
  tactics: 'tipsCatTactics',
  parts: 'tipsCatParts',
  play: 'tipsCatPlay',
};
/** 分類の中の並び（よく効く物・基本を先に） */
export const TIP_ORDER: Record<TipCat, TipId[]> = {
  battle: ['facing', 'read', 'arc', 'pin', 'crit', 'back', 'burn', 'time'],
  stats: ['size', 'turn', 'armor', 'load'],
  stage: ['shrink', 'ring', 'cover'],
  tactics: ['order', 'stall', 'readChip', 'charge'],
  parts: ['fit', 'combo', 'special'],
  play: ['scout', 'hand', 'free'],
};

export type TipId =
  | 'facing'
  | 'pin'
  | 'turn'
  | 'arc'
  | 'read'
  | 'crit'
  | 'armor'
  | 'shrink'
  | 'back'
  | 'burn'
  | 'time'
  | 'ring'
  | 'cover'
  | 'order'
  | 'stall'
  | 'readChip'
  | 'charge'
  | 'load'
  | 'size'
  | 'fit'
  | 'combo'
  | 'special'
  | 'scout'
  | 'hand'
  | 'free';

/** 数字の並べ方（言語ごと）。en は倍率を「×1.3」、日本語は「1.3 倍」 */
export interface Fmt {
  mul: (x: number) => string;
  sec: (x: number) => string;
  pct: (x: number) => string;
  deg: (x: number) => string;
  count: (x: number) => string;
  often: (oneIn: number) => string;
}
export const FMT: Record<'ja' | 'en', Fmt> = {
  ja: {
    mul: (x) => `${round(x)} 倍`,
    sec: (x) => `${round(x)} 秒`,
    pct: (x) => `${Math.round(x * 100)}%`,
    deg: (x) => `${round(x)}°`,
    count: (x) => `${x} 枚`,
    often: (n) => `${n} 回に 1 回`,
  },
  en: {
    mul: (x) => `×${round(x)}`,
    sec: (x) => `${round(x)}s`,
    pct: (x) => `${Math.round(x * 100)}%`,
    deg: (x) => `${round(x)}°`,
    count: (x) => `${x} chips`,
    often: (n) => `1 in ${n}`,
  },
};
const round = (x: number) => String(Math.round(x * 100) / 100);

export interface Tip {
  id: TipId;
  cat: TipCat;
  title: UiKey;
  /** 本文。「|」で 2 文に分け、{名前} に vals の値が太字で入る */
  body: UiKey;
  /** 本文に入れる数字（言語ごとの並べ方で） */
  vals?: (f: Fmt) => Record<string, string>;
  /** 見出しの横の札に出す、いちばんの数字（vals の名前） */
  key?: string;
  /** その決まりがデータにあるか（無ければ出さない） */
  on?: () => boolean;
  /** あわせて読むヒント */
  see?: TipId[];
}

const R = () => GAME_DATA.rules;
const F = () => GAME_DATA.frames;
/** 場の一辺（遊びの決まり: 場は 600 × 600） */
export const FIELD = 600;
/** 場が縮むステージ（stages の shrink、ADR-167）の決まりと名前。縮むステージが無ければ null */
export function shrinkOf(): { rule: ShrinkRule; where: string } | null {
  for (const [k, st] of Object.entries(GAME_DATA.stages))
    if (st.shrink) return { rule: st.shrink, where: stageName(k, st.name) };
  return null;
}
/** 半回転（180°）にかかる秒 */
export const halfTurn = (deg: number | undefined) => 180 / (deg ?? 360);

export const TIPS_LIST: Tip[] = [
  {
    id: 'facing',
    cat: 'battle',
    title: 'tipFacingT',
    body: 'tipFacingB',
    vals: (f) => ({ side: f.mul(R().facing!.side), back: f.mul(R().facing!.back) }),
    key: 'back',
    on: () => !!R().facing,
    see: ['turn', 'arc'],
  },
  {
    id: 'pin',
    cat: 'battle',
    title: 'tipPinT',
    body: 'tipPinB',
    vals: (f) => ({ ratio: f.mul(R().push!.minRatio), dps: String(R().push!.pin) }),
    key: 'dps',
    on: () => !!R().push,
    see: ['size', 'facing'],
  },
  {
    id: 'read',
    cat: 'battle',
    title: 'tipReadT',
    body: 'tipReadB',
    vals: (f) => ({ sec: f.sec(R().crit?.read ?? 0) }),
    key: 'sec',
    on: () => !!R().crit?.read,
    see: ['crit', 'readChip'],
  },
  {
    id: 'turn',
    cat: 'stats',
    title: 'tipTurnT',
    body: 'tipTurnB',
    vals: (f) => ({
      s: f.sec(halfTurn(F().S.turn)),
      m: f.sec(halfTurn(F().M.turn)),
      l: f.sec(halfTurn(F().L.turn)),
    }),
    on: () => !!R().facing,
    see: ['facing', 'size'],
  },
  {
    id: 'arc',
    cat: 'battle',
    title: 'tipArcT',
    body: 'tipArcB',
    vals: (f) => ({ arc: f.deg(R().facing!.arc), pm: `±${f.deg(R().facing!.arc)}` }),
    key: 'pm',
    on: () => !!R().facing,
    see: ['facing'],
  },
  {
    id: 'crit',
    cat: 'battle',
    title: 'tipCritT',
    body: 'tipCritB',
    vals: (f) => ({ often: f.often(Math.round(1 / R().crit!.chance)), mul: f.mul(R().crit!.mul) }),
    key: 'mul',
    on: () => !!R().crit?.chance,
    see: ['read', 'armor'],
  },
  {
    id: 'armor',
    cat: 'stats',
    title: 'tipArmorT',
    body: 'tipArmorB',
    vals: (f) => ({
      s: String(F().S.armor),
      m: String(F().M.armor),
      l: String(F().L.armor),
      min: f.pct(R().armorMin ?? 0),
    }),
    see: ['crit', 'size'],
  },
  {
    id: 'shrink',
    cat: 'stage',
    title: 'tipShrinkT',
    body: 'tipShrinkB',
    vals: (f) => {
      const { rule, where } = shrinkOf()!;
      return {
        where,
        t: f.sec(rule.t),
        ramp: f.sec(rule.ramp),
        left: f.pct((FIELD - 2 * rule.inset) / FIELD),
      };
    },
    key: 't',
    on: () => !!shrinkOf(),
    see: ['time'],
  },
  {
    id: 'back',
    cat: 'battle',
    title: 'tipBackT',
    body: 'tipBackB',
    vals: (f) => ({ back: f.mul(R().drive!.back) }),
    key: 'back',
    on: () => !!R().drive,
    see: ['turn', 'facing'],
  },
  {
    id: 'burn',
    cat: 'battle',
    title: 'tipBurnT',
    body: 'tipBurnB',
    vals: (f) => ({ every: f.sec(R().burn!.every) }),
    key: 'every',
    on: () => !!R().burn,
    see: ['armor'],
  },
  {
    id: 'time',
    cat: 'battle',
    title: 'tipTimeT',
    body: 'tipTimeB',
    vals: (f) => ({ len: f.sec(MATCH_SEC) }),
    key: 'len',
    see: ['shrink'],
  },
  { id: 'ring', cat: 'stage', title: 'tipRingT', body: 'tipRingB', see: ['load'] },
  { id: 'cover', cat: 'stage', title: 'tipCoverT', body: 'tipCoverB' },
  {
    id: 'order',
    cat: 'tactics',
    title: 'tipOrderT',
    body: 'tipOrderB',
    vals: (f) => ({ max: f.count(R().maxChips) }),
    key: 'max',
    see: ['readChip'],
  },
  {
    id: 'stall',
    cat: 'tactics',
    title: 'tipStallT',
    body: 'tipStallB',
    vals: (f) => {
      const st = R().stall!,
        name = (a: string) => actionName(a, GAME_DATA.actions[a]?.name ?? a);
      return { after: f.sec(st.after), acts: st.acts.map(name).join(f === FMT.en ? ', ' : '・'), then: name(st.then) };
    },
    key: 'after',
    on: () => !!R().stall,
    see: ['order', 'cover'],
  },
  {
    id: 'readChip',
    cat: 'tactics',
    title: 'tipReadChipT',
    body: 'tipReadChipB',
    vals: () => ({ n: String(Object.values(GAME_DATA.conditions).filter((c) => c.g === '読む').length) }),
    see: ['read', 'order'],
  },
  {
    id: 'charge',
    cat: 'tactics',
    title: 'tipChargeT',
    body: 'tipChargeB',
    vals: (f) => ({ full: f.sec(R().subCharge!.max / R().subCharge!.perSec), max: f.mul(1 + R().subCharge!.max) }),
    key: 'max',
    on: () => !!R().subCharge,
  },
  { id: 'load', cat: 'stats', title: 'tipLoadT', body: 'tipLoadB', see: ['size'] },
  { id: 'size', cat: 'stats', title: 'tipSizeT', body: 'tipSizeB', see: ['turn', 'armor', 'load'] },
  { id: 'fit', cat: 'parts', title: 'tipFitT', body: 'tipFitB', see: ['size'] },
  {
    id: 'combo',
    cat: 'parts',
    title: 'tipComboT',
    body: 'tipComboB',
    vals: () => ({ n: String(GAME_DATA.quirkCombos?.length ?? 0) }),
    on: () => !!GAME_DATA.quirkCombos?.length,
  },
  {
    id: 'special',
    cat: 'parts',
    title: 'tipSpecialT',
    body: 'tipSpecialB',
    on: () => !!Object.keys(GAME_DATA.specials ?? {}).length,
  },
  { id: 'scout', cat: 'play', title: 'tipScoutT', body: 'tipScoutB', see: ['size'] },
  { id: 'hand', cat: 'play', title: 'tipHandT', body: 'tipHandB', see: ['order'] },
  { id: 'free', cat: 'play', title: 'tipFreeT', body: 'tipFreeB' },
];

/** 今のデータで出せるヒント */
export const tips = (): Tip[] => TIPS_LIST.filter((x) => x.on?.() ?? true);
export const tipById = (id: TipId): Tip | undefined => tips().find((x) => x.id === id);

// ---------- 読んだ印（手元に覚える。消えても遊べる） ----------
const KEY = 'toybot.tips.v1';
function loadSeen(): Set<string> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}
export const isSeen = (id: TipId): boolean => loadSeen().has(id);
export function markSeen(id: TipId): void {
  const s = loadSeen();
  if (s.has(id)) return;
  s.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...s]));
  } catch {
    /* 保存できなくても遊べる */
  }
}
/** まだ読んでいないヒントの数 */
export const unseenCount = (): number => {
  const s = loadSeen();
  return tips().filter((x) => !s.has(x.id)).length;
};
