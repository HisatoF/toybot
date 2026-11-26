/**
 * 「詳しく」の札の癖の欄（ADR-119・120・131）。癖1つを、名前と簡潔な1文（いつ、何が何倍）の札で見せる
 * （印と矢印だけの見せ方は意味が取りにくかった、hisato 2026-11-26）。
 * 化ける組が揃っていれば2枚を帯でつなぎ「×2」の印、エンチャントで足した癖・強化した癖にも印を付ける。
 * 倍率は engine の quirkList（組の倍・強化を入れた後の値）をそのまま出す。
 */
import type { Build, Quirk } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { comboOf, quirkList } from '@toybot/engine';
import type { Loot } from '@toybot/economy';
import { comboName, quirkText, t, type UiKey } from './i18n';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** いつ効くか・何が変わるか（文の前半と後半） */
const WHEN: Record<string, UiKey> = {
  hurt: 'qwHurt',
  dodge: 'qwDodge',
  guarded: 'qwGuard',
  chain: 'qwChain',
  low: 'qwLow',
  eair: 'qwAir',
  eslow: 'qwSlow',
  ewind: 'qwWind',
  always: 'qwAlways',
};
const EFF: Record<string, UiKey> = {
  dmg: 'qeDmg',
  cd: 'qeCd',
  wind: 'qeWind',
  armor: 'qeArmor',
  slow: 'qeSlow',
  place: 'qePlace',
};

const num = (x: number) => (Math.round(x * 100) / 100).toString();

/** 拾い物の癖の欄。癖なしの品は同じ大きさの空きの札（札の大きさを変えない） */
export function quirkPanel(l: Loot | undefined, b: Build): HTMLElement {
  const box = h('div', 'squirks');
  if (!l) {
    const none = h('div', 'qnone');
    none.append(h('b', '', t('catPlain')), h('small', '', t('qNoneHint')));
    box.append(none);
    return box;
  }
  const added = (l.ench ?? []).flatMap((e) => (e.k === 'quirk' ? [e.q] : []));
  const plused = (l.ench ?? []).flatMap((e) => (e.k === 'plus' ? [e.q] : []));
  const keys = [...l.opts, ...added];
  // engine と同じ計算で、組の倍・強化を入れた後の効き目を出す
  const shown = quirkList(GAME_DATA, { ...b, opts: { [l.slot]: l.opts }, ench: l.ench ? { [l.slot]: l.ench } : {} });
  const combo = comboOf(GAME_DATA, keys);
  const cards = h('div', 'qcards' + (combo ? ' combo' : ''));
  keys.forEach((k, i) => {
    const q = shown[i] ?? GAME_DATA.quirks?.[k];
    if (!q) return;
    const inCombo = !!combo && (k === combo.a || k === combo.b);
    cards.append(card(k, q, { inCombo, added: added.includes(k), plus: plused.includes(k) }));
  });
  box.append(cards);
  if (combo) {
    const band = h('div', 'qcombo');
    band.append(h('i', '', '✦'), h('b', '', comboName(combo.name)), h('span', '', t('comboEff')));
    box.append(band);
  }
  return box;
}

function card(k: string, q: Quirk, o: { inCombo: boolean; added: boolean; plus: boolean }): HTMLElement {
  const c = h('div', `qcard e-${q.eff}` + (o.inCombo ? ' in' : ''));
  c.title = quirkText(k)[1];
  const head = h('div', 'qname');
  head.append(h('b', '', quirkText(k)[0]));
  if (o.inCombo) head.append(h('span', 'qmark x2', t('qComboX2')));
  if (o.added) head.append(h('span', 'qmark add', t('qAdded')));
  if (o.plus) head.append(h('span', 'qmark plus', `▲${t('enchPlus')}`));
  // 簡潔な1文。倍率（組・強化の後の値）だけ太くする
  const when = t(WHEN[q.when] ?? 'qwAlways').replace('{d}', num(q.dur ?? 1.5));
  const [pre, post] = t(EFF[q.eff] ?? 'qeDmg').split('{v}');
  const text = h('p', 'qtext');
  text.append(when + pre, h('b', '', num(q.v)), post ?? '');
  c.append(head, text);
  return c;
}
