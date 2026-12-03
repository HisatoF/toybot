/**
 * ランクマッチの窓（ADR-183。ADR-150 の「いつでも1試合」を置き換え）。対戦の画面の上の段から開く。オンラインのときだけ。
 * hisato:「機体をエントリーすると、バックエンドで何分〜何十分に一度、スコアの近しい相手同士がランダムにn組試合を組まれて、
 * その勝ち負けでレート変動して順位が変わっていくもの」
 * - 流れは「階級とレートを見る → 今のマシンでエントリー → 待つ（15分ごとに自動で試合）→ 戻ると最近の試合とレートが動いている」
 * - 最近の試合は ○×△ と相手の姿とレートの動きで並べ、押すと再生する。相手の作戦は見せない（ADR-049）
 * - 定期開催で入賞の報酬が出るのは世界大会（cup.ts）。ここはシーズンの区切りで、届いた階級の報酬だけ
 */
import { GAME_DATA, RANKED } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { Build, TierKey } from '@toybot/types';
import { npcName, t, type UiKey } from './i18n';
import { entryCard, h, left, machinePic, OnlineModal, prizeRow, signed } from './online-ui';
import type { Online } from './online/online';
import type { Replay } from './online/predict-api';
import type { BoutView, RankedHome } from './online/ranked-api';

export interface RankHooks {
  /** 今のマシン */
  build: () => Build;
  /** 試合を再生する。mine = 自分が左側（自分の作戦が見える）。note は結果の下に出す一言 */
  watch: (r: Replay, note: string, mine: boolean) => void;
}

