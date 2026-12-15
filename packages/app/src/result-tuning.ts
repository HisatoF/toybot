/** 試合で観測できた事実から、ガレージの該当箇所へ移る。装備や作戦は変更しない。 */
import type { Role } from '@toybot/types';
import { h } from './dom';
import { TAB_LABEL, tabIcon } from './garage-tabs';
import { t } from './i18n';
import { percent, type ReviewView } from './review';

export type EditTarget = { tab: 'chassis' | 'arms' } | { tab: 'chips'; role: Role; n: number };

interface Finding {
  caption: string;
  text: string;
  target: EditTarget;
}

export function findings(v: ReviewView): Finding[] {
  const list: Finding[] = [];
  const top = v.hurt[0];
  if (top)
    list.push({
      caption: t('rvDamageShare').replace('{0}', percent(top.share)),
      text: top.name,
      target: { tab: 'chassis' },
    });
  // 撃った数と試合時間は分母が違う。外れの最多、次に撃てない時間を取り上げる。
  const block = v.stop?.find((s) => s.kind === 'miss') ?? v.stop?.find((s) => s.kind === 'idle');
  if (block)
    list.push({
      caption: t(block.kind === 'idle' ? 'rvTimeShare' : 'rvShotShare').replace('{0}', percent(block.share)),
      text: block.name,
      target: { tab: 'arms' },
    });
  const chip = v.chips.find((c) => c.share === 0) ?? v.chips.reduce((a, b) => (b.share > a.share ? b : a), v.chips[0]);
  if (chip)
    list.push({
      caption:
        chip.share === 0
          ? chip.reason
            ? t('chipIdle') + ' · ' + chip.reason.short
            : t('rvUnused')
          : t('rvActive').replace('{0}', percent(chip.share)),
      text: chip.text,
      target: { tab: 'chips', role: chip.key, n: chip.n },
    });
  return list;
}

export function tuningNotes(v: ReviewView, edit: (target: EditTarget) => void) {
  const facts = findings(v);
  if (!facts.length) return null;
  const aside = h('aside', 'rtune');
  h('h3', '', t('rvTune'), aside);
  for (const fact of facts) {
    const btn = h('button', 'rtune-link', '', aside);
    btn.type = 'button';
    const tab = h('span', 'rtune-tab', '', btn);
    tab.innerHTML = tabIcon(fact.target.tab);
    tab.append(t(TAB_LABEL[fact.target.tab]));
    h('small', '', fact.caption, btn);
    h('b', '', fact.text, btn);
    btn.onclick = () => edit(fact.target);
  }
  return aside;
}
