/* 得意な距離の言葉（偵察の札・星のリーグの相手の札で同じ言い方にする） */
import { GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { t } from './i18n';

/** 得意な距離: 主武器の射程から（近接は密着） */
export function rangeOf(b: Build): string {
  const m = GAME_DATA.parts.main[b.main];
  if (m?.melee) return t('scoutMelee');
  const r = m?.range ?? 0;
  return t(r <= 230 ? 'scoutNear' : r <= 340 ? 'scoutMid' : 'scoutFar');
}
