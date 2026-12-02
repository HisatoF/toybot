/**
 * ヒント集の画面（ADR-170）。ホームの見出しの「ヒント集」から入る。
 * - 左: 細い一覧。分類（試合・作戦・組み立て・遊び方）の見出しの下に、小さな絵・見出し・要の数字・未読の点を 1 行ずつ
 * - 右: 選んだヒントの詳しく（大きな絵・見出し・短い 2 文・あわせて読む）を広く。板の大きさは中身で変えない
 *   （hisato「左はリストにして、右側を広く使った方がいい」）
 * 一覧は「見つける」、詳しくは「分かる」（情報の階層）。中身と絵は tips.ts・tips-art.ts。
 */
import { renderHead } from './nav';
import { getLang, t } from './i18n';
import { CAT_LABEL, FMT, isSeen, markSeen, TIP_CATS, tipById, tips, type Tip, type TipId } from './tips';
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
  private cur: TipId | null = null;

  constructor(private home: () => void) {}

  /** 開く（id を渡すと、そのヒントを選んだ状態で） */
  open(id?: TipId): void {
    if (id) this.cur = id;
  }

  /** パッドで最初に焦点を当てる物 */
  first(): HTMLElement | null {
    return document.querySelector<HTMLElement>('#tipsBody .trow.on') ?? document.querySelector('#tipsBody .trow');
  }

  render(): void {
    renderHead(document.getElementById('tipsLeft')!, 'tips', this.home);
    const all = tips();
    // 選んでいる物が無ければ、まだ読んでいない物の先頭（全部読んでいれば先頭）
    if (!this.cur || !all.some((x) => x.id === this.cur))
      this.cur = (all.find((x) => !isSeen(x.id)) ?? all[0])?.id ?? null;
    const sel = this.cur ? tipById(this.cur) : undefined;
    // 開いた物は読んだことにする（一覧の未読の点も、描く前に消す）
    if (sel) markSeen(sel.id);

    // 左は細い一覧: 分類ごとの見出しの下に、小さな絵・見出し・要の数字・NEW の点を 1 行ずつ
    const list = h('div', 'tiplist');
    for (const c of TIP_CATS) {
      const group = all.filter((x) => x.cat === c);
      if (!group.length) continue;
      const gh = h('div', 'tgroup');
      gh.append(h('span', '', t(CAT_LABEL[c])), h('small', '', String(group.length)));
      list.append(gh);
      for (const tip of group) {
        const r = h('button', 'trow' + (tip.id === this.cur ? ' on' : '')) as HTMLButtonElement;
        const art = h('span', 'tcart');
        art.innerHTML = tipArt(tip.id, fmt());
        const name = h('span', 'tcname', t(tip.title));
        r.append(art, name);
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
    document.getElementById('tipsBody')!.replaceChildren(list, detail);
    // 選んだ札が見える所まで一覧を流す
    list.querySelector<HTMLElement>('.trow.on')?.scrollIntoView({ block: 'nearest' });
  }

  private pick(id: TipId): void {
    this.cur = id;
    const had = document.activeElement?.classList.contains('trow');
    this.render();
    if (had) this.first()?.focus();
  }
}
