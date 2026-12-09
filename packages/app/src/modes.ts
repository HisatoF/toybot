/**
 * 戦い方のうち、いまメニューに出さないもの（ADR-215）。
 * 中身（画面・計算・保存・文言）は消さずに残してあるので、戻すときはこの表から外すだけでよい。
 * 開発中の確かめには ?modes=all で、隠したものも出す。
 */
export type HideableMode = 'run';

/** 隠している戦い方。勝ち抜き戦（試作）: hisato「モードが多すぎるしいらないかもね」（2026-12-08） */
export const HIDDEN_MODES: readonly HideableMode[] = ['run'];

/** その戦い方をメニューに出すか。query は location.search（テストでは渡す） */
export function modeShown(m: HideableMode, query = typeof location === 'undefined' ? '' : location.search): boolean {
  if (new URLSearchParams(query).get('modes') === 'all') return true;
  return !HIDDEN_MODES.includes(m);
}
