/**
 * ガレージの「車体」「武装」タブの一覧（ADR-102: 文字より絵と数字、選ぶ前に結果が見える）。
 *
 * - 札は 絵・名前・数値（このマシンに付けたときの値）・重量と出力。説明は選んでいる札だけ
 * - 武装は差し込み口（主武器・サブ・装置）を上で選び、一覧はその口の物だけにする（長い一覧を読ませない）
 * - 付けると出力オーバーになる札には、その場で理由の札を出す
 * - まだ並んでいない物は「これから並ぶ」にたたむ（触れると数値の増減は見える）
 */
import type { Build, Slot } from '@toybot/types';
import { GAME_DATA, LEAGUES } from '@toybot/data';
import { comboOf, stats, type MachineStats } from '@toybot/engine';
import { equipLoot, equipPlain, wearing } from '@toybot/economy';
import type { ShopAccess } from './shop-access';
import { addedQuirks, enchantRows, enchOutput, enchTag, lockBadge, shardBadge } from './enchant-ui';
import { partIcon, partKind } from './part-icons';
import {
  actionName,
  chassisName,
  comboName,
  descText,
  frameName,
  leagueName,
  partName,
  quirkText,
  t,
  type UiKey,
} from './i18n';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export interface PickerHost {
  readonly build: Build;
  readonly shop: ShopAccess;
  set(patch: Partial<Build>): void;
  render(): void;
  preview(patch: Partial<Build> | null): void;
}

type ArmSlot = 'main' | 'sub' | 'device';
const ARMS: [ArmSlot, UiKey][] = [
  ['main', 'slotMain'],
  ['sub', 'slotSub'],
  ['device', 'slotDevice'],
];

/** 札に並べる数値1つ: 見出し・表示・比べる値・高いほど良いなら 1（低いほど良いなら -1） */
type Stat = [UiKey, string, number?, (1 | -1)?];
const r1 = (x: number) => (Math.round(x * 10) / 10).toString();

/** 「これから並ぶ」を開いたままにするか（描き直しても閉じない） */
let laterOpen = false;

export class PartPicker {
  /** 武装タブで選んでいる差し込み口 */
  slot: ArmSlot = 'main';
  /** 買うかどうか選んでいる品物 */
  forSale: string | null = null;

  constructor(private g: PickerHost) {}

  /** 武装タブの差し込み口を1つ前・後ろへ（パッドの LT・RT 用に残しておく） */
  cycleSlot(d: 1 | -1): void {
    const i = ARMS.findIndex(([s]) => s === this.slot);
    this.slot = ARMS[(i + d + ARMS.length) % ARMS.length][0];
  }

  chassis(cur: string | undefined): HTMLElement[] {
    const b = this.g.build;
    const base = stats(GAME_DATA, b);
    const out: HTMLElement[] = [];
    const later: HTMLElement[] = [];
    for (const z of ['S', 'M', 'L'] as const) {
      const group: HTMLElement[] = [];
      for (const [k, c] of Object.entries(GAME_DATA.chassis)) {
        if (c.frame !== z) continue;
        const patch = { frame: c.frame, legs: c.legs, defense: c.defense };
        const s = stats(GAME_DATA, { ...b, ...patch });
        const lg = GAME_DATA.parts.legs[c.legs],
          df = GAME_DATA.parts.defense[c.defense];
        const acts = [lg.act, df.act]
          .filter((a): a is string => !!a)
          .map((a) => actionName(a, GAME_DATA.actions[a]?.name ?? a));
        const on = k === cur;
        const card = this.card({
          on,
          icon: partKind('legs', lg),
          title: chassisName(k, c.name),
          nums: this.compare(
            [
              ['hp', String(s.hp), s.hp, 1],
              ['spd', String(s.spd), s.spd, 1],
            ],
            [
              ['hp', '', base.hp, 1],
              ['spd', '', base.spd, 1],
            ],
          ),
          cost: [
            ['wcapK', String(s.wcap)],
            ['ocapK', String(s.ocap)],
          ],
          lines: [on ? descText(c.d) : '', acts.length ? `${t('acts')}: ${acts.join('・')}` : ''],
          warn: on ? null : this.warnOf(s),
        });
        const els = this.shopCard(card, `chassis.${k}`, patch);
        (this.isLater(`chassis.${k}`) ? later : group).push(...els);
      }
      if (group.length) out.push(h('div', 'group', frameName(z, GAME_DATA.frames[z].name)), ...group);
    }
    return [...out, ...this.later(later)];
  }

