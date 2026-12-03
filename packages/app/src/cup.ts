/**
 * 世界大会の窓（ADR-183）。対戦の画面の上の段から開く。オンラインのときだけ。
 * hisato:「定期開催で、入賞や高順位で様々なアイテムが手にはいる」「ランクマッチと世界大会的な、分ける」
 * - 上から「受付中の回（締め切りまでの残り・人数・自分のエントリー）」「いちばん新しい表（ベスト8から先と、自分の勝ち上がり）」
 *   「勝ち残りの報酬（勲章の絵＋品の絵と数）」「もらった勲章」
 * - 表の試合は押すと再生する。相手の作戦は見せない（ADR-049）
 */
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { getLang, npcName, t } from './i18n';
import { entryCard, h, left, machinePic, medalIcon, OnlineModal, prizeRow } from './online-ui';
import type { Online } from './online/online';
import type { Replay } from './online/predict-api';
import type { CupGameView, CupHome, CupSeat } from './online/ranked-api';

export interface CupHooks {
  build: () => Build;
  watch: (r: Replay, note: string, mine: boolean) => void;
}

/** 回戦の名前（決勝・準決勝・準々決勝、それより前は「n回戦」） */
function roundName(round: number, rounds: number): string {
  const back = rounds - round;
  if (back === 0) return t('cpFinal');
  if (back === 1) return t('cpSemi');
  if (back === 2) return t('cpQuarter');
  return getLang() === 'en' ? `${t('cpRound')}${round}` : `${round}${t('cpRound')}`;
}
/** 勝ち残りの呼び名（優勝・準優勝・ベスト n） */
function bestName(best: number): string {
  if (best === 1) return t('cpChampion');
  if (best === 2) return t('cpRunnerUp');
  return `${t('cpBest')}${best}`;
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
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.tick(), 1000);
  }
  preview(home: CupHome): void {
    this.home = home;
    this.loaded = true;
    this.render();
  }
  protected override onClose(): void {
    window.clearInterval(this.timer);
    if (this.home?.prize) void this.online?.seen('cup');
  }

  private tick(): void {
    if (!this.home) return;
    const now = this.home.now + (Date.now() - this.openedAt);
    const due = [this.home.open.closeAt, this.home.last?.nextAt ?? Infinity];
    if (due.some((x) => now >= x + 5000)) return void this.open();
    this.box.querySelectorAll<HTMLElement>('.olclock').forEach((el) => {
      el.textContent = left(Number(el.dataset.at) - now);
    });
  }

  private async entry(build: Build | null): Promise<void> {
    if (this.busy || !this.online) return;
    this.busy = true;
    this.msg = '';
    this.render();
    const r = await this.online.entry<CupHome>('cup', build);
    this.busy = false;
    if (r.ok) this.home = r.home;
    else this.msg = r.error === 'offline' ? t('rkOffline') : `${t('rkErr')}${r.error}`;
    this.render();
  }

  private async watch(g: CupGameView): Promise<void> {
    const last = this.home?.last;
    if (!last || !this.online) return;
    const r = await this.online.cupReplay(last.id, g.round, g.i);
    if (!r) return;
    this.root.hidden = true;
    const note = `${t('cpTitle')} ${roundName(g.round, last.rounds)}${g.tie ? `（${t('cpTie')}）` : ''}`;
    this.hooks.watch(r.replay, note, !!g.a?.me);
  }

  private clock(at: number): HTMLElement {
    const c = h('b', 'olclock', left(at - this.home!.now));
    c.dataset.at = String(at);
    return c;
  }

  private seat(s: CupSeat | null, won: boolean, side: 0 | 1): HTMLElement {
    const e = h('div', `cpseat${won ? ' won' : ''}${s?.me ? ' me' : ''}`);
    if (!s) return (e.append(h('span', 'cpname', '—')), e);
    e.append(
      h('span', 'cpseed', String(s.seed)),
      machinePic(s.card, side, 'cppic', 64),
      h('span', 'cpname', s.npc ? npcName(s.name) : s.name),
    );
    return e;
  }

  private game(g: CupGameView): HTMLElement {
    const box = h('div', `cpgame${g.w === null ? ' wait' : ''}`);
    box.append(this.seat(g.a, g.w === 0, 0), this.seat(g.b, g.w === 1, 1));
    if (g.tie) box.append(h('small', 'cptie', t('cpTie')));
    if (g.w !== null && !g.bye && this.online) {
      box.classList.add('can');
      box.tabIndex = 0;
      box.onclick = () => void this.watch(g);
    }
    return box;
  }

  private render(): void {
    const home = this.home;
    const kids: HTMLElement[] = [];
    if (!home) {
      kids.push(this.head(t('cpTitle')), h('p', 'rknote', this.loaded ? t('rkOffline') : t('rkLoading')));
      this.box.replaceChildren(...kids);
      return;
    }
    this.openedAt = Date.now();
    const no = (id: number) => (getLang() === 'en' ? `${t('cpNo')}${id}` : `${t('cpNo')}${id}${t('cpNoSuf')}`);
    kids.push(this.head(t('cpTitle'), no(home.open.id)));
    if (home.prize) {
      const p = h('div', 'olgot');
      p.append(
        medalIcon(home.prize.reward.medal),
        h('b', '', `${t('cpPrizeGot')}・${bestName(home.prize.best)}`),
        prizeRow(home.prize.reward),
      );
      kids.push(p);
    }

    // 受付中の回
    const o = home.open;
    const ok = stats(GAME_DATA, this.hooks.build()).valid;
    const status = h('span', '');
    status.append(`${t('cpCloseIn')} `, this.clock(o.closeAt), ` ・ ${o.entrants}${t('cpEntrants')}`);
    const card = entryCard({
      card: o.entry?.card ?? null,
      status: '',
      busy: this.busy,
      canEnter: ok && !!this.online,
      why: !ok ? t('overO') : this.msg || undefined,
      onEnter: () => void this.entry(this.hooks.build()),
      onLeave: () => void this.entry(null),
    });
    card.querySelector('.olstatus')!.replaceChildren(status);
    kids.push(card);

    // いちばん新しい表: ベスト8から先（列が回戦）と、自分の勝ち上がり
    const last = home.last;
    if (last) {
      const st = h('div', 'cpstate');
      st.append(h('b', '', no(last.id)));
      if (last.nextAt !== null) st.append(` ${t('cpNextRound')} `, this.clock(last.nextAt));
      else st.append(` ${t('cpDone')}`);
      if (last.best !== undefined)
        st.append(h('span', 'cpbest', last.best === null ? t('cpAlive') : bestName(last.best)));
      kids.push(st);
      if (last.champion) {
        const ch = h('div', 'cpchamp');
        ch.append(
          medalIcon('gold', 32),
          machinePic(last.champion.card, 0, 'cppic big', 120),
          h('b', '', last.champion.npc ? npcName(last.champion.name) : last.champion.name),
        );
        kids.push(ch);
      }
      const tree = h('div', 'cptree');
      for (const col of last.top) {
        const c = h('div', 'cpcol');
        c.append(h('small', 'cpround', roundName(col[0]!.round, last.rounds)));
        for (const g of col) c.append(this.game(g));
        tree.append(c);
      }
      kids.push(tree);
      const firstTop = last.top[0]?.[0]?.round ?? 1;
      const early = last.path.filter((g) => g.round < firstTop);
      if (early.length) {
        kids.push(h('div', 'group', t('cpMyPath')));
        const path = h('div', 'cppath');
        for (const g of early) {
          const r = h('div', 'cpstep');
          r.append(h('small', 'cpround', roundName(g.round, last.rounds)), this.game(g));
          path.append(r);
        }
        kids.push(path);
      }
    }

    // 勝ち残りの報酬
    kids.push(h('div', 'group', t('cpRewards')));
    const ladder = h('div', 'cpladder');
    for (const r of home.rewards) {
      const c = h('div', `cpstepr ${r.medal}`);
      c.append(medalIcon(r.medal, 24), h('small', '', r.best ? bestName(r.best) : t('cpAll')), prizeRow(r));
      ladder.append(c);
    }
    kids.push(ladder);

    if (home.medals.length) {
      kids.push(h('div', 'group', t('cpMedals')));
      const row = h('div', 'cpmedals');
      for (const m of home.medals.slice(-12)) {
        const x = medalIcon(m.medal, 28);
        x.title = `${no(m.cup)} ${bestName(m.best)}`;
        row.append(x);
      }
      kids.push(row);
    }
    kids.push(h('p', 'olhow', t('cpHow')));
    this.box.replaceChildren(...kids);
  }
}
