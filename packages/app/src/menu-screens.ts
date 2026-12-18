/**
 * 入り口（ホーム）と、対戦（戦い方を選ぶ）・リーグ戦・予想と観戦の画面（ADR-137 を更新。形は ADR-204）。
 * - ホーム: 行き先は大きな札 3 枚（対戦・ガレージ・店）。対戦の札がいちばん大きい（よく使う道を先に、ADR-102 の 3）
 * - 対戦: 戦い方を選ぶ。左にリーグ戦の大きな札、右にフリー対戦・チーム戦（2 対 2）・予想と観戦（勝ち抜き戦（試作）は隠している、ADR-215）
 *   hisato:「メニュー画面は、対戦の中にリーグ戦(対戦)、フリー対戦、勝ち抜き戦、チーム戦を入れる形にしてはどうか。（予想・観戦も入れてもいいと思うが）」
 * - リーグ戦: 自分と次の相手を向かい合わせ、挑戦は大きなボタン1つ。上にリーグの表
 * - 予想・観戦: 勝敗予想と NPC どうしの観戦を、2台の絵の札で
 * ガレージと店は展示台を使うので garage.ts が描く。
 */
import type { Build, League } from '@toybot/types';
import type { Outcome } from '@toybot/economy';
import { GAME_DATA, LEAGUES } from '@toybot/data';
import { stats } from '@toybot/engine';
import { DEST_LABEL, moneyChip, navIcon, renderHead, type Dest } from './nav';
import { leagueRow, portrait, rivals, watchPanel, type NextMatch } from './menu-panels';
import { GUIDE, guideManualShown, guideOff, guideScouted, manualUnlocked, nextStep } from './guide';
import { scoutCard } from './scout';
import { shopShelf } from './shop-tiles';
import { bracket } from './bracket';
import { starBoard, starCount, taskLines } from './star-board';
import { completedTournament, renderTournamentEnd } from './tournament-end';
import { modeShown } from './modes';
import { leagueName, npcName, stageName, t } from './i18n';
import { $, h } from './dom';
import { sizeTag } from './size-tag';
import { iconSvg } from './ui-icons';

export type MenuPlace = 'home' | 'play' | 'versus' | 'watch';

export interface MenuHooks {
  /** 最初の持ち物より増えたか（店で買った。はじめての案内に使う） */
  bought: () => boolean;
  build: () => Build;
  /** チーム戦に出す自分の 2 台（札の絵）。出せるマシンが 2 台そろっていなければ null（ADR-203） */
  team: () => [Build, Build] | null;
  next: () => NextMatch;
  money: () => number;
  /** 店でまだ見ていない品の数 */
  newCount: () => number;
  /** ホームの店の札に並べる品（左・真ん中・右、shop-screen.ts の showcase） */
  showcase: () => string[];
  /** 品の値段（店の札の値札） */
  price: (key: string) => number;
  freePrize: () => number;
  leagueParent?: () => 'home' | 'play';
  go: (d: Dest | 'home' | 'settings', step?: 'read') => void;
  fight: (kind: 'league' | 'free') => void;
  /** 星のリーグで次の相手を選ぶ（ADR-217） */
  choose: (name: string) => void;
  /** 勝敗予想の窓（オフラインなら null、ADR-123） */
  predict: (() => void) | null;
  /** ランクマッチの窓（オフラインなら null） */
  ranked: (() => void) | null;
  /** 世界大会の窓を開く（オンラインのときだけ、ADR-183） */
  cup: (() => void) | null;
  watch: () => void;
}

/** 札の絵の窓 */
function art(cls: string, ...xs: HTMLElement[]): HTMLElement {
  const a = h('span', 'hart' + (cls ? ' ' + cls : ''));
  a.append(...xs);
  return a;
}
/** 2 台を大きく斜めに向かい合わせた絵（自分は左下、相手は右上） */
const duel = (me: Build, opp: Build) =>
  art(
    'duel',
    portrait(me, 0, 'hpic me', 480),
    portrait(opp, 1, 'hpic rival', 480),
    h('span', 'mmark', 'VS'),
    h('b', 'driver me', me.name),
    h('b', 'driver rival', npcName(opp.name)),
  );

