/** 実際の画面と同じ関数で描く。データや機能を足したときは見本にも並ぶ。 */
import { GAME_DATA } from '@toybot/data';
import { h } from './dom';
import { FUNCTION_ICONS, functionIcon, type FunctionIcon } from './function-icons';
import { GARAGE_TABS, garageTabs, TAB_LABEL, tabIcon, type Tab } from './garage-tabs';
import { t } from './i18n';
import { DEST_LABEL, navIcon, type Dest } from './nav';
import { chassisKind, partIcon, partKind } from './part-icons';

const SLOT_NAME: Record<string, string> = {
  main: '主武器',
  sub: 'サブ武器',
  device: '装置',
  legs: '足回り',
  defense: '防御',
};
const ACTION: Record<FunctionIcon, string> = {
  settings: '設定',
  tips: 'ヒント',
  close: '閉じる',
  swap: '切替',
  rename: '名前',
  delete: '削除',
  add: '追加',
  win: '勝利',
  finish: '決着',
  draw: '引き分け',
  replay: 'リプレイ',
  next: '次へ',
  again: 'もう一度',
  retry: '再挑戦',
  fix: '付けて再戦',
};
function row(box: HTMLElement, title: string) {
  const line = h('div', 'ds-icon-row', '', box);
  h('b', '', title, line);
  return (label: string, svg: string, key = label) => {
    const figure = h('figure', 'ds-icon', '', line);
    figure.title = key;
    figure.innerHTML = svg;
    h('figcaption', '', label, figure);
  };
}

const tabs = document.getElementById('dsGarageTabs');
function showTab(tab: Tab) {
  tabs?.replaceChildren(...garageTabs(tab, showTab));
}
showTab('chassis');

const box = document.getElementById('dsIcons');
if (box) {
  const dest = row(box, '行き先');
  for (const k of Object.keys(DEST_LABEL) as Dest[]) dest(t(DEST_LABEL[k]), navIcon(k, 32));
  dest(t('freeFight'), navIcon('free', 32));
  dest(t('predictCard'), navIcon('predict', 32));
  dest('戻る', navIcon('back', 32));
  const tab = row(box, '分類');
  for (const k of GARAGE_TABS) tab(t(TAB_LABEL[k]), tabIcon(k));
  const action = row(box, '操作・結果');
  for (const k of FUNCTION_ICONS) action(ACTION[k], functionIcon(k));
  const body = row(box, '車体');
  for (const [k, c] of Object.entries(GAME_DATA.chassis))
    body(c.name, partIcon(chassisKind(c, GAME_DATA.parts), 32), `chassis.${k}`);
  for (const [slot, parts] of Object.entries(GAME_DATA.parts)) {
    const part = row(box, SLOT_NAME[slot] ?? slot);
    for (const [k, p] of Object.entries(parts)) {
      if (k === 'none') continue;
      const kind = partKind(slot, p);
      part(p.name, partIcon(kind, 32), `${slot}.${k}（${kind}）`);
    }
  }
}