  arms(): HTMLElement[] {
    const b = this.g.build;
    const cur = stats(GAME_DATA, b);
    // 差し込み口の札: 今付けている物を絵と名前で見せ、押すとその口の一覧に切り替える
    const slots = h('div', 'slots');
    for (const [slot, label] of ARMS) {
      const key = b[slot];
      const p = GAME_DATA.parts[slot][key];
      const btn = h('button', 'slot' + (slot === this.slot ? ' on' : '')) as HTMLButtonElement;
      const ic = h('span', 'picon');
      ic.innerHTML = partIcon(partKind(slot, p), 20);
      const tx = h('span', 'stx');
      tx.append(h('small', '', t(label)), h('b', '', key === 'none' ? t('none') : partName(key, p.name)));
      btn.append(ic, tx);
      btn.onclick = () => {
        if (this.slot === slot) return;
        this.slot = slot;
        this.forSale = null;
        this.g.render();
      };
      slots.append(btn);
    }
    const out: HTMLElement[] = [slots];
    const later: HTMLElement[] = [];
    const slot = this.slot;
    const curNums = b[slot] === 'none' ? [] : this.armNums(slot, cur.p[slot]);
    const plain = !b.opts?.[slot]?.length;
    for (const [k, part] of Object.entries(GAME_DATA.parts[slot])) {
      const on = plain && b[slot] === k;
      const patch = equipPlain(b, slot, k);
      const s = on ? cur : stats(GAME_DATA, { ...b, ...patch });
      const p = s.p[slot];
      const lines = [on ? descText(part.d) : ''];
      if (part.act) lines.push(`${t('acts')}: ${actionName(part.act, GAME_DATA.actions[part.act]?.name ?? part.act)}`);
      const card = this.card({
        on,
        icon: partKind(slot, part),
        title: k === 'none' ? t('none') : partName(k, part.name),
        nums: k === 'none' ? [] : this.compare(this.armNums(slot, p), curNums),
        cost:
          k === 'none'
            ? []
            : [
                ['weight', String(part.w)],
                ['output', String(part.o)],
              ],
        lines,
        fit: part.fit ? { text: `${part.fit}${t('fit')}`, hit: part.fit === b.frame } : undefined,
        warn: on ? null : this.warnOf(s),
      });
      const els = this.shopCard(card, `${slot}.${k}`, patch);
      (this.isLater(`${slot}.${k}`) ? later : out).push(...els);
    }
    return [...out, ...this.lootCards(slot, curNums), ...this.later(later)];
  }

  /** 拾った癖付きのパーツ（ADR-119・120）。癖の説明と、化ける組が揃っていれば組の名前を出す */
  private lootCards(slot: ArmSlot, curNums: Stat[]): HTMLElement[] {
    const b = this.g.build;
    const mine = this.g.shop.loot().filter((l) => l.slot === slot);
    if (!mine.length) return [];
    const head = h('div', 'group', t('lootGroup'));
    head.append(shardBadge(this.g.shop.shards()));
    if (this.g.shop.locks()) head.append(lockBadge(this.g.shop.locks()));
    const out: HTMLElement[] = [head];
    for (const l of [...mine].reverse()) {
      const part = GAME_DATA.parts[slot][l.part];
      const on = wearing(b, l);
      const patch = equipLoot(b, l);
      const s = stats(GAME_DATA, { ...b, ...patch });
      const combo = comboOf(GAME_DATA, [...l.opts, ...addedQuirks(l)]);
      const card = this.card({
        on,
        icon: partKind(slot, part),
        title: partName(l.part, part.name),
        nums: this.compare(this.armNums(slot, s.p[slot]), curNums),
        cost: [
          ['weight', String(part.w)],
          ['output', String(part.o + l.opts.reduce((n, q) => n + (GAME_DATA.quirks?.[q]?.o ?? 0), 0) + enchOutput(l))],
        ],
        lines: [...[...l.opts, ...addedQuirks(l)].map((q) => quirkText(q).join(': ')), combo ? t('comboEff') : ''],
        warn: on ? null : this.warnOf(s),
      });
      card.classList.add('loot');
      const top = card.querySelector('.top')!;
      for (const q of l.opts) top.append(h('span', 'ptag quirk', quirkText(q)[0]));
      for (const e of l.ench ?? []) top.append(enchTag(e));
      if (combo) top.append(h('span', 'ptag combo', `${t('comboTag')}${comboName(combo.name)}`));
      card.onmouseenter = card.onfocus = () => this.g.preview(patch);
      card.onmouseleave = card.onblur = () => this.g.preview(null);
      card.onclick = () => {
        this.forSale = null;
        this.g.set(patch);
      };
      out.push(card, ...enchantRows(this.g, l));
    }
    return out;
  }

  /** 武装の数値: 威力（1回の当たり×発数）・射程・間隔。このマシンの大きさに合わせた値 */
  private armNums(slot: Slot, p: MachineStats['p'][Slot]): Stat[] {
    const n = (p.sh?.n ?? 1) * (p.sh?.burst ?? 1);
    const out: Stat[] = [];
    if (p.dmg) out.push(['dmgK', n > 1 ? `${r1(p.dmg)}×${n}` : r1(p.dmg), p.dmg * n, 1]);
    if (p.range && slot !== 'device') out.push(['rangeK', String(Math.round(p.range)), p.range, 1]);
    if (p.cd) out.push(['cdK', `${r1(p.cd)}${t('sec')}`, p.cd, -1]);
    return out;
  }