/** 大きな札の行き先。押せないときは矢印を鍵に替える。 */
function actionMark(): HTMLElement {
  const arrow = h('span', 'navmark');
  arrow.innerHTML = iconSvg(
    '<path class="next" stroke-width="2.6" d="M4 12h15m-7-7 7 7-7 7"/><path class="closed" fill="var(--paper)" d="M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3"/>',
    22,
  );
  return arrow;
}

/** リーグの進み（倒した・次・この後）を点で */
function dots(n: NextMatch): HTMLElement {
  const d = h('span', 'dots');
  n.league?.npcs.forEach((_, i) => d.append(h('i', i < n.beaten ? 'done' : i === n.beaten ? 'now' : '')));
  return d;
}

export class MenuScreens {
  constructor(private hk: MenuHooks) {}

  /** 見出しの右端（コインと⚙）は index.html に置き、コインの数だけ描き直す */
  private money(p: MenuPlace): void {
    $(`${p}Money`).replaceChildren(moneyChip(this.hk.money()));
  }

  /** リーグで勝った直後か（次に対戦の画面を描くとき、勝ち上がりの動きを付ける。ADR-189） */
  private fresh = false;
  private completed?: League;
  private completedView?: League;
  private timer = 0;
  /** 勝った後に表を経ず整備して次の試合をした場合も、前の勝利を持ち越さない。 */
  beginLeagueMatch(): void {
    this.fresh = false;
    this.completed = this.completedView = undefined;
  }
  won(league: League | undefined, outcome: Outcome | undefined): void {
    this.fresh = true;
    this.completed = completedTournament(league, outcome);
  }
  openCompletedTournament(): boolean {
    this.completedView = this.completed;
    this.completed = undefined;
    if (!this.completedView) return false;
    this.fresh = false;
    this.scout = false;
    return true;
  }
  get pending(): boolean {
    return this.fresh;
  }
  /**
   * 対戦の画面で勝ち上がりを見せてから then を呼ぶ（表を押せばすぐ）。見せる動きがなければ、すぐ呼ぶ。
   * 待っている間にほかの画面へ移ったら、呼ばない
   */
  advance(then: () => void): void {
    const scr = $('versusScr'),
      box = scr.querySelector<HTMLElement>('.bracket');
    clearTimeout(this.timer);
    if (scr.hidden || !box?.querySelector('.fresh, .fresh-out')) return then();
    const reduced = getComputedStyle(box).getPropertyValue('--bk-anim').trim() === '0';
    const go = () => {
      clearTimeout(this.timer);
      box.onclick = null;
      if (!scr.hidden && box.isConnected) then();
    };
    box.classList.add('auto');
    box.onclick = go;
    this.timer = window.setTimeout(go, reduced ? 700 : 2600);
  }

  render(p: MenuPlace): void {
    clearTimeout(this.timer);
    if (p !== 'versus') {
      this.scout = false;
      this.completedView = undefined;
    }
    const focus = document.activeElement as HTMLElement | null;
    const route = focus?.dataset.route;
    const redraw = focus?.closest('.mscreen')?.id === p + 'Scr';
    this.money(p);
    if (p === 'home') this.home();
    else if (p === 'play') this.play();
    else if (p === 'versus') this.versus();
    else this.watch();
    // 通信後など、同じ画面で札を作り直したときも手元の選択位置を保つ。
    if (redraw && !focus?.isConnected) {
      const target = route
        ? $(p + 'Scr').querySelector<HTMLElement>('[data-route="' + route + '"]:not(:disabled)')
        : null;
      (target ?? this.first(p))?.focus({ preventScroll: true });
    }
  }

