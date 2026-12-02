/**
 * ヒント集の画面（ADR-170）。ホームの見出しの「ヒント集」から入る。
 * - 左: 分類のタブ（すべて・試合・作戦・組み立て・遊び方）と、ヒントの札の一覧（絵・見出し・要の数字・NEW）
 * - 右: 選んだヒントの詳しく（大きな絵・見出し・短い 2 文・あわせて読む）。板の大きさは中身で変えない
 * 一覧は「見つける」、詳しくは「分かる」（情報の階層）。中身と絵は tips.ts・tips-art.ts。
 */
import { renderHead } from './nav';
import { getLang, t } from './i18n';
import { CAT_LABEL, FMT, isSeen, markSeen, TIP_CATS, tipById, tips, type Tip, type TipCat, type TipId } from './tips';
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

export class TipsScreen {
  private cat: TipCat | 'all' = 'all';
  private cur: TipId | null = null;

  constructor(private home: () => void) {}

  /** 開く（id を渡すと、そのヒントを選んだ状態で） */
  open(id?: TipId): void {
    if (id) {
      this.cur = id;
      this.cat = 'all';
    }
  }

  /** パッドで最初に焦点を当てる物 */
  first(): HTMLElement | null {
    return document.querySelector<HTMLElement>('#tipsBody .tcard.on') ?? document.querySelector('#tipsBody .tcard');
  }

  render(): void {
    renderHead(document.getElementById('tipsLeft')!, 'tips', this.home);
    const all = tips();
    const shown = all.filter((x) => this.cat === 'all' || x.cat === this.cat);
    // 選んでいる物が無ければ、まだ読んでいない物の先頭（全部読んでいれば先頭）
    if (!this.cur || !shown.some((x) => x.id === this.cur))
      this.cur = (shown.find((x) => !isSeen(x.id)) ?? shown[0])?.id ?? null;
    const sel = this.cur ? tipById(this.cur) : undefined;

    const tabs = h('div', 'tabs tipcats');
    const tab = (c: TipCat | 'all') => {
      const n = c === 'all' ? all : all.filter((x) => x.cat === c);
      const b = h('button', c === this.cat ? 'on' : '') as HTMLButtonElement;
      b.append(t(c === 'all' ? 'tipsAll' : CAT_LABEL[c]), h('small', '', String(n.length)));
      if (n.some((x) => !isSeen(x.id))) b.append(h('i', 'tdotnew'));
      b.onclick = () => {
        this.cat = c;
        this.cur = null;
        this.render();
      };
      return b;
    };
    tabs.append(tab('all'), ...TIP_CATS.map(tab));

    const list = h('div', 'tiplist');
    for (const tip of shown) {
      const c = h('button', 'tcard' + (tip.id === this.cur ? ' on' : '')) as HTMLButtonElement;
      const art = h('span', 'tcart');
      art.innerHTML = tipArt(tip.id, fmt());
      const name = h('span', 'tcname', t(tip.title));
      const foot = h('span', 'tcfoot');
      const k = keyBadge(tip);
      if (k) foot.append(k);
      if (!isSeen(tip.id)) foot.append(h('span', 'n', t('tipsNew')));
      c.append(art, name, foot);
      c.onclick = () => this.pick(tip.id);
      list.append(c);
    }
    const left = h('div', 'tipsleft');
    left.append(tabs, list);

    const detail = h('article', 'tipdetail');
    if (sel) {
      markSeen(sel.id);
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
          b.onclick = () => {
            this.open(x.id);
            this.render();
            this.first()?.focus();
          };
          rel.append(b);
        }
        detail.append(rel);
      }
    }
    document.getElementById('tipsBody')!.replaceChildren(left, detail);
    // 選んだ札が見える所まで一覧を流す
    list.querySelector<HTMLElement>('.tcard.on')?.scrollIntoView({ block: 'nearest' });
  }

  private pick(id: TipId): void {
    this.cur = id;
    const had = document.activeElement?.classList.contains('tcard');
    this.render();
    if (had) this.first()?.focus();
  }
}
