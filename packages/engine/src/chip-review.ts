/** 自分の作戦で、一度も選ばれなかった札の内訳。試合の記録・マシンには追加しない。 */
import { ROLES, type Build, type GameData, type Role, type StageKey } from '@toybot/types';
import { actionBlock, defenseWindow, observeCondition, type ActionBlock } from './chips';
import { battleResult, createBattle, stepBattle } from './sim';
import type { BattleResult } from './state';
import type { World } from './world';

export type ChipReason = ActionBlock | 'condition' | 'priority' | 'defense' | 'busy' | 'held' | 'hack' | 'timing';
export interface UnusedChip {
  role: Role;
  /** 同じ役割で上から何枚目か。0 始まり。 */
  n: number;
  /** 条件が合ったコマで最も多かった理由。同数なら先に起きたもの。 */
  reason: ChipReason;
  /** priority のとき実際に選ばれた上の札。0 始まり。 */
  by?: number;
  /** この理由（優先ならこの相手の札）で選ばれなかったコマ数。 */
  count: number;
  /** 動作中も含め、判断時点で札の条件が合ったコマ数。 */
  matched: number;
}

/** 番号は、使える札の前で実際に選ばれた上位札。 */
type Cause = Exclude<ChipReason, 'condition' | 'priority'> | number;

/** 1 対 1 自動対戦の A を観察する。選ばれた札の集計はその時点で打ち切る。 */
export function watchChips(ctx: World): () => UnusedChip[] {
  const [me, en] = ctx.M;
  const rows = ROLES.flatMap((role) =>
    me.b.chips[role].map((chip, n) => ({ role, chip, n, matched: 0, causes: new Map<Cause, number>() })),
  );
  let chose = false,
    choseAttack = false;
  ctx.onChipDecision = (d, state) => {
    const busy = state === 'busy';
    const defending = me.act.df === 'guard' || me.act.df === 'dodge';
    if (!busy) {
      chose = true;
      if (!defending) choseAttack = true;
    }
    for (const row of rows) {
      const { role, chip, n, causes } = row;
      if (me.fired[role][n]) continue;
      const ready = defenseWindow(ctx, chip, me, en);
      if (!ready && !observeCondition(ctx, chip.if, me, en, d)) continue;
      row.matched++;
      let cause: Cause | undefined;
      if (busy) cause = 'busy';
      else if (role === 'at' && defending) cause = 'defense';
      else if (n === 0 && me.hackT) cause = 'hack';
      else if (ready === false) cause = 'timing';
      else {
        // 盾の持続上限で選び直した後の待ち時間、移動を保持した後の札番号を使う。
        cause = actionBlock(ctx, me, chip.do, d);
        if (cause === undefined && role === 'mv' && state === 'held') cause = 'held';
        const winner = me.rule[role];
        if (cause === undefined && winner >= 0 && winner < n) cause = winner;
      }
      if (cause !== undefined) causes.set(cause, (causes.get(cause) ?? 0) + 1);
    }
  };
  return () => {
    const unused: UnusedChip[] = [];
    for (const { role, n, chip, causes, matched } of rows) {
      if (me.fired[role][n] || ctx.acts[chip.do]?.role !== role) continue;
      // 一度も選び直せなかった役割に「条件不成立」とは表示しない。
      let reason: ChipReason = !chose ? 'busy' : role === 'at' && !choseAttack ? 'defense' : 'condition';
      let count = 0,
        by: number | undefined;
      for (const [cause, times] of causes) {
        if (times <= count) continue;
        count = times;
        reason = typeof cause === 'number' ? 'priority' : cause;
        by = typeof cause === 'number' ? cause : undefined;
      }
      // 未知の制約で理由が分からない場合は条件不成立と推測しない。
      if (matched && !count) continue;
      unused.push({ role, n, reason, count, matched, ...(by === undefined ? {} : { by }) });
    }
    return unused;
  };
}

/** sim(data, a, b, stage, seed, true) と同じ一試合を計算し、その場で A の作戦を振り返る。 */
export function simWithChipReview(
  data: GameData,
  a: Build,
  b: Build,
  stage: StageKey,
  seed: number,
): { result: BattleResult; unused: UnusedChip[] } {
  const battle = createBattle(data, a, b, stage, seed, true);
  const report = watchChips(battle.ctx);
  while (stepBattle(battle));
  return { result: battleResult(battle), unused: report() };
}
