/** 整備画面の見出しと、結果から同じ場所を開くボタンで共用する。 */
import type { UiKey } from './i18n';

export type Tab = 'chassis' | 'arms' | 'chips' | 'paint';
export const TAB_LABEL: Record<Tab, UiKey> = {
  chassis: 'tabChassis',
  arms: 'tabArms',
  chips: 'tabChips',
  paint: 'tabPaint',
};
/** タブの絵（線の絵。文字より先に目に入る、ADR-102 の 1）。車体・作戦・塗りは Lucide（car・cpu・brush）、武装は手描き */
const TAB_ICON: Record<Tab, string> = {
  chassis:
    '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  arms: '<path d="M4 15h9l2-3h5v-2h-5l-2-3H4z"/><path d="M7 15v3"/>',
  chips:
    '<path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  paint:
    '<path d="m11 10 3 3"/><path d="M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z"/><path d="M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031"/>',
};
export const tabIcon = (k: Tab) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_ICON[k]}</svg>`;