  /** パッドで最初に焦点を当てる物 */
  first(p: MenuPlace): HTMLElement | null {
    const root = $(`${p}Scr`);
    return (
      root.querySelector<HTMLElement>('.scout .sclose') ??
      root.querySelector<HTMLElement>(
        '.htile:not(:disabled), .vsact .primary:not(:disabled), .mcard .buy:not(:disabled)',
      ) ??
      root.querySelector<HTMLElement>('.vsact .secondary')
    );
  }

  /** パッドの Start: リーグ戦の画面なら挑戦、ホームと「対戦」ならリーグ戦へ */
  start(p: MenuPlace): void {
    if (p === 'home' || p === 'play') this.hk.go('versus');
    else if (p === 'versus') $('versusScr').querySelector<HTMLButtonElement>('.vsact .primary')?.click();
  }

  /** 行き先の札: 絵・名前（絵つき）・一言。badge = 名前の横の小さな札（数なら NEW n） */
  private tile(
    d: Dest,
    art: HTMLElement,
    sub: (string | HTMLElement)[],
    badge: number | string = 0,
  ): HTMLButtonElement {
    const b = h('button', `htile t-${d}`) as HTMLButtonElement;
    const name = h('span', 'hname');
    name.innerHTML = navIcon(d, 32);
    name.append(h('span', '', t(DEST_LABEL[d])));
    if (badge) name.append(h('span', 'n', typeof badge === 'string' ? badge : `NEW ${badge}`));
    const s = h('span', 'hsub');
    s.append(...sub);
    b.dataset.route = d;
    art.setAttribute('aria-hidden', 'true');
    b.append(art, name, s, actionMark());
    b.onclick = () => this.hk.go(d);
    return b;
  }

  /** リーグの進み: リーグの名前・倒した数の点・次の相手（全部倒した後は「全制覇」） */
  private progress(n: NextMatch): HTMLElement[] {
    const lg = n.league;
    return lg
      ? [
          h('b', '', leagueName(lg.key, lg.name)),
          n.stars ? starCount(n.stars) : dots(n),
          h('span', '', `${t('ladderNext')} ${npcName(n.opp.name)}`),
        ]
      : [h('b', '', t('allClear'))];
  }