  /** 今付けている物より良い数値は緑、悪い数値は赤にする（同じ見出しどうしで比べる） */
  private compare(nums: Stat[], base: Stat[]): Stat[] {
    return nums.map(([k, txt, v, good]) => {
      const b = base.find((x) => x[0] === k)?.[2];
      if (v === undefined || b === undefined || !good || Math.abs(v - b) < 1e-6) return [k, txt];
      return [k, txt, v, ((v > b ? 1 : -1) * good) as 1 | -1];
    });
  }

  /** 付けたらどうなるか（出力オーバーは出られない、重量オーバーは遅くなる） */
  private warnOf(s: MachineStats): string | null {
    return !s.valid ? t('overOShort') : s.overW ? t('overWShort') : null;
  }

  /** 「これから並ぶ」に入れる物（まだ並ばない物と、勝ち抜くともらえる物） */
  private isLater(key: string): boolean {
    const st = this.g.shop.state(key);
    return st === 'locked' || st === 'reward';
  }

  /** まだ並んでいない物をたたむ */
  private later(items: HTMLElement[]): HTMLElement[] {
    if (!items.length) return [];
    const box = h('details', 'later') as HTMLDetailsElement;
    box.open = laterOpen;
    box.ontoggle = () => (laterOpen = box.open);
    const sum = h('summary');
    sum.append(
      h('b', '', t('laterGroup')),
      h('span', 'count', String(items.filter((e) => e.tagName === 'BUTTON').length)),
    );
    box.append(sum, ...items);
    return [box];
  }

  private card(o: {
    on: boolean;
    icon: ReturnType<typeof partKind>;
    title: string;
    nums: Stat[];
    cost: Stat[];
    lines: string[];
    fit?: { text: string; hit: boolean };
    warn: string | null;
  }): HTMLButtonElement {
    const c = h('button', 'opt pcard' + (o.on ? ' on' : '')) as HTMLButtonElement;
    const ic = h('span', 'picon');
    ic.innerHTML = partIcon(o.icon);
    const body = h('span', 'pbody');
    const top = h('span', 'top');
    top.append(h('b', '', o.title));
    if (o.fit) top.append(h('span', 'fit' + (o.fit.hit ? ' hit' : ''), o.fit.text));
    body.append(top);
    if (o.nums.length || o.cost.length) {
      const row = h('span', 'pstats');
      for (const [k, v, , better] of o.nums) {
        const s = h('span', 'st' + (better === 1 ? ' up' : better === -1 ? ' down' : ''));
        s.append(h('i', '', t(k)), v);
        row.append(s);
      }
      const cost = h('span', 'pcost');
      for (const [k, v] of o.cost) {
        const s = h('span', 'st');
        s.append(h('i', '', t(k)), v);
        cost.append(s);
      }
      if (o.cost.length) row.append(cost);
      body.append(row);
    }
    if (o.warn) {
      c.classList.add('bad');
      body.append(h('small', 'pwarn', o.warn));
    }
    for (const l of o.lines) if (l) body.append(h('small', '', l));
    c.append(ic, body);
    return c;
  }

  /**
   * 品物の札に店の状態を足す。持っていれば付ける。並んでいれば値段を出し、押すと「買って付ける」を出す。
   * まだ並んでいなければ、どのリーグで並ぶかを出す（触れると数値の増減は見える）。
   */
  private shopCard(card: HTMLButtonElement, key: string, patch: Partial<Build>): HTMLElement[] {
    const { shop } = this.g;
    card.onmouseenter = card.onfocus = () => this.g.preview(patch);
    card.onmouseleave = card.onblur = () => this.g.preview(null);
    const st = shop.state(key);
    if (st === 'owned') {
      card.onclick = () => {
        this.forSale = null;
        this.g.set(patch);
      };
      return [card];
    }
    const top = card.querySelector('.top')!;
    // まだ並んでいない物と、リーグを勝ち抜くともらえる物（ご褒美）
    if (st === 'locked' || st === 'reward') {
      const lg = LEAGUES[shop.league(key)];
      card.classList.add('locked');
      top.insertBefore(
        h(
          'span',
          st === 'reward' ? 'ptag lock reward' : 'ptag lock',
          `${lg ? leagueName(lg.key, lg.name) : ''}${t(st === 'reward' ? 'rewardAt' : 'unlockAt')}`,
        ),
        top.querySelector('.fit'),
      );
      card.onclick = () => (this.forSale = null);
      return [card];
    }
    const price = shop.price(key);
    card.classList.add('sale');
    top.insertBefore(h('span', 'ptag price', `${price} ${t('coins')}`), top.querySelector('.fit'));
    card.onclick = () => {
      this.forSale = this.forSale === key ? null : key;
      this.g.render();
    };
    if (this.forSale !== key) return [card];
    const row = h('div', 'buyrow');
    const btn = h('button', 'buy', `${price} ${t('coins')}${t('buyEquip')}`) as HTMLButtonElement;
    const short = price - shop.money();
    btn.disabled = short > 0;
    btn.onclick = () => {
      if (!shop.buy(key)) return;
      this.forSale = null;
      this.g.set(patch);
    };
    row.append(btn);
    if (short > 0) row.append(h('span', 'why', `${t('short')}${short} ${t('coins')}`));
    return [card, row];
  }
}
