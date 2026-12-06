/**
 * パーツの挙動のタグ（ADR-206）の見せ方。タグはパーツの数値・仕組みから決まる（data の traitsOf）。
 * - 一覧の札: 名前の下の小さい札（青。「S 向き」の灰・黄、癖の緑とは別の色）
 * - 詳しくの札: 「特徴」の欄（タグと、作戦を組むときの手がかりの 1 文）
 * - 作戦タブ: 「パーツの特徴」（積んでいるパーツのタグを並べ、開くと手がかりを読める）
 */
import { buildTraits, GAME_DATA } from '@toybot/data';
import type { Build, Slot, Trait } from '@toybot/types';
import { chassisName, partName, t } from './i18n';
import { traitText } from './i18n-traits';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** タグ 1 つの札。手がかりは吹き出し（title）にも入れる */
export function traitTag(tr: Trait): HTMLElement {
  const [name, hint] = traitText(tr);
  const e = h('span', 'ptag trait', name);
  e.title = hint;
  return e;
}

/**
 * 一覧の行で、タグに使える幅（px）。名前の下の札の欄がいちばん狭い 1280 の画面で測った幅から決めた
 * （車体の行 197、武装の行 225。「S 向き」の札が付く行は 49、警告の札 ⚠ が付く行は 30 を引く）。
 * 行の高さを揃えるため、タグは 1 段に収まる分だけ出す
 */
export const traitRoom = (arm: boolean, fit: boolean, warn: boolean): number =>
  (arm ? 223 - (fit ? 49 : 0) : 195) - (warn ? 30 : 0);

/** 文字 1 つの幅（px。札の文字は同梱の丸ゴシック 12px の太字）: 絵文字 16・全角 12・「+」「%」10・数字 8・ほかの半角 7.6 */
const charW = (c: string): number => {
  const cp = c.codePointAt(0) ?? 0;
  return cp > 0xffff ? 16 : cp > 255 ? 12 : c === '+' || c === '%' ? 10 : c >= '0' && c <= '9' ? 8 : 7.6;
};
/** 札 1 枚の幅の見積もり（px）: 左右の余白 12 ＋ 文字 ＋ 札の間 3。実際の幅より狭く見積もらない（測って確かめた） */
export const tagWidth = (name: string): number => 15 + [...name].reduce((n, c) => n + charW(c), 0);

/**
 * room（px）に 1 段で収まるタグの数と、「+数」の札を出すかを決める（幅の見積もりだけで決めるので、画面なしで確かめられる）。
 * before は同じ欄で先に並ぶ札（癖・組・強化）の文字。その残りの幅にだけ出し、先の札だけで 1 段を越える行には出さない。
 * 先に並ぶ札がない行では、1 つめは必ず出す
 */
export function traitFit(
  names: readonly string[],
  room: number,
  before: readonly string[] = [],
): { n: number; more: boolean } {
  const MORE = tagWidth('+9');
  let used = before.reduce((n, x) => n + tagWidth(x), 0),
    n = 0;
  if (used > room) return { n: 0, more: false };
  for (const name of names) {
    const w = tagWidth(name);
    // 残りがあるなら「+数」の札の分を空けておく
    const rest = names.length - n - 1;
    const must = n === 0 && !before.length;
    if (!must && used + w + (rest ? MORE : 0) > room) break;
    used += w;
    n++;
  }
  return { n, more: n < names.length && (n > 0 || used + MORE <= room) };
}

/**
 * 一覧の行に出すタグの札。1 段に収まる分だけ出し、残りは「+数」の札 1 つにまとめる
 * （中身は吹き出しと、詳しくの札の「特徴」で読める）。before は同じ欄で先に並ぶ札
 */
export function traitTags(trs: readonly Trait[], room: number, before: readonly HTMLElement[] = []): HTMLElement[] {
  const { n, more } = traitFit(
    trs.map((tr) => traitText(tr)[0]),
    room,
    before.map((e) => e.textContent ?? ''),
  );
  const out = trs.slice(0, n).map(traitTag);
  if (more) {
    const rest = trs.slice(n);
    const el = h('span', 'ptag trait more', `+${rest.length}`);
    el.title = rest.map((tr) => traitText(tr)[0]).join('・');
    out.push(el);
  }
  return out;
}

/** タグと手がかりを並べた表（詳しくの札・作戦タブの開いた中身） */
function traitList(trs: readonly Trait[]): HTMLElement {
  const dl = h('dl', 'traitlist');
  for (const tr of trs) {
    const dt = h('dt');
    dt.append(h('span', 'ptag trait', traitText(tr)[0]));
    dl.append(dt, h('dd', '', traitText(tr)[1]));
  }
  return dl;
}

/** 詳しくの札の「特徴」の欄。タグのない品は null */
export function traitPanel(trs: readonly Trait[] | undefined): HTMLElement | null {
  if (!trs?.length) return null;
  const box = h('div', 'straits');
  box.append(h('b', 'strhead', t('traits')), traitList(trs));
  return box;
}

/** 「パーツの特徴」を開いたままにするか（画面を描き直しても閉じないように） */
let stripOpen = false;

/**
 * 作戦タブの「パーツの特徴」: 積んでいるパーツごとにタグを並べる。開くと、タグごとの手がかりを読める。
 * 足回りと防御は車体の品なので、車体の名前でまとめる。タグのあるパーツが 1 つも無ければ null
 */
export function traitStrip(b: Build): HTMLElement | null {
  const rows = buildTraits(GAME_DATA, b);
  if (!rows.length) return null;
  const box = h('details', 'tactraits') as HTMLDetailsElement;
  box.open = stripOpen;
  box.ontoggle = () => (stripOpen = box.open);
  const sum = h('summary');
  sum.append(h('span', 'taclabel', t('traitsEquipped')));
  // 車体（足回り・防御）は 1 つにまとめる
  const body = (s: Slot) => s === 'legs' || s === 'defense';
  const ch = Object.entries(GAME_DATA.chassis).find(
    ([, c]) => c.frame === b.frame && c.legs === b.legs && c.defense === b.defense,
  );
  const groups: { name: string; traits: Trait[] }[] = [];
  for (const r of rows) {
    if (body(r.slot)) {
      const name = ch ? chassisName(ch[0], ch[1].name) : t('tabChassis');
      const g = groups.find((x) => x.name === name) ?? (groups.push({ name, traits: [] }), groups.at(-1)!);
      g.traits.push(...r.traits);
    } else groups.push({ name: partName(r.part, GAME_DATA.parts[r.slot][r.part].name), traits: r.traits });
  }
  for (const g of groups) {
    const el = h('span', 'tacpart');
    el.append(h('small', '', g.name), ...g.traits.map(traitTag));
    sum.append(el);
  }
  // 同じタグは 1 回だけ説明する
  const uniq = [...new Map(groups.flatMap((g) => g.traits).map((tr) => [tr.key, tr])).values()];
  box.append(sum, traitList(uniq));
  return box;
}
