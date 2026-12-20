import { GAME_DATA } from '@toybot/data';
import type { Contribution } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { partName, t } from './i18n';

type Source = keyof Contribution['dealt'];
export interface ContributionView {
  sources: { name: string; value?: number; note?: string; share: number }[];
  effects: { name: string; value: string; note?: string }[];
}

/** 表の整数合計に合うよう、小数部分の大きい順に端数を配る。 */
function rounded(damage: number[], total: number) {
  const points = damage.map(Math.floor);
  const order = damage.map((d, i) => ({ i, rest: d - points[i] })).sort((a, b) => b.rest - a.rest);
  const left = Math.round(total) - points.reduce((a, b) => a + b, 0);
  for (const { i } of order.slice(0, Math.max(0, left))) points[i]++;
  return points;
}

/** 構え・装甲で止めた量と、すでに命中に含まれる読みの上乗せは武器の合計に足さない。 */
export function contributionView(me: Build, c: Contribution, total: number): ContributionView {
  const { parts } = GAME_DATA;
  const keys: Source[] = ['main', 'sub', 'device', 'legs', 'other'];
  const slots = keys.filter((k) => c.dealt[k] > 0 || (k !== 'other' && k !== 'legs' && me[k] !== 'none'));
  const values = rounded(
    slots.map((k) => c.dealt[k]),
    total,
  );
  const sources = slots.map((k, i) => {
    const name = k === 'other' ? t('rvOther') : partName(me[k], parts[k][me[k]].name);
    const share = total > 0 ? c.dealt[k] / total : 0;
    if (k !== 'device') return { name, share, value: values[i] };
    const note = t('rvPlaced').replace('{n}', String(c.placed));
    if (!parts.device[me.device].dmg && !c.deviceHits && !c.dealt.device) return { name, share, note };
    return {
      name,
      share,
      value: values[i],
      note: note + ' · ' + t('rvDeviceHits').replace('{n}', String(c.deviceHits)),
    };
  });
  const effects: ContributionView['effects'] = [];
  if (c.guarded || parts.defense[me.defense].act === 'guard' || parts.defense[me.defense].tilt)
    effects.push({ name: t('rvGuarded'), value: String(Math.round(c.guarded)) });
  if (c.armored) effects.push({ name: t('rvArmored'), value: String(Math.round(c.armored)) });
  if (c.enemyArmor)
    effects.push({
      name: t('rvEnemyArmor'),
      value: String(Math.round(c.enemyArmor)),
      note: t('rvMainCut').replace('{n}', String(Math.round(c.enemyMainArmor))),
    });
  if (c.readBonus)
    effects.push({ name: t('rvReadBonus'), value: '+' + Math.round(c.readBonus), note: t('rvReadCompare') });
  return { sources, effects };
}
