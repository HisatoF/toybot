/**
 * ガレージの「車体」「武装」タブの一覧（ADR-102: 文字より絵と数字、選ぶ前に結果が見える）。
 *
 * - 一覧の1行は 絵・名前・数値の棒だけ。何の数値かは、升ごとに印で出す（見出しの行に印だけを並べない）
 * - 説明・行動・癖の説明・買う・エンチャントは「詳しく」の札（part-detail.ts）に分ける。札は i を押したときだけ開く
 *   （行を押すと付け替えるだけ。hisato:「パーツの詳細はiを押したときだけ表示するようにして」）
 * - 武装は差し込み口（主武器・サブ・装置）を上で選び、一覧はその口の物だけにする
 * - 武装は「癖なし」（店の品）と「癖あり」（拾ったパーツ）に分け、上の札でそれぞれ出す・隠すを切り替える
 * - まだ並んでいない物は「これから並ぶ」にたたむ（触れると数値の増減は見える）
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, traitsOf } from '@toybot/data';
import { comboOf, stats } from '@toybot/engine';
import { equipLoot, equipPlain, wearing, type Loot } from '@toybot/economy';
import type { ShopAccess } from './shop-access';
import { addedQuirks, enchOutput, enchTag, lockBadge, shardBadge } from './enchant-ui';
import { partIcon, partKind } from './part-icons';
import { keyLabel } from './stat-icons';
import { arrange, flipSort, nextSort, sortOf } from './list-prefs';
import { isFav, isSeen, prefs, savePrefs, toggleFav, type Cats } from './list-prefs';
import { detailSheet, type Entry, type Num } from './part-detail';
import { armAxes, armRows, chassisRows, numAxes } from './part-spec';
import { shopTiles } from './shop-tiles';
import { traitRoom, traitTags } from './trait-ui';
import { unlockTag } from './unlock-tag';
import { armNums, cell, chassisNums, compare, costCell, scaleBars, warnOf, type ArmSlot } from './picker-num';
import {
  actionName,
  chassisName,
  comboName,
  chassisDesc,
  partDesc,
  frameName,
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

const ARMS: [ArmSlot, UiKey][] = [
  ['main', 'slotMain'],
  ['sub', 'slotSub'],
  ['device', 'slotDevice'],
];
/** 一覧の数値の列（升ごとに印を付ける。上の「並べ替え」にも同じ順で出す） */
const ARM_COLS: Record<ArmSlot, UiKey[]> = {
  main: ['dmgK', 'rangeK', 'cdK'],
  sub: ['dmgK', 'rangeK', 'cdK'],
  device: ['dmgK', 'cdK'],
};
const CHASSIS_COLS: UiKey[] = ['hp', 'armorS', 'spd', 'wcapS', 'ocapS'];

/** 「これから並ぶ」を開いたままにするか（描き直しても閉じない） */
let laterOpen = false;

export class PartPicker {
  /** 店の画面で描くか（ガレージは持ち物だけ、店は並んでいる品とこれから並ぶ品だけ） */
  shopMode = false;
  /** 武装タブで選んでいる差し込み口 */
  slot: ArmSlot = 'main';
  /** 「詳しく」の札を開いている行（車体・武装の品は 'chassis.x'・'main.x'、拾い物は 'loot:id'） */
  private detail: string | null = null;
  /** 今の一覧で詳しくを開いている行（描き直しのたびに作る） */
  private openEntry: Entry | null = null;

  constructor(private g: PickerHost) {}

  /** 武装タブの差し込み口を1つ前・後ろへ（パッドの LT・RT 用に残しておく） */
  cycleSlot(d: 1 | -1): void {
    const i = ARMS.findIndex(([s]) => s === this.slot);
    this.slot = ARMS[(i + d + ARMS.length) % ARMS.length][0];
    this.detail = null;
  }

  /** 詳しくの札を開いた状態にする（描き直しは呼ぶ側。デザインの見本ページでも使う） */
  openDetail(id: string): void {
    this.detail = id;
  }

