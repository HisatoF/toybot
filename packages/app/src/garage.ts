/**
 * ガレージ（ADR-098）: 起動して最初に入る中心の画面。
 * 自分のマシンを展示台で立体に見せ、車体・武装・塗りを変えるとその場で形と数値が変わる。
 * ここからリーグの次の相手へ挑む（ADR-096）。
 * ホーム（menu-screens.ts）から入る。店も同じ展示台を使うので、ここで右の枠だけを店に差し替える（ADR-135・137）。
 * 見出しは「戻る＋画面の名前」（nav.ts）。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import type { ShopAccess } from './shop-access';
import { stats } from '@toybot/engine';
import { ShowroomView } from '@toybot/render';
import { closeChipPicker, condShelf, renderChips } from './chips';
import { takeSpotTab } from './tactics-memo';
import { isSeen } from './list-prefs';
import { leaveShop, SHOP_TABS, shopTabs, type ShopTab } from './shop-screen';
import { renderHead } from './nav';
import type { NextMatch } from './menu-panels';
export type { NextMatch } from './menu-panels';
import { paintPanel } from './garage-paint';
import { artOf } from './shop-tiles';
import { PartPicker } from './picker';
import { loadWarn } from './picker-num';
import { guideScouted } from './guide';
import { scoutCard } from './scout';
import { keyLabel, statLabel, type StatIcon } from './stat-icons';
import { actionHelp, actionName, chassisName, frameName, leagueName, npcName, partName, t, type UiKey } from './i18n';

/** ガレージ（組む）と店（買う） */
export type Place = 'garage' | 'shop';
type Tab = 'chassis' | 'arms' | 'chips' | 'paint';
const TAB_LABEL: Record<Tab, UiKey> = { chassis: 'tabChassis', arms: 'tabArms', chips: 'tabChips', paint: 'tabPaint' };
/** タブの絵（線の絵。文字より先に目に入る、ADR-102 の 1）。車体・作戦・塗りは Lucide（car・cpu・brush）、武装は手描き */
const TAB_ICON: Record<Tab, string> = {
  chassis:
    '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  arms: '<path d="M4 15h9l2-3h5v-2h-5l-2-3H4z"/><path d="M7 15v3"/>',
  chips:
    '<path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  paint:
    '<path d="m11 10 3 3"/><path d="M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z"/><path d="M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031"/>',
};
const icon = (k: Tab) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TAB_ICON[k]}</svg>`;

/** 小さな要素づくり。文字は textContent で入れる（名前に記号が入っても安全） */
function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export class GarageScreen {
  readonly view: ShowroomView;
  private tab: Tab = 'chassis';
  private canvas = document.getElementById('showroom') as HTMLCanvasElement;
  private list = document.getElementById('glist')!;
  /** パーツの「詳しく」の札を重ねる場所（part-detail.ts） */
  private detailEl = document.getElementById('gdetail')!;
  private tabs = document.getElementById('gtabs')!;
  private statsEl = document.getElementById('gstats')!;
  /** 相手の下見の札を開いているか */
  private scoutOpen = false;
  /** 説明を開いている行動（数値の札の「使える行動」） */
  private actOpen: string | null = null;
  private nameEl = document.getElementById('gname')!;
  private oppEl = document.getElementById('gopp')!;
  private fightBtn = document.getElementById('fightBtn') as HTMLButtonElement;
  private freeBtn = document.getElementById('freeBtn') as HTMLButtonElement;
  private hint = document.getElementById('ghint')!;
  private next: NextMatch;
  private moneyEl = document.getElementById('gmoney')!;
  /** 車体・武装の一覧（picker.ts） */
  private picker: PartPicker;
  /** 組む（ガレージ）か買う（店）か、店で開いている棚 */
  private dest: Place = 'garage';
  private shopTab: ShopTab = 'arms';
  private navEl = document.getElementById('gnav')!;
  private foot = document.querySelector<HTMLElement>('#garageScr .gfoot')!;
  /** 前に出したコインの数（増減を見せるため） */
  private shownMoney: number | null = null;

  constructor(
    pixelRatio: number,
    public build: Build,
    private onChange: (b: Build) => void,
    next: NextMatch,
    readonly shop: ShopAccess,
    /** league: リーグの次の相手に挑む。free: フリー対戦（ADR-106） */
    private onFight: (me: Build, kind: 'league' | 'free' | 'practice') => void,
    /** 見出しの「ホーム」 */
    private onHome: () => void,
  ) {
    this.next = next;
    this.picker = new PartPicker(this);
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
    const fight = (k: 'free' | 'league') => () => stats(GAME_DATA, this.build).valid && this.onFight(this.build, k);
    this.freeBtn.onclick = fight('free');
    this.fightBtn.onclick = fight('league');
    this.view.setBuild(build, GAME_DATA.frames[build.frame].r);
    this.render();
  }

  /** 次の相手を差し替える（試合から戻ったとき） */
  setNext(next: NextMatch): void {
    this.next = next;
    this.render();
  }

  set(patch: Partial<Build>): void {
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

    renderHead(this.navEl, this.dest, () => this.onHome(), 'navHome');
    // 下の挑戦ボタンは組むときだけ（買う間は隠す、1画面1目的）
    this.foot.hidden = this.dest === 'shop';
    // 店は品の札を並べるので右の枠を広げる（展示台は小さくなっても付けた姿は見える）
    const scr = document.getElementById('garageScr')!;
    if (scr.classList.contains('shopping') !== (this.dest === 'shop')) {
      scr.classList.toggle('shopping', this.dest === 'shop');
      requestAnimationFrame(() => this.resize());
    }
    // 一覧を描き直すと中身が入れ替わってスクロールが一番上に戻るので、見ていた位置を覚えて戻す
    // （作戦の入れ替え・選び窓・付け替えのたびに上へ飛ばされないように。タブを替えたときは呼ぶ側が 0 に戻す）
    const scroll = this.list.scrollTop;
    // タブを替えたときの「下から現れる」印は、次に描き直すときに外す（付け替えのたびに一覧全体が動かないように）
    this.list.classList.remove('enter');
    if (this.dest === 'shop') this.renderShop(chKey);
    else this.renderTabs(b, chKey);
    this.list.scrollTop = scroll;
    this.renderDetail();

    this.renderNext();
    this.renderMoney();
    this.fightBtn.disabled = !s.valid;
    this.freeBtn.disabled = !s.valid;
    if (!s.valid) this.oppEl.append(h('span', 'why', t('overW')));
    this.hint.textContent = t('drag');
  }

  /** ガレージのタブと一覧（持ち物だけ） */
  private renderTabs(b: Build, chKey: string | undefined): void {
    // 結果の札の振り返りでチップを押して来たときは、作戦タブを開く
    if (takeSpotTab()) this.tab = 'chips';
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
    if (this.tab === 'chassis') this.list.replaceChildren(...this.picker.chassis(chKey));
    else if (this.tab === 'arms') this.list.replaceChildren(...this.picker.arms());
    else if (this.tab === 'chips')
      this.list.replaceChildren(
        ...renderChips(
          b,
          (chips) => this.set({ chips }),
          this.shop,
          () => this.render(),
          () => this.onFight(this.build, 'practice'),
          (special, specialSub) => this.set({ special, specialSub }),
          (aims) => this.set({ aims: aims.length ? aims : undefined }),
        ),
      );
    else this.list.replaceChildren(...paintPanel(b, (p) => this.set(p)));
  }

  /** 店の画面: 下の段は棚、一覧は並んでいる品とこれから並ぶ品 */
  private renderShop(chKey: string | undefined): void {
    this.tabs.replaceChildren(...shopTabs(this.shopTab, (k) => this.setShopTab(k)));
    if (this.shopTab === 'chassis') this.list.replaceChildren(...this.picker.chassis(chKey));
    else if (this.shopTab === 'arms') this.list.replaceChildren(...this.picker.arms());
    else
      this.list.replaceChildren(
        ...condShelf(
          this.shop,
          () => this.render(),
          (k) => !isSeen(k),
        ),
      );
  }

  /** ガレージ・店の画面を出るとき（店なら並んでいた品を見たことにする） */
  leave(): void {
    if (this.dest === 'shop') leaveShop(this.shop);
    this.picker.closeDetail();
    closeChipPicker();
  }

  /** ホームから入る（店ならガレージには戻らずホームへ戻る） */
  enter(d: Place): void {
    this.go(d);
    this.render();
  }

  /** 組む・買うを切り替える（店を出るときは並んでいた品を見たことにする） */
  go(d: Place, shopTab?: ShopTab): void {
    if (d === 'shop')
      this.shopTab = shopTab ?? (this.tab === 'chassis' ? 'chassis' : this.tab === 'chips' ? 'cond' : 'arms');
    if (this.dest === d && d !== 'shop') return;
    if (this.dest === 'shop' && d !== 'shop') leaveShop(this.shop);
    this.dest = d;
    this.picker.shopMode = d === 'shop';
    this.picker.closeDetail();
    closeChipPicker();
    this.render();
    this.list.scrollTop = 0;
  }

  private setShopTab(k: ShopTab): void {
    if (this.shopTab === k) return;
    this.shopTab = k;
    this.picker.closeDetail();
    this.render();
    this.list.scrollTop = 0;
  }

  private setTab(k: Tab): void {
    if (this.tab === k) return;
    this.tab = k;
    this.picker.closeDetail();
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
    if (n >= 0 && this.dest === 'shop') {
      if (SHOP_TABS[n]) this.setShopTab(SHOP_TABS[n][0]);
    } else if (n >= 0) this.setTab((Object.keys(TAB_LABEL) as Tab[])[n]);
  }

  /** パッドの LB・RB: タブを1つ前・後ろへ（端から端へ回る） */
  cycleTab(d: 1 | -1): void {
    if (this.dest === 'shop') {
      const i = SHOP_TABS.findIndex(([k]) => k === this.shopTab);
      return this.setShopTab(SHOP_TABS[(i + d + SHOP_TABS.length) % SHOP_TABS.length][0]);
    }
    const ks = Object.keys(TAB_LABEL) as Tab[];
    this.setTab(ks[(ks.indexOf(this.tab) + d + ks.length) % ks.length]);
  }

  /** 開いている札・選び窓を閉じる（Esc・パッドの B）。何かしたら true（false ならホームへ） */
  closePopup(): boolean {
    if (!this.picker.closeDetail() && !closeChipPicker()) return false;
    this.render();
    return true;
  }

  /** パッドの LT・RT: 武装タブの差し込み口を切り替える */
  cycleSlot(d: 1 | -1): void {
    if ((this.dest === 'shop' ? this.shopTab : this.tab) !== 'arms') return;
    this.picker.cycleSlot(d);
    this.render();
  }

  /** 車体・武装タブで「詳しく」を開いていれば札を重ね、展示台の数値にも付けたときの増減を出す */
  private renderDetail(): void {
    const tab = this.dest === 'shop' ? this.shopTab : this.tab;
    const d = tab === 'chassis' || tab === 'arms' ? this.picker.sheet() : null;
    this.detailEl.hidden = !d;
    // 店ではモーダルの専用画面にする: 左に品の大きな絵、右に詳しくの札。外側を押すと閉じる
    const modal = !!d && this.dest === 'shop';
    this.detailEl.classList.toggle('modal', modal);
    if (modal) {
      const box = h('div', 'smodal');
      box.append(artOf(d.entry, this.build), d.el);
      this.detailEl.replaceChildren(box);
      this.detailEl.onclick = (ev) => {
        if (ev.target === this.detailEl && this.picker.closeDetail()) this.render();
      };
    } else {
      this.detailEl.onclick = null;
      this.detailEl.replaceChildren(...(d ? [d.el] : []));
    }
    if (d) this.preview(d.patch);
  }

  /** パッドの Start: 大きなボタン（挑戦）を押す */
  fight(): void {
    if (this.foot.hidden) return;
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
    // オンラインで、まだサーバーが確かめていない分（ADR-126）
    const p = this.shop.pending();
    if (p) {
      this.moneyEl.append(h('span', 'pending', `${t('pending')} ${p > 0 ? '+' : ''}${p}`));
      this.moneyEl.title += ` (${t('pending')} ${p})`;
    }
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
    // 相手の下見: 組みながら相手の装備と得意な距離を確かめられる（札は右の板の下の帯の上に出す）
    const scout = h('button', 'ghost gscout' + (this.scoutOpen ? ' on' : ''), t('scoutBtn')) as HTMLButtonElement;
    scout.onclick = () => {
      this.scoutOpen = !this.scoutOpen;
      if (this.scoutOpen) guideScouted();
      this.render();
    };
    this.oppEl.append(scout);
    this.oppEl.querySelector('.scout')?.remove();
    if (this.scoutOpen)
      this.oppEl.append(
        scoutCard(o, () => {
          this.scoutOpen = false;
          this.render();
        }),
      );
    this.fightBtn.textContent = t(retry ? 'retry' : lg ? 'fight' : 'freeFight');
    // フリー対戦（小さいボタン）: いつでも選べて、勝てばコイン。リーグの進みには数えない。制覇後は大きいボタンが同じ役目
    this.freeBtn.hidden = !lg;
    this.freeBtn.replaceChildren(
      h('b', '', t('freeFight')),
      h('small', '', `${t('winGet')}${this.shop.freePrize()} ${t('coins')}`),
    );
  }

  /** 候補の構成に触れている間、数値の増減を先に見せる（ADR-102: 選ぶ前に結果が見える） */
  /** 行動の説明の1行: 名前・何をするか・どのパーツで使えるか */
  private actNote(a: string, b: Build): HTMLElement {
    const { parts } = GAME_DATA;
    const from = (['main', 'sub', 'device', 'legs', 'defense'] as const)
      .filter((s) => parts[s][b[s]]?.act === a)
      .map((s) => partName(b[s], parts[s][b[s]].name));
    const p = h('p', 'acthelp');
    p.append(h('b', '', actionName(a, GAME_DATA.actions[a]?.name ?? a)), actionHelp(a));
    if (from.length) p.append(h('small', '', `${from.join('・')}${t('actFrom')}`));
    return p;
  }

  preview(patch: Partial<Build> | null): void {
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
    const bar = (k: 'weight' | 'output', v: number, cap: number, nv?: number) => {
      const shown = nv ?? v;
      const row = h('div', `meter m-${k}` + (shown > cap ? (k === 'weight' ? ' exceed' : ' strain') : ''));
      const val = h('span', 'v', `${shown} / ${cap}`);
      const d = delta(v, nv, false);
      if (d) val.prepend(d);
      const key = h('span', 'k');
      key.append(statLabel(k, t(k)));
      row.append(key, val);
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
      ['armorS', s.armor, n?.armor],
      ['spd', s.spd, n?.spd],
    ] as [UiKey, number, number | undefined][]) {
      const box = h('div', 'num');
      const big = h('b', '', String(nv ?? v));
      const lab = h('span', '');
      lab.append(keyLabel(k, t(k), false, 14));
      box.append(big, lab);
      const d = delta(v, nv);
      if (d) box.append(d);
      nums.append(box);
    }
    const acts = h('div', 'acts');
    acts.append(h('span', 'k', t('acts')));
    const shownActs = (n ?? s).acts;
    for (const a of shownActs) {
      // 行動は押すと説明が出る（もう一度押すと閉じる）
      const pill = h(
        'button',
        'pill' + (n && !s.acts.includes(a) ? ' new' : '') + (this.actOpen === a ? ' on' : ''),
        actionName(a, GAME_DATA.actions[a]?.name ?? a),
      ) as HTMLButtonElement;
      pill.title = actionHelp(a) || t('actTap');
      pill.setAttribute('aria-expanded', String(this.actOpen === a));
      pill.onclick = () => {
        this.actOpen = this.actOpen === a ? null : a;
        this.renderStats(next);
      };
      acts.append(pill);
    }
    if (this.actOpen && !shownActs.includes(this.actOpen)) this.actOpen = null;
    if (this.actOpen) acts.append(this.actNote(this.actOpen, next ?? this.build));
    if (n)
      for (const a of s.acts)
        if (!n.acts.includes(a)) acts.append(h('span', 'pill gone', actionName(a, GAME_DATA.actions[a]?.name ?? a)));
    const v = n ?? s;
    const warn = h('div', v.valid ? 'warn strain' : 'warn', loadWarn(v)); // 重量超過は赤、出力超過は黄（ADR-184）
    warn.hidden = !warn.textContent;
    this.statsEl.classList.toggle('previewing', !!n);
    this.statsEl.replaceChildren(
      nums,
      bar('weight', s.weight, s.wcap, n?.weight),
      bar('output', s.output, s.ocap, n?.output),
      acts,
      warn,
    );
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  tick(dt: number): void {
    this.view.draw(dt);
  }
}