  private home(): void {
    const n = this.hk.next();
    const me = this.hk.build();
    const logo = h('h1', 'hlogo', t('title'));
    const emblem = h('span', 'home-emblem');
    emblem.innerHTML =
      '<svg width="36" height="32" viewBox="0 0 36 32" fill="currentColor" aria-hidden="true"><path d="M0 7h9l4 5H3zM4 15h7l3 5H7zM36 7h-9l-4 5h10zM32 15h-7l-3 5h7z"/><path d="M18 1 29 15 18 31 7 15Z" fill="var(--a)" stroke="var(--ink)" stroke-width="2"/><path d="m19 7-7 10h5l-1 7 8-11h-6Z" fill="var(--ink)"/></svg>';
    logo.prepend(emblem);
    $('homeLeft').replaceChildren(logo);
    // 店の札: 棚に並んだ品の立体の絵（ほかの札と同じトイの見た目）。絵が作れなければ店の印
    const storefront = h('span', 'hicon');
    storefront.innerHTML = navIcon('shop', 64);
    const shelf = shopShelf(this.hk.showcase(), me, this.hk.price) ?? art('', storefront);
    const newN = this.hk.newCount();
    const lg = n.league;
    // はじめての案内: 次の一歩を1つだけ（guide.ts）
    const step = nextStep(me, this.hk.bought(), n.beaten > 0 || !lg || LEAGUES.findIndex((l) => l.key === lg.key) > 0);
    const guide: HTMLElement[] = [];
    if (step) {
      const g = h('div', 'hguide');
      const go = h(
        'button',
        'primary',
        t(step === 'scout' ? 'scoutBtn' : step === 'read' ? 'gotoTactics' : GUIDE[step].go),
      ) as HTMLButtonElement;
      go.onclick = () => {
        if (step === 'manual') guideManualShown();
        if (step === 'scout') {
          this.scout = true;
          guideScouted();
        }
        this.hk.go(GUIDE[step].to, step === 'read' ? 'read' : undefined);
      };
      go.dataset.route = 'step';
      const off = h('button', 'ghost', '×') as HTMLButtonElement;
      off.title = off.ariaLabel = t('gdOff');
      off.onclick = () => {
        guideOff();
        this.home();
        this.first('home')?.focus({ preventScroll: true });
      };
      g.append(h('b', '', t('gdTitle')), h('span', '', t(GUIDE[step].text)), go, off);
      guide.push(g);
    }
    // パッドの Start と同じ近道をマウス・キーボードでも使えるようにする。
    if (lg && step !== 'fight' && step !== 'scout') {
      const resume = h('button', 'league-link', t('gdToVersus'));
      resume.dataset.route = 'resume';
      resume.append(actionMark());
      resume.onclick = () => this.hk.go('versus');
      $('homeLeft').append(resume);
    }
    $('homeBody').classList.toggle('guided', !!step);
    // 行き先は 3 つ（ADR-204）: 左に主役の対戦（中で戦い方を選ぶ）、右にガレージと店
    $('homeBody').replaceChildren(
      ...guide,
      this.tile('play', duel(me, n.opp), [h('span', '', t('playSub'))]),
      this.tile('garage', art('', portrait(me, 0, 'hpic', 320)), [h('span', '', me.name)]),
      this.tile('shop', shelf, [h('span', '', newN ? t('shopNewSub') : t('shopSub'))], newN),
    );
  }

  /** 対戦: 戦い方を選ぶ（ADR-204）。左にリーグ戦の大きな札、右に 3 つ（勝ち抜き戦を出すときは 4 つ、ADR-215） */
  private play(): void {
    renderHead($('playLeft'), 'play', () => this.hk.go('home'));
    const n = this.hk.next();
    const me = this.hk.build();
    const pair = rivals(n);
    // チーム戦: 出せるマシンが 2 台そろうまで遊べない（ADR-203）。札には理由を出し、押すと足し方の案内へ
    const team = this.hk.team();
    // 勝ち抜き戦・チーム戦は動かすのが前提。未解放（初試合前）は開始不可（ADR-210）
    const unlocked = manualUnlocked(n.beaten > 0 || !n.league || LEAGUES.findIndex((l) => l.key === n.league!.key) > 0);
    const teamTile = this.tile(
      'team',
      art('', ...(team ?? [me]).map((b) => portrait(b, 0, 'hpic', 320))),
      [h('span', '', t(!unlocked ? 'setManualLocked' : team ? 'teamSub' : 'teamLock'))],
      t('teamBadge'),
    );
    if (!team || !unlocked) {
      teamTile.classList.add('locked');
      teamTile.querySelector('.hsub')?.classList.add('why');
      if (!unlocked) teamTile.disabled = true;
    }
    const runTile = this.tile(
      'run',
      art('', portrait(me, 0, 'hpic', 320)),
      [h('span', '', t(unlocked ? 'runSub' : 'setManualLocked'))],
      t('runBadge'),
    );
    if (!unlocked) {
      runTile.classList.add('locked');
      runTile.querySelector('.hsub')?.classList.add('why');
      runTile.disabled = true;
    }
    // 勝ち抜き戦（試作）: 連戦して、勝つたびに強化を選ぶ（run-screen.ts）。今はメニューに出さない（ADR-215、modes.ts）
    const showRun = modeShown('run');
    $('playBody').classList.toggle('no-run', !showRun);
    $('playBody').replaceChildren(
      this.tile('versus', duel(me, n.opp), this.progress(n)),
      this.freeTile(),
      ...(showRun ? [runTile] : []),
      teamTile,
      this.tile(
        'watch',
        art('', portrait(pair[0], 0, 'hpic', 320), h('span', 'mmark', 'VS'), portrait(pair[1], 1, 'hpic', 320)),
        [h('span', '', t('watchSub'))],
      ),
    );
  }

