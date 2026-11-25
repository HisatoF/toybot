/**
 * 勝敗予想の窓（ADR-017・100・123・128）。ガレージから開く。オンラインのときだけ。
 * 見せるのはマシンの姿・名前・戦績・配当だけ（パーツ名や作戦は出さない、ADR-128）。
 * 流れは「勝つと思う方の札を押す → 額を選ぶ → 大きなボタンで予想」（ADR-102: 1画面1目的、次の一手は大きなボタン1つ）。
 * 終わった試合は結果と配当を見て観戦でき、自分のマシンをゴーストとして出す口も下に置く。
 */
import { GAME_DATA } from '@toybot/data';
import { PortraitMaker, SIDE } from '@toybot/render';
import type { Build } from '@toybot/types';
import { npcName, stageName, t } from './i18n';
import { focusEl } from './pad';
import type { Online } from './online/online';
import { isNpcOwner, type GhostCard, type MatchView, type Replay } from './online/predict-api';

const AMOUNTS = [10, 50, 100, 200];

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

/** 札の情報から、姿を描くための構成を作る（作戦は要らない） */
const lookOf = (c: GhostCard): Build => ({
  name: c.name,
  frame: c.frame,
  ...c.parts,
  chips: { mv: [], at: [], df: [] },
  ...(c.paint ? { paint: c.paint } : {}),
});

export class PredictPanel {
  private root = document.getElementById('predict')!;
  private box = h('div', 'setbox predbox');
  private back: HTMLElement | null = null;
  private list: MatchView[] | null = null;
  private ghost: GhostCard | null = null;
  private amount = AMOUNTS[1]!;
  /** 選んだ方（試合 id ごと） */
  private pick: { id: string; side: 0 | 1 } | null = null;
  private msg = '';
  private busy = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private portraits: PortraitMaker | null = null;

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

  private portrait(c: GhostCard, k: 0 | 1, cls = 'predimg'): HTMLImageElement {
    this.portraits ??= new PortraitMaker(240, 2);
    const img = h('img', cls);
    img.alt = this.cardName(c);
    try {
      img.src = this.portraits.draw(lookOf(c), GAME_DATA.frames[c.frame]?.r ?? 17, SIDE[k]);
    } catch {
      // 描けない環境では名前だけ
    }
    return img;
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
    this.box.replaceChildren(head, ...body);
    const first = this.box.querySelector<HTMLElement>('.predcard, .predrow button');
    if (first && !this.box.contains(document.activeElement)) focusEl(first);
  }

