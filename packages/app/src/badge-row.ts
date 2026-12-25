/** 画面に出すバッジのケース（ADR-312）。机の奥のケース（render の badge-case.ts）と同じ絵柄を、横 1 列に並べる。 */
import { BADGE_KEYS, drawBadge, type BadgeKey } from '@toybot/render';
import { LEAGUES } from '@toybot/data';
import { earned } from './league-story';
import { leagueName, t, type UiKey } from './i18n';
import { h } from './dom';

const NAMES: Record<BadgeKey, UiKey> = { tin: 'bdTin', windup: 'bdWindup', rc: 'bdRc', champ: 'bdChamp' };
export const badgeName = (key: BadgeKey): string => t(NAMES[key]);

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
  for (const key of BADGE_KEYS) {
    const has = got.includes(key);
    const lg = LEAGUES.find((l) => l.key === key)!;
    const slot = h('span', 'bslot' + (has ? ' has' : '') + (fresh && key === got.at(-1) ? ' fresh' : ''));
    slot.title = t(has ? 'bdHave' : 'bdNeed')
      .replace('{0}', badgeName(key))
      .replace('{1}', leagueName(lg.key, lg.name));
    slot.append(face(key, has));
    box.append(slot);
  }
  return box;
}
