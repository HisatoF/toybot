/**
 * 世界大会の窓（ADR-183）。対戦の画面の上の段から開く。オンラインのときだけ。
 * hisato:「機体をエントリーすると、バックエンドで何分〜何十分に一度、スコアの近しい相手同士がランダムにn組試合を組まれて、
 * その勝ち負けでレート変動して順位が変わっていくもの。定期開催で、入賞や高順位で様々なアイテムが手にはいる」
 * 「ランクマッチと世界大会的な、分ける」「世界大会は、さっき伝えた自動マッチの件」「報酬は日単位でもらえるようにしよう」
 * - 流れは「順位とスコアを見る → 今のマシンでエントリー → 待つ（15分ごとに自動で試合）→ 戻ると最近の試合と順位が動いている」
 * - 上から: 届いた報酬 → 順位とスコアの札 → エントリーの札 → 今日の報酬（試合数の棒）→ 最近の試合 → 回の終わりの報酬 → 上位 → 勲章
 * - 最近の試合は ○×△ と相手の姿とスコアの動きで並べ、押すと再生する。相手の作戦は見せない（ADR-049）
 */
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { Build, DayReward } from '@toybot/types';
import { getLang, npcName, t } from './i18n';
import { h } from './dom';
import { entryCard, left, machinePic, medalIcon, OnlineModal, prizeRow, signed } from './online-ui';
import type { Online } from './online/online';
import type { Replay } from './online/predict-api';
import type { BoutView, CupHome } from './online/cup-api';

export interface CupHooks {
  /** 今のマシン */
  build: () => Build;
  /** 試合を再生する。mine = 自分が左側（自分の作戦が見える）。note は結果の下に出す一言 */
  watch: (r: Replay, note: string, mine: boolean) => void;
}

function entrantName(name: string, npc?: string) {
  const label = h('span', 'rkname', npc ? npcName(npc) : name);
  if (npc) label.prepend(h('span', 'cpnpc', 'NPC'));
  return label;
}

const RESULT = {
  win: { mark: '○', key: 'rkWon' },
  lose: { mark: '×', key: 'rkLost' },
  draw: { mark: '△', key: 'rkDrew' },
} as const;

/** 報酬の段の呼び名（1位・3位まで・上位25%・参加） */
function stepName(r: DayReward): string {
  if (r.place === 1) return t('cpPlace1');
  if (r.place != null) return getLang() === 'en' ? `Top ${r.place}` : `${r.place}${t('cpPlaceTo')}`;
  if (r.pct != null) return `${t('cpPct')}${r.pct}%`;
  return t('cpAll');
}
/** 今の順位で当たる段の番号（順位がなければ -1） */
function stepAt(list: readonly DayReward[], place: number | null, players: number): number {
  if (place === null) return -1;
  return list.findIndex(
    (r) =>
      (r.place != null && place <= r.place) ||
      (r.place == null && r.pct != null && place <= Math.max(1, Math.floor((players * r.pct) / 100))) ||
      (r.place == null && r.pct == null),
  );
}

export class CupPanel extends OnlineModal {
  private home: CupHome | null = null;
  private loaded = false;
  private busy = false;
  private msg = '';
  private timer = 0;
  private openedAt = Date.now();

  constructor(
    private online: Online | null,
    private hooks: CupHooks,
    root = document.getElementById('cup')!,
  ) {
    super(root, 'cupbox');
  }

