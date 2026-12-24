/** ガレージの一覧行。押すと装備、i だけは比較を開く。 */
import type { Entry } from './part-detail';
import { partIcon } from './part-icons';
import { cell, costCell } from './picker-num';
import { isFav } from './list-prefs';
import { h } from './dom';
import { movable } from './garage-drag';
import { t, type UiKey } from './i18n';

export interface RowHost {
  preview(patch: Entry['patch'] | null, label?: string): void;
  /** 触れている行のパーツが付く場所を示す（garage-drag.ts。ガレージだけ） */
  point?(e: Entry | null, row?: HTMLElement): void;
  /** 行を押し始めた。そのまま運べば、マシンへ付けられる */
  press?(e: Entry, row: HTMLElement, ev: PointerEvent): void;
}

/**
 * 一覧の1行: 押す札（絵・名前・数値の棒）と、横の「詳しく」（i）。
 * 札を押すと付け替えるだけ（付けている行を押しても何も開かない）。「詳しく」の札は i を押したときだけ開く
 * （付ける前に細かい数値を見られる。開いている間は展示台に試しに付けた姿が出て、札の「付ける」で付け替える）。
 * お気に入りの切り替えは詳しくの札の ★ に移した（行の横を i だけにして、押す所を大きくするため）
 */
export function partRow(
  g: RowHost,
  e: Entry,
  cols: UiKey[],
  cost: boolean,
  open: boolean,
  inspect: () => void,
): HTMLElement {
  const wrap = h('div', 'prow' + (open ? ' open' : '') + (movable(e) ? ' movable' : ''));
  wrap.dataset.id = e.id;
  const c = h(
    'button',
    'opt pcard' +
      (e.on ? ' on' : '') +
      (e.warn ? (e.strain ? ' strain' : ' bad') : '') +
      (e.state === 'locked' ? ' locked' : e.state === 'sale' ? ' sale' : '') +
      (e.loot ? ' loot' : '') +
      (cost ? '' : ' nocost'),
  ) as HTMLButtonElement;
  c.setAttribute('aria-pressed', String(e.on));
  c.style.setProperty('--n', String(cols.length));
  const ic = h('span', 'picon');
  ic.innerHTML = partIcon(e.icon);
  const nm = h('span', 'pname');
  nm.append(h('b', isFav(e.id) ? 'faved' : '', e.title));
  const tags = e.tags();
  if (e.warn) tags.unshift(h('span', 'ptag warn', '⚠'));
  if (tags.length) {
    const tg = h('span', 'ptags');
    tg.append(...tags);
    nm.append(tg);
  }
  c.append(ic, nm);
  for (const k of cols)
    c.append(
      cell(
        e.nums.find((x) => x.k === k),
        k,
      ),
    );
  if (cost) c.append(costCell(e.cost, !!e.warn && !e.strain));
  c.title = e.warn ? e.title + ' ・ ' + e.warn : e.title;
  // 詳しくに移る直前にも同じ候補のまま比較できる。付けている行には比較の札を出さない。
  const show = () => {
    g.preview(e.on ? null : e.patch, e.title);
    g.point?.(e, wrap);
  };
  const clear = () => {
    g.preview(null);
    g.point?.(null);
  };
  c.onpointerdown = (ev) => g.press?.(e, wrap, ev);
  wrap.onmouseenter = show;
  wrap.onmouseleave = clear;
  c.onfocus = show;
  c.onblur = clear;
  c.onclick = () => {
    if (e.on) return;
    e.onRow();
    // 並べ直した一覧で同じ位置に焦点を返す。
    document.querySelector<HTMLElement>('#glist .pcard.on')?.focus({ preventScroll: true });
  };
  // 行の横は「詳しく」（i）だけ。行の高さいっぱいの押しやすい大きさにする
  const info = h('button', 'pinfo' + (open ? ' on' : ''), 'i') as HTMLButtonElement;
  info.title = t('details');
  info.ariaLabel = e.title + ' ' + t('details');
  info.onfocus = show;
  info.onblur = clear;
  info.setAttribute('aria-expanded', String(open));
  info.onclick = inspect;
  wrap.append(c, info);
  return wrap;
}
