/**
 * ガレージ（ADR-098）: 起動して最初に入る中心の画面。
 * 自分のマシンを展示台で立体に見せ、車体・武装・塗りを変えるとその場で形と数値が変わる。
 * ここからリーグの次の相手へ挑む（ADR-096）。
 * ホーム（menu-screens.ts）から入る。店も同じ展示台を使うので、ここで右の枠だけを店に差し替える（ADR-135・137）。
 * 見出しは「戻る＋画面の名前」（nav.ts）。
 */
import type { Build } from '@toybot/types';
import type { Wallet } from '@toybot/economy';
import { GAME_DATA } from '@toybot/data';
import type { ShopAccess } from './shop-access';
import { stats } from '@toybot/engine';
import { ShowroomView } from '@toybot/render';
import { closeChipPicker, condShelf, renderChips, showTactics } from './chips';
import { spotChip, takeSpotTab } from './tactics-memo';
import type { EditTarget } from './result-tuning';
import type { Kind, Rival } from './solo-match';
import { TrialSession, type Trial, type TrialReport } from './trial';
import { practiceLabel, trialControls } from './trial-garage';
import { restoreTrial } from './trial-changes';
import { isSeen } from './list-prefs';
import { leaveShop, SHOP_TABS, shopTabs, type ShopTab } from './shop-screen';
import { renderHead, navIcon, type Dest } from './nav';
import { portrait, type NextMatch } from './menu-panels';
export type { NextMatch } from './menu-panels';
import { paintPanel } from './garage-paint';
import { artOf } from './shop-tiles';
import { PartPicker } from './picker';
import { GarageStats } from './garage-stats';
import { guideScouted } from './guide';
import { scoutCard } from './scout';
import { starCount } from './star-board';
import { leagueName, npcName, t } from './i18n';
import { GARAGE_TABS, garageTabs, type Tab } from './garage-tabs';
import { h } from './dom';
import { sizeTag } from './size-tag';

/** ガレージ（組む）と店（買う） */
export type Place = 'garage' | 'shop';

