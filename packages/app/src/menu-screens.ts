/**
 * 入り口（ホーム）と、対戦・予想と観戦の画面（ADR-137 を更新: 入り口を独立した画面にする）。
 * - ホーム: 4つの行き先を大きな札で。対戦の札がいちばん大きい（よく使う道を先に、ADR-102 の 3）
 * - 対戦: 自分と次の相手を向かい合わせ、挑戦は大きなボタン1つ。右にリーグの表
 * - 予想・観戦: 勝敗予想と NPC どうしの観戦を、2台の絵の札で
 * ガレージと店は展示台を使うので garage.ts が描く。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import { DEST_LABEL, moneyChip, navIcon, renderHead, type Dest } from './nav';
import { leagueRow, portrait, rivals, watchPanel, type NextMatch } from './menu-panels';
import { bracket } from './bracket';
import { frameName, leagueName, npcName, t } from './i18n';

export type MenuPlace = 'home' | 'versus' | 'watch';

export interface MenuHooks {
  build: () => Build;
  next: () => NextMatch;
  money: () => number;
  /** 店でまだ見ていない品の数 */
  newCount: () => number;
  freePrize: () => number;
  go: (d: Dest | 'home') => void;
  fight: (kind: 'league' | 'free') => void;
  /** 勝敗予想の窓（オフラインなら null、ADR-123） */
  predict: (() => void) | null;
  watch: () => void;
}

/** フリー対戦の絵（コインの山） */
const FREE_ICON =
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v4c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 10v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4"/><path d="M5 14v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4"/></svg>';

