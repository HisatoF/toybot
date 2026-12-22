/**
 * 星のリーグの表（ADR-217）。ラジコン以降は、トーナメント表（bracket.ts）の代わりにこれを出す。
 * - 上に星の道: 節目ごとにもらえる品と、そこまでの棒（ADR-295）
 * - 相手は組に分け、1 画面には 1 組だけ出す。札を押すとその相手を次の試合に選ぶ（開いた組の中では好きな順に戦える）
 * - 札には絵・名前と星。まだ勝っていない相手は星 1 つ、勝つと課題の星が 2 つ増える。文字は選んだ相手の分だけ下の帯に出す（ADR-102）
 * - 右端に昇格戦の札。星が need 個たまるまで鍵がかかり、勝つともらえる品を見せる
 * 星の計算は economy（stars.ts）、見せる様子は star-view.ts。ここは描くだけ。
 */
import type { Build, StarTask } from '@toybot/types';
import { GAME_DATA, NPCS } from '@toybot/data';
import { STAR_FIRST, STAR_FULL } from '@toybot/economy';
import { promoOpen, roadOf, type RoadStep, type StarView } from './star-view';
import { portrait } from './menu-panels';
import { itemName, npcName, t, type UiKey } from './i18n';
import { h } from './dom';
import { navIcon } from './nav';
import { chassisKind, partIcon, partKind } from './part-icons';
import { sizeTag } from './size-tag';

/** 課題ごとの一言（i18n-stars.ts） */
export const TASK_TEXT: Record<'first' | StarTask, UiKey> = {
  first: 'stFirst',
  hp50: 'stHp50',
  read: 'stRead',
  quick: 'stQuick',
  ko: 'stKo',
  loot: 'stLoot',
  newMain: 'stNewMain',
};

/** 星の中に描く取り方の絵（24 の枠、線の絵） */
const TASK_ICON: Record<'first' | StarTask, string> = {
  // 旗: 初めて勝つ
  first: '<path d="M8 19V5"/><path d="M8 5h8l-2 3 2 3H8"/>',
  // ハート: 体力を残す
  hp50: '<path d="M12 18s-6-3.6-6-8a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4.4-6 8-6 8z"/>',
  // 目: 読み勝ち
  read: '<path d="M4 12s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z"/><circle cx="12" cy="12" r="2"/>',
  // 時計: 早く勝つ
  quick: '<circle cx="12" cy="13" r="6"/><path d="M12 10v3l2 1M10 4h4"/>',
  // ひび: ノックアウト
  ko: '<path d="M12 4l-2 5 4 2-3 5"/><path d="M6 8l3 2M18 8l-3 2M7 17l3-2M17 17l-3-2"/>',
  // 宝石: 拾い物
  loot: '<path d="M7 6h10l3 4-8 9-8-9z"/><path d="M4 10h16M10 6l2 13 2-13"/>',
  // 入れ替え: 前と違う主武器
  newMain: '<path d="M6 9h11l-3-3M18 15H7l3 3"/>',
};

const STAR_PATH = 'M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5-4.8-4.5 6.5-.8z';

/** 星 1 つ（取った星は金、まだの星は線だけ。中に取り方の絵） */
export function starIcon(kind: 'first' | StarTask | null, got: boolean, fresh = false, i = 0): HTMLElement {
  const s = h('span', 'star' + (got ? ' got' : '') + (fresh ? ' fresh' : ''));
  if (fresh) s.style.setProperty('--i', String(i));
  if (kind) s.title = t(TASK_TEXT[kind]);
  s.innerHTML =
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sb" d="${STAR_PATH}"/></svg>` +
    (kind
      ? `<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TASK_ICON[kind]}</svg>`
      : '');
  return s;
}

/** 相手 1 人の星（fresh = いま付いた印）。まだ勝っていない相手は「初めて勝つ」の 1 つだけ見せる（ADR-295） */
export function starRow(bits: number, tasks: readonly [StarTask, StarTask], fresh = 0): HTMLElement {
  const row = h('span', 'stars');
  let n = 0;
  kindsOf(bits, tasks).forEach((k, i) => {
    const bit = i === 0 ? STAR_FIRST : 2 << (i - 1);
    row.append(starIcon(k, !!(bits & bit), !!(fresh & bit), fresh & bit ? n++ : 0));
  });
  return row;
}