  async open(): Promise<void> {
    this.show();
    this.msg = '';
    this.render();
    this.home = (await this.online?.cup()) ?? null;
    this.loaded = true;
    if (this.isOpen) this.render();
    // 残り時間を1秒ごとに進める
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.tick(), 1000);
  }
  /** 見本（デザインの見本ページ）: 決まった中身で描く */
  preview(home: CupHome): void {
    this.home = home;
    this.loaded = true;
    this.render();
  }

  protected override onClose(): void {
    window.clearInterval(this.timer);
    if (this.home && (this.home.prizes.length || this.home.bouts.some((b) => b.fresh))) void this.online?.cupSeen();
  }

  private tick(): void {
    if (!this.home) return;
    const now = this.home.now + (Date.now() - this.openedAt);
    if (now >= this.home.nextRound + 5000) return void this.open();
    this.box.querySelectorAll<HTMLElement>('.olclock').forEach((el) => {
      el.textContent = left(Number(el.dataset.at) - now);
    });
  }
  private clock(at: number): HTMLElement {
    const c = h('b', 'olclock', left(at - this.home!.now));
    c.dataset.at = String(at);
    return c;
  }

  private async entry(build: Build | null): Promise<void> {
    if (this.busy || !this.online) return;
    this.busy = true;
    this.msg = '';
    this.render();
    const r = await this.online.cupEntry(build);
    this.busy = false;
    if (r.ok) this.home = r.home;
    else this.msg = r.error === 'offline' ? t('rkOffline') : `${t('rkErr')}${r.error}`;
    this.render();
  }

  private async watch(b: BoutView): Promise<void> {
    const r = await this.online?.cupReplay(b.id);
    if (!r) return;
    this.root.hidden = true;
    const note = `${t('cpScore')} ${b.before} → ${b.after}（${signed(b.after - b.before)}）`;
    this.hooks.watch(r.replay, note, r.side === 0);
  }

  private bout(b: BoutView): HTMLElement {
    const li = h('li', `rkbout ${b.result}${b.fresh ? ' fresh' : ''}`);
    const res = RESULT[b.result];
    li.title = t(res.key);
    li.append(h('b', 'rkmark', res.mark), machinePic(b.opp.card, 1, 'rkopp', 72));
    const who = h('span', 'rkwho');
    who.append(entrantName(b.opp.name, b.opp.npc ? b.opp.name : undefined), h('small', '', String(b.opp.rating)));
    li.append(who, h('span', 'rkdelta', signed(b.after - b.before)));
    if (this.online) {
      const w = h('button', 'ghost rkwatch', `▶ ${t('cpWatch')}`);
      w.onclick = () => void this.watch(b);
      li.append(w);
    }
    return li;
  }

  /** 報酬の段（呼び名・勲章・品）。今の順位で当たる段に縁 */
  private ladder(list: readonly DayReward[], at: number, medals: boolean): HTMLElement {
    const box = h('div', 'cpladder');
    list.forEach((r, i) => {
      const c = h('div', `cpstepr${i === at ? ' here' : ''}`);
      if (medals && 'medal' in r) c.append(medalIcon(r.medal as never, 24));
      c.append(h('small', '', stepName(r)), prizeRow(r));
      box.append(c);
    });
    return box;
  }

  private render(): void {
    const home = this.home;
    const no = (id: number) => (getLang() === 'en' ? `${t('cpNo')}${id}` : `${t('cpNo')}${id}${t('cpNoSuf')}`);
    if (!home) {
      this.box.replaceChildren(
        this.head(t('cpTitle')),
        h('p', 'rknote', this.loaded ? t('rkOffline') : t('rkLoading')),
      );
      return;
    }
    this.openedAt = Date.now();
    const sub = `${no(home.cup.id)}・${t('cpLeft')} ${left(home.cup.end - home.now)}`;
    const kids: HTMLElement[] = [this.head(t('cpTitle'), sub)];
    // 届いた報酬（日ごと・回の終わり）
    for (const p of home.prizes) {
      const g = h('div', 'olgot');
      if (p.medal) g.append(medalIcon(p.medal, 28));
      const what = p.kind === 'day' ? t('cpDayPrize') : t('cpRewards');
      g.append(h('b', '', `${what}・${p.place}${t('cpPlaceN')}`), prizeRow(p.prize));
      kids.push(g);
    }
    // 順位とスコア（大きな数字）
    const me = home.me;
    const card = h('div', 'cpme');
    const place = h('div', 'cpplace');
    place.append(
      h('b', '', home.place ? String(home.place) : '—'),
      h('small', '', home.place ? `/ ${home.players}${t('cpUnits')}` : t('rkNoPlace')),
    );
    const sc = h('div', 'cpscore');
    sc.append(
      h('span', '', t('cpScore')),
      h('b', '', String(me.rating)),
      h('small', '', `${me.wins}${t('rkW')} ${me.losses}${t('rkL')}${me.draws ? ` ${me.draws}${t('rkD')}` : ''}`),
    );
    card.append(place, sc);
    kids.push(card);

    const ok = stats(GAME_DATA, this.hooks.build()).valid;
    const e = home.entry;
    const ec = entryCard({
      card: e?.card ?? null,
      status: '',
      warn: e?.stale ? t('cpStale') : undefined,
      busy: this.busy,
      canEnter: ok && !!this.online,
      why: !ok ? t('overO') : this.msg || undefined,
      onEnter: () => void this.entry(this.hooks.build()),
      onLeave: () => void this.entry(null),
    });
    if (e) {
      const st = h('span', '');
      st.append(`${t('cpNextMatch')} `, this.clock(home.nextRound));
      ec.querySelector('.olstatus')!.replaceChildren(st);
    }
    kids.push(ec);

    // 今日の報酬: 今日の試合数の棒（要る数まで）と、締めまでの残り、段
    const d = home.day;
    const today = h('div', 'cpday');
    const head = h('div', 'cpdayhead');
    head.append(h('b', '', t('cpToday')), h('span', '', `${t('cpDayEnd')} `), this.clock(d.end));
    const bar = h('div', 'cpdaybar');
    for (let i = 0; i < d.minGames; i++) bar.append(h('i', i < d.games ? 'on' : ''));
    bar.append(h('small', '', `${Math.min(d.games, d.minGames)} / ${d.minGames}`));
    today.append(
      head,
      bar,
      this.ladder(d.rewards, d.games >= d.minGames ? stepAt(d.rewards, home.place, home.players) : -1, false),
    );
    kids.push(today);

    kids.push(h('div', 'group', t('cpBouts')));
    if (home.bouts.length) {
      const list = h('ol', 'rkbouts');
      for (const b of home.bouts) list.append(this.bout(b));
      kids.push(list);
    } else kids.push(h('p', 'rknote', t('cpNoBouts')));

    // 回の終わりの報酬（勲章つき）
    kids.push(h('div', 'group', `${t('cpRewards')}・${home.minGames}${t('cpMinGames')}`));
    const games = me.wins + me.losses + me.draws;
    kids.push(
      this.ladder(home.rewards, games >= home.minGames ? stepAt(home.rewards, home.place, home.players) : -1, true),
    );

    if (home.top.length) {
      const top = h('ol', 'rktop cptop');
      home.top.forEach((r, i) => {
        const li = h('li', home.place === i + 1 ? 'me' : '');
        li.append(h('span', 'rkpos', String(i + 1)), entrantName(r.name, r.npcName), h('b', '', String(r.rating)));
        top.append(li);
      });
      kids.push(h('div', 'group', t('cpTop')), top);
    }
    if (home.lastCup?.top.length) {
      const row = h('div', 'cplast');
      for (const p of home.lastCup.top.slice(0, 3)) {
        const c = h('span', 'cplastp');
        if (p.medal) c.append(medalIcon(p.medal, 22));
        c.append(entrantName(p.name, p.npcName), h('small', '', String(p.rating)));
        row.append(c);
      }
      kids.push(h('div', 'group', `${t('cpLast')}（${no(home.lastCup.id)}）`), row);
    }
    if (home.medals.length) {
      const row = h('div', 'cpmedals');
      for (const m of home.medals.slice(-12)) {
        const x = medalIcon(m.medal, 28);
        x.title = `${no(m.cup)} ${m.place}`;
        row.append(x);
      }
      kids.push(h('div', 'group', t('cpMedals')), row);
    }
    kids.push(h('p', 'olhow', t('cpHow')));
    this.box.replaceChildren(...kids);
  }
}
