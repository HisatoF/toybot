/**
 * ランクマッチの窓（ネットの対人戦）。対戦の画面から開く。オンラインのときだけ。
 * hisato:「1人で遊ぶ予想はいらない。代わりにネットのランクマッチを入れたい」
 * - 相手は、ほかの人が出したマシン（人がそろうまではリーグの NPC が混ざる）。相手の作戦は見せない（ADR-049）
 * - 対戦はサーバーが計算する。ここでは成績を見せ、「対戦する」で1試合を頼み、返ってきた記録を再生する
 * - 流れは「成績を見る → 大きなボタンで対戦する → 試合を見る → 戻ると成績が動いている」（1画面1目的、ADR-102）
 */
import { seasonStrip } from './ranked-season-ui';
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { npcName, t, type UiKey } from './i18n';
import type { Online } from './online/online';
import type { RankedHome, RankedResult, RankView } from './online/predict-api';

export interface RankHooks {
  /** 今のマシン */
  build: () => Build;
  /** 返ってきた試合を再生する。note は結果の下に出す一言（レートの動き） */
  watch: (r: RankedResult, note: string) => void;
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** 階級: レートがこの値以上（下から順）。絵は机の上のおもちゃの部品 */
const TIERS: { at: number; key: UiKey; cls: string; icon: string }[] = [
  { at: 0, key: 'rkTier0', cls: 'screw', icon: '<circle cx="12" cy="12" r="8"/><path d="M12 6.5v11M6.5 12h11"/>' },
  {
    at: 1050,
    key: 'rkTier1',
    cls: 'gear',
    icon: '<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M5.3 18.7l2.8-2.8M15.9 8.1l2.8-2.8"/>',
  },
  {
    at: 1150,
    key: 'rkTier2',
    cls: 'spring',
    icon: '<path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 6 6 8 8 0 0 1-8-8"/>',
  },
  { at: 1300, key: 'rkTier3', cls: 'crown', icon: '<path d="M4 18 3 8l5 4 4-7 4 7 5-4-1 10z"/><path d="M4 21h16"/>' },
];
export function tierOf(rating: number): number {
  let i = 0;
  TIERS.forEach((x, n) => {
    if (rating >= x.at) i = n;
  });
  return i;
}

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export class RankPanel {
  private root = document.getElementById('ranked')!;
  private box = h('div', 'setbox rankbox');
  private back: HTMLElement | null = null;
  private home: RankedHome | null = null;
  private loaded = false;
  private busy = false;
  private msg = '';
  /** 直前の試合（戻ってきたときに、レートの動きを出す） */
  private last: RankedResult | null = null;

  constructor(
    private online: Online,
    private hooks: RankHooks,
  ) {
    this.box.setAttribute('role', 'dialog');
    this.box.setAttribute('aria-modal', 'true');
    this.root.append(this.box);
    this.root.addEventListener('mousedown', (e) => {
      if (e.target === this.root) this.close();
    });
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }
  get el(): HTMLElement {
    return this.box;
  }

  async open(): Promise<void> {
    this.back = document.activeElement as HTMLElement | null;
    this.root.hidden = false;
    this.msg = '';
    this.render();
    this.home = await this.online.ranked();
    this.loaded = true;
    if (this.isOpen) this.render();
  }

  close(): void {
    if (!this.isOpen) return;
    this.root.hidden = true;
    this.back?.focus({ preventScroll: true });
  }

  key(e: KeyboardEvent): void {
    if (e.code === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  private async play(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.msg = '';
    this.render();
    const r = await this.online.playRanked(this.hooks.build());
    this.busy = false;
    if (!r.ok) {
      this.msg = r.error === 'offline' ? t('rkOffline') : `${t('rkErr')}${r.error}`;
      this.render();
      return;
    }
    const x = r.result;
    this.last = x;
    this.home = this.home && {
      ...this.home,
      me: x.me,
      place: x.place,
      away: null,
      ...(x.coinsLeft !== undefined ? { coinsLeft: x.coinsLeft } : {}),
    };
    this.root.hidden = true;
    const coins = x.coins ? ` · +${x.coins} ${t('coins')}` : '';
    this.hooks.watch(x, `${t('rkRating')} ${x.before} → ${x.after}（${signed(x.after - x.before)}）${coins}`);
  }

  private badge(me: RankView): HTMLElement {
    const i = tierOf(me.rating);
    const tier = TIERS[i]!,
      next = TIERS[i + 1];
    const b = h('div', `rkbadge ${tier.cls}`);
    const medal = h('span', 'rkmedal');
    medal.innerHTML = `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${tier.icon}</svg>`;
    const body = h('div', 'rkmain');
    const top = h('div', 'rkline');
    top.append(h('b', 'rktier', t(tier.key)), h('span', 'rkrate', String(me.rating)));
    body.append(top);
    // 次の階級まで: 今の階級の中での進み
    const bar = h('div', 'rkbar');
    const fill = h('i');
    const span = next ? next.at - tier.at : 1;
    fill.style.width = `${next ? Math.max(4, Math.min(100, (100 * (me.rating - tier.at)) / span)) : 100}%`;
    bar.append(fill);
    body.append(bar);
    body.append(
      h('small', '', next ? `${t('rkNext')}${t(next.key)}${t('rkNextIn')}${next.at - me.rating}` : t('rkTopTier')),
    );
    b.append(medal, body);
    return b;
  }

  private render(): void {
    const box = this.box;
    const head = h('div', 'sethead');
    const x = h('button', 'ghost', t('close'));
    x.onclick = () => this.close();
    head.append(h('h2', '', t('rkTitle')), x);
    const kids: HTMLElement[] = [head];

    const home = this.home;
    if (!home) {
      kids.push(h('p', 'rknote', this.loaded ? t('rkOffline') : t('rkLoading')));
      box.replaceChildren(...kids);
      return;
    }
    const me = home.me;
    kids.push(this.badge(me));

    const nums = h('div', 'rknums');
    const num = (label: string, v: string) => {
      const n = h('div', 'rknum');
      n.append(h('span', '', label), h('b', '', v));
      return n;
    };
    nums.append(
      num(t('rkRecord'), `${me.wins}${t('rkW')} ${me.losses}${t('rkL')}${me.draws ? ` ${me.draws}${t('rkD')}` : ''}`),
      num(t('rkPlace'), home.place ? `${home.place}${t('rkPlaceOf')}${home.players}${t('people')}` : t('rkNoPlace')),
    );
    kids.push(nums);

    // 留守のあいだ: 出してあるマシンが守った結果（守った側のレートも動く）
    const aw = home.away;
    if (aw && aw.wins + aw.losses > 0) {
      const res = h('div', 'rklast ' + (aw.delta > 0 ? 'win' : aw.delta < 0 ? 'lose' : 'draw'));
      res.append(
        h('b', '', t('rkAway')),
        h('span', '', `${aw.wins}${t('rkW')} ${aw.losses}${t('rkL')}`),
        h('span', 'rkdelta', `${t('rkRating')} ${signed(aw.delta)}`),
      );
      kids.push(res);
    }
    // 直前の試合の結果（戻ってきたとき）
    const last = this.last;
    if (last) {
      const d = last.after - last.before;
      const res = h('div', 'rklast ' + (last.win === 0 ? 'win' : last.win === 1 ? 'lose' : 'draw'));
      const who = last.opp.npc ? npcName(last.opp.card.name) : last.opp.card.name;
      res.append(
        h('b', '', t(last.win === 0 ? 'rkWon' : last.win === 1 ? 'rkLost' : 'rkDrew')),
        h('span', '', `vs ${who}（${last.opp.rating}）`),
        h('span', 'rkdelta', `${last.before} → ${last.after}（${signed(d)}）`),
      );
      kids.push(res);
    }

    // 今日のコイン（ADR-221）: 勝つともらえる額と残りの回数。絵と数字で
    if (home.coinsLeft !== undefined) {
      const c = h('div', 'rkcoins' + (home.coinsLeft ? '' : ' done'));
      c.append(
        h('i', 'coin'),
        h('b', '', home.coinsLeft ? `+${home.coinPrize ?? 0}` : '0'),
        h('span', '', home.coinsLeft ? `${t('rkCoinsLeft')} ${home.coinsLeft}${t('rkCoinsLeft2')}` : t('rkCoinsDone')),
      );
      kids.push(c);
    }
    // 季節の勲章（ADR-221）
    if (home.season) kids.push(seasonStrip(home.season, Date.now()));
    const notes = h('ul', 'rknotes');
    for (const k of ['rkNote1', 'rkNote2', 'rkNote3'] as const) notes.append(h('li', '', t(k)));
    kids.push(notes);

    if (home.top.length) {
      const top = h('ol', 'rktop');
      home.top.forEach((r, i) => {
        const li = h('li', r.name === me.name && r.rating === me.rating ? 'me' : '');
        const medal = h('span', `rkdot ${TIERS[tierOf(r.rating)]!.cls}`);
        li.append(h('span', 'rkpos', String(i + 1)), medal, h('span', 'rkname', r.name), h('b', '', String(r.rating)));
        top.append(li);
      });
      kids.push(h('div', 'group', t('rkTop')), top);
    }

    const ok = stats(GAME_DATA, this.hooks.build()).valid;
    const go = h('button', 'primary rkgo', t(this.busy ? 'rkPlaying' : 'rkPlay'));
    go.disabled = this.busy || !ok;
    go.onclick = () => void this.play();
    const act = h('div', 'rkact');
    act.append(go);
    if (!ok) act.append(h('span', 'why', t('overW')));
    if (this.msg) act.append(h('span', 'why', this.msg));
    kids.push(act);
    box.replaceChildren(...kids);
    if (!this.busy) go.focus({ preventScroll: true });
  }
}