  /** 詳しくの札を閉じる（Esc・パッドの B・タブの切り替え）。開いていたら true */
  closeDetail(): boolean {
    if (!this.detail) return false;
    this.detail = null;
    this.openEntry = null;
    return true;
  }

  /** 詳しくの札（一覧を描いた後に呼ぶ）。開いていなければ null */
  sheet(): { el: HTMLElement; patch: Partial<Build>; entry: Entry } | null {
    const e = this.openEntry;
    if (!e) return null;
    // お気に入り（どの並べ方でも上に出る）は札の見出しで切り替える。持ち物だけ
    const fav =
      e.state === 'owned' && e.title !== t('none')
        ? { on: isFav(e.id), toggle: () => (toggleFav(e.id), this.g.render()) }
        : null;
    return { el: detailSheet(this.g, e, () => this.toggle(null), fav), patch: e.patch, entry: e };
  }

  chassis(cur: string | undefined): HTMLElement[] {
    const b = this.g.build;
    const base = stats(GAME_DATA, b);
    const baseNums = chassisNums(base);
    const all: [string, Entry][] = [];
    for (const z of ['S', 'M', 'L'] as const) {
      for (const [k, c] of Object.entries(GAME_DATA.chassis)) {
        if (c.frame !== z) continue;
        const patch = { frame: c.frame, legs: c.legs, defense: c.defense };
        const s = stats(GAME_DATA, { ...b, ...patch });
        const lg = GAME_DATA.parts.legs[c.legs],
          df = GAME_DATA.parts.defense[c.defense];
        const acts = [lg.act, df.act]
          .filter((a): a is string => !!a)
          .map((a) => actionName(a, GAME_DATA.actions[a]?.name ?? a));
        const e = this.shopEntry(`chassis.${k}`, {
          on: k === cur,
          icon: partKind('legs', lg),
          title: chassisName(k, c.name),
          nums: compare(chassisNums(s), baseNums),
          cost: [],
          lines: [
            chassisDesc(k, c.d),
            acts.length ? `${t('acts')}: ${acts.join('・')}` : '',
            s.armor > 0 ? t('armorHelp') : '',
          ],
          traits: [...traitsOf('legs', lg), ...traitsOf('defense', df)],
          warn: k === cur ? null : warnOf(s),
          patch,
          rows: () => chassisRows(c.frame, c.legs, c.defense),
        });
        all.push([frameName(z, GAME_DATA.frames[z].name), e]);
      }
    }
    const es = all.map(([, e]) => e);
    scaleBars(es, CHASSIS_COLS);
    const worn = es.find((e) => e.on);
    for (const e of es) e.radar = () => numAxes(e.nums, e.on ? undefined : worn?.nums);
    this.pickOpen(es);
    const sale = arrange(es.filter((e) => e.state === 'sale'));
    const later = arrange(es.filter((e) => e.state === 'locked'));
    // 店は並んでいる物とこれから並ぶ物。ガレージの持ち物は大きさ（S・M・L）ごとに区切る
    if (this.shopMode) return this.shopList(sale, later, CHASSIS_COLS, false);
    const out: HTMLElement[] = [this.listBar(null, CHASSIS_COLS)];
    for (const z of new Set(all.filter(([, e]) => e.state === 'owned').map(([n]) => n))) {
      const own = all.filter(([n, e]) => n === z && e.state === 'owned').map(([, e]) => e);
      const g = arrange(own, CHASSIS_COLS);
      out.push(this.head(z, g.length), ...g.map((e) => this.row(e, CHASSIS_COLS, false)));
    }
    return out;
  }

