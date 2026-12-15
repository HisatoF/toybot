import { h } from './dom';
import type { TrialChange } from './trial-changes';

/** 比較試運転と、コーチが再戦に勧める装備・作戦の差分を同じ順で並べる。 */
export function changeRows(changes: readonly TrialChange[]) {
  const list = h('div', 'rchanges');
  for (const change of changes) {
    const row = h('div', 'rtrial-change', '', list);
    h('b', '', change.label, row);
    h('span', '', change.before, row);
    h('span', '', '→', row);
    h('strong', '', change.after, row);
  }
  return list;
}
