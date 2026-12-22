/**
 * 一人遊びのリーグの進み（ADR-096）。
 * - 前半（ブリキ・ゼンマイ）は勝ち抜き: リーグの相手に並び順に挑み、全員に勝つと次のリーグへ（ADR-103）。
 *   負けたら同じ相手に再挑戦する（組み直して挑む流れがビルド探索の核、ADR-073）。
 * - ラジコン以降（改リーグも）は星のリーグ（ADR-217、stars.ts）: 相手を選んで星を集め、最後の相手との昇格戦に勝つと次のリーグへ。
 * 画面に依存しない純粋な計算だけを置く。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { League, StarTask, Winner } from '@toybot/types';
import { STAR_FIRST, STAR_FULL, earnStars, leagueStars, oppOpen, promoOf, starOpps, type WinFacts } from './stars';

export interface Progress {
  /** 今いるリーグの番号（0 から）。全リーグを抜けたら leagues.length */
  league: number;
  /** 今のリーグで倒した人数（勝ち抜きのリーグだけ。星のリーグでは 0） */
  beaten: number;
  /** 直前に負けた相手（再挑戦の表示に使う） */
  lostTo: string | null;
  /** lostTo の相手に続けて負けた数（連敗のときのヒントに使う、ADR-296）。古い保存にはない */
  lostRun?: number;
  /** 星のリーグの、相手ごとの星の印（stars.ts の STAR_FIRST など）。古い保存にはない */
  stars?: Record<string, number>;
  /** 星のリーグの、相手ごとに勝ったときの主武器（課題「前と違う主武器」に使う）。古い保存にはない */
  mains?: Record<string, string[]>;
}

export const START: Progress = { league: 0, beaten: 0, lostTo: null };

/** 全リーグを制覇したか */
export const cleared = (p: Progress, leagues: readonly League[]) => p.league >= leagues.length;

/** 今いるリーグが星のリーグか */
export const inStarLeague = (p: Progress, leagues: readonly League[]) => !!leagues[p.league]?.stars;

/** 星のリーグで、その相手と戦えるか（組は星が at 個、昇格戦は need 個たまってから） */
export function canFight(p: Progress, leagues: readonly League[], name: string): boolean {
  const lg = leagues[p.league];
  if (!lg?.stars || !lg.npcs.includes(name)) return false;
  return name === promoOf(lg) ? leagueStars(p.stars, lg) >= lg.stars.need : oppOpen(p.stars, lg, name);
}

/**
 * 次の相手の名前（制覇後は null = フリー対戦）。星のリーグでは pick（選んだ相手）が戦える相手ならそれ。
 * 選んでいなければ、昇格戦に挑めるなら昇格戦、まだなら、開いている組でまだ勝っていない最初の相手、星の残っている最初の相手の順
 */
export function nextOpponent(p: Progress, leagues: readonly League[], pick?: string | null): string | null {
  if (cleared(p, leagues)) return null;
  const lg = leagues[p.league];
  if (!lg.stars) return lg.npcs[p.beaten];
  if (pick && canFight(p, leagues, pick)) return pick;
  const promo = promoOf(lg);
  if (canFight(p, leagues, promo)) return promo;
  const open = starOpps(lg).filter((n) => canFight(p, leagues, n));
  const bits = (n: string) => p.stars?.[n] ?? 0;
  return open.find((n) => !(bits(n) & STAR_FIRST)) ?? open.find((n) => bits(n) !== STAR_FULL) ?? open[0];
}

export interface Outcome {
  progress: Progress;
  /** 昇格した先のリーグ（全制覇なら null で champion が true） */
  promotedTo?: League;
  champion?: boolean;
  /** 星のリーグで、この試合で新しくもらった星（'first' = 初めて勝った、ほかは課題） */
  stars?: ('first' | StarTask)[];
}

/**
 * 試合の結果で進みを更新する。引き分けは勝ちに数えない。
 * 星のリーグでは opp（戦った相手、なければ nextOpponent の既定）と facts（勝った試合の中身、課題を見る）を使う
 */
