/**
 * パーツの見立て（マスクデータ、ADR-121）。ゲーム画面には出さない、分析と自動対戦の調整のためのデータ。
 * 画面（app・render）からは読まない（依存の点検で止める）。index.ts からも出さない。
 *   part-profiles.json … 人が書く見立て（強み・弱み・得意・苦手・活きる組・調整のつまみ）
 *   part-evidence.json … 自動対戦の根拠（npm run parts:profile が書き出す）
 * 使ってよい先: types だけ。
 */
import type { Build, ChipEvidence, GameData, MatchTag, PartEvidence, PartProfile, Slot } from '@toybot/types';
import { SLOTS } from '@toybot/types';
import profiles from '../json/analysis/part-profiles.json' with { type: 'json' };
import evidence from '../json/analysis/part-evidence.json' with { type: 'json' };
import chipEvidence from '../json/analysis/chip-evidence.json' with { type: 'json' };
import lessons from '../json/analysis/lessons.json' with { type: 'json' };

/** 見立て。キーは "main.blaster" のように 枠.パーツ */
export const PART_PROFILES: Readonly<Record<string, PartProfile>> = profiles as Record<string, PartProfile>;

/** 自動対戦の根拠と、測ったときの条件 */
export const PART_EVIDENCE = evidence as unknown as {
  meta: {
    engine: string;
    seeds: number;
    opponents: number;
    /** 物差しごとの相手の数。minOpponents より少ない物差しは測っていない */
    tagOpponents: Record<MatchTag, number>;
    minOpponents: number;
    stages: string[];
    note: string;
    /** 強さスコアを測ったシードと、試したチップ（"なし" は足さないとき） */
    strength?: { seeds: number; chips: string[] };
  };
  parts: Record<string, PartEvidence>;
};

/** AIチップ1枚ずつ（"条件>行動"）の効き目（ADR-132） */
export const CHIP_EVIDENCE = chipEvidence as unknown as {
  meta: { engine: string; seeds: number; minFire: number };
  chips: Record<string, ChipEvidence>;
};

/**
 * AIチップ1枚ずつの根拠（1 対 1 の自動対戦）を取る条件。
 * チーム向けの条件（分類「チーム」、ADR-201）は 1 対 1 では成り立たないので入れない（2 対 2 の物差し npm run team:bal で測る）。
 */
export const soloConds = (data: GameData): string[] =>
  Object.keys(data.conditions).filter((c) => data.conditions[c].g !== 'チーム');

/** 見立てを持つべきパーツ（「なし」以外のすべて） */
export function profileKeys(data: GameData): string[] {
  return SLOTS.flatMap((s) =>
    Object.keys(data.parts[s])
      .filter((k) => k !== 'none')
      .map((k) => `${s}.${k}`),
  );
}

/** 相手の物差し（MatchTag）。見立ての得意・苦手と根拠の集計で同じものを使う */
export function matchTags(data: GameData, b: Build): MatchTag[] {
  const t: MatchTag[] = [`frame.${b.frame}`];
  t.push(data.parts.main[b.main]?.melee ? 'melee' : 'ranged');
  if (b.defense === 'shield' || b.defense === 'reflector') t.push('guard');
  if (data.parts.defense[b.defense]?.armor) t.push('armor');
  const legs = data.parts.legs[b.legs];
  if (legs?.act === 'dodge') t.push('evasive');
  if (legs?.hover) t.push('hover');
  if (b.legs === 'treads') t.push('treads');
  if (b.device !== 'none') t.push('device');
  return t;
}

/** 物差しとして使える名前の一覧 */
export function knownTags(data: GameData): Set<MatchTag> {
  return new Set([
    'frame.S',
    'frame.M',
    'frame.L',
    'melee',
    'ranged',
    'guard',
    'armor',
    'evasive',
    'hover',
    'treads',
    'device',
    ...Object.keys(data.stages).map((s) => `stage.${s}`),
  ]);
}

/** 見立ての抜け・食い違いを調べる（空なら正しい）。パーツを足したら見立ても足す */
export function validateProfiles(data: GameData, prof: Record<string, PartProfile> = PART_PROFILES): string[] {
  const errs: string[] = [];
  const keys = profileKeys(data),
    tags = knownTags(data);
  const has = (ref: string) => {
    const [kind, k] = ref.split('.');
    if (kind === 'chip') return !!data.conditions[k] || !!data.actions[k];
    if (kind === 'quirk') return !!data.quirks?.[k];
    if (kind === 'frame') return !!data.frames[k as 'S'];
    return SLOTS.includes(kind as Slot) && !!data.parts[kind as Slot][k];
  };
  for (const k of keys) if (!prof[k]) errs.push(`見立て: ${k} がない`);
  for (const [k, p] of Object.entries(prof)) {
    if (!keys.includes(k)) errs.push(`見立て: ${k} はないパーツ`);
    if (!p.role || !p.strengths.length || !p.weaknesses.length) errs.push(`見立て ${k}: 役どころ・強み・弱みが空`);
    for (const g of [...p.goodVs, ...p.badVs]) if (!tags.has(g)) errs.push(`見立て ${k}: 物差し ${g} がない`);
    for (const g of p.goodVs) if (p.badVs.includes(g)) errs.push(`見立て ${k}: ${g} が得意と苦手の両方にある`);
    for (const r of [...p.synergy, ...(p.needs ?? [])]) if (!has(r)) errs.push(`見立て ${k}: ${r} がない`);
    const part = data.parts[k.split('.')[0] as Slot]?.[k.split('.')[1]];
    if (p.score && ((p.score.min ?? 0) > (p.score.max ?? 100) || (p.score.min ?? 0) < 0 || (p.score.max ?? 100) > 100))
      errs.push(`見立て ${k}: 強さの要件 ${JSON.stringify(p.score)} が 0〜100 の範囲でない`);
    for (const n of p.knobs)
      if (part && !(n in part) && !(n in (part.sh ?? {}))) errs.push(`見立て ${k}: 項目 ${n} がない`);
  }
  return errs;
}

/** リーグ前半で解かせたいコンセプトと、当てる相手（ADR-177）。npm run lessons が読む */
export interface LessonBuild {
  label: string;
  /** 見本の作戦の名前（presets.json）。ないときは最初の構成の作戦 */
  preset?: string;
  /** 役割の一番上に足すチップ（書いた順に上から） */
  add?: { role: 'mv' | 'at' | 'df'; if: string; do: string }[];
  /** 替えるパーツ */
  parts?: Partial<Pick<Build, 'frame' | 'main' | 'sub' | 'device' | 'legs' | 'defense'>>;
}
export interface Lesson {
  league: string;
  npc: string;
  concept: string;
  learn: string;
  before: LessonBuild[];
  keys: LessonBuild[];
}
export const LESSONS: readonly Lesson[] = (lessons as { lessons: Lesson[] }).lessons;
