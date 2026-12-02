/**
 * どの場面でどの BGM を流すか（ADR-173）。画面やリーグの進みから決める。
 * 曲そのもの（ファイル・大きさ）は sounds.ts の MUSIC。
 */
import type { MusicKey } from './sounds';

/** 対戦以外の画面。タイトルとガレージ（店も同じ画面）はそれぞれの曲、ほかはメニューの曲 */
export function menuMusic(screen: string): MusicKey {
  return screen === 'title' ? 'title' : screen === 'garage' ? 'garage' : 'menu';
}

/**
 * リーグ戦（と、その練習試合）の曲。リーグの最後の相手は大一番、2周目（改）は kai、1周目は battle。
 * league が無い（全制覇の後）・フリー対戦は battle
 */
export function leagueMusic(
  league: { npcs: readonly string[]; lap?: number } | null | undefined,
  beaten: number,
): MusicKey {
  if (!league) return 'battle';
  if (beaten >= league.npcs.length - 1) return 'final';
  return (league.lap ?? 1) >= 2 ? 'kai' : 'battle';
}

/** 勝ち抜き戦の曲。最後の試合だけ大一番 */
export function runMusic(step: number, total: number): MusicKey {
  return step >= total - 1 ? 'final' : 'battle';
}
