/**
 * 星のリーグ（ADR-217）。ラジコン以降（改リーグも）は、リーグの相手を好きな順に選び、勝つと星をもらう。
 * 1 人から最大 3 つ: 1 つめは初めて勝つこと、2・3 つめはその相手の課題を満たして勝つこと（同じ勝ち方を繰り返しても増えない）。
 * 最後の相手は昇格戦で、星が決まった数（need）たまると挑める。
 * 課題は画面で見える条件だけ（パーツの見立て＝マスクデータは使わない、ADR-121）。
 * 画面に依存しない純粋な計算だけを置く。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { Build, League, StarTask } from '@toybot/types';

/** 1 人の相手の星の印: 1 = 初めて勝った、2 = 課題 1、4 = 課題 2 */
export const STAR_FIRST = 1;
export const STAR_FULL = 7;

/** 課題の決まりの数字（仮。ADR-217 の表） */
export const TASK_RULE = {
  /** 体力をこの割合以上残して勝つ */
  hp50: 0.5,
  /** この秒数より前に勝つ */
  quick: 15,
  /** 読み勝ちをこの回数以上して勝つ */
  read: 1,
} as const;

/** 勝った試合の、課題を見るのに要ること（エンジンの結果から factsOf で作る） */
export interface WinFacts {
  /** 自分の体力の残りの割合（0〜1） */
  hpLeft: number;
  /** 自分の読み勝ちの回数 */
  reads: number;
  /** 試合時間（秒） */
  t: number;
  /** 体力を 0 にして勝った（時間切れの判定でない） */
  ko: boolean;
  /** 自分の構成 */
  build: Build;
}

/** エンジンの結果（BattleResult と同じ形の一部）から課題を見るのに要ることを取る。自分は 0 番 */
export function factsOf(
  r: { t: number; ko: boolean; M: readonly { hp: number; reads: number; s: { hp: number } }[] },
  build: Build,
): WinFacts {
  const m = r.M[0];
  return { hpLeft: m.s.hp > 0 ? Math.max(0, m.hp) / m.s.hp : 0, reads: m.reads, t: r.t, ko: r.ko, build };
}

/** 拾い物（癖付きのパーツ）を付けているか */
const wearsLoot = (b: Build) => Object.values(b.opts ?? {}).some((o) => !!o?.length);

/** 課題を満たしたか。mains はこの相手に前に勝ったときの主武器 */
export function taskMet(task: StarTask, f: WinFacts, mains: readonly string[]): boolean {
  switch (task) {
    case 'hp50':
      return f.hpLeft >= TASK_RULE.hp50;
    case 'quick':
      return f.t < TASK_RULE.quick;
    case 'read':
      return f.reads >= TASK_RULE.read;
    case 'ko':
      return f.ko;
    case 'loot':
      return wearsLoot(f.build);
    case 'newMain':
      return mains.length > 0 && !mains.includes(f.build.main);
  }
}

/** 星の印の数 */
export const countStars = (bits: number) => (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);

/** 昇格戦の相手（星のリーグの最後の相手） */
export const promoOf = (lg: League) => lg.npcs[lg.npcs.length - 1];

/** 星をもらえる相手（昇格戦の相手のほか） */
export const starOpps = (lg: League) => lg.npcs.slice(0, -1);

/** 相手がいる組の番号（組のないリーグ・昇格戦の相手は 0） */
export function groupOf(lg: League, name: string): number {
  const i = lg.npcs.indexOf(name);
  let end = 0;
  const k = (lg.stars?.groups ?? []).findIndex((g) => i < (end += g.n));
  return Math.max(0, k);
}

/** 組ごとの相手（組のないリーグは全員で 1 組） */
export function starGroups(lg: League): { at: number; opps: string[] }[] {
  const opps = starOpps(lg);
  if (!lg.stars?.groups) return [{ at: 0, opps }];
  let from = 0;
  return lg.stars.groups.map((g) => ({ at: g.at, opps: opps.slice(from, (from += g.n)) }));
}

/** 相手の組が開いているか。前に勝った相手は、組の分け方が変わっても戦える */
export const oppOpen = (stars: Readonly<Record<string, number>> | undefined, lg: League, name: string): boolean =>
  !!stars?.[name] || leagueStars(stars, lg) >= (lg.stars?.groups?.[groupOf(lg, name)]?.at ?? 0);

/** そのリーグで集めた星の数 */
export function leagueStars(stars: Readonly<Record<string, number>> | undefined, lg: League): number {
  return starOpps(lg).reduce((n, nm) => n + countStars(stars?.[nm] ?? 0), 0);
}

/** そのリーグの星の上限 */
export const maxStars = (lg: League) => starOpps(lg).length * 3;

/** 試合に勝ったときの新しい星。返すのは新しく付く印と、その中身（'first' と課題） */
export function earnStars(
  lg: League,
  opp: string,
  had: number,
  f: WinFacts,
  mains: readonly string[],
): { bits: number; got: ('first' | StarTask)[] } {
  const tasks = lg.stars?.tasks[opp];
  if (!tasks) return { bits: had, got: [] };
  let bits = had;
  const got: ('first' | StarTask)[] = [];
  if (!(bits & STAR_FIRST)) {
    bits |= STAR_FIRST;
    got.push('first');
  }
  tasks.forEach((task, i) => {
    const bit = 2 << i;
    if (!(bits & bit) && taskMet(task, f, mains)) {
      bits |= bit;
      got.push(task);
    }
  });
  return { bits, got };
}
