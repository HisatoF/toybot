/** 比較用の条件・構成・成績だけを残す。フレームの記録や過去の試合は持ち越さない。 */
import type { BattleInput, BattleRecord } from '@toybot/record';
import type { ChipUse, Review } from './review';

export interface Trial extends Pick<BattleInput, 'a' | 'b' | 'stage' | 'seed'> {
  hp: number;
  taken: number;
  dealt: number;
  chips: ChipUse[];
  pinned?: boolean;
}
/** ガレージに戻る時だけ、今回の比較元を渡す。次の試運転へ連鎖させない。 */
export interface TrialReport extends Trial {
  source?: Trial;
}
export type TrialPair = readonly [Trial, Trial];

export function trialOf(
  setup: { canCompare?: boolean; mine?: boolean; manual?: boolean; backLabel?: string; compare?: Trial } | null,
  rec: BattleRecord | null,
  stats: readonly [{ dealt: number }, { dealt: number }] | null,
  review: Review | null,
): TrialReport | undefined {
  if (!setup?.canCompare || !setup.mine || setup.manual || setup.backLabel || !rec || !stats || !review) return;
  const { a, b, stage, seed, hand, mates } = rec.input;
  const hp = rec.frames?.at(-1)?.a[2];
  if (mates || hand || typeof hp !== 'number') return;
  const current = {
    a: structuredClone(a),
    b,
    stage,
    seed,
    hp,
    taken: stats[1].dealt,
    dealt: stats[0].dealt,
    chips: review.chips,
  };
  const pair = trialPair(setup.compare, current);
  return pair ? { ...current, source: pair[0] } : current;
}

function snapshot({ source: _, ...trial }: TrialReport): Trial {
  return trial;
}

/** 相手は同じ構成をそのまま引き継ぐ。同名の別機体や別の試合とは比べない。 */
export function trialPair(before?: TrialReport, after?: TrialReport): TrialPair | undefined {
  if (before && after && before.b === after.b && before.stage === after.stage && before.seed === after.seed)
    return [before.source ? snapshot(before) : before, after.source ? snapshot(after) : after];
}

/** 固定を解除すれば、固定中の直近の試運転からまた一戦ずつ比べられる。 */
export class TrialSession {
  readonly latest: Trial;
  readonly previous?: Trial;
  private fixed?: Trial;

  constructor(report: TrialReport) {
    this.latest = snapshot(report);
    this.previous = report.source;
    if (this.previous?.pinned) this.fixed = this.previous;
  }

  get baseline(): Trial {
    return this.fixed ?? this.latest;
  }

  togglePin(): void {
    this.fixed = this.fixed ? undefined : { ...this.latest, pinned: true };
  }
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
