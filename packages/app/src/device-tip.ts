import { GAME_DATA } from '@toybot/data';
import type { Build, ChipSet } from '@toybot/types';
import { h } from './dom';
import { t } from './i18n';
import { deviceWithoutPlaceChip, withPlaceChip } from './tactics-needs';

/** 武装で付けた直後にも、作戦の見本で設置が外れたときにも同じ案内を出す。 */
export function deviceTip(b: Build, change: (chips: ChipSet) => void): HTMLElement[] {
  if (!deviceWithoutPlaceChip(GAME_DATA, b.device, b.chips)) return [];
  const next = withPlaceChip(GAME_DATA, b.device, b.chips);
  const tip = h('div', 'readtry device-tip');
  tip.append(h('b', '', t(next ? 'deviceChipTry' : 'deviceChipFull')));
  if (next) {
    const add = h('button', 'buy', t('deviceChipAdd'));
    add.onclick = () => change(next);
    tip.append(add);
  }
  return [tip];
}
