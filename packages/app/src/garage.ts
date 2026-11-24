/**
 * ガレージ（ADR-098）: 起動して最初に入る中心の画面。
 * 自分のマシンを展示台で立体に見せ、車体・武装・塗りを変えるとその場で形と数値が変わる。
 * ここからリーグの次の相手へ挑む（ADR-096）。
 */
import type { Build, League, Slot } from '@toybot/types';
import { GAME_DATA, LEAGUES } from '@toybot/data';
import type { ShopAccess } from './wallet';
import { stats } from '@toybot/engine';
import { ShowroomView } from '@toybot/render';
import { renderChips } from './chips';
import {
  EMBLEM_KEYS,
  PATTERN_KEYS,
  actionName,
  chassisName,
  descText,
  frameName,
  emblemName,
  leagueName,
  npcName,
  partName,
  patternName,
  t,
  type UiKey,
} from './i18n';

/** 塗りに使える色（黄色は溜めの光り用に外してある、ADR-055） */
const PAINTS = [
  '#F1EDE2',
  '#3A3F55',
  '#D9473B',
  '#3C7BD9',
  '#3BA55C',
  '#F08A3C',
  '#B45CD6',
  '#F2A7C3',
  '#7A5536',
  '#8FD3E8',
];
type Tab = 'chassis' | 'arms' | 'chips' | 'paint';
const TAB_LABEL: Record<Tab, UiKey> = { chassis: 'tabChassis', arms: 'tabArms', chips: 'tabChips', paint: 'tabPaint' };
/** タブの絵（線の絵。文字より先に目に入る、ADR-102 の 1） */
const TAB_ICON: Record<Tab, string> = {
  chassis:
    '<path d="M3 14h18v-3l-3-4H8L5 11H3z"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
  arms: '<path d="M4 15h9l2-3h5v-2h-5l-2-3H4z"/><path d="M7 15v3"/>',
  chips:
    '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  paint: '<path d="M4 20c2 0 4-1 4-4l9-9a2.1 2.1 0 0 0-3-3l-9 9c-3 0-4 2-4 4z"/>',
};
const icon = (k: Tab) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_ICON[k]}</svg>`;
const ARMS: [Slot, UiKey][] = [
  ['main', 'slotMain'],
  ['sub', 'slotSub'],
  ['device', 'slotDevice'],
];

/** 小さな要素づくり。文字は textContent で入れる（名前に記号が入っても安全） */
function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** ガレージの下に出す次の試合（リーグの何人目か、制覇後はフリー対戦） */
export interface NextMatch {
  opp: Build;
  /** 今いるリーグ（制覇後は null） */
  league: League | null;
  /** そのリーグで倒した人数 */
  beaten: number;
  /** 前回この相手に負けた */
  retry: boolean;
}

export class GarageScreen {
  readonly view: ShowroomView;
  private tab: Tab = 'chassis';
  private canvas = document.getElementById('showroom') as HTMLCanvasElement;
  private list = document.getElementById('glist')!;
  private tabs = document.getElementById('gtabs')!;
  private statsEl = document.getElementById('gstats')!;
  private nameEl = document.getElementById('gname')!;
  private oppEl = document.getElementById('gopp')!;
  private fightBtn = document.getElementById('fightBtn') as HTMLButtonElement;
  private freeBtn = document.getElementById('freeBtn') as HTMLButtonElement;
  private hint = document.getElementById('ghint')!;
  private next: NextMatch;
  private moneyEl = document.getElementById('gmoney')!;
  /** 買うかどうか選んでいる品物 */
  private forSale: string | null = null;
  /** 前に出したコインの数（増減を見せるため） */
  private shownMoney: number | null = null;

  constructor(
    pixelRatio: number,
    public build: Build,
    private onChange: (b: Build) => void,
    next: NextMatch,
    private shop: ShopAccess,
    /** league: リーグの次の相手に挑む。free: フリー対戦（ADR-106） */
    private onFight: (me: Build, kind: 'league' | 'free') => void,
  ) {
    this.next = next;
    this.view = new ShowroomView(this.canvas, { pixelRatio });
    // ドラッグで展示台を回す
    let lastX: number | null = null;
    this.canvas.addEventListener('pointerdown', (e) => {
      lastX = e.clientX;
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (lastX === null) return;
      this.view.drag(e.clientX - lastX);
      lastX = e.clientX;
    });
    const up = () => {
      lastX = null;
      this.view.release();
    };
    this.canvas.addEventListener('pointerup', up);
    this.canvas.addEventListener('pointercancel', up);
    this.freeBtn.onclick = () => {
      if (stats(GAME_DATA, this.build).valid) this.onFight(this.build, 'free');
    };
    this.fightBtn.onclick = () => {
      if (stats(GAME_DATA, this.build).valid) this.onFight(this.build, 'league');
    };
    this.view.setBuild(build, GAME_DATA.frames[build.frame].r);
    this.render();
  }

  /** 次の相手を差し替える（試合から戻ったとき） */
  setNext(next: NextMatch): void {
    this.next = next;
    this.render();
  }

  private set(patch: Partial<Build>): void {
    this.build = { ...this.build, ...patch, paint: { ...this.build.paint!, ...(patch.paint ?? {}) } };
    this.onChange(this.build);
    this.view.setBuild(this.build, GAME_DATA.frames[this.build.frame].r);
    this.render();
  }

  render(): void {
    const b = this.build;
    const s = stats(GAME_DATA, b);
    const chKey = Object.entries(GAME_DATA.chassis).find(
      ([, c]) => c.frame === b.frame && c.legs === b.legs && c.defense === b.defense,
    )?.[0];
    const ch = chKey ? GAME_DATA.chassis[chKey] : null;

    // 名前と車体
    this.nameEl.replaceChildren(
      h('div', 'big', b.name),
      h('div', 'sub', ch ? chassisName(chKey!, ch.name) : frameName(b.frame, GAME_DATA.frames[b.frame].name)),
    );

    this.renderStats();

    // タブ
    this.tabs.replaceChildren(
      ...(Object.keys(TAB_LABEL) as Tab[]).map((k, n) => {
        const btn = h('button', k === this.tab ? 'on' : '');
        btn.innerHTML = icon(k);
        btn.append(h('span', '', t(TAB_LABEL[k])));
        btn.title = `${t(TAB_LABEL[k])} (${n + 1})`;
        btn.onclick = () => this.setTab(k);
        return btn;
      }),
    );

    // 一覧
    if (this.tab === 'chassis') this.renderChassis(chKey);
    else if (this.tab === 'arms') this.renderArms();
    else if (this.tab === 'chips')
      this.list.replaceChildren(
        ...renderChips(
          b,
          (chips) => this.set({ chips }),
          this.shop,
          () => this.render(),
        ),
      );
    else this.renderPaint();

    this.renderNext();
    this.renderMoney();
    this.fightBtn.disabled = !s.valid;
    this.freeBtn.disabled = !s.valid;
    if (!s.valid) this.oppEl.append(h('span', 'why', t('overO')));
    this.hint.textContent = t('drag');
  }

  private setTab(k: Tab): void {
    if (this.tab === k) return;
    this.tab = k;
    this.forSale = null;
    this.render();
    this.list.scrollTop = 0;
    this.list.classList.remove('enter');
    void this.list.offsetWidth;
    this.list.classList.add('enter');
  }

  /** キーボード: 1〜4 でタブを選ぶ（名前の入力中は何もしない） */
  key(e: KeyboardEvent): void {
    const tgt = e.target as HTMLElement | null;
    if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'SELECT')) return;
    const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
    if (n >= 0) this.setTab((Object.keys(TAB_LABEL) as Tab[])[n]);
  }

  /** パッドの LB・RB: タブを1つ前・後ろへ（端から端へ回る） */
  cycleTab(d: 1 | -1): void {
    const ks = Object.keys(TAB_LABEL) as Tab[];
    this.setTab(ks[(ks.indexOf(this.tab) + d + ks.length) % ks.length]);
  }

  /** パッドの Start: 大きなボタン（挑戦）を押す */
  fight(): void {
    this.fightBtn.click();
  }

  /** コイン: 増えたり減ったりしたら、その差をふわっと出す */
  private renderMoney(): void {
    const m = this.shop.money();
    const prev = this.shownMoney;
    this.shownMoney = m;
    const coin = h('i', 'coin');
    this.moneyEl.replaceChildren(coin, h('span', '', `${m}`), h('small', '', t('coins')));
    this.moneyEl.title = `${m} ${t('coins')}`;
    if (prev !== null && prev !== m) {
      const d = h('em', m > prev ? 'gain' : 'spend', `${m > prev ? '+' : ''}${m - prev}`);
      this.moneyEl.append(d);
      this.moneyEl.classList.remove('bump');
      void this.moneyEl.offsetWidth;
      this.moneyEl.classList.add('bump');
      setTimeout(() => d.remove(), 1400);
    }
  }

  /** リーグのどこにいて、次は誰か。次の一手は大きなボタン1つ（ADR-102） */
  private renderNext(): void {
    const { opp: o, league: lg, beaten, retry } = this.next;
    const head = h('div', 'k');
    if (lg) {
      head.append(h('span', '', leagueName(lg.key, lg.name)));
      const dots = h('span', 'dots');
      lg.npcs.forEach((_, i) => dots.append(h('i', i < beaten ? 'done' : i === beaten ? 'now' : '')));
      head.append(dots);
    } else head.textContent = t('allClear');
    this.oppEl.replaceChildren(
      head,
      h('b', '', npcName(o.name)),
      h('span', 'sub', `${frameName(o.frame, GAME_DATA.frames[o.frame].name)}${lg ? '' : ' · ' + t('freeFight')}`),
    );
    if (retry) this.oppEl.append(h('span', 'retry', t('lostLast')));
    this.fightBtn.textContent = t(retry ? 'retry' : lg ? 'fight' : 'freeFight');
    // フリー対戦（小さいボタン）: いつでも選べて、勝てばコイン。リーグの進みには数えない。制覇後は大きいボタンが同じ役目
    this.freeBtn.hidden = !lg;
    this.freeBtn.replaceChildren(
      h('b', '', t('freeFight')),
      h('small', '', `${t('winGet')}${this.shop.freePrize()} ${t('coins')}`),
    );
  }

  /** 候補の構成に触れている間、数値の増減を先に見せる（ADR-102: 選ぶ前に結果が見える） */
  private preview(patch: Partial<Build> | null): void {
    this.renderStats(patch ? { ...this.build, ...patch } : undefined);
  }

  private renderStats(next?: Build): void {
    const s = stats(GAME_DATA, this.build);
    const n = next ? stats(GAME_DATA, next) : null;
    const delta = (a: number, b: number | undefined, higherIsGood = true) => {
      if (b === undefined || b === a) return null;
      const d = h('span', 'delta ' + (b > a === higherIsGood ? 'up' : 'down'), `${b > a ? '+' : ''}${b - a}`);
      return d;
    };
    const bar = (label: string, v: number, cap: number, nv?: number) => {
      const shown = nv ?? v;
      const row = h('div', 'meter' + (shown > cap ? ' over' : ''));
      const val = h('span', 'v', `${shown} / ${cap}`);
      const d = delta(v, nv, false);
      if (d) val.prepend(d);
      row.append(h('span', 'k', label), val);
      const track = h('div', 'track');
      const fill = h('i');
      fill.style.width = `${Math.min(100, (100 * shown) / cap)}%`;
      track.append(fill);
      row.append(track);
      return row;
    };
    const nums = h('div', 'nums');
    for (const [k, v, nv] of [
      ['hp', s.hp, n?.hp],
      ['spd', s.spd, n?.spd],
    ] as [UiKey, number, number | undefined][]) {
      const box = h('div', 'num');
      const big = h('b', '', String(nv ?? v));
      box.append(big, h('span', '', t(k)));
      const d = delta(v, nv);
      if (d) box.append(d);
      nums.append(box);
    }
    const acts = h('div', 'acts');
    acts.append(h('span', 'k', t('acts')));
    const shownActs = (n ?? s).acts;
    for (const a of shownActs) {
      const pill = h(
        'span',
        'pill' + (n && !s.acts.includes(a) ? ' new' : ''),
        actionName(a, GAME_DATA.actions[a]?.name ?? a),
      );
      acts.append(pill);
    }
    if (n)
      for (const a of s.acts)
        if (!n.acts.includes(a)) acts.append(h('span', 'pill gone', actionName(a, GAME_DATA.actions[a]?.name ?? a)));
    const v = n ?? s;
    const warn = h('div', 'warn');
    warn.textContent = !v.valid ? t('overO') : v.overW ? t('overW') : '';
    warn.hidden = v.valid && !v.overW;
    this.statsEl.classList.toggle('previewing', !!n);
    this.statsEl.replaceChildren(
      nums,
      bar(t('weight'), s.weight, s.wcap, n?.weight),
      bar(t('output'), s.output, s.ocap, n?.output),
      acts,
      warn,
    );
  }

  /** カードに触れたら先読み、離れたら戻す（キーボードの移動でも同じ） */
  private hover(c: HTMLElement, patch: Partial<Build>): void {
    c.onmouseenter = c.onfocus = () => this.preview(patch);
    c.onmouseleave = c.onblur = () => this.preview(null);
  }

  private card(on: boolean, title: string, lines: string[], badge?: { text: string; hit: boolean }): HTMLButtonElement {
    const c = h('button', 'opt' + (on ? ' on' : '')) as HTMLButtonElement;
    const top = h('div', 'top');
    top.append(h('b', '', title));
    if (badge) top.append(h('span', 'fit' + (badge.hit ? ' hit' : ''), badge.text));
    c.append(top);
    for (const l of lines) if (l) c.append(h('small', '', l));
    return c;
  }

  /**
   * 品物の札に店の状態を足す。持っていれば付ける。並んでいれば値段を出し、押すと「買って付ける」を出す。
   * まだ並んでいなければ、どのリーグで並ぶかを出す（触れると数値の増減は見える）。
   */
  private shopCard(card: HTMLButtonElement, key: string, patch: Partial<Build>): HTMLElement[] {
    const st = this.shop.state(key);
    if (st === 'owned') {
      card.onclick = () => {
        this.forSale = null;
        this.set(patch);
      };
      return [card];
    }
    const top = card.querySelector('.top')!;
    if (st === 'locked') {
      const lg = LEAGUES[this.shop.league(key)];
      card.classList.add('locked');
      top.insertBefore(
        h('span', 'ptag lock', `${lg ? leagueName(lg.key, lg.name) : ''}${t('unlockAt')}`),
        top.querySelector('.fit'),
      );
      card.onclick = () => (this.forSale = null);
      return [card];
    }
    const price = this.shop.price(key);
    card.classList.add('sale');
    top.insertBefore(h('span', 'ptag price', `${price} ${t('coins')}`), top.querySelector('.fit'));
    card.onclick = () => {
      this.forSale = this.forSale === key ? null : key;
      this.render();
    };
    if (this.forSale !== key) return [card];
    const row = h('div', 'buyrow');
    const btn = h('button', 'buy', `${price} ${t('coins')}${t('buyEquip')}`) as HTMLButtonElement;
    const short = price - this.shop.money();
    btn.disabled = short > 0;
    btn.onclick = () => {
      if (!this.shop.buy(key)) return;
      this.forSale = null;
      this.set(patch);
    };
    row.append(btn);
    if (short > 0) row.append(h('span', 'why', `${t('short')}${short} ${t('coins')}`));
    return [card, row];
  }

  private renderChassis(cur: string | undefined): void {
    const out: HTMLElement[] = [];
    for (const z of ['S', 'M', 'L'] as const) {
      out.push(h('div', 'group', frameName(z, GAME_DATA.frames[z].name)));
      for (const [k, c] of Object.entries(GAME_DATA.chassis)) {
        if (c.frame !== z) continue;
        const lg = GAME_DATA.parts.legs[c.legs],
          df = GAME_DATA.parts.defense[c.defense];
        const acts = [lg.act, df.act]
          .filter((a): a is string => !!a)
          .map((a) => actionName(a, GAME_DATA.actions[a]?.name ?? a))
          .join('・');
        const on = k === cur;
        const card = this.card(on, chassisName(k, c.name), [on ? descText(c.d) : '', acts]);
        const patch = { frame: c.frame, legs: c.legs, defense: c.defense };
        this.hover(card, patch);
        out.push(...this.shopCard(card, `chassis.${k}`, patch));
      }
    }
    this.list.replaceChildren(...out);
  }

  private renderArms(): void {
    const b = this.build;
    const out: HTMLElement[] = [];
    for (const [slot, label] of ARMS) {
      out.push(h('div', 'group', t(label)));
      for (const [k, p] of Object.entries(GAME_DATA.parts[slot])) {
        const on = b[slot] === k;
        const lines = [on ? descText(p.d) : ''];
        if (p.act) lines.push(`${t('acts')}: ${actionName(p.act, GAME_DATA.actions[p.act]?.name ?? p.act)}`);
        const badge = p.fit ? { text: `${p.fit}${t('fit')}`, hit: p.fit === b.frame } : undefined;
        const card = this.card(on, k === 'none' ? t('none') : partName(k, p.name), lines, badge);
        const patch = { [slot]: k } as Partial<Build>;
        this.hover(card, patch);
        out.push(...this.shopCard(card, `${slot}.${k}`, patch));
      }
    }
    this.list.replaceChildren(...out);
  }

  private renderPaint(): void {
    const b = this.build,
      p = b.paint!;
    const out: HTMLElement[] = [];
    out.push(h('div', 'group', t('name')));
    const input = h('input', 'name') as HTMLInputElement;
    input.maxLength = 12;
    input.value = b.name;
    input.onchange = () => this.set({ name: input.value.trim() || b.name });
    out.push(input);
    const swatches = (key: 'c1' | 'c2', label: UiKey) => {
      out.push(h('div', 'group', t(label)));
      const row = h('div', 'swrow');
      for (const c of PAINTS) {
        const sw = h('button', 'sw' + (p[key] === c ? ' on' : '')) as HTMLButtonElement;
        sw.style.background = c;
        sw.setAttribute('aria-label', c);
        sw.onclick = () => this.set({ paint: { ...p, [key]: c } });
        row.append(sw);
      }
      out.push(row);
    };
    swatches('c1', 'body');
    swatches('c2', 'accent');
    const choice = (label: UiKey, keys: string[], cur: string, name: (k: string) => string, k2: 'pat' | 'em') => {
      out.push(h('div', 'group', t(label)));
      const row = h('div', 'chiprow');
      for (const k of keys) {
        const btn = h('button', 'chip' + (cur === k ? ' on' : ''), name(k)) as HTMLButtonElement;
        btn.onclick = () => this.set({ paint: { ...p, [k2]: k } });
        row.append(btn);
      }
      out.push(row);
    };
    choice('pattern', PATTERN_KEYS, p.pat, patternName, 'pat');
    choice('emblem', EMBLEM_KEYS, p.em, emblemName, 'em');
    out.push(h('p', 'note', t('paintNote')));
    this.list.replaceChildren(...out);
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  tick(dt: number): void {
    this.view.draw(dt);
  }
}