/** 今見せる星の取り方 */
const kindsOf = (bits: number, tasks: readonly [StarTask, StarTask]): readonly ('first' | StarTask)[] =>
  bits & STAR_FIRST ? ['first', ...tasks] : ['first'];

/** 星の数の札（★ 7 / 12）。昇格戦に挑めるなら金 */
export function starCount(v: StarView): HTMLElement {
  const c = h('span', 'stcount' + (promoOpen(v) ? ' open' : ''));
  c.append(starIcon(null, true), h('b', '', String(v.have)), h('small', '', `/ ${v.need}`));
  c.title = `${t('stHave')} ${v.have} / ${v.need}（${t('stPromo')}）`;
  return c;
}

/** 次の試合の相手の課題を短い文で（下の帯に出す。選んだ相手だけ、ADR-102） */
export function taskLines(v: StarView): HTMLElement | null {
  const o = v.opps.find((x) => x.name === v.pick);
  if (!o) return null;
  const box = h('div', 'sttasks');
  kindsOf(o.bits, o.tasks).forEach((k, i) => {
    const got = !!(o.bits & (i === 0 ? STAR_FIRST : 2 << (i - 1)));
    const line = h('span', 'stline' + (got ? ' got' : ''));
    line.append(starIcon(k, got), h('span', '', t(TASK_TEXT[k])));
    box.append(line);
  });
  if (!(o.bits & STAR_FIRST)) box.append(h('span', 'stline more', t('stMore')));
  return box;
}

const npcOf = (name: string): Build | undefined => NPCS.find((x) => x.name === name);

/** かけら（宝石）と固定シール（錠）の絵 */
const GOODS = {
  shards: '<path d="M12 3l6 7-6 11-6-11z"/><path d="M6 10h12M12 3l-2 7 2 11 2-11z"/>',
  locks: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};

