/**
 * 店の品の札（パネル）。パーツの絵が主役で、押すと詳しくの札（part-detail.ts）が開き、そこで確かめて買う（ADR-135）。
 * 絵: 主武器は砲塔と砲身だけを大きく、車体はその車体の機体、サブ・装置は背負い物そのものの立体の絵（機体では小さな箱なので）。
 * 札の下は名前・値段（NEW）・挙動のタグ・重量と出力（車体は積める上限）・今より良い／悪い数値。
 */
import type { Build } from '@toybot/types';
import type { Entry } from './part-detail';
import { GAME_DATA } from '@toybot/data';
import { SIDE } from '@toybot/render';
import { makerOf, portrait } from './menu-panels';
import { partIcon } from './part-icons';
import { statIcon, statIconOf, statLabel } from './stat-icons';
import { t } from './i18n';
import { traitTag } from './trait-ui';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export interface TileHost {
  readonly build: Build;
  preview(patch: Partial<Build> | null): void;
}

/** 品の絵（パーツが主役）。店の詳しくの画面でも大きく使う */
export function artOf(e: Entry, build: Build): HTMLElement {
  const b = { ...build, ...e.patch };
  if (e.id.startsWith('chassis.')) return portrait(b, 0, 'sart', 240);
  const box = h('span', 'sart');
  const m = makerOf(240);
  // 主武器は砲塔と砲身、サブ武器・装置は背負い物そのものを立体で（絵が作れなければ線の絵）
  const src = !m
    ? ''
    : e.id.startsWith('main.')
      ? m.drawMain(b, GAME_DATA.frames[b.frame].r, SIDE[0])
      : m.drawPack(e.id.startsWith('sub.') ? b.sub : b.device);
  if (src) {
    const img = document.createElement('img');
    img.alt = '';
    img.src = src;
    box.append(img);
  } else {
    box.classList.add('icon');
    box.innerHTML = partIcon(e.icon, 72);
  }
  return box;
}

/** 品の立体の絵（主武器は砲塔と砲身、サブ・装置は背負い物）。作れなければ '' */
function armSrc(key: string, build: Build): string {
  const m = makerOf(240);
  if (!m) return '';
  const [slot, k] = key.split('.');
  if (slot === 'main') return m.drawMain({ ...build, main: k }, GAME_DATA.frames[build.frame].r, SIDE[0]);
  return m.drawPack(k);
}

/**
 * ホームの店の札の絵: 木の棚に、店に並んでいる品を立体の絵で3つ（真ん中は主武器を台に載せて大きく、値札つき）。
 * ほかの札（マシンの立体の絵）と同じトイの見た目にそろえる。絵が作れなければ null（呼ぶ側が線の絵にする）
 */
export function shopShelf(keys: string[], build: Build, price: (k: string) => number): HTMLElement | null {
  const items = keys.map((k) => ({ k, src: armSrc(k, build) })).filter((x) => x.src);
  if (!items.length) return null;
  const box = h('span', 'hart hshop');
  const rack = h('span', 'rack');
  rack.append(h('i', 'board'), h('i', 'step'));
  box.append(rack);
  const mid = Math.floor(items.length / 2);
  items.forEach(({ k, src }, i) => {
    const it = h('span', `sitem ${i === mid ? 'mid' : i < mid ? 'l' : 'r'}`);
    const img = document.createElement('img');
    img.alt = '';
    img.src = src;
    it.append(img);
    const p = price(k);
    if (i === mid && p > 0) {
      const tag = h('span', 'ptag');
      tag.append(h('i', 'coin'), h('b', '', String(p)));
      it.append(tag);
    }
    rack.append(it);
  });
  return box;
}

/** 品の札を並べた枠。open は詳しくを開いている品 */
export function shopTiles(es: Entry[], g: TileHost, open: string | null, keep: Partial<Build> | null): HTMLElement {
  const grid = h('div', 'stiles');
  for (const e of es) {
    const c = h(
      'button',
      'stile' + (e.state === 'locked' ? ' locked' : ' sale') + (e.warn ? ' bad' : '') + (open === e.id ? ' open' : ''),
    ) as HTMLButtonElement;
    c.dataset.id = e.id;
    const art = artOf(e, g.build);
    const name = h('b', 'stname', e.title);
    // 値札・入手先の段と、挙動のタグ（ADR-206）の段は分ける。店の札は高さに余裕があるので、タグは全部出す
    const tags = h('span', 'ptags');
    tags.append(...e.tags(true));
    if (e.warn) tags.prepend(h('span', 'ptag warn', '⚠'));
    const traits = h('span', 'ptags');
    traits.append(...(e.traits ?? []).map(traitTag));
    // 今より良い・悪い数値だけ（同じなら出さない）
    const nums = h('span', 'snums');
    for (const x of e.nums)
      if (x.vs) {
        // 見出しは印で（一覧と同じ絵）。印のない物は言葉
        const ic = statIconOf(x.k);
        const el = h('span', 'snum ' + (x.vs === 1 ? 'up' : 'down'));
        if (ic) el.innerHTML = statIcon(ic, 13);
        el.append(`${ic ? '' : t(x.k)} ${x.txt}${x.vs === 1 ? '▲' : '▼'}`);
        el.title = t(x.k);
        nums.append(el);
      }
    // 重量と出力（付けると増える分）。車体は積める上限。どちらも決める前に知りたい数字なので、札にいつも出す
    const spec = h('span', 'sspec' + (e.warn ? ' bad' : ''));
    for (const x of e.cost) spec.append(statLabel(x.k === 'weight' ? 'weight' : 'output', x.txt, false, 13));
    for (const x of e.nums)
      if (x.k === 'wcapS' || x.k === 'ocapS')
        spec.append(statLabel(x.k === 'wcapS' ? 'weight' : 'output', `${t('capS')} ${x.txt}`, false, 13));
    for (const el of spec.children)
      (el as HTMLElement).title = (el as HTMLElement).classList.contains('s-weight') ? t('weight') : t('output');
    c.append(art, name, tags, ...[traits, spec].filter((x) => x.childElementCount), nums);
    if (e.warn) c.title = e.warn;
    c.onmouseenter = c.onfocus = () => g.preview(e.patch);
    c.onmouseleave = c.onblur = () => g.preview(keep);
    c.onclick = e.onRow;
    grid.append(c);
  }
  return grid;
}
