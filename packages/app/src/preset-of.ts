import { PRESETS, presetChips } from '@toybot/data';
import type { ChipSet } from '@toybot/types';

const same = (a: ChipSet, b: ChipSet) => JSON.stringify(a) === JSON.stringify(b);
/** 今のチップと同じ中身の見本（なければ自分で組んだ作戦） */
export const presetOf = (c: ChipSet) =>
  PRESETS.find((p) => {
    const pc = presetChips(p);
    return pc && same(pc, c);
  });
