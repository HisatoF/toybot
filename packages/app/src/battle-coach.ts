/** 結果の札の直し方（ADR-178・307）を、試合の再生の間に裏で探しておく。battle.ts から呼ぶ。 */
import type { MatchOutcome } from './match-setup';

/** 先に結果まで飛ばされたら、見つかったところで札を描き直す（redraw）。live = まだ同じ試合か */
export function seekCoach(now: MatchOutcome, live: () => boolean, redraw: () => void): void {
  const find = (now.coach?.answer ?? now.coach)?.find;
  if (!find) return;
  void find().then((found) => {
    if (!live() || !now.coach) return;
    const done = { ...found, find: undefined };
    // まだ伏せてある答えなら、札は描き直さずに差し替えておく
    if (now.coach.answer) return void (now.coach.answer = done);
    now.coach = done;
    redraw();
  });
}
