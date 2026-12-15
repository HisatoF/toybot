/** ガレージを開いたまま比べるため、直前の試合から条件と成績だけを取り出す。 */
import type { BattleInput, BattleRecord } from '@toybot/record';
import type { ChipUse, Review } from './review';

export interface Trial extends Pick<BattleInput, 'b' | 'stage' | 'seed'> {
  hp: number;
  taken: number;
  dealt: number;
  chips: ChipUse[];
}
export type TrialPair = readonly [Trial, Trial];

export function trialOf(
  setup: { canCompare?: boolean; mine?: boolean; manual?: boolean; backLabel?: string } | null,
  rec: BattleRecord | null,
  stats: readonly [{ dealt: number }, { dealt: number }] | null,
  review: Review | null,
): Trial | undefined {
  if (!setup?.canCompare || !setup.mine || setup.manual || setup.backLabel || !rec || !stats || !review) return;
  const { b, stage, seed, hand, mates } = rec.input;
  const hp = rec.frames?.at(-1)?.a[2];
  if (mates || hand || typeof hp !== 'number') return;
  return { b, stage, seed, hp, taken: stats[1].dealt, dealt: stats[0].dealt, chips: review.chips };
}

/** 相手は同じ構成をそのまま引き継ぐ。同名の別機体や別の試合とは比べない。 */
export function trialPair(before?: Trial, after?: Trial): TrialPair | undefined {
  if (before && after && before.b === after.b && before.stage === after.stage && before.seed === after.seed)
    return [before, after];
}

interface ChipChange {
  chip: ChipUse;
  before?: number;
  after?: number;
}

/** 位置が変わっても同じ札を照合。重複は上から順に一度ずつ使い、外した札も残す。 */
export function trialChips(before: ChipUse[], after: ChipUse[]): ChipChange[] {
  const remaining = before.slice();
  const rows: ChipChange[] = after.map((chip) => {
    const i = remaining.findIndex((c) => c.role === chip.role && c.if === chip.if && c.do === chip.do);
    return { chip, before: i < 0 ? undefined : remaining.splice(i, 1)[0].share, after: chip.share };
  });
  for (const chip of remaining) rows.push({ chip, before: chip.share });
  return rows;
}