const $ = (id: string) => document.getElementById(id)!;
function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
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

  render(p: MenuPlace): void {
    this.money(p);
    if (p === 'home') this.home();
    else if (p === 'versus') this.versus();
    else this.watch();
  }

  /** パッドで最初に焦点を当てる物 */
  first(p: MenuPlace): HTMLElement | null {
    const root = $(`${p}Scr`);
    return root.querySelector<HTMLElement>('.htile, .vsact .primary:not(:disabled), .mcard .buy:not(:disabled)');
  }

  /** パッドの Start: 対戦の画面なら挑戦、ホームなら対戦へ */
  start(p: MenuPlace): void {
    if (p === 'home') this.hk.go('versus');
    else if (p === 'versus') $('versusScr').querySelector<HTMLButtonElement>('.vsact .primary')?.click();
  }

  private home(): void {
    const n = this.hk.next();
    const me = this.hk.build();
    $('homeLeft').replaceChildren(h('h1', 'hlogo', t('title')));
    const tile = (d: Dest, art: HTMLElement, sub: (string | HTMLElement)[], badge = 0) => {
      const b = h('button', `htile t-${d}`) as HTMLButtonElement;
      const name = h('span', 'hname');
      name.innerHTML = navIcon(d, 22);
      name.append(h('span', '', t(DEST_LABEL[d])));
      if (badge) name.append(h('span', 'n', `NEW ${badge}`));
      const s = h('span', 'hsub');
      s.append(...sub);
      b.append(art, name, s);
      b.onclick = () => this.hk.go(d);
      return b;
    };
    const art = (...xs: HTMLElement[]) => {
      const a = h('span', 'hart');
      a.append(...xs);
      return a;
    };
    const pair = rivals(n);
    const cart = h('span', 'hicon');
    cart.innerHTML = navIcon('shop', 64);
    const newN = this.hk.newCount();
    const lg = n.league;
    $('homeBody').replaceChildren(
      tile(
        'versus',
        art(portrait(me, 0, 'hpic', 320), h('span', 'mmark', 'VS'), portrait(n.opp, 1, 'hpic', 320)),
        lg
          ? [
              h('b', '', leagueName(lg.key, lg.name)),
              dots(n),
              h('span', '', `${t('ladderNext')} ${npcName(n.opp.name)}`),
            ]
          : [h('b', '', t('allClear'))],
      ),
      tile('garage', art(portrait(me, 0, 'hpic', 320)), [h('span', '', me.name)]),
      tile('shop', art(cart), [h('span', '', newN ? t('shopNewSub') : t('shopSub'))], newN),
      this.freeTile(),
      tile(
        'watch',
        art(portrait(pair[0], 0, 'hpic', 320), h('span', 'mmark', 'VS'), portrait(pair[1], 1, 'hpic', 320)),
        [h('span', '', t('watchSub'))],
      ),
    );
  }

  /**
   * フリー対戦の札（ADR-147: 稼ぐ場はリーグの表と分けてホームから1回で入る）。
   * 絵は勝てばもらえるコインの数。押せばすぐ今のリーグの誰かと試合。組みが重すぎれば理由を出して押せない
   */
  private freeTile(): HTMLButtonElement {
    const ok = stats(GAME_DATA, this.hk.build()).valid;
    const b = h('button', 'htile t-free') as HTMLButtonElement;
    const art = h('span', 'hart hfree');
    art.append(h('i', 'coin'), h('b', '', `+${this.hk.freePrize()}`));
    const name = h('span', 'hname');
    name.innerHTML = FREE_ICON;
    name.append(h('span', '', t('freeFight')));
    const sub = h('span', 'hsub', ok ? t('freeSub') : t('overO'));
    if (!ok) sub.classList.add('why');
    b.append(art, name, sub);
    b.title = t('freeNote');
    b.disabled = !ok;
    b.onclick = () => this.hk.fight('free');
    return b;
  }

  private versus(): void {
    renderHead($('versusLeft'), 'versus', () => this.hk.go('home'));
    const n = this.hk.next();
    const me = this.hk.build();
    const lg = n.league;
    const ok = stats(GAME_DATA, me).valid;

    const side = (b: Build, s: 0 | 1, who: string) => {
      const c = h('div', 'vsside s' + s);
      c.append(
        portrait(b, s, 'vspic', 240),
        h('b', '', who),
        h('span', '', frameName(b.frame, GAME_DATA.frames[b.frame].name)),
      );
      return c;
    };
    const stage = h('div', 'vsstage');
    stage.append(side(me, 0, me.name), h('span', 'mmark', 'VS'), side(n.opp, 1, npcName(n.opp.name)));

    const head = h('div', 'vshead');
    head.append(h('b', '', t(lg ? 'nextOpp' : 'freeFight')));
    if (lg) head.append(dots(n));
    if (n.retry) head.append(h('span', 'retry', t('lostLast')));

    const act = h('div', 'vsact');
    const btn = (cls: string, label: string, go: () => void, small?: string) => {
      const b = h('button', cls) as HTMLButtonElement;
      if (small) b.append(h('b', '', label), h('small', '', small));
      else b.textContent = label;
      b.onclick = go;
      return b;
    };
    // フリー対戦はホームの札へ移した（ADR-147）。ここはリーグの試合だけ（全制覇の後は大きいボタンがフリー対戦）
    act.append(btn('secondary', t('rebuild'), () => this.hk.go('garage')));
    const go = btn('primary', t(n.retry ? 'retry' : lg ? 'fight' : 'freeFight'), () =>
      this.hk.fight(lg ? 'league' : 'free'),
    );
    act.append(go);
    go.disabled = !ok;

    // 上にリーグの並び、真ん中にトーナメント表の全体、下の帯に次の試合（自分と相手）と挑戦
    const bar = h('div', 'vsbar');
    const info = h('div', 'vsinfo');
    info.append(head, stage);
    const right = h('div', 'vsright');
    right.append(act);
    if (!ok) right.append(h('span', 'why', t('overO')));
    bar.append(info, right);
    const top = h('div', 'vstop');
    top.append(...leagueRow(n));
    $('versusBody').replaceChildren(top, bracket(n, me), bar);
  }

  private watch(): void {
    renderHead($('watchLeft'), 'watch', () => this.hk.go('home'));
    const grid = h('div', 'wgrid');
    grid.append(...watchPanel({ predict: this.hk.predict, watch: this.hk.watch, pair: rivals(this.hk.next()) }));
    $('watchBody').replaceChildren(grid);
  }
}
