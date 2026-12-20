import type { ContributionView } from './contribution';
import { h } from './dom';
import { t } from './i18n';
import { statIcon } from './stat-icons';

/** 左の棒は与えたダメージの割合。右の守りと読みは比較の基準が違うので数値だけ。 */
export function contributionPanel(view: ContributionView) {
  const panel = h('div', 'rvcols rv-impact');
  const group = (name: string, icon: 'dmg' | 'armor') => {
    const col = h('div', 'rvcol', '', panel);
    const title = h('b', '', '', col);
    title.innerHTML = statIcon(icon, 16);
    title.append(name);
    return col;
  };
  const damage = group(t('resDealt'), 'dmg');
  for (const item of view.sources) {
    const row = h('div', 'rv-impact-line', '', damage);
    row.style.setProperty('--share', String(item.share));
    h('span', '', item.name, row);
    if (item.note) h('small', '', item.note, row);
    if (item.value !== undefined) h('b', '', String(item.value), row);
  }
  if (view.effects.length) {
    const effects = group(t('rvEffects'), 'armor');
    for (const item of view.effects) {
      const row = h('div', 'rv-impact-line', '', effects);
      h('span', '', item.name, row);
      if (item.note) h('small', '', item.note, row);
      h('b', '', item.value, row);
    }
  }
  return panel;
}
