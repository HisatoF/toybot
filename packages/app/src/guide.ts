/**
 * はじめての案内: ホームの上に「次の一歩」を1つだけ出す（試合 → 相手の下見 → 読みチップ → 買い物）。
 * 説明を読ませるのではなく、押すとその場所へ行けるようにする。全部済むか、閉じたら二度と出さない。
 * 済んだかどうかは、できるだけ実際の状態（作戦・持ち物）から決め、覚えるのは「試合をした」「下見をした」だけ。
 */
import { GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { ROLES } from '@toybot/types';
import { t, type UiKey } from './i18n';
import { settings } from './settings';

const KEY = 'toybot.guide.v1';
interface Saved {
  played?: number;
  scouted?: boolean;
  off?: boolean;
  /** 「自分で動かす」が開いた案内を出したか（ADR-210） */
  manualShown?: boolean;
}
function load(): Saved {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? '{}') as Saved) ?? {};
  } catch {
    return {};
  }
}
function save(x: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(x));
  } catch {
    /* 保存できなくても遊べる */
  }
}

/** 自分の試合を1つ終えた */
export const guidePlayed = (): void => save({ ...load(), played: (load().played ?? 0) + 1 });
/** 自分の試合を終えた数 */
export const guidePlayedCount = (): number => load().played ?? 0;
/** 「自分で動かす」が開いているか: 自分の試合を1試合終えた、リーグが進んでいる、または自分で設定を選んだ（ADR-210） */
export const manualUnlocked = (started = false): boolean =>
  guidePlayedCount() >= 1 || started || settings().manualPicked;

/**
 * 試合の下帯の一言（ADR-210）: 自分で動かしている間と、手を離している間（作戦どおり）で言い分ける。
 * 未解放の自分の試合は作戦の働きを見る案内。観戦・再生では出さない
 */
export function liveHintText(driving: boolean, live: boolean, mine: boolean, replaying: boolean): string {
  if (driving) return t('liveOn');
  if (live) return t('liveHint');
  return mine && !replaying && !manualUnlocked() ? t('autoHint') : '';
}

/** 解放の案内を出した（もう出さない） */
export const guideManualShown = (): void => save({ ...load(), manualShown: true });
/** 相手の下見の札を開いた */
export const guideScouted = (): void => save({ ...load(), scouted: true });
/** 案内を閉じた（もう出さない） */
export const guideOff = (): void => save({ ...load(), off: true });

/** 読みの条件（店の棚「読みチップ」）を作戦で使っているか */
export const usesRead = (b: Build): boolean =>
  ROLES.some((r) => b.chips[r].some((c) => GAME_DATA.conditions[c.if]?.g === '読む'));

export type GuideStep = 'fight' | 'manual' | 'scout' | 'read' | 'shop';
/** 案内の1歩: 文と、押したときの行き先 */
export const GUIDE: Record<GuideStep, { text: UiKey; go: UiKey; to: 'versus' | 'garage' | 'shop' | 'settings' }> = {
  fight: { text: 'gdFight', go: 'gdToVersus', to: 'versus' },
  manual: { text: 'gdManual', go: 'gdToSettings', to: 'settings' },
  scout: { text: 'gdScout', go: 'gdToVersus', to: 'versus' },
  read: { text: 'gdRead', go: 'gdToGarage', to: 'garage' },
  shop: { text: 'gdShop', go: 'gdToShop', to: 'shop' },
};

/**
 * 次の一歩（全部済んでいれば null）。bought は「最初の持ち物より増えたか」（店で買った）、
 * started は「リーグで1人でも倒したか」
 */
export function nextStep(b: Build, bought: boolean, started = false): GuideStep | null {
  const s = load();
  if (s.off) return null;
  // started: リーグがもう進んでいる（案内を入れる前から遊んでいる人に「まず1試合」は出さない）
  if (!s.played && !started) return 'fight';
  // 解放の案内は1回だけ。既存プレイヤー（リーグ進行あり・自分で設定を選んだ）には出さない
  if (!s.manualShown && !started && !settings().manualPicked) return 'manual';
  if (!s.scouted) return 'scout';
  if (!usesRead(b)) return 'read';
  if (!bought) return 'shop';
  return null;
}
