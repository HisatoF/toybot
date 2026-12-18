/**
 * 星のリーグの表（ADR-217）。ラジコン以降は、トーナメント表（bracket.ts）の代わりにこれを出す。
 * - 相手の札を並べ、押すとその相手を次の試合に選ぶ（好きな順に戦える）
 * - 札には絵・名前と星 3 つ。星の中の絵が取り方（1 つめは初めて勝つ、2・3 つめは課題）。文字は選んだ相手の分だけ下の帯に出す（ADR-102）
 * - 右端に昇格戦の札。星が need 個たまるまで鍵がかかり、たまった数を棒と数字で見せる
 * 星の計算は economy（stars.ts）、見せる様子は star-view.ts。ここは描くだけ。
 */
import type { Build, StarTask } from '@toybot/types';
import { NPCS } from '@toybot/data';
import { STAR_FIRST } from '@toybot/economy';
import { promoOpen, type StarView } from './star-view';
import { portrait } from './menu-panels';
import { npcName, t, type UiKey } from './i18n';
import { h } from './dom';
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

/** 相手 1 人の星 3 つ（fresh = いま付いた印） */
export function starRow(bits: number, tasks: readonly [StarTask, StarTask], fresh = 0): HTMLElement {
  const row = h('span', 'stars');
  const kinds = ['first', ...tasks] as const;
  let n = 0;
  kinds.forEach((k, i) => {
    const bit = i === 0 ? STAR_FIRST : 2 << (i - 1);
    row.append(starIcon(k, !!(bits & bit), !!(fresh & bit), fresh & bit ? n++ : 0));
  });
  return row;
}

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
  (['first', ...o.tasks] as const).forEach((k, i) => {
    const got = !!(o.bits & (i === 0 ? STAR_FIRST : 2 << (i - 1)));
    const line = h('span', 'stline' + (got ? ' got' : ''));
    line.append(starIcon(k, got), h('span', '', t(TASK_TEXT[k])));
    box.append(line);
  });
  return box;
}

const npcOf = (name: string): Build | undefined => NPCS.find((x) => x.name === name);

/**
 * 星の表。onPick は札を押したとき（その相手を次の試合に選ぶ）。anim = 勝った直後（いま付いた星を光らせる）
 */
export function starBoard(v: StarView, onPick: (name: string) => void, anim = false): HTMLElement {
  const box = h('div', 'bracket starboard');
  const grid = h('div', 'stgrid');
  for (const o of v.opps) {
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
  // 昇格戦の札: 星がたまるまで鍵。たまった数は棒と数字
  const open = promoOpen(v);
  const p = h('button', 'stpromo' + (open ? ' open' : '') + (v.pick === v.promo ? ' on' : '')) as HTMLButtonElement;
  p.disabled = !open;
  const meter = h('span', 'stmeter');
  const fill = h('i');
  fill.style.width = `${Math.min(100, (v.have / v.need) * 100)}%`;
  meter.append(fill);
  const left = v.need - v.have;
  p.append(
    h('span', 'stptag', t('stPromo')),
    portrait(npcOf(v.promo), 1, 'stpic', 240),
    h('b', '', npcName(v.promo)),
    ...(npcOf(v.promo) ? [sizeTag(npcOf(v.promo)!.frame)] : []),
    starCount(v),
    meter,
    h('small', 'stwhy', open ? t('stPromoOpen') : `${t('stPromoLocked')}${left}${t('stPromoLocked2')}`),
  );
  if (open) p.onclick = () => onPick(v.promo);
  const wrap = h('div', 'stwrap');
  wrap.append(grid, p);
  box.append(h('div', 'group', `${t('stPick')} · ★ ${v.have} / ${v.max}`), wrap);
  return box;
}