  /**
   * フリー対戦の札（ADR-147: 稼ぐ場はリーグの表と分ける。今は「対戦」の中、ADR-204）。
   * 絵は勝てばもらえるコインの数。押せばすぐ今のリーグの誰かと試合。組みが重すぎれば理由を出して押せない
   */
  private freeTile(): HTMLButtonElement {
    const ok = stats(GAME_DATA, this.hk.build()).valid;
    const b = h('button', 'htile t-free') as HTMLButtonElement;
    const art = h('span', 'hart hfree');
    art.append(h('i', 'coin'), h('b', '', `+${this.hk.freePrize()}`));
    const name = h('span', 'hname');
    name.innerHTML = navIcon('free', 32);
    name.append(h('span', '', t('freeFight')));
    const sub = h('span', 'hsub', ok ? t('freeSub') : t('overW'));
    if (!ok) sub.classList.add('why');
    b.dataset.route = 'free';
    art.setAttribute('aria-hidden', 'true');
    b.append(art, name, sub, actionMark());
    b.title = t('freeNote');
    b.disabled = !ok;
    b.onclick = () => this.hk.fight('free');
    return b;
  }

  /** 相手の下見の札を開いているか */
  private scout = false;

  closeScout(): boolean {
    if (!this.scout) return false;
    this.scout = false;
    this.versus();
    $('versusBody').querySelector<HTMLElement>('.vscout')?.focus({ preventScroll: true });
    return true;
  }

