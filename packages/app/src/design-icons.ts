/**
 * デザインの見本ページの「パーツの絵」。本番の partKind・partIcon で、data のパーツ全部の絵を並べる
 * （パーツを足せばここにも並ぶ。異なるパーツが同じ絵を使わないことを目で見る、ADR-182）。
 */
import { GAME_DATA } from '@toybot/data';
import { partIcon, partKind } from './part-icons';

const SLOT_NAME: Record<string, string> = {
  main: '主武器',
  sub: 'サブ武器',
  device: '装置',
  legs: '足回り',
  defense: '防御',
};
const box = document.getElementById('dsIcons');
if (box)
  for (const [slot, parts] of Object.entries(GAME_DATA.parts)) {
    const row = document.createElement('div');
    row.className = 'ds-icon-row';
    const h = document.createElement('b');
    h.textContent = SLOT_NAME[slot] ?? slot;
    row.append(h);
    for (const [k, p] of Object.entries(parts)) {
      if (k === 'none') continue;
      const f = document.createElement('figure');
      f.className = 'ds-icon';
      f.title = `${slot}.${k}（${partKind(slot, p)}）`;
      f.innerHTML = partIcon(partKind(slot, p), 32);
      const cap = document.createElement('figcaption');
      cap.textContent = p.name;
      f.append(cap);
      row.append(f);
    }
    box.append(row);
  }