  arms(): HTMLElement[] {
    const b = this.g.build;
    const cur = stats(GAME_DATA, b);
    const slot = this.slot;
    const cols = ARM_COLS[slot];
    const curNums = b[slot] === 'none' ? [] : armNums(slot, cur.p[slot]);

    // 店の品（持っている・並んでいる・これから並ぶ）。どれも癖なし
    const items: Entry[] = [];
    const worn = !b.opts?.[slot]?.length;
    for (const [k, part] of Object.entries(GAME_DATA.parts[slot])) {
      const on = worn && b[slot] === k;
      const patch = equipPlain(b, slot, k);
      const s = on ? cur : stats(GAME_DATA, { ...b, ...patch });
      const lines = [partDesc(k, part.d)];
      if (part.act) lines.push(`${t('acts')}: ${actionName(part.act, GAME_DATA.actions[part.act]?.name ?? part.act)}`);
      items.push(
        this.shopEntry(`${slot}.${k}`, {
          on,
          icon: partKind(slot, part),
          title: k === 'none' ? t('none') : partName(k, part.name),
          nums: k === 'none' ? [] : compare(armNums(slot, s.p[slot]), curNums),
          cost:
            k === 'none'
              ? []
              : [
                  { k: 'weight', txt: String(part.w), v: part.w },
                  { k: 'output', txt: String(part.o), v: part.o },
                ],
          lines,
          fit: part.fit ? { text: `${part.fit}${t('fit')}`, hit: part.fit === b.frame } : undefined,
          traits: traitsOf(slot, part),
          arm: true,
          warn: on ? null : warnOf(s),
          patch,
          radar: () => armAxes(slot, k, b[slot]),
          rows: () => (k === 'none' ? [] : armRows(part, s.p[slot])),
        }),
      );
    }
    // 拾ったパーツ（ADR-119・120・131）。持ち物で、癖あり
    const quirky = [...this.g.shop.loot().filter((l) => l.slot === slot)]
      .reverse()
      .map((l) => this.lootEntry(slot, l, curNums));

    scaleBars([...items, ...quirky], cols);
    this.pickOpen([...items, ...quirky]);
    // 並べ替えの札があるのは持ち物の一覧だけ。店の品は、店の並びのまま
    const own = items.filter((e) => e.state === 'owned');
    const plain = arrange(own, cols);
    const sale = arrange(items.filter((e) => e.state === 'sale'));
    const later = arrange(items.filter((e) => e.state === 'locked'));

    const out: HTMLElement[] = [this.slotBar()];
    if (this.shopMode) return [...out, ...this.shopList(sale, later, cols, true)];
    // 持ち物: 癖なし・癖ありを分け、それぞれ出す・隠すを切り替える
    out.push(this.listBar(this.catBar(plain.length, quirky.length), cols));
    if (prefs.cats.plain) {
      out.push(this.head(t('catPlain'), plain.length));
      out.push(...plain.map((e) => this.row(e, cols, true)));
    }
    if (prefs.cats.quirk && quirky.length) {
      const head = this.head(t('catQuirk'), quirky.length);
      const extra = h('span', 'pbadges');
      extra.append(shardBadge(this.g.shop.shards()));
      if (this.g.shop.locks()) extra.append(lockBadge(this.g.shop.locks()));
      head.querySelector('.pname')!.append(extra);
      out.push(head, ...arrange(quirky, cols).map((e) => this.row(e, cols, true)));
    }
    if (!prefs.cats.plain && !(prefs.cats.quirk && quirky.length)) out.push(h('p', 'pempty', t('catNone')));
    return out;
  }

  /** ショップ: 今並んでいる物と、これから並ぶ物（たたむ） */
  private shopList(sale: Entry[], later: Entry[], cols: UiKey[], cost: boolean): HTMLElement[] {
    const head = h('div', 'phead stilehead');
    head.append(h('b', '', t('onSale')), h('span', 'count', String(sale.length)));
    const out: HTMLElement[] = [head];
    if (sale.length) out.push(this.tiles(sale));
    else out.push(h('p', 'pempty', t('noSale')));
    return [...out, ...this.later(later, cols, cost)];
  }