  private renderNext(m: MatchView): HTMLElement {
    const wrap = h('div', 'prednext');
    const top = h('div', 'predtop');
    const st = GAME_DATA.stages[m.stage];
    top.append(h('span', '', stageName(m.stage, st?.name ?? m.stage)));
    const left = h('span', 'predleft', `${t('closesIn')} `);
    left.append(h('b', 'predclock', clock(m.closesAt - Date.now())));
    top.append(left);

    const picked = this.pick?.id === m.id ? this.pick.side : null;
    const cards = h('div', 'predcards');
    m.cards.forEach((c, k) => {
      const side = k as 0 | 1;
      const b = h('button', `predcard side${k}${picked === side ? ' on' : ''}`);
      b.setAttribute('aria-pressed', String(picked === side));
      b.append(this.portrait(c, side));
      const name = h('b', 'predname', this.cardName(c));
      if (isNpcOwner(c.owner)) name.append(h('small', 'predtag', t('npcTag')));
      b.append(name);
      b.append(h('span', 'predrec', `${c.wins}${t('winShort')} ${c.losses}${t('lossShort')}`));
      // 両方に予想が集まるまでは配当は決まらない（片側だけなら全額返す）
      const o = m.pools[0] && m.pools[1] ? m.odds[k] : null;
      b.append(h('span', 'predodds', o ? `×${o.toFixed(2)}` : '—'));
      const mine = (m.mine?.bets ?? []).filter((x) => x.side === side).reduce((n, x) => n + x.amount, 0);
      if (mine) {
        const tag = h('span', 'predmine');
        tag.append(h('i', 'coin'), document.createTextNode(`${mine}`));
        b.append(tag);
      }
      b.onclick = () => {
        this.pick = { id: m.id, side };
        this.msg = '';
        this.render();
      };
      cards.append(b);
      if (k === 0) cards.append(h('span', 'predvs', 'VS'));
    });

    // 予想の集まり方を、陣営の色の帯で見せる（多い方ほど配当は低い）
    const total = m.pools[0] + m.pools[1];
    const bar = h('div', 'predbar');
    const pa = h('i', 'side0'),
      pb = h('i', 'side1');
    pa.style.flexGrow = String(total ? m.pools[0] : 1);
    pb.style.flexGrow = String(total ? m.pools[1] : 1);
    bar.append(pa, pb);
    bar.title = `${t('pool')} ${m.pools[0]} / ${m.pools[1]}`;

    const bet = h('div', 'predbet');
    const seg = h('div', 'seg');
    for (const a of AMOUNTS) {
      const b = h('button', a === this.amount ? 'on' : '');
      b.append(h('i', 'coin'), document.createTextNode(`${a}`));
      b.onclick = () => {
        this.amount = a;
        this.render();
      };
      seg.append(b);
    }
    const go = h(
      'button',
      'primary predgo',
      picked === null
        ? t('pickSide')
        : `${this.cardName(m.cards[picked])} · ${this.amount} ${t('coinsShort')}${t('betOn')}`,
    );
    go.disabled = picked === null || this.busy;
    go.onclick = () => picked !== null && void this.place(m, picked);
    bet.append(seg, go);
    wrap.append(top, cards, bar, bet);
    if (this.msg) wrap.append(h('p', 'prederr', this.msg));
    return wrap;
  }

  private renderDone(m: MatchView): HTMLElement {
    const row = h('div', 'predrow');
    const w = m.result!.win;
    const face = (k: 0 | 1) => {
      const f = h('span', `predface${w === k ? ' won' : ''}`);
      f.append(this.portrait(m.cards[k], k, 'predthumb'), h('span', '', this.cardName(m.cards[k])));
      return f;
    };
    const res = h('span', 'predres');
    res.append(face(0), h('span', 'predvs small', 'VS'), face(1));
    row.append(res);
    const note = this.outcome(m);
    if (note) row.append(h('span', `predpay${m.mine?.payout ? '' : ' miss'}`, note));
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
    const g = this.ghost;
    const info = h('div', 'predgi');
    info.append(h('b', '', t('ghostTitle')));
    info.append(
      h('span', 'prednote', g ? `${g.name} · ${g.wins}${t('winShort')} ${g.losses}${t('lossShort')}` : t('ghostNote')),
    );
    if (g) d.append(this.portrait(g, 0, 'predthumb'));
    d.append(info);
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
    this.busy = true;
    this.render();
    const r = await this.online.bet(m.id, side, this.amount);
    this.busy = false;
    this.msg = r.ok ? '' : r.error === 'offline' ? t('predictOffline') : r.error;
    if (r.ok && this.list) this.list = this.list.map((x) => (x.id === m.id ? r.match : x));
    if (r.ok) this.pick = null;
    this.render();
  }

  private cardName(c: GhostCard): string {
    return isNpcOwner(c.owner) ? npcName(c.name) : c.name;
  }

  /** 終わった試合での自分の結果（予想していなければ undefined） */
  private outcome(m: MatchView): string | undefined {
    if (!m.mine?.bets.length) return undefined;
    const paid = m.mine.payout;
    const staked = m.mine.bets.reduce((s, b) => s + b.amount, 0);
    if (!paid) return t('missed');
    // 引き分けや、片側にしか予想がなかった試合は全額返す（サーバーと同じ決まり）
    const refund = m.result!.win === -1 || !m.pools[0] || !m.pools[1];
    return `${refund && paid === staked ? t('refunded') : t('gotPayout')} +${paid}`;
  }
}

function clock(ms: number): string {
  if (ms <= 0) return t('closed');
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
