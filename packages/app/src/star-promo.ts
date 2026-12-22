/**
 * 昇格戦の札（ADR-297）。相手は 1 人なので、比べる代わりに「どんな相手か」と「勝つと何が変わるか」を見せる。
 * 左に大きな絵、中に数字と装備、右に勝つともらえる品と次のリーグの顔ぶれ。作戦（チップ）は見せない。
 */
import { GAME_DATA, LEAGUES } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { StarView } from './star-view';
import { portrait } from './menu-panels';
import { chassisDesc, leagueName, npcName, partDesc, partName, t, type UiKey } from './i18n';
import { h } from './dom';
import { rangeOf } from './range-word';
import { partIcon, partKind } from './part-icons';
import { sizeTag } from './size-tag';
import { keyLabel } from './stat-icons';
import { goods, lostTag, npcOf } from './star-goods';

const SLOTS = ['main', 'sub', 'device', 'legs', 'defense'] as const;

/** 品の説明（パーツ・車体のデータの文） */
function describe(key: string): string {
  const [slot, k] = key.split('.');
  if (slot === 'chassis') return chassisDesc(k, GAME_DATA.chassis[k]?.d);
  return partDesc(k, GAME_DATA.parts[slot as 'main' | 'sub' | 'device'][k]?.d);
}

/** 中の列: 名前・数字 4 つ・装備 */
function rivalSide(v: StarView): HTMLElement {
  const box = h('div', 'sprival');
  const opp = npcOf(v.promo);
  const title = h('div', 'stname');
  title.append(h('b', '', npcName(v.promo)), ...(opp ? [sizeTag(opp.frame)] : []));
  box.append(title);
  if (!opp) return box;
  const s = stats(GAME_DATA, opp);
  const nums = h('div', 'spnums');
  for (const [icon, label, value] of [
    ['hp', 'hp', String(s.hp)],
    ['armorS', 'armorS', String(s.armor)],
    ['spd', 'spd', String(s.spd)],
    ['rangeK', 'scoutRange', rangeOf(opp)],
  ] as [string, UiKey, string][]) {
    const n = h('div', 'spnum');
    const lab = h('span', '');
    lab.append(keyLabel(icon, t(label), false, 14));
    n.append(lab, h('b', '', value));
    nums.append(n);
  }
  const gear = h('div', 'spgear');
  for (const slot of SLOTS) {
    const p = GAME_DATA.parts[slot][opp[slot]];
    if (!p || opp[slot] === 'none') continue;
    const row = h('div', 'stgear');
    row.innerHTML = partIcon(partKind(slot, p), 24);
    row.append(h('span', '', partName(opp[slot], p.name)));
    gear.append(row);
  }
  box.append(nums, gear);
  return box;
}

/** 右の列: 勝つともらえる品と、次のリーグの最初の相手たち */
function winSide(v: StarView): HTMLElement {
  const box = h('div', 'spwin');
  box.append(h('span', 'sphead', t('stWin')));
  if (v.prize.length) {
    const g = goods({ at: v.need }, v.prize);
    const pic = h('span', 'sppic');
    pic.innerHTML = g.icon;
    const text = h('div', 'sptext');
    text.append(h('b', '', g.label), h('small', '', describe(v.prize[0])));
    const prize = h('div', 'spprize');
    prize.append(pic, text);
    box.append(prize);
  }
  const next = LEAGUES[LEAGUES.indexOf(v.league) + 1];
  const to = h('div', 'spnext');
  if (next) {
    const faces = h('div', 'spfaces');
    for (const n of next.npcs.slice(0, 4)) faces.append(portrait(npcOf(n), 1, 'spface', 160));
    to.append(h('small', '', t('stNextLeague')), h('b', '', leagueName(next.key, next.name)), faces);
  } else to.append(h('b', '', t('stAllLeagues')));
  box.append(to);
  return box;
}

export function promoCard(v: StarView): HTMLElement {
  const box = h('div', 'stc on stpromo');
  box.append(portrait(npcOf(v.promo), 1, 'stpic', 480), rivalSide(v), winSide(v), ...lostTag(v, v.promo));
  return box;
}
