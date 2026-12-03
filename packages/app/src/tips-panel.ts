/**
 * ヒント集の窓（ADR-170）。どの画面でも、設定（歯車）の横の i のボタンから開くモーダル。
 * まだ読んでいないヒントがあると、i のボタンに黄の点を付ける（hisato「設定（歯車）の横にインフォメーションマークなどを表示し、モーダルとして表示する」）。
 * - 左: 細い一覧。開閉する分類（戦闘・ステータス・ステージ・作戦・パーツ・遊び方）の見出しの下に、小さな絵・見出し・要の数字・未読の点を 1 行ずつ
 * - 右: 選んだヒントの詳しく（大きな絵・見出し・短い 2 文・あわせて読む）を広く。板の大きさは中身で変えない
 *   （hisato「左はリストにして、右側を広く使った方がいい」）
 * 一覧は「見つける」、詳しくは「分かる」（情報の階層）。中身と絵は tips.ts・tips-art.ts。
 */
import { focusEl } from './pad';
import { getLang, t } from './i18n';
import {
  CAT_LABEL,
  FMT,
  isSeen,
  markSeen,
  TIP_CATS,
  TIP_ORDER,
  tipById,
  tips,
  unseenCount,
  type Tip,
  type TipCat,
  type TipId,
} from './tips';
import { tipArt } from './tips-art';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
const fmt = () => FMT[getLang()];
const vals = (tip: Tip) => tip.vals?.(fmt()) ?? {};

/** 本文（「|」で段に分け、{名前} を太字の数字に） */
export function tipBody(tip: Tip): HTMLElement[] {
  const v = vals(tip);
  return t(tip.body)
    .split('|')
    .map((para) => {
      const p = h('p');
      // {where}（ステージの名前）は数字でないので、太字の黄にせずふつうの太字
      para.split(/\{(\w+)\}/).forEach((s, i) => p.append(i % 2 ? h('b', s === 'where' ? '' : 'tnum', v[s] ?? s) : s));
      return p;
    });
}
/** 見出しの横の要の数字（無ければ null） */
function keyBadge(tip: Tip): HTMLElement | null {
  const v = tip.key ? vals(tip)[tip.key] : undefined;
  return v ? h('span', 'tkey', v) : null;
}

// 開いている分類（手元に覚える。消えても遊べる）
const OPEN_KEY = 'toybot.tips.open.v1';
function loadOpen(): Set<TipCat> | null {
  try {
    const v = JSON.parse(localStorage.getItem(OPEN_KEY) ?? 'null') as unknown;
    return Array.isArray(v) ? new Set(v.filter((x): x is TipCat => TIP_CATS.includes(x as TipCat))) : null;
  } catch {
    return null;
  }
}
function saveOpen(s: Set<TipCat>): void {
  try {
    localStorage.setItem(OPEN_KEY, JSON.stringify([...s]));
  } catch {
    /* 保存できなくても遊べる */
  }
}

/** i のマーク（Lucide: info） */
export const INFO_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';

export class TipsPanel {
  private box = h('div', 'tipbox');
  private cur: TipId | null = null;
  private back: HTMLElement | null = null;

  /** root = 窓の地（index.html の #tipsModal）。デザインの見本では、ページの中に置いた入れ物 */
  constructor(private root: HTMLElement) {
    this.box.setAttribute('role', 'dialog');
    this.box.setAttribute('aria-modal', 'true');
    root.append(this.box);
    // 外側を押したら閉じる
    root.addEventListener('mousedown', (e) => {
      if (e.target === root) this.close();
    });
    // 設定（歯車）のボタンの左に、i のボタンを 1 つずつ置く（タイトル画面は除く: data-no-tips、ADR-179）
    for (const g of document.querySelectorAll<HTMLElement>('.setBtn:not([data-no-tips])')) {
      const b = h('button', 'tipsBtn ghost icon') as HTMLButtonElement;
      b.onclick = () => this.open();
      g.before(b);
    }
    this.labels();
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }
  /** 中の要素（パッドの移動の範囲） */
  get el(): HTMLElement {
    return this.box;
  }

  /** i のボタンの絵・名前・未読の点を描き直す（言語を変えた・読んだ） */
  labels(): void {
    const unread = unseenCount() > 0;
    for (const b of document.querySelectorAll<HTMLButtonElement>('.tipsBtn')) {
      b.innerHTML = INFO_SVG;
      if (unread) b.append(h('i', 'tdotnew'));
      b.title = t(unread ? 'tipsUnread' : 'navTips');
      b.setAttribute('aria-label', t('navTips'));
    }
    if (this.isOpen) this.render();
  }

  /** 開く（id を渡すと、そのヒントを選んだ状態で） */
  open(id?: TipId): void {
    if (id) this.cur = id;
    this.back = document.activeElement as HTMLElement | null;
    this.root.hidden = false;
    this.render();
    const on = this.box.querySelector<HTMLElement>('.trow.on');
    if (on) focusEl(on);
  }

