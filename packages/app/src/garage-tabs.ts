/** 整備・店の棚・結果の近道で、分類ごとに同じ絵を使う。 */
import { h } from './dom';
import { t, type UiKey } from './i18n';
import { iconSvg } from './ui-icons';

export const GARAGE_TABS = ['chassis', 'arms', 'chips', 'paint'] as const;
export type Tab = (typeof GARAGE_TABS)[number];
export const TAB_LABEL: Record<Tab, UiKey> = {
  chassis: 'tabChassis',
  arms: 'tabArms',
  chips: 'tabChips',
  paint: 'tabPaint',
};

const TAB_ICON: Record<Tab, string> = {
  chassis: `<g stroke="var(--ink)">
    <path fill="var(--paper)" d="M5 12 7 6h7l4 6z"/>
    <path fill="var(--a)" d="M2 10h13l5 1.5 2 2v4H2z"/>
    <circle cx="6.5" cy="17" r="3" fill="var(--paper)"/>
    <circle cx="17" cy="17" r="3" fill="var(--paper)"/>
    <path d="M10.5 6v4"/>
  </g>`,
  arms: `<g transform="rotate(-40 12 12)" stroke="var(--ink)">
    <path fill="var(--b)" d="M6 10 3 5q5 0 8 4v6q-3 4-8 4l3-5z"/>
    <path fill="var(--paper)" d="M6 9q10-4 16 3-6 7-16 3Z"/>
    <path fill="var(--b)" d="M16 8.5q3 .6 6 3.5-3 2.9-6 3.5Z"/>
    <path d="M2.5 12h.3" stroke-width="2.5"/>
  </g>`,
  chips: `<g stroke="var(--ink)">
    <path d="M9 2v20m6 0V2M2 9h20m0 6H2" stroke-width="2.4"/>
    <rect x="4.5" y="4.5" width="15" height="15" rx="3" fill="var(--read)"/>
    <path fill="var(--paper)" d="m12 8 4 4-4 4-4-4z" stroke-width="1.6"/>
  </g>`,
  paint: `<g stroke="var(--ink)">
    <path fill="var(--trait)" d="M2 21c3-2 1-6 5-8 4-2 7 2 5 5-2 4-6 3-10 3Z"/>
    <path fill="var(--b)" d="M8 12 18 3c2-2 5 1 3 3l-9 10Z"/>
    <path fill="var(--paper)" d="m8 12 3-2.7 3.7 3.7-2.7 3Z"/>
  </g>`,
};
export const tabIcon = (k: Tab, size = 20) => iconSvg(TAB_ICON[k], size);

/** 店のチップとガレージの作戦は同じ分類。表示名はそれぞれの画面に合わせる。 */
export function categoryButton(icon: Tab, label: UiKey, selected: boolean, index: number, press: () => void) {
  const b = h('button', selected ? 'on' : '');
  b.innerHTML = tabIcon(icon);
  b.append(h('span', '', t(label)));
  b.title = `${t(label)} (${index + 1})`;
  b.setAttribute('aria-pressed', String(selected));
  b.setAttribute('aria-keyshortcuts', String(index + 1));
  b.onclick = press;
  return b;
}

export function garageTabs(cur: Tab, onTab: (k: Tab) => void, notice?: Tab): HTMLButtonElement[] {
  return GARAGE_TABS.map((k, n) => {
    const b = categoryButton(k, TAB_LABEL[k], k === cur, n, () => onTab(k));
    // 付けられる物が残っているタブに点を付ける
    if (k === notice) {
      b.append(h('i', 'tabdot'));
      b.title += ` · ${t('spIdle')}`;
    }
    return b;
  });
}