  private versus(): void {
    const parent = this.hk.leagueParent?.() ?? 'play';
    renderHead(
      $('versusLeft'),
      'versus',
      () => {
        this.scout = false;
        this.hk.go(parent);
      },
      parent,
    );
    const n = this.hk.next();
    const me = this.hk.build();
    const lg = n.league;
    if (this.completedView) {
      const end = renderTournamentEnd(this.completedView, n, me, () => {
        this.completedView = undefined;
        if (!lg) return this.hk.go('play');
        this.versus();
        this.first('versus')?.focus({ preventScroll: true });
      });
      $('versusBody').replaceChildren(...end);
      return;
    }
    const ok = stats(GAME_DATA, me).valid;

    const side = (b: Build, s: 0 | 1, who: string) => {
      const c = h('div', 'vsside s' + s);
      // 絵と名前と大きさの札（相手の型の一言は付けない、ADR-202。大きさは ADR-277）
      const nm = h('b', '', who);
      nm.append(' ', sizeTag(b.frame));
      c.append(portrait(b, s, 'vspic', 240), nm);
      return c;
    };
    const stage = h('div', 'vsstage');
    stage.append(side(me, 0, me.name), h('span', 'mmark', 'VS'), side(n.opp, 1, npcName(n.opp.name)));
    // 相手の下見: 押すと、装備・得意な距離・使える行動の札が帯の上に出る
    const scout = h('button', 'ghost vscout' + (this.scout ? ' on' : ''), t('scoutBtn')) as HTMLButtonElement;
    scout.setAttribute('aria-expanded', String(this.scout));
    scout.onclick = () => {
      if (this.closeScout()) return;
      this.scout = true;
      guideScouted();
      this.versus();
      this.first('versus')?.focus({ preventScroll: true });
    };
    stage.append(scout);

    const head = h('div', 'vshead');
    head.append(h('b', '', t(lg ? 'nextOpp' : 'freeFight')));
    // 星のリーグは倒した数の点の代わりに星の数（ADR-217）
    if (n.stars) head.append(starCount(n.stars));
    else if (lg) head.append(dots(n));
    // リーグ戦のステージはリーグごとに決まっている
    if (lg)
      head.append(
        h('span', 'vsstg', `${t('vsStage')} ${stageName(lg.stage, GAME_DATA.stages[lg.stage]?.name ?? lg.stage)}`),
      );
    if (n.retry) head.append(h('span', 'retry', t('lostLast')));

    const act = h('div', 'vsact');
    const btn = (cls: string, label: string, go: () => void, small?: string) => {
      const b = h('button', cls) as HTMLButtonElement;
      if (small) b.append(h('b', '', label), h('small', '', small));
      else b.textContent = label;
      b.onclick = go;
      return b;
    };
    // フリー対戦は「対戦」の札へ移した（ADR-147・204）。ここはリーグの試合だけ（全制覇の後は大きいボタンがフリー対戦）
    const prepare = btn('secondary', t('prepGarage'), () => this.hk.go('garage'));
    prepare.dataset.route = 'garage';
    act.append(prepare);
    const go = btn('primary', t(n.retry ? 'retry' : lg ? 'fight' : 'freeFight'), () => {
      this.scout = false;
      this.hk.fight(lg ? 'league' : 'free');
    });
    act.append(go);
    go.disabled = !ok;

    // 上にリーグの並び、真ん中にトーナメント表の全体、下の帯に次の試合（自分と相手）と挑戦
    const bar = h('div', 'vsbar');
    const info = h('div', 'vsinfo');
    info.append(head, stage);
    const tasks = n.stars && taskLines(n.stars);
    if (tasks) info.append(tasks);
    const right = h('div', 'vsright');
    right.append(act);
    if (!ok) right.append(h('span', 'why', t('overW')));
    bar.append(info, right);
    if (this.scout) bar.append(scoutCard(n.opp, () => this.closeScout()));
    const top = h('div', 'vstop');
    top.append(...leagueRow(n));
    // 今いるリーグを、帯の見える所へ寄せる（後半のリーグでは、右へ送った位置から始まる）
    const lg0 = top.querySelector<HTMLElement>('.lgrow');
    requestAnimationFrame(() =>
      lg0?.querySelector<HTMLElement>('.lgchip.now')?.scrollIntoView({ inline: 'center', block: 'nearest' }),
    );
    // ランクマッチ（常設のレート戦）と世界大会（週1の勝ち抜き戦）の入口（ADR-183）。オフラインのときは押せず、理由を出す
    const rk = btn(
      'secondary vsrank',
      t('rkBtn'),
      () => this.hk.ranked?.(),
      t(this.hk.ranked ? 'rkBtnSub' : 'predictOff'),
    );
    rk.disabled = !this.hk.ranked;
    const cp = btn(
      'secondary vsrank vscup',
      t('cpBtn'),
      () => this.hk.cup?.(),
      t(this.hk.cup ? 'cpBtnSub' : 'predictOff'),
    );
    cp.disabled = !this.hk.cup;
    top.append(rk, cp);
    // 画面を出すときは続けて 2 回描くことがあるので（描く・文言の書き直し）、印を消すのは少し後にする
    const anim = this.fresh;
    if (anim) setTimeout(() => (this.fresh = false));
    const board = n.stars
      ? starBoard(
          n.stars,
          (name) => {
            this.hk.choose(name);
            $('versusBody').querySelector<HTMLElement>('.stc.on, .stpromo.on')?.focus({ preventScroll: true });
          },
          anim,
        )
      : bracket(n, me, anim);
    $('versusBody').replaceChildren(top, board, bar);
  }

  private watch(): void {
    renderHead($('watchLeft'), 'watch', () => this.hk.go('play'));
    const grid = h('div', 'wgrid');
    grid.append(...watchPanel({ predict: this.hk.predict, watch: this.hk.watch, pair: rivals(this.hk.next()) }));
    $('watchBody').replaceChildren(grid);
  }
}
