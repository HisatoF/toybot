/**
 * 限定の見た目の品（ADR-281）の手に入れ方の一言と、限定の色の一覧。ガレージの塗りのタブで使う。
 * 条件の判定は economy（looks.ts の lookState・honorMet）。ここは見せ方だけ。
 */
import { LEAGUES, SHOP } from '@toybot/data';
import { isEarnedLook } from '@toybot/economy';
import { colorName, leagueName, t, titleName } from './i18n';

/** 限定の品か（買えず、実績でもらう） */
export const isLimited = (key: string): boolean => isEarnedLook(SHOP.looks?.[key]);

/** 限定の品の手に入れ方（限定でなければ空） */
export function lookHint(key: string): string {
  const it = SHOP.looks?.[key];
  if (!it || !isEarnedLook(it)) return '';
  if (it.reward !== undefined) {
    const lg = LEAGUES[it.reward];
    return lg ? t('getFrom') + t('getClear').replace('{0}', leagueName(lg.key, lg.name)) : '';
  }
  const [kind, k] = (it.honor ?? '').split(':');
  let cond = '';
  if (kind === 'rank' && k === 'medal') cond = t('lookEarnMedal');
  else if (kind === 'rank') {
    const top = SHOP.rankSeason?.places?.find((p) => p.key === k)?.top;
    cond = top ? t('lookEarnRank').replace('{0}', String(top)) : '';
  } else if (kind === 'title') cond = t('lookEarnTitle').replace('{0}', titleName(k));
  return cond && t('getFrom') + cond;
}

/** 限定の色（表の順）: 品の名前・色・表示名 */
export const limitedColors = (): { key: string; color: string; name: string }[] =>
  Object.entries(SHOP.looks ?? {})
    .filter(([k, it]) => k.startsWith('col.') && it.color)
    .map(([k, it]) => ({ key: k, color: it.color!, name: colorName(k.slice(4)) }));