  /** 店は品の絵が主役の札（パネル）で並べる（shop-tiles.ts） */
  private tiles(es: Entry[]): HTMLElement {
    return shopTiles(es, this.g, this.detail, this.openEntry?.patch ?? null);
  }

  /** 差し込み口の札: 今付けている物を絵と名前で見せ、押すとその口の一覧に切り替える */
  private slotBar(): HTMLElement {
    const b = this.g.build;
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
        this.detail = null;
        this.g.render();
      };
      slots.append(btn);
    }
    return slots;
  }

  /** 「癖なし」「癖あり」を出す・隠すの札（押すたびに切り替え、数は中身の数） */
  private catBar(nPlain: number, nQuirk: number): HTMLElement {
    const cats = prefs.cats;
    const bar = h('div', 'pcats');
    const chip = (k: keyof Cats, label: UiKey, n: number, mark: string) => {
      const c = h('button', 'pcat k-' + k + (cats[k] ? ' on' : '')) as HTMLButtonElement;
      c.setAttribute('aria-pressed', String(cats[k]));
      c.append(h('i', 'mk', mark), h('span', '', t(label)), h('span', 'n', String(n)));
      c.title = t(cats[k] ? 'catHide' : 'catShow');
      c.onclick = () => {
        prefs.cats = { ...cats, [k]: !cats[k] };
        savePrefs();
        this.g.render();
      };
      return c;
    };
    bar.append(chip('plain', 'catPlain', nPlain, '●'), chip('quirk', 'catQuirk', nQuirk, '✦'));
    return bar;
  }

  /** 拾った癖付きのパーツの行 */
  private lootEntry(slot: ArmSlot, l: Loot, curNums: Num[]): Entry {
    const b = this.g.build;
    const part = GAME_DATA.parts[slot][l.part];
    const on = wearing(b, l);
    const patch = equipLoot(b, l);
    const s = stats(GAME_DATA, { ...b, ...patch });
    const qs = [...l.opts, ...addedQuirks(l)];
    const combo = comboOf(GAME_DATA, qs);
    // 詳しくの札では癖・組は癖の欄に出すので、札には能力の強化だけ
    const tags = (sheet?: boolean) => {
      if (sheet) return (l.ench ?? []).filter((e) => e.k === 'stat').map(enchTag);
      // 一覧では癖1つに札1つ（足した癖は＋、強化した癖は▲を名前に付ける）、組は✦、能力の強化はその印と割合
      const plused = (l.ench ?? []).flatMap((e) => (e.k === 'plus' ? [e.q] : []));
      const out: HTMLElement[] = qs.map((q) =>
        h('span', 'ptag quirk', `${l.opts.includes(q) ? '' : '+'}${quirkText(q)[0]}${plused.includes(q) ? '▲' : ''}`),
      );
      if (combo) out.push(h('span', 'ptag combo', `✦${comboName(combo.name)}`));
      for (const e of l.ench ?? []) if (e.k === 'stat') out.push(enchTag(e));
      // 挙動のタグは、癖の札の残りの幅にだけ出す（行を 1 段に保つ）
      return [...out, ...traitTags(traitsOf(slot, part), traitRoom(true, false, !on && !!warnOf(s)), out)];
    };
    const out = part.o + l.opts.reduce((n, q) => n + (GAME_DATA.quirks?.[q]?.o ?? 0), 0) + enchOutput(l);
    return {
      id: `loot:${l.id}`,
      state: 'owned',
      on,
      icon: partKind(slot, part),
      title: partName(l.part, part.name),
      nums: compare(armNums(slot, s.p[slot]), curNums),
      cost: [
        { k: 'weight', txt: String(part.w), v: part.w },
        { k: 'output', txt: String(out), v: out },
      ],
      lines: [partDesc(l.part, part.d)],
      traits: traitsOf(slot, part),
      arm: true,
      tags,
      warn: on ? null : warnOf(s),
      patch,
      loot: l,
      radar: () => armAxes(slot, l.part, on ? l.part : b[slot]),
      rows: () => armRows(part, s.p[slot]),
      onRow: () => this.g.set(patch),
    };
  }

  /** 店の品。持っていれば押すと付ける（一覧の行）。並んでいる・まだ並ばない物（店の札）は押すと詳しく（買うのはそこで） */
  private shopEntry(
    id: string,
    o: Omit<Entry, 'id' | 'state' | 'tags' | 'onRow'> & { fit?: { text: string; hit: boolean } },
  ): Entry {
    const { shop } = this.g;
    const st = shop.state(id);
    const state: Entry['state'] = st === 'owned' ? 'owned' : st === 'locked' || st === 'reward' ? 'locked' : 'sale';
    const tags = (sheet?: boolean) => {
      const out: HTMLElement[] = [];
      if (st === 'locked' || st === 'reward') {
        out.push(unlockTag(shop, id));
      } else if (st !== 'owned') {
        if (!isSeen(id)) out.push(h('span', 'ptag new', 'NEW'));
        out.push(h('span', 'ptag price', `${shop.price(id)} ${t('coins')}`));
      }
      if (o.fit) out.push(h('span', 'fit' + (o.fit.hit ? ' hit' : ''), o.fit.text));
      if (!sheet) out.push(...traitTags(o.traits ?? [], traitRoom(!!o.fit, !!o.fit, !!o.warn)));
      return out;
    };
    const onRow = () => (state === 'owned' ? this.g.set(o.patch) : this.toggle(id));
    return { ...o, id, state, tags, onRow };
  }

  /** 詳しくの札を開く・閉じる */
  private toggle(id: string | null): void {
    const was = this.detail;
    this.detail = this.detail === id ? null : id;
    if (!this.detail) this.openEntry = null;
    this.g.render();
    // 開いたら札の最初のボタンへ、閉じたら開いていた行へ焦点を移す（パッド・キーボード用）
    const row = [...document.querySelectorAll<HTMLElement>('#glist .prow')].find((r) => r.dataset.id === was);
    const focus = this.detail
      ? document.querySelector<HTMLElement>('.psheet .pmain:not(:disabled)')
      : (row?.querySelector<HTMLElement>('.pcard') ?? document.querySelector<HTMLElement>('#glist .pcard.on'));
    focus?.focus({ preventScroll: true });
  }

  /** 今の一覧から詳しくを開いている行を探す（拾い物を分解したなどで無くなっていたら閉じる） */
  private pickOpen(all: Entry[]): void {
    this.openEntry = all.find((e) => e.id === this.detail) ?? null;
    if (!this.openEntry) this.detail = null;
  }

  /** 区切りの行: 種類の名前と数 */
  private head(name: string, n: number): HTMLElement {
    const e = h('div', 'phead');
    const nm = h('span', 'pname');
    nm.append(h('b', '', name), h('span', 'count', String(n)));
    e.append(nm);
    return e;
  }

  /**
   * 一覧のいちばん上の帯: 左に「癖なし・癖あり」の出す・隠す（武装だけ）、右に並べ替え。
   * 並べ替えは札 2 つ: 項目の札（押すたびに次の項目へ）と、向きの札（▼ 良い順 ⇄ ▲ 逆順）。いつもどれかの項目で並ぶ
   */
  private listBar(left: HTMLElement | null, cols: UiKey[]): HTMLElement {
    const bar = h('div', 'plistbar');
    const sort = h('div', 'psort');
    sort.append(h('span', 'pslabel', t('sortLabel')));
    const cur = sortOf(cols)!;
    // 押したあとも同じ札に焦点を残す（キーボード・パッドで続けて押せる）
    const press = (cls: string, fn: (cols: UiKey[]) => void) => () => {
      fn(cols);
      this.g.render();
      document.querySelector<HTMLElement>(`.psort .${cls}`)?.focus({ preventScroll: true });
    };
    const key = h('button', 'pcol pskey') as HTMLButtonElement;
    key.append(keyLabel(cur.k as UiKey, t(cur.k as UiKey), false, 14));
    key.title = t('sortBy');
    key.onclick = press('pskey', nextSort);
    const dir = h('button', 'pcol psdir', cur.rev ? '▲' : '▼') as HTMLButtonElement;
    dir.title = t(cur.rev ? 'sortRev' : 'sortBest');
    dir.setAttribute('aria-label', dir.title);
    dir.onclick = press('psdir', flipSort);
    sort.append(key, dir);
    if (left) bar.append(left);
    bar.append(sort);
    return bar;
  }

  /**
   * 一覧の1行: 押す札（絵・名前・数値の棒）と、横の「詳しく」（i）。
   * 札を押すと付け替えるだけ（付けている行を押しても何も開かない）。「詳しく」の札は i を押したときだけ開く
   * （付ける前に細かい数値を見られる。開いている間は展示台に試しに付けた姿が出て、札の「付ける」で付け替える）。
   * お気に入りの切り替えは詳しくの札の ★ に移した（行の横を i だけにして、押す所を大きくするため）
   */
  private row(e: Entry, cols: UiKey[], cost: boolean): HTMLElement {
    const wrap = h('div', 'prow' + (this.detail === e.id ? ' open' : ''));
    wrap.dataset.id = e.id;
    const c = h(
      'button',
      'opt pcard' +
        (e.on ? ' on' : '') +
        (e.warn ? ' bad' : '') +
        (e.state === 'locked' ? ' locked' : e.state === 'sale' ? ' sale' : '') +
        (e.loot ? ' loot' : '') +
        (cost ? '' : ' nocost'),
    ) as HTMLButtonElement;
    c.style.setProperty('--n', String(cols.length));
    const ic = h('span', 'picon');
    ic.innerHTML = partIcon(e.icon);
    const nm = h('span', 'pname');
    nm.append(h('b', isFav(e.id) ? 'faved' : '', e.title));
    const tags = e.tags();
    if (e.warn) tags.unshift(h('span', 'ptag warn', '⚠'));
    if (tags.length) {
      const tg = h('span', 'ptags');
      tg.append(...tags);
      nm.append(tg);
    }
    c.append(ic, nm);
    for (const k of cols)
      c.append(
        cell(
          e.nums.find((x) => x.k === k),
          k,
        ),
      );
    if (cost) c.append(costCell(e.cost, !!e.warn));
    if (e.warn) c.title = e.warn;
    c.onmouseenter = c.onfocus = () => this.g.preview(e.patch);
    c.onmouseleave = c.onblur = () => this.g.preview(this.openEntry?.patch ?? null);
    c.onclick = () => (e.on ? undefined : this.g.set(e.patch));
    // 行の横は「詳しく」（i）だけ。行の高さいっぱいの押しやすい大きさにする
    const info = h('button', 'pinfo' + (this.detail === e.id ? ' on' : ''), 'i') as HTMLButtonElement;
    info.title = info.ariaLabel = t('details');
    info.setAttribute('aria-expanded', String(this.detail === e.id));
    info.onclick = () => this.toggle(e.id);
    wrap.append(c, info);
    return wrap;
  }

  /** 「これから並ぶ」に入れる物（まだ並ばない物と、勝ち抜くともらえる物） */
  private isLater(key: string): boolean {
    const st = this.g.shop.state(key);
    return st === 'locked' || st === 'reward';
  }

  /** まだ並んでいない物をたたむ */
  private later(items: Entry[], cols: UiKey[], cost: boolean): HTMLElement[] {
    if (!items.length) return [];
    const box = h('details', 'later') as HTMLDetailsElement;
    box.open = laterOpen || items.some((e) => e.id === this.detail);
    box.ontoggle = () => (laterOpen = box.open);
    const sum = h('summary');
    sum.append(h('b', '', t('laterGroup')), h('span', 'count', String(items.length)));
    box.append(sum, ...(this.shopMode ? [this.tiles(items)] : items.map((e) => this.row(e, cols, cost))));
    return [box];
  }
}
