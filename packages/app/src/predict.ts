/**
 * 勝敗予想の窓（ADR-017・049・100・123）。ガレージから開く。オンラインのときだけ。
 * 次の試合の2台（パーツ・戦績・役割ごとのチップの枚数）と配当を見せて予想し、
 * 終わった試合は結果と配当を見て観戦できる。自分のマシンをゴーストとして出す口もここに置く。
 */
import { GAME_DATA } from '@toybot/data';
import { ROLES, type Build, type Role } from '@toybot/types';
import { frameName, npcName, partName, quirkText, stageName, t, type UiKey } from './i18n';
import { focusEl } from './pad';
import type { Online } from './online/online';
import { isNpcOwner, type GhostCard, type MatchView, type Replay } from './online/predict-api';

const AMOUNTS = [10, 50, 100, 200];
const ROLE_LABEL: Record<Role, UiKey> = { mv: 'roleMv', at: 'roleAt', df: 'roleDf' };

export interface PredictHooks {
  /** 今のマシン（ゴーストに出す） */
  build: () => Build;
  /** 終わった試合を観戦する。note は結果の下に出す一言 */
  watch: (r: Replay, note: string | undefined) => void;
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

export class PredictPanel {
  private root = document.getElementById('predict')!;
  private box = h('div', 'setbox predbox');
  private back: HTMLElement | null = null;
  private list: MatchView[] | null = null;
  private ghost: GhostCard | null = null;
  private amount = AMOUNTS[1]!;
  private msg = '';
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private online: Online,
    private hooks: PredictHooks,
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
    await this.load();
    // 締め切りの残り時間を1秒ごとに描き直し、締め切りを過ぎたら読み直す
    this.timer ??= setInterval(() => this.tick(), 1000);
  }

  close(): void {
    if (!this.isOpen) return;
    this.root.hidden = true;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.back?.focus({ preventScroll: true });
  }

