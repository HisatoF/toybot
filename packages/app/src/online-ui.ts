/**
 * ランクマッチと世界大会の窓で共通の部品（ADR-183）: 窓の殻・マシンの絵・報酬の品の札・残り時間・勲章。
 * 文字より絵と数字（ADR-102）: 報酬は品の絵＋数、勝ち負けは色と記号、相手はマシンの姿で見せる
 */
import { GAME_DATA } from '@toybot/data';
import { SIDE } from '@toybot/render';
import type { Build, CupMedal, Prize } from '@toybot/types';
import { t, type UiKey } from './i18n';
import { makerOf } from './menu-panels';
import type { GhostCard } from './online/predict-api';

export const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

export const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

/** 札の情報から、姿を描くための構成（作戦は要らない） */
const lookOf = (c: GhostCard): Build => ({
  name: c.name,
  frame: c.frame,
  ...c.parts,
  chips: { mv: [], at: [], df: [] },
  ...(c.paint ? { paint: c.paint } : {}),
});

/** マシンの姿（描けない環境では空の枠） */
export function machinePic(c: GhostCard | Build, side: 0 | 1, cls: string, px = 120): HTMLElement {
  const box = h('span', cls);
  const m = makerOf(px);
  if (!m) return box;
  const b = 'parts' in c ? lookOf(c) : c;
  const img = h('img');
  img.alt = '';
  try {
    img.src = m.draw(b, GAME_DATA.frames[b.frame]?.r ?? 17, SIDE[side]);
    box.append(img);
  } catch {
    // 描けなければ枠だけ
  }
  return box;
}

/** 残り時間: 1日以上は「2日 3時間」、1時間以上は「3時間 12分」、それより短ければ「12:34」 */
export function left(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400),
    hr = Math.floor((s % 86400) / 3600),
    m = Math.floor((s % 3600) / 60);
  if (d) return `${d}${t('tDay')} ${hr}${t('tHour')}`;
  if (hr) return `${hr}${t('tHour')} ${m}${t('tMin')}`;
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** 報酬の品の札（品の絵＋数）。0 の品は出さない */
const PRIZE: { k: keyof Prize; icon: string; cls: string; key: UiKey }[] = [
  { k: 'coins', icon: '●', cls: 'coin', key: 'przCoins' },
  { k: 'shards', icon: '◆', cls: 'shard', key: 'przShards' },
  { k: 'locks', icon: '🔒', cls: 'lock', key: 'przLocks' },
  { k: 'loot', icon: '✦', cls: 'loot', key: 'przLoot' },
];
export function prizeRow(p: Prize): HTMLElement {
  const row = h('span', 'olprize');
  for (const x of PRIZE) {
    if (!p[x.k]) continue;
    const c = h('span', `olitem ${x.cls}`);
    c.title = t(x.key);
    c.append(h('i', '', x.icon), h('b', '', String(p[x.k])));
    row.append(c);
  }
  return row;
}

/** 勲章（大会の勝ち残り）。形は同じで色が違う。星は数字の代わりに★ */
export function medalIcon(m: CupMedal, size = 28): HTMLElement {
  const e = h('span', `olmedal ${m}`);
  e.style.width = e.style.height = `${size}px`;
  e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M8 2h8l-2 6h-4z"/><circle cx="12" cy="15" r="6"/>${
    m === 'entry' ? '' : '<path d="M12 12l1 2h2l-1.5 1.3.6 2.2-2.1-1.3-2.1 1.3.6-2.2L9 14h2z" fill="currentColor"/>'
  }</svg>`;
  return e;
}

/** 窓の殻: 幕の上の箱・閉じる・Esc・開く前のところへ戻る */
export abstract class OnlineModal {
  protected box: HTMLElement;
  private back: HTMLElement | null = null;
  constructor(
    protected root: HTMLElement,
    cls: string,
  ) {
    this.box = h('div', `setbox olbox ${cls}`);
    this.box.setAttribute('role', 'dialog');
    this.box.setAttribute('aria-modal', 'true');
    root.append(this.box);
    root.addEventListener('mousedown', (e) => {
      if (e.target === root) this.close();
    });
  }
  get isOpen(): boolean {
    return !this.root.hidden;
  }
  get el(): HTMLElement {
    return this.box;
  }
  protected show(): void {
    this.back = document.activeElement as HTMLElement | null;
    this.root.hidden = false;
  }
  close(): void {
    if (!this.isOpen) return;
    this.root.hidden = true;
    this.onClose();
    this.back?.focus({ preventScroll: true });
  }
  protected onClose(): void {}
  key(e: KeyboardEvent): void {
    if (e.code === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }
  /** 見出し（題・数字の小札・閉じる） */
  protected head(title: string, sub = ''): HTMLElement {
    const head = h('div', 'sethead');
    const x = h('button', 'ghost', t('close'));
    x.onclick = () => this.close();
    const ttl = h('h2', '', title);
    if (sub) ttl.append(h('small', 'olsub', sub));
    head.append(ttl, x);
    return head;
  }
}

/** エントリーの札: 出してあるマシンの姿・状態・ボタン（出す／出し直す・取り下げる） */
export function entryCard(o: {
  card: GhostCard | null;
  status: string;
  warn?: string;
  busy: boolean;
  canEnter: boolean;
  why?: string;
  onEnter: () => void;
  onLeave: () => void;
}): HTMLElement {
  const box = h('div', `olentry${o.card ? ' on' : ''}`);
  box.append(o.card ? machinePic(o.card, 0, 'olpic', 140) : h('span', 'olpic empty', '?'));
  const body = h('div', 'olentrybody');
  body.append(h('b', '', o.card ? t('rkEntered') : t('rkNotEntered')), h('span', 'olstatus', o.status));
  if (o.warn) body.append(h('span', 'why', o.warn));
  const act = h('div', 'olact');
  const go = h('button', o.card ? 'secondary' : 'primary', t(o.card ? 'rkReenter' : 'rkEnter'));
  go.disabled = o.busy || !o.canEnter;
  go.onclick = o.onEnter;
  act.append(go);
  if (o.card) {
    const lv = h('button', 'ghost', t('rkLeave'));
    lv.disabled = o.busy;
    lv.onclick = o.onLeave;
    act.append(lv);
  }
  body.append(act);
  if (o.why) body.append(h('span', 'why', o.why));
  box.append(body);
  return box;
}
