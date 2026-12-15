import { h } from './dom';
import { changeRows } from './change-rows';
import { t } from './i18n';
import type { EditTarget } from './result-tuning';
import { percent, reviewView } from './review';
import { trialChips, type TrialPair } from './trial';
import { trialChanges } from './trial-changes';

/** 前回と今回の実数を並べ、増減の良し悪しは被ダメージだけ逆にする。 */
export function trialView(
  [before, after]: TrialPair,
  edit?: (target: EditTarget) => void,
  restore?: () => void,
): HTMLElement {
  const box = h('section', 'rtrial');
  const head = h('div', 'rtrial-stats', '', box);
  const title = h('div', '', t('trialRun'), head);
  h('small', '', t(before.pinned ? 'trialPinnedOrder' : 'trialOrder'), title);
  const metric = (name: string, key: 'hp' | 'taken' | 'dealt') => {
    const cell = h('div', '', '', head);
    h('small', '', name, cell);
    const round = key === 'hp' ? Math.ceil : Math.round;
    const a = round(before[key]);
    const b = round(after[key]);
    const delta = b - a;
    const better = key === 'taken' ? delta < 0 : delta > 0;
    cell.append(`${a} → ${b}`);
    if (delta) h('b', better ? 'better' : 'worse', ` (${delta > 0 ? '+' : ''}${delta})`, cell);
  };
  metric(t('trialHp'), 'hp');
  metric(t('trialTaken'), 'taken');
  metric(t('resDealt'), 'dealt');

  const changes = trialChanges(before.a, after.a);
  if (!changes.length) h('p', 'rtrial-same', t('trialNoChanges'), box);
  else {
    const layout = h('div', 'rtrial-changes', '', box);
    layout.append(changeRows(changes));
    if (restore) {
      const undo = h('button', 'rtrial-undo', t(before.pinned ? 'trialReset' : 'trialRestore'), layout);
      undo.onclick = restore;
    }
  }

  const rows = trialChips(before.chips, after.chips);
  if (!rows.length) return box;
  const details = h('details', '', '', box);
  const summary = h('summary', '', t('rvChips'), details);
  if (edit) h('small', '', t('rvChipEdit'), summary);
  summary.onclick = () => requestAnimationFrame(() => details.open && details.scrollIntoView({ block: 'start' }));
  const labels = reviewView({ hurt: [], chips: rows.map((x) => x.chip) }, after.b).chips;
  rows.forEach(({ before: a, after: b }, i) => {
    const c = labels[i];
    const go = edit && b !== undefined && (() => edit({ tab: 'chips', role: c.key, n: c.n }));
    const row = h(go ? 'button' : 'div', 'rtrial-chip', '', details);
    if (go) {
      row.onclick = go;
      row.title = t('rvFix');
    }
    h('span', '', `${c.role} ${c.n + 1} · ${c.text}`, row);
    h(
      'b',
      '',
      `${a === undefined ? t('trialNew') : percent(a)} → ${b === undefined ? t('trialRemoved') : percent(b)}`,
      row,
    );
  });
  return box;
}