/** 節目の品の絵と名前。items は店の鍵 */
function goods(s: RoadStep, items: readonly string[]): { icon: string; label: string } {
  const [key] = items;
  if (key) {
    const [slot, k] = key.split('.') as ['main' | 'sub' | 'device' | 'chassis', string];
    const c = slot === 'chassis' ? GAME_DATA.chassis[k] : undefined;
    const icon = c
      ? partIcon(chassisKind(c, GAME_DATA.parts), 24)
      : partIcon(partKind(slot, GAME_DATA.parts[slot as 'main'][k]), 24);
    return { icon, label: items.map(itemName).join('・') };
  }
  const kind = s.shards ? 'shards' : 'locks';
  return {
    icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${GOODS[kind]}</svg>`,
    label: `${t(kind === 'shards' ? 'stShard' : 'stLock')} ×${s[kind] ?? 0}`,
  };
}

/** 星の道: 集めた数と、節目ごとにもらえる品。次の節目だけ目立たせる */
function starRoad(v: StarView): HTMLElement {
  const road = h('div', 'stroad');
  road.setAttribute('role', 'list');
  road.setAttribute('aria-label', t('stGoalAll'));
  road.append(starIcon(null, true), h('b', 'sthave', String(v.have)));
  let from = 0;
  let next = true;
  for (const s of roadOf(v)) {
    const got = v.have >= s.at;
    const bar = h('span', 'stmeter');
    const fill = h('i');
    fill.style.width = `${Math.max(0, Math.min(1, (v.have - from) / (s.at - from))) * 100}%`;
    bar.append(fill);
    const step = h('span', 'ststep' + (got ? ' got' : next ? ' next' : ''));
    step.setAttribute('role', 'listitem');
    const g = s.promo ? null : goods(s, s.item ? [s.item] : []);
    const pic = h('i', 'stgoal');
    pic.innerHTML = g ? g.icon : navIcon('versus', 24);
    const text = h('span', 'stgtext');
    text.append(h('small', '', `★ ${s.at}`), h('b', '', g ? g.label : t('stPromo')));
    step.append(pic, text);
    road.append(bar, step);
    if (!got) next = false;
    from = s.at;
  }
  return road;
}

/** 組の札。押すと、その組で星の残っている相手を選ぶ。開いていない組は、開く星の数を出す */
function groupTabs(v: StarView, onPick: (name: string) => void): HTMLElement {
  const tabs = h('div', 'sttabs');
  const bits = (n: string) => v.opps.find((o) => o.name === n)?.bits ?? 0;
  v.groups.forEach((g, i) => {
    const b = h('button', 'sttab' + (i === v.shown ? ' on' : ''));
    b.type = 'button';
    b.disabled = !g.open;
    b.setAttribute('aria-pressed', String(i === v.shown));
    b.append(h('b', '', t('stGroup').replace('{0}', String(i + 1))));
    if (g.open) {
      const dots = h('span', 'stdots');
      for (const n of g.opps) dots.append(h('i', bits(n) === STAR_FULL ? 'full' : bits(n) ? 'won' : ''));
      b.append(dots);
    } else b.append(h('small', '', `★ ${g.at}`));
    b.onclick = () => onPick(g.opps.find((n) => !bits(n)) ?? g.opps.find((n) => bits(n) !== STAR_FULL) ?? g.opps[0]);
    tabs.append(b);
  });
  return tabs;
}

/**
 * 星の表。onPick は札を押したとき（その相手を次の試合に選ぶ）。anim = 勝った直後（いま付いた星を光らせる）
 */
export function starBoard(v: StarView, onPick: (name: string) => void, anim = false): HTMLElement {
  const box = h('div', 'bracket starboard');
  const grid = h('div', 'stgrid');
  const group = v.groups[v.shown].opps;
  grid.style.setProperty('--n', String(Math.max(3, group.length)));
  for (const o of v.opps.filter((x) => group.includes(x.name))) {
    const c = h(
      'button',
      'stc' + (o.name === v.pick ? ' on' : '') + (o.bits === 7 ? ' full' : ''),
    ) as HTMLButtonElement;
    const fresh = anim && v.fresh?.name === o.name ? v.fresh.bits : 0;
    const nb = npcOf(o.name);
    c.append(
      portrait(nb, 1, 'stpic', 160),
      h('b', '', npcName(o.name)),
      ...(nb ? [sizeTag(nb.frame)] : []),
      starRow(o.bits, o.tasks, fresh),
    );
    c.onclick = () => onPick(o.name);
    grid.append(c);
  }
  // 昇格戦の札: 星がたまるまで鍵。勝つともらえる品を添える
  const open = promoOpen(v);
  const p = h('button', 'stpromo' + (open ? ' open' : '') + (v.pick === v.promo ? ' on' : '')) as HTMLButtonElement;
  p.disabled = !open;
  const left = v.need - v.have;
  p.append(
    h('span', 'stptag', t('stPromo')),
    portrait(npcOf(v.promo), 1, 'stpic', 240),
    h('b', '', npcName(v.promo)),
    ...(npcOf(v.promo) ? [sizeTag(npcOf(v.promo)!.frame)] : []),
    h('small', 'stwhy', open ? t('stPromoOpen') : `${t('stPromoLocked')}${left}${t('stPromoLocked2')}`),
  );
  if (v.prize.length) {
    const g = goods({ at: v.need }, v.prize);
    const pr = h('span', 'stprize');
    pr.innerHTML = g.icon;
    pr.prepend(h('small', '', t('stWin')));
    pr.append(h('b', '', g.label));
    p.append(pr);
  }
  if (open) p.onclick = () => onPick(v.promo);
  const list = h('div', 'stlist');
  if (v.groups.length > 1) list.append(groupTabs(v, onPick));
  list.append(grid);
  const wrap = h('div', 'stwrap');
  wrap.append(list, p);
  box.append(starRoad(v), wrap);
  return box;
}
