/**
 * 画面に出すバッジのケース（ADR-312・314）。取りもどしたバッジを、机の奥のケース（render の badge-case.ts）と同じ絵柄で横 1 列に並べる。
 */
import { BADGE_KEYS, drawBadge, isGold, placeOf, type BadgeKey, type Place } from '@toybot/render';
import { LEAGUES } from '@toybot/data';
import { earned, robbed } from './league-story';
import { leagueName, t, type UiKey } from './i18n';
import { h } from './dom';

const NAMES: Record<Place, UiKey> = { tin: 'bdTin', windup: 'bdWindup', rc: 'bdRc', champ: 'bdChamp' };
export const badgeName = (key: BadgeKey): string => {
  const name = t(NAMES[placeOf(key)]);
  return isGold(key) ? t('bdGold').replace('{0}', name) : name;
};

const SIZE = 96;
function face(key: BadgeKey, has: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d');
  if (ctx) drawBadge(ctx, SIZE, key, !has);
  return c;
}

/** league = 制覇したリーグの数。fresh = いま手に入れた物だけ、はまる動きを付ける */
export function badgeCase(league: number, fresh = false): HTMLElement {
  const got = earned(league);
  const box = h('span', 'bcase');
  box.setAttribute('role', 'img');
  box.ariaLabel = t('bdCase').replace('{0}', String(got.length)).replace('{1}', String(BADGE_KEYS.length));
  const last = LEAGUES[league - 1]?.key;
  for (const place of BADGE_KEYS) {
    const mine = got.find((k) => placeOf(k) === place),
      has = !!mine,
      key = mine ?? place;
    const lg = LEAGUES.find((l) => l.key === key)!;
    const slot = h('span', 'bslot' + (has ? ' has' : '') + (fresh && key === last ? ' fresh' : ''));
    slot.title = t(isGold(key) ? 'bdGift' : has ? 'bdHave' : 'bdNeed')
      .replace('{0}', badgeName(key))
      .replace('{1}', leagueName(lg.key, lg.name));
    slot.append(face(key, has));
    box.append(slot);
  }
  return box;
}
/** メニューに出すケース。いたずら団がバッジを持っていくまでは、まだ話が始まっていないので出さない（ADR-314） */
export const badgeRow = (league: number, beaten: number): HTMLElement[] =>
  robbed({ league, beaten }) ? [badgeCase(league)] : [];