export class GarageScreen {
  readonly view: ShowroomView;
  private tab: Tab = 'chassis';
  private canvas = document.getElementById('showroom') as HTMLCanvasElement;
  private list = document.getElementById('glist')!;
  private listScroll = 0;
  /** パーツの「詳しく」の札を重ねる場所（part-detail.ts） */
  private detailEl = document.getElementById('gdetail')!;
  private tabs = document.getElementById('gtabs')!;
  private info = new GarageStats(document.getElementById('gstats')!);
  private tryBtn = h('button', 'secondary gpractice');
  private onStand: string | null = null;
  /** 相手の下見の札を開いているか */
  private scoutOpen = false;
  private nameEl = document.getElementById('gname')!;
  private oppEl = document.getElementById('gopp')!;
  private fightBtn = document.getElementById('fightBtn') as HTMLButtonElement;
  private freeBtn = document.getElementById('freeBtn') as HTMLButtonElement;
  private hint = document.getElementById('ghint')!;
  private next: NextMatch;
  private moneyEl = document.getElementById('gmoney')!;
  private previous?: Rival;
  private trial?: TrialSession;
  private lastMatch = h('div', 'glast');
  private rehearse = h('button', 'grehearse');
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
    private onFight: (me: Build, kind: Kind, previous?: Rival) => void,
    /** 見出しの戻り先は、この画面を開いた所。 */
    private onBack: () => void,
    private wallet: () => Wallet,
    private readonly backDest: () => Dest | 'home' = () => 'home',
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
    const fight = (k: 'free' | 'league' | 'practice') => () =>
      stats(GAME_DATA, this.build).valid && this.onFight(this.build, k);
    this.freeBtn.before(this.tryBtn);
    this.moneyEl.before(this.lastMatch);
    this.rehearse.onclick = () => {
      if (this.previous && stats(GAME_DATA, this.build).valid) this.onFight(this.build, 'practice', this.previous);
    };
    this.tryBtn.onclick = fight('practice');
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
    this.applyBuild({ ...this.build, ...patch, paint: { ...this.build.paint!, ...(patch.paint ?? {}) } });
  }

  /** 控えへの切り替え・複製で別のマシンに比較元を上書きしない。 */
  replaceBuild(build: Build): void {
    this.trial = undefined;
    this.applyBuild(build);
  }

  private applyBuild(build: Build): void {
    this.build = build;
    this.onChange(this.build);
    this.onStand = null;
    this.view.setBuild(this.build, GAME_DATA.frames[this.build.frame].r);
    this.render();
  }

  render(): void {
    // 表示へ切り替えた直後に main.ts の labels が一度だけ描く。
    const scr = document.getElementById('garageScr')!;
    if (scr.hidden) return;
    const b = this.build;
    const s = stats(GAME_DATA, b);
    const chKey = Object.entries(GAME_DATA.chassis).find(
      ([, c]) => c.frame === b.frame && c.legs === b.legs && c.defense === b.defense,
    )?.[0];

    // 名前と大きさの札（車体の名前の注釈は付けない、ADR-202。大きさは ADR-277）
    const big = h('div', 'big', b.name);
    big.append(' ', sizeTag(b.frame));
    this.nameEl.replaceChildren(big);

    renderHead(this.navEl, this.dest, () => this.onBack(), this.backDest());
    // 共通の展示台。店は看板と背景が替わる。
    if (scr.classList.contains('shopping') !== (this.dest === 'shop')) {
      scr.classList.toggle('shopping', this.dest === 'shop');
      requestAnimationFrame(() => this.resize());
    }
    // 一覧を描き直すと中身が入れ替わってスクロールが一番上に戻るので、見ていた位置を覚えて戻す
    // （作戦の入れ替え・選び窓・付け替えのたびに上へ飛ばされないように。タブを替えたときは呼ぶ側が 0 に戻す）
    // 詳しくの札を開く間は挑戦の帯が隠れて一覧の高さが変わる。開く直前の値を保持する。
    if (this.detailEl.hidden) this.listScroll = this.list.scrollTop;
    // タブを替えたときの「下から現れる」印は、次に描き直すときに外す（付け替えのたびに一覧全体が動かないように）
    this.list.classList.remove('enter');
    if (this.dest === 'shop') this.renderShop(chKey);
    else this.renderTabs(b, chKey);
    this.renderDetail();
    // 試着中の機体で出られると誤解させないように、詳しくの札では装備か閉じる操作を優先。
    this.foot.hidden = this.dest === 'shop' || !this.detailEl.hidden;
    this.renderLast(s.valid);
    this.renderMoney();
    this.fightBtn.disabled = !s.valid;
    this.freeBtn.disabled = !s.valid;
    this.tryBtn.disabled = !s.valid;
    if (!this.foot.hidden) this.renderNext();
    this.list.scrollTop = this.listScroll;
    this.hint.textContent = t('drag');
  }

  /** ガレージのタブと一覧（持ち物だけ） */
  private renderTabs(b: Build, chKey: string | undefined): void {
    // 結果の札の振り返りでチップを押して来たときは、作戦タブを開く
    if (takeSpotTab()) {
      this.tab = 'chips';
      showTactics();
    }
    // タブ
    this.tabs.replaceChildren(...garageTabs(this.tab, (k) => this.setTab(k)));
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
          undefined, // 練習試合は全タブ共通の下の帯から
          (special, specialSub) => this.set({ special, specialSub }),
          (aims) => this.set({ aims: aims.length ? aims : undefined }),
        ),
      );
    else this.list.replaceChildren(...paintPanel(b, (p) => this.set(p), this.shop.looks));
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
    this.previous = undefined;
    this.trial = undefined;
    this.lastMatch.replaceChildren();
    if (this.dest === 'shop') leaveShop(this.shop);
    this.picker.closeDetail();
    this.scoutOpen = false;
    closeChipPicker();
  }

  /** 結果からの移動中だけ、直前の相手と場所を練習用に残す。 */
  afterMatch({ b, stage }: Rival, target?: EditTarget, trial?: TrialReport, restore?: boolean): void {
    this.previous = { b, stage };
    this.trial = trial && trial.a.name === this.build.name ? new TrialSession(trial) : undefined;
    if (restore && this.trial?.previous) this.restore(this.trial, this.trial.previous);
    this.enter('garage', target?.tab);
    if (target?.tab === 'chips') spotChip(target.role, target.n);
    if (target?.tab === 'arms') this.picker.slot = 'main';
  }

  private restore(session: TrialSession, source: Trial): void {
    if (session !== this.trial) return;
    const build = restoreTrial(source.a, this.build, this.wallet());
    if (build) this.applyBuild(build);
  }

  shopItem(item: string): void {
    this.go('shop', 'arms');
    this.picker.openShopItem(item);
  }

  /** 見えてから焦点を移す。チップは作戦タブが選んだ札へ移す。 */
  focusEditor(target?: EditTarget): void {
    if (target?.tab === 'chips') return;
    const next =
      this.detailEl.querySelector<HTMLElement>('.pmain:not(:disabled)') ?? this.tabs.querySelector<HTMLElement>('.on');
    next?.focus({ preventScroll: true });
  }

  /** 初回の案内では、特殊チップを最後に見ていたときも作戦を開く。 */
  enter(d: Place, tab?: Tab): void {
    if (d === 'garage' && tab) {
      this.tab = tab;
      if (tab === 'chips') showTactics();
      this.list.scrollTop = 0;
    }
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
    this.tabs.querySelector<HTMLElement>('.on')?.focus({ preventScroll: true });
  }

  private setTab(k: Tab): void {
    if (this.tab === k) return;
    this.tab = k;
    this.picker.closeDetail();
    closeChipPicker();
    this.render();
    this.list.scrollTop = 0;
    this.list.classList.remove('enter');
    void this.list.offsetWidth;
    this.list.classList.add('enter');
    this.tabs.querySelector<HTMLElement>('.on')?.focus({ preventScroll: true });
  }

  /** キーボード: 1〜4 でタブを選ぶ（名前の入力中は何もしない） */
  key(e: KeyboardEvent): void {
    const tgt = e.target as HTMLElement | null;
    if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'SELECT')) return;
    const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code);
    if (n >= 0 && this.dest === 'shop') {
      if (SHOP_TABS[n]) this.setShopTab(SHOP_TABS[n][0]);
    } else if (n >= 0) this.setTab(GARAGE_TABS[n]);
  }

  /** パッドの LB・RB: タブを1つ前・後ろへ（端から端へ回る） */
  cycleTab(d: 1 | -1): void {
    if (this.dest === 'shop') {
      const i = SHOP_TABS.findIndex(([k]) => k === this.shopTab);
      return this.setShopTab(SHOP_TABS[(i + d + SHOP_TABS.length) % SHOP_TABS.length][0]);
    }
    const ks = GARAGE_TABS;
    this.setTab(ks[(ks.indexOf(this.tab) + d + ks.length) % ks.length]);
  }

  /** 開いている札・選び窓を閉じる（Esc・パッドの B）。何かしたら true（false なら元の画面へ） */
  closePopup(): boolean {
    if (!this.detailEl.hidden) return this.picker.dismiss();
    if (closeChipPicker(true)) this.render();
    else if (this.scoutOpen) this.toggleScout();
    else return false;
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
    this.list.inert = !!d;
    if (d) this.scoutOpen = false;
    // 店ではモーダルの専用画面にする: 左に品の大きな絵、右に詳しくの札。外側を押すと閉じる
    const modal = !!d && this.dest === 'shop';
    this.detailEl.classList.toggle('modal', modal);
    if (modal) {
      const box = h('div', 'smodal');
      box.append(artOf(d.entry, this.build), d.el);
      this.detailEl.replaceChildren(box);
    } else {
      this.detailEl.replaceChildren(...(d ? [d.el] : []));
    }
    this.detailEl.onclick = d
      ? (ev) => {
          if (ev.target === this.detailEl) this.picker.dismiss();
        }
      : null;
    // 一覧は数値だけを比較。詳しくの札を開いたときだけ展示台の姿も変え、保存は「付ける」まで待つ。
    const candidate = d && !d.entry.on && !modal ? d : null;
    const id = candidate?.entry.id ?? null;
    if (this.onStand !== id) {
      this.onStand = id;
      const shown = candidate ? { ...this.build, ...candidate.patch } : this.build;
      this.view.setBuild(shown, GAME_DATA.frames[shown.frame].r);
    }
    this.info.render(this.build, d && !d.entry.on ? d.patch : null, d?.entry.title, !!candidate);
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

  /** 直前の相手をリーグの次の相手と混同しないよう、練習の相手を明示する。 */
  private renderLast(valid: boolean): void {
    const last = this.previous;
    this.lastMatch.hidden = !last || this.foot.hidden;
    this.tryBtn.hidden = !!last && last.b.name === this.next.opp.name && last.stage === this.next.league?.stage;
    if (!last || this.lastMatch.hidden) return;
    const session = this.trial;
    const label = practiceLabel(last, this.rehearse, valid, session?.baseline.pinned);
    this.lastMatch.replaceChildren(label, this.rehearse);
    if (!session) return;
    this.lastMatch.append(
      ...trialControls(session, this.build, valid, this.wallet(), {
        run: () => {
          if (session === this.trial && stats(GAME_DATA, this.build).valid)
            this.onFight(this.build, 'practice', { ...last, compare: session.baseline });
        },
        restore: (source) => this.restore(session, source),
        toggle: () => {
          session.togglePin();
          this.renderLast(valid);
          this.lastMatch.querySelector<HTMLButtonElement>('.gtrial-pin')?.focus({ preventScroll: true });
        },
      }),
    );
  }

  /** リーグのどこにいて、次は誰か。次の一手は大きなボタン1つ（ADR-102） */
  private renderNext(): void {
    const { opp: o, league: lg, beaten, retry } = this.next;
    const head = h('span', 'k');
    if (lg) {
      head.append(h('span', '', leagueName(lg.key, lg.name)));
      // 星のリーグは星の数（ADR-217）、勝ち抜きのリーグは倒した数の点
      const dots = h('span', 'dots');
      lg.npcs.forEach((_, i) => dots.append(h('i', i < beaten ? 'done' : i === beaten ? 'now' : '')));
      head.append(this.next.stars ? starCount(this.next.stars) : dots);
    } else head.textContent = t('allClear');
    const scout = h('button', 'gscout' + (this.scoutOpen ? ' on' : ''));
    const label = h('span', 'gbrief');
    const rival = h('b', 'grival', npcName(o.name));
    rival.append(' ', sizeTag(o.frame));
    label.append(head, rival, h('small', '', t('scoutBtn')));
    if (retry) label.append(h('span', 'retry', t('lostLast')));
    scout.append(portrait(o, 1, 'gportrait'), label);
    scout.setAttribute('aria-expanded', String(this.scoutOpen));
    scout.onclick = () => this.toggleScout();
    this.oppEl.replaceChildren(scout);
    if (this.fightBtn.disabled) this.oppEl.append(h('span', 'why', t('overW')));
    if (this.scoutOpen) this.oppEl.append(scoutCard(o, () => this.toggleScout()));
    this.tryBtn.textContent = t(this.previous ? 'rvPracticeNext' : 'garagePractice');
    this.tryBtn.title = t('practiceNote');
    this.fightBtn.innerHTML = navIcon('play', 20);
    this.fightBtn.append(h('span', '', t(retry ? 'retry' : lg ? 'fight' : 'freeFight')));
    // フリー対戦（小さいボタン）: いつでも選べて、勝てばコイン。リーグの進みには数えない。制覇後は大きいボタンが同じ役目
    this.freeBtn.hidden = !lg;
    this.freeBtn.replaceChildren(
      h('b', '', t('freeFight')),
      h('small', '', `${t('winGet')}${this.shop.freePrize()} ${t('coins')}`),
    );
  }

  private toggleScout(): void {
    this.scoutOpen = !this.scoutOpen;
    if (this.scoutOpen) guideScouted();
    this.renderNext();
    this.oppEl
      .querySelector<HTMLElement>(this.scoutOpen ? '.scout .sclose' : '.gscout')
      ?.focus({ preventScroll: true });
  }

  preview(patch: Partial<Build> | null, label?: string): void {
    if (this.detailEl.hidden) this.info.render(this.build, patch, label);
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  tick(dt: number): void {
    this.view.draw(dt);
  }
}
