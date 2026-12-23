/**
 * 限定の見た目の品（順位の品 ADR-281、リーグ・称号の品 ADR-284）の手に入れ方の一言と、限定の色の一覧。
 * ガレージの塗りのタブで使う。条件の判定は economy（looks.ts の lookState）。ここは見せ方だけ。
 */
import { LEAGUES, SHOP } from '@toybot/data';
import { fullOnly } from './demo';
import { colorName, leagueName, t, titleName } from './i18n';

/** 限定の品の「入手先: 〔達成条件〕」（限定でなければ空） */
export function lookHint(key: string): string {
  const it = SHOP.looks?.[key];
  let cond = '';
  if (fullOnly(key)) cond = t('demoFull');
  else if (it?.rank !== undefined) cond = t('lookEarnRank').replace('{0}', String(it.rank));
  else if (it?.title !== undefined) cond = t('lookEarnTitle').replace('{0}', titleName(it.title));
  else if (it?.reward !== undefined) {
    const lg = LEAGUES[it.reward];
    cond = lg ? t('getClear').replace('{0}', leagueName(lg.key, lg.name)) : '';
  }
  return cond && t('getFrom') + cond;
}

/** 限定の色（表の順）: 品の名前・色・表示名 */
export const limitedColors = (): { key: string; color: string; name: string }[] =>
  Object.entries(SHOP.looks ?? {})
    .filter(([k, it]) => k.startsWith('col.') && it.color)
    .map(([k, it]) => ({ key: k, color: it.color!, name: colorName(k.slice(4)) }));
