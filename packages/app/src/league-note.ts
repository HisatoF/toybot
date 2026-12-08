/** 自分のリーグ戦の結果の下に出す一言（昇格・制覇・あと何人）。main.ts から分けた */
import type { Winner } from '@toybot/types';
import type { Outcome } from '@toybot/economy';
import { LEAGUES } from '@toybot/data';
import { leagueName, t } from './i18n';

/**
 * cleared は試合の前にいたリーグ、now は試合の後の進み、rewards は勝ち抜いて受け取った品（ADR-109）。
 * itemName は品の名前（店の一覧から引く）
 */
export function leagueNote(
  win: Winner,
  cleared: number,
  o: Outcome,
  rewards: string[],
  now: { league: number; beaten: number },
  itemName: (key: string) => string,
): string | undefined {
  if (o.champion || o.promotedTo) {
    // 勝ち抜いたリーグの癖パーツ（ADR-109）
    const gift = rewards.length ? ` · ${t('gotReward')}${rewards.map(itemName).join('・')}` : '';
    if (o.champion) return t('champion') + gift;
    // 1周目を抜けたら2周目（改）の始まりとして知らせる（ADR-118）
    const lap2 = o.promotedTo!.lap === 2 && LEAGUES[cleared].lap !== 2 ? t('lap2') : '';
    return lap2 + leagueName(o.promotedTo!.key, o.promotedTo!.name) + t('promoted') + gift;
  }
  const lg = LEAGUES[now.league];
  if (!lg) return undefined;
  if (win !== 0) return t('tryAgain');
  return `${t('toPromote')}${lg.npcs.length - now.beaten}${t('people')}`;
}

/** 結果の札の上に大きく出す昇格・制覇の見出し（なければ undefined） */
export function promoLabel(o: Outcome | undefined): string | undefined {
  if (o?.champion) return t('champion');
  return o?.promotedTo ? leagueName(o.promotedTo.key, o.promotedTo.name) + t('promoted') : undefined;
}
