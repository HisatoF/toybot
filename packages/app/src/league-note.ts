/** 自分のリーグ戦の結果の下に出す一言（昇格・制覇・あと何人）。main.ts から分けた */
import type { Winner } from '@toybot/types';
import { leagueStars, type Outcome, type SoloResult } from '@toybot/economy';
import { LEAGUES } from '@toybot/data';
import { DEMO } from './demo';
import { leagueName, t } from './i18n';
import { TASK_TEXT } from './star-board';

/**
 * cleared は試合の前にいたリーグ、x は試合の決着（勝ち抜いて受け取った品 rewards（ADR-109）・星・節目の品）、now は試合の後の進み。
 * 手に入れた品は絵の札（gain-box.ts）で見せるので、ここには書かない
 */
export function leagueNote(
  win: Winner,
  cleared: number,
  x: SoloResult,
  now: SoloResult['state']['progress'],
): string | undefined {
  const o = x.outcome!;
  if (o.champion || o.promotedTo) {
    if (o.champion) return t(DEMO ? 'demoCleared' : 'champion');
    // 1周目を抜けたら2周目（改）の始まりとして知らせる（ADR-118）
    const lap2 = o.promotedTo!.lap === 2 && LEAGUES[cleared].lap !== 2 ? t('lap2') : '';
    return lap2 + leagueName(o.promotedTo!.key, o.promotedTo!.name) + t('promoted');
  }
  const lg = LEAGUES[now.league];
  if (!lg) return undefined;
  if (win !== 0) return t('tryAgain');
  // 星のリーグ（ADR-217）: 新しい星の中身と、節目の品、星の数
  if (o.stars) {
    const got = o.stars.length
      ? `${t('stGot')}${o.stars.length}（${o.stars.map((k) => t(TASK_TEXT[k])).join('・')}）`
      : t('stNone');
    const b = x.bonus;
    const extra = [b?.shards ? `${t('stShards')}${b.shards}` : '', b?.locks ? `${t('stLocks')}${b.locks}` : ''];
    const sum = `★ ${leagueStars(now.stars, lg)} / ${lg.stars?.need ?? 0}`;
    return [got, ...extra.filter(Boolean), sum].join(' · ');
  }
  return `${t('toPromote')}${lg.npcs.length - now.beaten}${t('people')}`;
}

/** 結果の札の上に大きく出す昇格・制覇の見出し（なければ undefined） */
export function promoLabel(o: Outcome | undefined): string | undefined {
  if (o?.champion) return t(DEMO ? 'demoCleared' : 'champion');
  return o?.promotedTo ? leagueName(o.promotedTo.key, o.promotedTo.name) + t('promoted') : undefined;
}
