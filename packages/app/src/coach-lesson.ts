import type { BattleRecord } from '@toybot/record';
import type { BattleResult } from '@toybot/engine';
import type { Build } from '@toybot/types';
import type { Wallet } from '@toybot/economy';
import { COACH } from '@toybot/data';
import { ANSWER_RUN, clueOf, coachView, runNeeded, type CoachView } from './coach';
import { FOUND, findFix } from './coach-try';
import { keepOwnChips } from './tactics-memo';
import { TRIES } from './try-many';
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

/**
 * リーグ戦の結果の札の案内。負けたら、まず手がかり（なぜ負けたか）だけを出し、直し方は伏せておく。
 * 自分で開くか、同じ相手に続けて ANSWER_RUN 回負けたら出す（ADR-307）
 */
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
  const retry = (next: Build) => {
    keepOwnChips(a.chips);
    go.retry(next, { npc, original: structuredClone(a), dealt: now });
  };
  const hint = coachView(npc, won, a, wallet.owned, { shop: go.shop, retry }, lostRun);
  const view = attempt(hint);
  // 用意した直し方がある相手はすぐに、ほかの相手は言葉のヒントを 1 回見せた後で、この組みに合う直し方を探す
  const fix = COACH[npc]?.fix;
  if (!view || won || !hint) return view;
  if (!fix && lostRun <= runNeeded(npc)) return view;
  const find = async (): Promise<CoachView> => {
    const got = await findFix(a, b, rec.input.stage, fix, (x) => !!restoreTrial(x, a, wallet));
    if (got?.planned) return view;
    const count = (key: 'coachFound' | 'coachNone', n: number) =>
      t(key).replace('{0}', String(TRIES)).replace('{1}', String(n));
    if (got)
      return {
        text: count('coachFound', got.wins),
        changes: trialChanges(a, got.build),
        btn: { label: t('coachFoundGo'), run: () => retry(got.build) },
      };
    // 足りない品を店で見る案内は、そのまま残す
    return hint.btn && !hint.changes ? view : { text: count('coachNone', FOUND) };
  };
  const answer = { ...view, find };
  if (lostRun >= ANSWER_RUN) return answer;
  const clue = { text: clueOf(npc, a), preferRetry: view.preferRetry, answer };
  // 直して再戦した後は、前との比べと「変更を戻す」も一緒に出す
  return view.retry ? { ...view, ...clue } : clue;

  /** 直して再戦した後なら、その前と比べる */
  function attempt(tip: CoachView | undefined): CoachView | undefined {
    if (!lesson || lesson.npc !== npc || lesson.original.name !== a.name) return tip;
    const previous = lesson.original;
    const changes = trialChanges(previous, a);
    if (!changes.length) return tip;
    // 勝敗・賞金を確定したまま、機体だけ戻せる。変更のない提案で再戦を促し続けない。
    const restore = restoreTrial(previous, a, wallet) ? () => go.restore(previous) : undefined;
    return {
      text: won ? t('coachKeep') : (tip?.text ?? t('coachAlready')),
      changes,
      retry: { won, before: lesson.dealt, now, restore },
    };
  }
}
