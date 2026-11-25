/**
 * 一人遊びのリーグの進み（ADR-096）。勝ち抜き: リーグの相手に並び順に挑み、全員に勝つと次のリーグへ。
 * 負けたら同じ相手に再挑戦する（組み直して挑む流れがビルド探索の核、ADR-073）。
 * 画面に依存しない純粋な計算だけを置く。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { League, Winner } from '@toybot/types';

export interface Progress {
  /** 今いるリーグの番号（0 から）。全リーグを抜けたら leagues.length */
  league: number;
  /** 今のリーグで倒した人数 */
  beaten: number;
  /** 直前に負けた相手（再挑戦の表示に使う） */
  lostTo: string | null;
}

export const START: Progress = { league: 0, beaten: 0, lostTo: null };

/** 全リーグを制覇したか */
export const cleared = (p: Progress, leagues: readonly League[]) => p.league >= leagues.length;

/** 次の相手の名前（制覇後は null = フリー対戦） */
export function nextOpponent(p: Progress, leagues: readonly League[]): string | null {
  return cleared(p, leagues) ? null : leagues[p.league].npcs[p.beaten];
}

export interface Outcome {
  progress: Progress;
  /** 昇格した先のリーグ（全制覇なら null で champion が true） */
  promotedTo?: League;
  champion?: boolean;
}

/** 試合の結果で進みを更新する。引き分けは勝ちに数えない */
export function afterMatch(p: Progress, leagues: readonly League[], win: Winner): Outcome {
  const opp = nextOpponent(p, leagues);
  if (opp === null) return { progress: p };
  if (win !== 0) return { progress: { ...p, lostTo: opp } };
  const beaten = p.beaten + 1;
  if (beaten < leagues[p.league].npcs.length) return { progress: { ...p, beaten, lostTo: null } };
  const league = p.league + 1;
  const progress = { league, beaten: 0, lostTo: null };
  return league < leagues.length ? { progress, promotedTo: leagues[league] } : { progress, champion: true };
}

/** 保存から読んだ値を確かめる（データが変わって範囲外なら最初から） */
export function sanitizeProgress(x: unknown, leagues: readonly League[]): Progress {
  const p = x as Partial<Progress> | null;
  if (!p || typeof p.league !== 'number' || typeof p.beaten !== 'number') return START;
  if (p.league >= leagues.length) return { league: leagues.length, beaten: 0, lostTo: null };
  if (p.league < 0 || p.beaten < 0 || p.beaten >= leagues[p.league].npcs.length) return START;
  return { league: p.league, beaten: p.beaten, lostTo: typeof p.lostTo === 'string' ? p.lostTo : null };
}