  close(): void {
    if (!this.isOpen) return;
    this.root.hidden = true;
    this.labels();
    this.back?.focus({ preventScroll: true });
  }

  /** Esc で閉じる。開いている間は他の画面にキーを渡さない */
  key(e: KeyboardEvent): void {
    if (e.code === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  render(): void {
    const all = tips();
    // 選んでいる物が無ければ、まだ読んでいない物の先頭（全部読んでいれば先頭）
    if (!this.cur || !all.some((x) => x.id === this.cur))
      this.cur = (all.find((x) => !isSeen(x.id)) ?? all[0])?.id ?? null;
    const sel = this.cur ? tipById(this.cur) : undefined;
    // 開いた物は読んだことにする（一覧の未読の点も、描く前に消す）
    if (sel) markSeen(sel.id);

    const top = h('div', 'tiphead');
    const title = h('h2', '');
    title.innerHTML = INFO_SVG;
    title.append(h('span', '', t('navTips')));
    const x = h('button', 'ghost tipclose', '×') as HTMLButtonElement;
    x.title = x.ariaLabel = t('close');
    x.onclick = () => this.close();
    top.append(title, x);

    // 左は細い一覧: 分類ごとの開閉する見出しの下に、小さな絵・見出し・要の数字・未読の点を 1 行ずつ。
    // 開いている分類は覚える（最初は、選んでいるヒントの分類だけ開く）
    const open = this.openCats(sel?.cat);
    const list = h('div', 'tiplist');
    for (const c of TIP_CATS) {
      const group = TIP_ORDER[c].map(tipById).filter((x): x is Tip => !!x);
      if (!group.length) continue;
      const on = open.has(c);
      const gh = h('button', 'tgroup' + (on ? ' open' : '')) as HTMLButtonElement;
      gh.setAttribute('aria-expanded', String(on));
      gh.append(h('i', 'tchev'), h('span', '', t(CAT_LABEL[c])), h('small', '', String(group.length)));
      // 閉じていても、まだ読んでいない物があれば点を出す
      if (!on && group.some((x) => !isSeen(x.id))) gh.append(h('i', 'tdotnew'));
      gh.onclick = () => {
        if (on) open.delete(c);
        else open.add(c);
        saveOpen(open);
        this.render();
        this.box.querySelectorAll<HTMLElement>('.tgroup')[TIP_CATS.indexOf(c)]?.focus();
      };
      list.append(gh);
      if (!on) continue;
      for (const tip of group) {
        const r = h('button', 'trow' + (tip.id === this.cur ? ' on' : '')) as HTMLButtonElement;
        const art = h('span', 'tcart');
        art.innerHTML = tipArt(tip.id, fmt());
        r.append(art, h('span', 'tcname', t(tip.title)));
        const k = keyBadge(tip);
        if (k) r.append(k);
        if (!isSeen(tip.id)) {
          const n = h('i', 'tdotnew');
          n.title = t('tipsNew');
          r.append(n);
        }
        r.onclick = () => this.pick(tip.id);
        list.append(r);
      }
    }

    const detail = h('article', 'tipdetail');
    if (sel) {
      const art = h('div', 'tdart');
      art.innerHTML = tipArt(sel.id, fmt(), 'big');
      const head = h('div', 'tdhead');
      head.append(h('span', 'tdcat', t(CAT_LABEL[sel.cat])), h('h3', '', t(sel.title)));
      const k = keyBadge(sel);
      if (k) head.append(k);
      const body = h('div', 'tdbody');
      body.append(...tipBody(sel));
      detail.append(art, head, body);
      const see = (sel.see ?? []).map(tipById).filter((x): x is Tip => !!x);
      if (see.length) {
        const rel = h('div', 'tdsee');
        rel.append(h('b', '', t('tipsRelated')));
        for (const x of see) {
          const b = h('button', 'chip', t(x.title)) as HTMLButtonElement;
          b.onclick = () => this.pick(x.id, true);
          rel.append(b);
        }
        detail.append(rel);
      }
    }
    const body = h('div', 'tipmain');
    body.append(list, detail);
    this.box.replaceChildren(top, body);
    // 選んだ行が見える所まで一覧を流す
    list.querySelector<HTMLElement>('.trow.on')?.scrollIntoView({ block: 'nearest' });
  }

  /** 開いている分類（覚えた物が無ければ、選んでいる分類だけ）。選んでいる物の分類はいつも開く */
  private openCats(cur?: TipCat): Set<TipCat> {
    const s = loadOpen() ?? new Set<TipCat>();
    if (cur && !s.has(cur)) {
      s.add(cur);
      saveOpen(s);
    }
    return s;
  }

  /** 選ぶ。focus = 選んだ行へ焦点を移す（あわせて読むから飛んだとき・行に焦点があったとき） */
  private pick(id: TipId, focus = false): void {
    this.cur = id;
    const had = focus || !!document.activeElement?.classList.contains('trow');
    this.render();
    if (had) this.box.querySelector<HTMLElement>('.trow.on')?.focus();
  }
}
