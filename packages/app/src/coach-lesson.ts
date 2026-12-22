import type { BattleRecord } from '@toybot/record';
import type { BattleResult } from '@toybot/engine';
import type { Build } from '@toybot/types';
import type { Wallet } from '@toybot/economy';
import { coachView, type CoachView } from './coach';
import { t } from './i18n';
import { restoreTrial, trialChanges } from './trial-changes';

/** コーチの提案を選んだ次の一戦だけに、変更前の構成とその戦績を渡す。 */
export interface Lesson {
  npc: string;
  original: Build;
  dealt: number;
}
interface CoachActions {
  retry(next: Build, lesson: Lesson): void;
  restore(old: Build): void;
  shop(item: string): void;
}

export function leagueCoach(
  rec: BattleRecord,
  run: BattleResult,
  wallet: Wallet,
  go: CoachActions,
  lesson?: Lesson,
  lostRun = 1,
): CoachView | undefined {
  const { a, b } = rec.input;
  const npc = b.name;
  const won = run.win === 0;
  const now = Math.round(run.M[0].dealt);
  const hint = coachView(
    npc,
    won,
    a,
    wallet.owned,
    {
      shop: go.shop,
      retry: (next) => go.retry(next, { npc, original: structuredClone(a), dealt: now }),
    },
    lostRun,
  );
  if (!lesson || lesson.npc !== npc || lesson.original.name !== a.name) return hint;
  const previous = lesson.original;
  const changes = trialChanges(previous, a);
  if (!changes.length) return hint;
  // 勝敗・賞金を確定したまま、機体だけ戻せる。変更のない提案で再戦を促し続けない。
  const restore = restoreTrial(previous, a, wallet) ? () => go.restore(previous) : undefined;
  return {
    text: won ? t('coachKeep') : (hint?.text ?? t('coachAlready')),
    changes,
    retry: { won, before: lesson.dealt, now, restore },
  };
}
