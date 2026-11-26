/**
 * 「詳しく」の札の癖の欄（ADR-119・120・131）。文を読ませず、癖1つを
 * 「いつ（印と短い言葉）→ 何が（印と大きな倍率）」の札で見せる。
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

/** いつ効くか: 印と短い言葉 */
const WHEN: Record<string, [string, UiKey]> = {
  hurt: ['🩹', 'qwHurt'],
  dodge: ['💨', 'qwDodge'],
  guarded: ['🛡', 'qwGuard'],
  chain: ['🔗', 'qwChain'],
  low: ['❤', 'qwLow'],
  eair: ['⤴', 'qwAir'],
  eslow: ['🕸', 'qwSlow'],
  ewind: ['⏳', 'qwWind'],
  always: ['∞', 'qwAlways'],
};
/** 何が変わるか: 印と短い言葉。速さの倍は「速く」、受ける傷は小さいほど良い */
const EFF: Record<string, [string, UiKey]> = {
  dmg: ['💥', 'qeDmg'],
  cd: ['⏱', 'qeCd'],
  wind: ['⚡', 'qeWind'],
  armor: ['🛡', 'qeArmor'],
  slow: ['🕸', 'qeSlow'],
  place: ['📦', 'qePlace'],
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
  if (o.inCombo) head.append(h('span', 'qmark x2', '×2'));
  if (o.added) head.append(h('span', 'qmark add', t('qAdded')));
  if (o.plus) head.append(h('span', 'qmark plus', `▲${t('enchPlus')}`));
  const [wi, wk] = WHEN[q.when] ?? ['•', 'qwAlways'];
  const when = h('span', 'qwhen');
  when.append(h('i', '', wi), t(wk));
  if (q.dur && (q.when === 'hurt' || q.when === 'dodge' || q.when === 'guarded'))
    when.append(h('small', '', `${num(q.dur)}${t('sec')}`));
  const [ei, ek] = EFF[q.eff] ?? ['•', 'qeDmg'];
  const eff = h('span', 'qeff');
  const v = q.eff === 'place' ? `+${num(q.v)}` : `×${num(q.v)}`;
  eff.append(h('i', '', ei), h('span', '', t(ek)), h('b', '', v));
  const flow = h('div', 'qflow');
  flow.append(when, h('span', 'qarrow', '→'), eff);
  c.append(head, flow);
  return c;
}