  key(e: KeyboardEvent): void {
    if (e.code === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  private async load(): Promise<void> {
    const [list, ghost] = await Promise.all([this.online.matches(), this.online.myGhost()]);
    this.list = list;
    this.ghost = ghost;
    // 配当が入っているかもしれないので、コインの確定を取り直す
    if (list) void this.online.refresh();
    if (this.isOpen) this.render();
  }

  private next(): MatchView | undefined {
    const now = Date.now();
    return this.list?.filter((m) => !m.result && m.closesAt > now).sort((a, b) => a.closesAt - b.closesAt)[0];
  }

  private tick(): void {
    const el = this.box.querySelector('.predclock');
    const m = this.next();
    if (!m && this.list?.some((x) => !x.result)) {
      void this.load();
      return;
    }
    if (el && m) el.textContent = clock(m.closesAt - Date.now());
  }

  render(): void {
    const head = h('div', 'sethead');
    head.append(h('h2', '', t('predictTitle')));
    const x = h('button', 'ghost', t('close'));
    x.onclick = () => this.close();
    head.append(x);
    const body: HTMLElement[] = [];
    if (this.list === null) body.push(h('p', 'prednote', t('predictOffline')));
    else {
      const m = this.next();
      body.push(m ? this.renderNext(m) : h('p', 'prednote', t('predictNone')));
      const done = this.list.filter((r) => r.result).slice(0, 5);
      if (done.length) {
        body.push(h('h3', 'predh', t('recent')));
        for (const r of done) body.push(this.renderDone(r));
      }
      body.push(this.renderGhost());
    }
    if (this.msg) body.push(h('p', 'prederr', this.msg));
    this.box.replaceChildren(head, ...body);
    const first = this.box.querySelector<HTMLElement>('.predbet button, .predrow button');
    if (first && !this.box.contains(document.activeElement)) focusEl(first);
  }

  private renderNext(m: MatchView): HTMLElement {
    const wrap = h('div', 'prednext');
    const top = h('div', 'predtop');
    const st = GAME_DATA.stages[m.stage];
    top.append(
      h('b', '', `${t('predictNext')} · ${stageName(m.stage, st?.name ?? m.stage)}`),
      h('span', '', `${t('closesIn')} `),
    );
    top.lastElementChild!.append(h('span', 'predclock', clock(m.closesAt - Date.now())));
    const cards = h('div', 'predcards');
    m.cards.forEach((c, k) => cards.append(this.card(c, m, k as 0 | 1)));
    const bet = h('div', 'predbet');
    const seg = h('div', 'seg');
    for (const a of AMOUNTS) {
      const b = h('button', a === this.amount ? 'on' : '', `${a}`);
      b.onclick = () => {
        this.amount = a;
        this.render();
      };
      seg.append(b);
    }
    bet.append(seg);
    m.cards.forEach((c, k) => {
      const b = h('button', `primary side${k}`, `${this.cardName(c)}${t('wins')}`);
      b.onclick = () => void this.place(m, k as 0 | 1);
      bet.append(b);
    });
    wrap.append(top, cards, bet);
    if (m.mine?.bets.length) wrap.append(h('p', 'prednote', `${t('yourPicks')}: ${this.picks(m)}`));
    return wrap;
  }

  private card(c: GhostCard, m: MatchView, k: 0 | 1): HTMLElement {
    const d = h('div', `predcard side${k}`);
    const name = h('b', '', this.cardName(c));
    if (isNpcOwner(c.owner)) name.append(h('small', 'predtag', t('npcTag')));
    d.append(name, h('span', 'predframe', frameName(c.frame, GAME_DATA.frames[c.frame]?.name ?? c.frame)));
    const parts = h('ul', 'predparts');
    for (const slot of ['main', 'sub', 'device', 'legs', 'defense'] as const) {
      const key = c.parts[slot];
      if (key === 'none') continue;
      const p = GAME_DATA.parts[slot]?.[key];
      const li = h('li', '', partName(key, p?.name ?? key));
      const opts = c.opts[slot] ?? [];
      if (opts.length) li.append(h('small', 'predopt', opts.map((q) => quirkText(q)[0]).join('・')));
      parts.append(li);
    }
    d.append(parts);
    d.append(h('span', 'predstat', `${t('record')} ${c.wins}-${c.losses}`));
    d.append(
      h('span', 'predstat', `${t('chipCount')} ${ROLES.map((r) => `${t(ROLE_LABEL[r])}${c.chips[r]}`).join(' ')}`),
    );
    const o = m.odds[k];
    d.append(h('span', 'predodds', `${t('payoutRate')} ${o ? `×${o.toFixed(2)}` : '—'} · ${t('pool')} ${m.pools[k]}`));
    return d;
  }

  private renderDone(m: MatchView): HTMLElement {
    const row = h('div', 'predrow');
    const w = m.result!.win;
    const res = w === -1 ? t('draw') : `${this.cardName(m.cards[w])}${t('wins')}`;
    row.append(h('span', 'predres', `${this.cardName(m.cards[0])} vs ${this.cardName(m.cards[1])} · ${res}`));
    const note = this.outcome(m);
    if (note) row.append(h('span', 'predpay', note));
    const b = h('button', 'ghost', t('watch'));
    b.onclick = async () => {
      const r = await this.online.replay(m.id);
      if (!r) return;
      this.close();
      this.hooks.watch(r, note);
    };
    row.append(b);
    return row;
  }

  private renderGhost(): HTMLElement {
    const d = h('div', 'predghost');
    d.append(h('h3', 'predh', t('ghostTitle')));
    d.append(h('p', 'prednote', t('ghostNote')));
    const g = this.ghost;
    d.append(h('p', '', g ? `${g.name} · ${t('record')} ${g.wins}-${g.losses}` : t('ghostNone')));
    const b = h('button', 'secondary', t(g ? 'ghostUpdate' : 'ghostRegister'));
    b.onclick = async () => {
      const r = await this.online.registerGhost(this.hooks.build());
      if (r) this.ghost = r;
      else this.msg = t('predictOffline');
      this.render();
    };
    d.append(b);
    return d;
  }

  private async place(m: MatchView, side: 0 | 1): Promise<void> {
    const r = await this.online.bet(m.id, side, this.amount);
    this.msg = r.ok ? '' : r.error === 'offline' ? t('predictOffline') : r.error;
    if (r.ok && this.list) this.list = this.list.map((x) => (x.id === m.id ? r.match : x));
    this.render();
  }

  private cardName(c: GhostCard): string {
    return isNpcOwner(c.owner) ? npcName(c.name) : c.name;
  }

  private picks(m: MatchView): string {
    return (m.mine?.bets ?? []).map((b) => `${this.cardName(m.cards[b.side])} ${b.amount}`).join(' / ');
  }

  /** 終わった試合での自分の結果（予想していなければ undefined） */
  private outcome(m: MatchView): string | undefined {
    if (!m.mine?.bets.length) return undefined;
    const paid = m.mine.payout;
    const staked = m.mine.bets.reduce((s, b) => s + b.amount, 0);
    if (!paid) return `${this.picks(m)} · ${t('missed')}`;
    // 引き分けや、片側にしか予想がなかった試合は全額返す（サーバーと同じ決まり）
    const refund = m.result!.win === -1 || !m.pools[0] || !m.pools[1];
    return `${this.picks(m)} · ${refund && paid === staked ? t('refunded') : t('gotPayout')} +${paid}`;
  }
}

function clock(ms: number): string {
  if (ms <= 0) return t('closed');
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
