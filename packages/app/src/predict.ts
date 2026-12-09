/**
 * 勝敗予想の窓（ADR-017・100・123・128）。ガレージから開く。オンラインのときだけ。
 * 見せるのはマシンの姿・名前・戦績・配当だけ（パーツ名や作戦は出さない、ADR-128）。
 * 流れは「勝つと思う方の札を押す → 大きなボタンで 1 票」（ADR-102: 1画面1目的、次の一手は大きなボタン1つ）。
 * コインは賭けない。当たると、票の割合に応じた予想ポイント（ADR-222）。札には「当たればもらえるポイント」を出す。
 * 終わった試合は結果と配当を見て観戦でき、自分のマシンをゴーストとして出す口も下に置く。
 */
import { GAME_DATA } from '@toybot/data';
import { PortraitMaker, SIDE } from '@toybot/render';
import type { Build } from '@toybot/types';
import { npcName, stageName, t } from './i18n';
import { focusEl } from './pad';
import type { Online } from './online/online';
import { isNpcOwner, type GhostCard, type MatchView, type PredictWeekView, type Replay } from './online/predict-api';
import { pointShelf, predictWeekBoard, titleBadge } from './predict-week-ui';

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
  /** 週の予想ランキング（ADR-222） */
  private week: PredictWeekView | null = null;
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
    const [list, ghost, week] = await Promise.all([
      this.online.matches(),
      this.online.myGhost(),
      this.online.predictWeek(),
    ]);
    this.list = list;
    this.ghost = ghost;
    this.week = week;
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
    if (this.week?.myTitle) head.append(titleBadge(this.week.myTitle));
    // 持っている予想ポイント（ADR-222）
    const pts = h('span', 'predpts');
    pts.append(h('i', 'pt'), document.createTextNode(String(this.online.now()?.wallet.points ?? 0)));
    pts.title = t('ptsHave');
    head.append(pts);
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
      const wk = predictWeekBoard(this.week, Date.now());
      if (wk) body.push(wk);
      const me = this.online.now()?.wallet;
      body.push(pointShelf(me?.points ?? 0, me?.owned ?? [], (key) => void this.trade(key)));
      body.push(h('p', 'prednote', t('ptsShopNote')));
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
      // 当たればもらえる予想ポイント（人気の薄い側ほど多い）
      const pts = h('span', 'predodds');
      pts.append(h('i', 'pt'), document.createTextNode(`+${m.points[k]}`));
      pts.title = `${t('ptsIf')} +${m.points[k]} ${t('ptsHave')}`;
      b.append(pts);
      if ((m.mine?.bets ?? []).some((x) => x.side === side)) b.append(h('span', 'predmine', `✓ ${t('voted')}`));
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
    const voted = !!m.mine?.bets.length;
    const go = h(
      'button',
      'primary predgo',
      voted ? t('voted') : picked === null ? t('pickSide') : `${this.cardName(m.cards[picked])}${t('betOn')}`,
    );
    go.disabled = voted || picked === null || this.busy;
    go.onclick = () => picked !== null && void this.place(m, picked);
    bet.append(go);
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
    const r = await this.online.vote(m.id, side);
    this.busy = false;
    this.msg = r.ok ? '' : r.error === 'offline' ? t('predictOffline') : r.error;
    if (r.ok && this.list) this.list = this.list.map((x) => (x.id === m.id ? r.match : x));
    if (r.ok) this.pick = null;
    this.render();
  }

  /** 予想ポイントで予想専用の品と交換する（ADR-222） */
  private async trade(key: string): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const ok = await this.online.tradePoints(key);
    this.busy = false;
    this.msg = ok ? '' : t('predictOffline');
    this.render();
  }

  private cardName(c: GhostCard): string {
    return isNpcOwner(c.owner) ? npcName(c.name) : c.name;
  }

  /** 終わった試合での自分の結果（予想していなければ undefined） */
  private outcome(m: MatchView): string | undefined {
    if (!m.mine?.bets.length) return undefined;
    return m.mine.payout ? `${t('gotPayout')} +${m.mine.payout}` : t('missed');
  }
}

function clock(ms: number): string {
  if (ms <= 0) return t('closed');
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