export function afterMatch(
  p: Progress,
  leagues: readonly League[],
  win: Winner,
  opp?: string | null,
  facts?: WinFacts,
): Outcome {
  const name = nextOpponent(p, leagues, opp);
  if (name === null) return { progress: p };
  if (win !== 0) {
    const run = p.lostTo === name ? (p.lostRun ?? 1) : 0;
    return { progress: { ...p, lostTo: name, lostRun: run + 1 } };
  }
  const { lostRun: _, ...rest } = p;
  p = rest;
  const lg = leagues[p.league];
  if (lg.stars && name !== promoOf(lg)) {
    const had = p.stars?.[name] ?? 0;
    const mains = p.mains?.[name] ?? [];
    const { bits, got } = facts ? earnStars(lg, name, had, facts, mains) : { bits: had | STAR_FIRST, got: [] };
    const main = facts?.build.main;
    const progress: Progress = {
      ...p,
      lostTo: null,
      stars: { ...p.stars, [name]: bits },
      mains: main && !mains.includes(main) ? { ...p.mains, [name]: [...mains, main] } : p.mains,
    };
    if (!progress.mains) delete progress.mains;
    return { progress, stars: facts ? got : had & STAR_FIRST ? [] : ['first'] };
  }
  const beaten = p.beaten + 1;
  if (!lg.stars && beaten < lg.npcs.length) return { progress: { ...p, beaten, lostTo: null } };
  const league = p.league + 1;
  const progress: Progress = { ...p, league, beaten: 0, lostTo: null };
  return league < leagues.length ? { progress, promotedTo: leagues[league] } : { progress, champion: true };
}

/** 保存の星の印を確かめる（今ある相手・0〜7 だけ残す） */
function cleanMap<T>(x: unknown, names: Set<string>, ok: (v: unknown) => v is T): Record<string, T> | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const out = Object.fromEntries(Object.entries(x).filter(([k, v]) => names.has(k) && ok(v))) as Record<string, T>;
  return Object.keys(out).length ? out : undefined;
}

/**
 * 保存から読んだ値を確かめる（データが変わって範囲外なら最初から）。
 * 勝ち抜きだった頃に星のリーグで何人か倒していた保存は、倒した相手に「初めて勝った」の星を付けて移す
 */
export function sanitizeProgress(x: unknown, leagues: readonly League[]): Progress {
  const p = x as Partial<Progress> | null;
  if (!p || typeof p.league !== 'number' || typeof p.beaten !== 'number') return START;
  const names = new Set(leagues.flatMap((l) => l.npcs));
  const stars = cleanMap(
    p.stars,
    names,
    (v): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= STAR_FULL,
  );
  const mains = cleanMap(
    p.mains,
    names,
    (v): v is string[] => Array.isArray(v) && v.every((s) => typeof s === 'string'),
  );
  const extra = { ...(stars ? { stars } : {}), ...(mains ? { mains } : {}) };
  if (p.league >= leagues.length) return { league: leagues.length, beaten: 0, lostTo: null, ...extra };
  const lg = leagues[p.league];
  // 星のリーグの beaten は勝ち抜きだった頃の人数で、今の人数より多いことがある
  if (!lg || p.beaten < 0 || (!lg.stars && p.beaten >= lg.npcs.length)) return START;
  const lostTo = typeof p.lostTo === 'string' ? p.lostTo : null;
  if (lostTo && Number.isInteger(p.lostRun) && p.lostRun! > 0) Object.assign(extra, { lostRun: p.lostRun });
  if (lg.stars && p.beaten > 0) {
    const moved = { ...extra.stars };
    for (const n of starOpps(lg).slice(0, p.beaten)) moved[n] = (moved[n] ?? 0) | STAR_FIRST;
    return { league: p.league, beaten: 0, lostTo, ...extra, stars: moved };
  }
  return { league: p.league, beaten: lg.stars ? 0 : p.beaten, lostTo, ...extra };
}
