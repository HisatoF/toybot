/**
 * 星のリーグの表の部品（star-board.ts と star-promo.ts が使う）: 節目と昇格戦の品の絵と名前、負けの印。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { RoadStep, StarView } from './star-view';
import { itemName, t } from './i18n';
import { h } from './dom';
import { chassisKind, partIcon, partKind } from './part-icons';

export const npcOf = (name: string): Build | undefined => NPCS.find((x) => x.name === name);

/** 直前に負けた相手の印（続けて負けていれば、その数） */
export function lostTag(v: StarView, name: string): HTMLElement[] {
  if (v.lost?.name !== name) return [];
  const { run } = v.lost;
  return [h('span', 'stlost', run > 1 ? t('stLostRun').replace('{0}', String(run)) : t('stLost'))];
}

/** かけら（宝石）と固定シール（錠）の絵 */
const GOODS = {
  shards: '<path d="M12 3l6 7-6 11-6-11z"/><path d="M6 10h12M12 3l-2 7 2 11 2-11z"/>',
  locks: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};

/** 節目の品の絵と名前。items は店の鍵 */
export function goods(s: RoadStep, items: readonly string[]): { icon: string; label: string } {
  const [key] = items;
  if (key) {
    const [slot, k] = key.split('.') as ['main' | 'sub' | 'device' | 'chassis', string];
    const c = slot === 'chassis' ? GAME_DATA.chassis[k] : undefined;
    const icon = c
      ? partIcon(chassisKind(c, GAME_DATA.parts), 24)
      : partIcon(partKind(slot, GAME_DATA.parts[slot as 'main'][k]), 24);
    return { icon, label: items.map(itemName).join('・') };
  }
  const kind = s.shards ? 'shards' : 'locks';
  return {
    icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${GOODS[kind]}</svg>`,
    label: `${t(kind === 'shards' ? 'stShard' : 'stLock')} ×${s[kind] ?? 0}`,
  };
}
