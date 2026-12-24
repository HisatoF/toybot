/**
 * 勝って手に入れた物の段（結果の札の中、ADR-299）: コイン・拾ったパーツ・リーグの品を、文字の一行でなく絵の札で見せる。
 * パーツと車体は、その場で付けられる。リーグ優勝の場面（league-win.ts）も同じ札を使う。
 */
import type { Build, Paint } from '@toybot/types';
import { GAME_DATA, SHOP } from '@toybot/data';
import { equipLoot, equipPlain, wearing, type Loot } from '@toybot/economy';
import { stats } from '@toybot/engine';
import { SIDE } from '@toybot/render';
import { chassisName, itemName, partName, quirkText, t, type UiKey } from './i18n';
import { chassisKind, partIcon, partKind } from './part-icons';
import { makerOf, portrait } from './menu-panels';
import { deviceWithoutPlaceChip, withPlaceChip } from './tactics-needs';
import { h } from './dom';

type ArmSlot = 'main' | 'sub' | 'device';
const SLOT_LABEL: Record<ArmSlot, UiKey> = { main: 'slotMain', sub: 'slotSub', device: 'slotDevice' };
const isArm = (slot: string): slot is ArmSlot => slot in SLOT_LABEL;

/** 試合の決着で増えた物 */
export interface Gain {
  coins: number;
  drop: Loot | null;
  /** 勝ち抜き・星の節目の品（品の鍵） */
  rewards: string[];
}
/** 今の自分のマシンと、付けたときの保存 */
export interface Wearer {
  build: () => Build;
  equip: (patch: Partial<Build>) => void;
}

/** 見た目の品（色・模様・エンブレム）を塗ったときの差分 */
function lookPatch(slot: string, k: string): Partial<Paint> | undefined {
  if (slot === 'col') return { c1: SHOP.looks?.[`col.${k}`]?.color };
  if (slot === 'pat' || slot === 'em') return { [slot]: k };
  return undefined;
}

/** 品の立体の絵（主武器は砲塔と砲身、サブ・装置は背負い物、車体はその機体、色や模様は塗った自分のマシン）。作れなければ線の絵 */
export function goodsPicture(key: string, me: Build): HTMLElement {
  const [slot, k] = key.split('.');
  const box = h('span', 'gapic');
  const chassis = slot === 'chassis' ? GAME_DATA.chassis[k] : undefined;
  const look = lookPatch(slot, k);
  if (look) box.append(portrait({ ...me, paint: { ...me.paint, ...look } } as Build, 0, 'gaimg', 240));
  else if (chassis) {
    box.append(portrait({ ...me, ...chassis } as Build, 0, 'gaimg', 240));
    if (!box.querySelector('img')) box.innerHTML = partIcon(chassisKind(chassis, GAME_DATA.parts), 48);
  } else if (isArm(slot)) {
    const maker = makerOf(240);
    if (maker) {
      const img = document.createElement('img');
      img.alt = '';
      img.src =
        slot === 'main' ? maker.drawMain({ ...me, main: k }, GAME_DATA.frames[me.frame].r, SIDE[0]) : maker.drawPack(k);
      box.append(img);
    } else box.innerHTML = partIcon(partKind(slot, GAME_DATA.parts[slot][k]), 48);
  }
  return box;
}

/** その品を付けたときの差分。付ける物でなければ undefined */
function patchOf(key: string, me: Build): Partial<Build> | undefined {
  const [slot, k] = key.split('.');
  if (isArm(slot)) return equipPlain(me, slot, k);
  const c = slot === 'chassis' ? GAME_DATA.chassis[k] : undefined;
  return c && { frame: c.frame, legs: c.legs, defense: c.defense };
}

/** 今そこに付いている物の名前（入れ替わる物を、押す前に知らせる） */
function wornName(slot: string, me: Build): string {
  if (isArm(slot)) {
    const k = me[slot];
    return k === 'none' ? '' : partName(k, GAME_DATA.parts[slot][k].name);
  }
  const c = Object.entries(GAME_DATA.chassis).find(
    ([, x]) => x.frame === me.frame && x.legs === me.legs && x.defense === me.defense,
  );
  return c ? chassisName(c[0], c[1].name) : '';
}

/** 1 つの品の札: 絵・種類・名前・オプションと「付ける」 */
export function goodsCard(key: string, lead: string, wearer?: Wearer, loot?: Loot): HTMLElement {
  const [slot] = key.split('.');
  const me = wearer?.build();
  const card = h('div', 'gacard');
  if (me) card.append(goodsPicture(key, me));
  const text = h('div', 'gatext', '', card);
  h('small', '', isArm(slot) ? `${lead} · ${t(SLOT_LABEL[slot])}` : lead, text);
  h('b', '', itemName(key), text);
  if (loot?.opts.length) {
    const tags = h('span', 'gatags', '', text);
    for (const q of loot.opts) {
      const [name, effect] = quirkText(q);
      h('span', 'ptag quirk', name, tags);
      h('small', '', effect, tags);
    }
  }
  const patch = me && (loot ? equipLoot(me, loot) : patchOf(key, me));
  if (!wearer || !me || !patch) return card;
  const act = h('div', 'gaact', '', card);
  const btn = h('button', 'gaequip', t('equip'), act);
  btn.type = 'button';
  const note = h('small', '', '', act);
  const done = () => {
    btn.textContent = t('gainWorn');
    btn.disabled = true;
    note.textContent = '';
    // 装置は、作戦に置く札がないと働かない（ADR-212）。その場で札も足せるようにする
    const b = wearer.build();
    if (slot !== 'device' || !deviceWithoutPlaceChip(GAME_DATA, b.device, b.chips)) return;
    note.textContent = t('gainPlace');
    const chips = withPlaceChip(GAME_DATA, b.device, b.chips);
    if (!chips) return;
    btn.textContent = t('gainPlaceAdd');
    btn.disabled = false;
    btn.onclick = () => {
      wearer.equip({ chips });
      btn.textContent = t('gainWorn');
      btn.disabled = true;
      note.textContent = '';
    };
  };
  if (
    loot
      ? wearing(me, loot)
      : Object.entries(patch).every(([k, v]) => k === 'opts' || k === 'ench' || me[k as keyof Build] === v)
  )
    done();
  else if (!stats(GAME_DATA, { ...me, ...patch }).valid) {
    btn.disabled = true;
    note.textContent = t('overWShort');
  } else {
    const worn = wornName(slot, me);
    if (worn) note.textContent = t('gainSwap').replace('{0}', worn);
    btn.onclick = () => {
      wearer.equip(loot ? equipLoot(wearer.build(), loot) : patchOf(key, wearer.build())!);
      done();
    };
  }
  return card;
}

/** コインと品を横に並べた段。増えた物がなければ null */
export function gainBox(gain: Gain, wearer?: Wearer): HTMLElement | null {
  if (!gain.coins && !gain.drop && !gain.rewards.length) return null;
  const box = h('div', 'rgain');
  if (gain.coins) {
    const coins = h('div', 'gacoins', '', box);
    coins.append(h('i', 'coin'), h('b', '', `+${gain.coins}`), h('small', '', t('coins')));
  }
  if (gain.drop) box.append(goodsCard(`${gain.drop.slot}.${gain.drop.part}`, t('gainFound'), wearer, gain.drop));
  for (const key of gain.rewards) box.append(goodsCard(key, t('gainPrize'), wearer));
  return box;
}