/** 階級の絵（机の上のおもちゃの部品）と名前。境目の値はデータ（ranked.json の tiers） */
const TIER_ART: Record<TierKey, { key: UiKey; icon: string }> = {
  screw: { key: 'rkTier0', icon: '<circle cx="12" cy="12" r="8"/><path d="M12 6.5v11M6.5 12h11"/>' },
  gear: {
    key: 'rkTier1',
    icon: '<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M5.3 18.7l2.8-2.8M15.9 8.1l2.8-2.8"/>',
  },
  spring: { key: 'rkTier2', icon: '<path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 6 6 8 8 0 0 1-8-8"/>' },
  crown: { key: 'rkTier3', icon: '<path d="M4 18 3 8l5 4 4-7 4 7 5-4-1 10z"/><path d="M4 21h16"/>' },
};
export function tierOf(rating: number): number {
  let i = 0;
  RANKED.tiers.forEach((x, n) => {
    if (rating >= x.at) i = n;
  });
  return i;
}
export function tierIcon(key: TierKey, size = 44): HTMLElement {
  const m = h('span', `rkmedal ${key}`);
  m.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TIER_ART[key].icon}</svg>`;
  return m;
}

const RESULT = {
  win: { mark: '○', key: 'rkWon' },
  lose: { mark: '×', key: 'rkLost' },
  draw: { mark: '△', key: 'rkDrew' },
} as const;

export class RankPanel extends OnlineModal {
  private home: RankedHome | null = null;
  private loaded = false;
  private busy = false;
  private msg = '';
  private timer = 0;

  constructor(
    private online: Online | null,
    private hooks: RankHooks,
    root = document.getElementById('ranked')!,
  ) {
    super(root, 'rankbox');
  }

  async open(): Promise<void> {
    this.show();
    this.msg = '';
    this.render();
    this.home = (await this.online?.ranked()) ?? null;
    this.loaded = true;
    if (this.isOpen) this.render();
    // 残り時間を1秒ごとに進める
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.tick(), 1000);
  }
  /** 見本（デザインの見本ページ）: 決まった中身で描く */
  preview(home: RankedHome): void {
    this.home = home;
    this.loaded = true;
    this.render();
  }

  protected override onClose(): void {
    window.clearInterval(this.timer);
    if (this.home && (this.home.seasonPrize || this.home.bouts.some((b) => b.fresh))) void this.online?.seen('ranked');
  }

  private tick(): void {
    const el = this.box.querySelector('.olclock');
    if (!el || !this.home) return;
    const now = this.home.now + (Date.now() - this.openedAt);
    if (now >= this.home.nextRound + 5000) void this.open();
    else el.textContent = left(this.home.nextRound - now);
  }
  private openedAt = Date.now();

  private async entry(build: Build | null): Promise<void> {
    if (this.busy || !this.online) return;
    this.busy = true;
    this.msg = '';
    this.render();
    const r = await this.online.entry<RankedHome>('ranked', build);
    this.busy = false;
    if (r.ok) this.home = r.home;
    else this.msg = r.error === 'offline' ? t('rkOffline') : `${t('rkErr')}${r.error}`;
    this.render();
  }

  private async watch(b: BoutView): Promise<void> {
    const r = await this.online?.boutReplay(b.id);
    if (!r) return;
    this.root.hidden = true;
    const note = `${t('rkRating')} ${b.before} → ${b.after}（${signed(b.after - b.before)}）`;
    this.hooks.watch(r.replay, note, r.side === 0);
  }

  private badge(home: RankedHome): HTMLElement {
    const me = home.me;
    const i = tierOf(me.rating);
    const tier = RANKED.tiers[i]!,
      next = RANKED.tiers[i + 1];
    const b = h('div', `rkbadge ${tier.key}`);
    const body = h('div', 'rkmain');
    const top = h('div', 'rkline');
    top.append(h('b', 'rktier', t(TIER_ART[tier.key].key)), h('span', 'rkrate', String(me.rating)));
    const bar = h('div', 'rkbar');
    const fill = h('i');
    const span = next ? next.at - tier.at : 1;
    fill.style.width = `${next ? Math.max(4, Math.min(100, (100 * (me.rating - tier.at)) / span)) : 100}%`;
    bar.append(fill);
    body.append(
      top,
      bar,
      h(
        'small',
        '',
        next ? `${t('rkNext')}${t(TIER_ART[next.key].key)}${t('rkNextIn')}${next.at - me.rating}` : t('rkTopTier'),
      ),
    );
    b.append(tierIcon(tier.key), body);
    return b;
  }

  private bout(b: BoutView): HTMLElement {
    const li = h('li', `rkbout ${b.result}${b.fresh ? ' fresh' : ''}`);
    const res = RESULT[b.result];
    li.append(h('b', 'rkmark', res.mark));
    li.title = t(res.key);
    li.append(machinePic(b.opp.card, 1, 'rkopp', 72));
    const who = h('span', 'rkwho');
    who.append(h('span', 'rkname', b.opp.npc ? npcName(b.opp.name) : b.opp.name), h('small', '', String(b.opp.rating)));
    li.append(who, h('span', 'rkdelta', signed(b.after - b.before)));
    if (this.online) {
      const w = h('button', 'ghost rkwatch', `▶ ${t('rkWatch')}`);
      w.onclick = () => void this.watch(b);
      li.append(w);
    }
    return li;
  }

  private render(): void {
    const home = this.home;
    const sub = home
      ? `${t('rkSeason')} ${home.season.id}・${t('rkSeasonLeft')} ${left(home.season.end - home.now)}`
      : '';
    const kids: HTMLElement[] = [this.head(t('rkTitle'), sub)];
    if (!home) {
      kids.push(h('p', 'rknote', this.loaded ? t('rkOffline') : t('rkLoading')));
      this.box.replaceChildren(...kids);
      return;
    }
    this.openedAt = Date.now();
    // 届いた報酬（シーズンの区切り）
    if (home.seasonPrize) {
      const p = h('div', 'olgot');
      p.append(tierIcon(home.seasonPrize.tier, 28), h('b', '', t('rkPrizeGot')), prizeRow(home.seasonPrize.prize));
      kids.push(p);
    }
    kids.push(this.badge(home));

    const ok = stats(GAME_DATA, this.hooks.build()).valid;
    const e = home.entry;
    const status = h('span', '');
    status.append(`${t('rkNextMatch')} `, h('b', 'olclock', left(home.nextRound - home.now)));
    const card = entryCard({
      card: e?.card ?? null,
      status: '',
      warn: e?.stale ? t('rkStale') : undefined,
      busy: this.busy,
      canEnter: ok && !!this.online,
      why: !ok ? t('overO') : this.msg || undefined,
      onEnter: () => void this.entry(this.hooks.build()),
      onLeave: () => void this.entry(null),
    });
    if (e) card.querySelector('.olstatus')!.replaceChildren(status);
    kids.push(card);

    const nums = h('div', 'rknums');
    const num = (label: string, v: string) => {
      const n = h('div', 'rknum');
      n.append(h('span', '', label), h('b', '', v));
      return n;
    };
    const me = home.me;
    nums.append(
      num(t('rkRecord'), `${me.wins}${t('rkW')} ${me.losses}${t('rkL')}${me.draws ? ` ${me.draws}${t('rkD')}` : ''}`),
      num(t('rkPlace'), home.place ? `${home.place}${t('rkPlaceOf')}${home.players}${t('people')}` : t('rkNoPlace')),
    );
    kids.push(nums);

    kids.push(h('div', 'group', t('rkBouts')));
    if (home.bouts.length) {
      const list = h('ol', 'rkbouts');
      for (const b of home.bouts) list.append(this.bout(b));
      kids.push(list);
    } else kids.push(h('p', 'rknote', t('rkNoBouts')));

    // シーズンの報酬: 階級の絵＋品の絵と数（届いた階級に印）
    kids.push(h('div', 'group', `${t('rkTiers')}・${home.minGames}${t('rkMinGames')}`));
    const ladder = h('div', 'rkladder');
    const reached = tierOf(home.peak);
    home.tiers.forEach((x, i) => {
      const c = h('div', `rkstep${i === reached ? ' here' : ''}${i < reached ? ' past' : ''}`);
      c.append(tierIcon(x.key, 24), h('small', '', `${x.at}+`), prizeRow(x.reward));
      ladder.append(c);
    });
    kids.push(ladder);

    if (home.top.length) {
      const top = h('ol', 'rktop');
      home.top.forEach((r, i) => {
        const li = h('li', r.name === me.name && r.rating === me.rating ? 'me' : '');
        const key = RANKED.tiers[tierOf(r.rating)]!.key;
        li.append(
          h('span', 'rkpos', String(i + 1)),
          h('span', `rkdot ${key}`),
          h('span', 'rkname', r.name),
          h('b', '', String(r.rating)),
        );
        top.append(li);
      });
      kids.push(h('div', 'group', t('rkTop')), top);
    }
    kids.push(h('p', 'olhow', t('rkHow')));
    this.box.replaceChildren(...kids);
  }
}
