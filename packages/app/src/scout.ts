/**
 * 相手の下見の札: 次の相手の姿・型の一言・得意な距離・装備・数値・使える行動を1枚に出す。
 * 相手に合わせて組む手がかり（見れば分かる物だけを出す。強さの見立てなどのマスクデータは使わない）。
 * 対戦の画面の下の帯と、ガレージの下の帯から開く。
 */
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { actionName, frameName, getLang, npcName, partName, t, type UiKey } from './i18n';
import { keyLabel } from './stat-icons';
import { portrait } from './menu-panels';
import { partIcon, partKind } from './part-icons';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** 得意な距離: 主武器の射程から（近接は密着） */
function rangeOf(b: Build): string {
  const m = GAME_DATA.parts.main[b.main];
  if (m?.melee) return t('scoutMelee');
  const r = m?.range ?? 0;
  return t(r <= 230 ? 'scoutNear' : r <= 340 ? 'scoutMid' : 'scoutFar');
}

export function scoutCard(opp: Build, close: () => void): HTMLElement {
  const { parts, frames, actions } = GAME_DATA;
  const s = stats(GAME_DATA, opp);
  const box = h('div', 'scout');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', t('scoutBtn'));

  const head = h('div', 'schead');
  const nm = h('div', 'scname');
  nm.append(h('b', '', npcName(opp.name)), h('span', '', frameName(opp.frame, frames[opp.frame].name)));
  // 型の一言は日本語のデータだけ（英語では出さない）
  if (opp.tip && getLang() !== 'en') nm.append(h('em', '', opp.tip));
  const x = h('button', 'sclose', '×') as HTMLButtonElement;
  x.title = x.ariaLabel = t('close');
  x.onclick = close;
  head.append(portrait(opp, 1, 'scpic', 240), nm, x);
  box.append(head);

  const nums = h('div', 'scnums');
  for (const [k, v] of [
    ['hp', String(s.hp)],
    ['armorS', String(s.armor)],
    ['spd', String(s.spd)],
    ['scoutRange', rangeOf(opp)],
  ] as [UiKey, string][]) {
    const n = h('div', 'scnum');
    const lab = h('span', '');
    lab.append(keyLabel(k === 'scoutRange' ? 'rangeK' : k, t(k), false, 13));
    n.append(lab, h('b', '', v));
    nums.append(n);
  }
  box.append(nums);

  box.append(h('div', 'group', t('scoutGear')));
  const gear = h('div', 'scgear');
  for (const slot of ['main', 'sub', 'device', 'legs', 'defense'] as const) {
    const key = opp[slot];
    const p = parts[slot][key];
    if (!p || key === 'none') continue;
    const row = h('div', 'scpart');
    const ic = h('span', 'picon');
    ic.innerHTML = partIcon(partKind(slot, p), 20);
    row.append(ic, h('span', '', partName(key, p.name)));
    gear.append(row);
  }
  box.append(gear);

  if (s.acts.length) {
    const acts = h('div', 'scacts');
    for (const a of s.acts) acts.append(h('span', 'pill', actionName(a, actions[a]?.name ?? a)));
    box.append(acts);
  }
  return box;
}
