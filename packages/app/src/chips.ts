/**
 * ガレージの「作戦」タブ: AIチップ（条件×行動）の編集（ADR-014・045〜053）。
 * 役割（移動・攻撃・防御）ごとに上から並べ、上ほど優先。枚数は合計で上限まで（rules.maxChips）。
 * 相手を読む条件は店で買う（ADR-063・097）。持っていない読む条件は選べず、見本も使えない（理由をその場で出す）。
 */
import type { Build, Chip, ChipSet, Role } from '@toybot/types';
import { ROLES } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS, PRESETS } from '@toybot/data';
import { stats } from '@toybot/engine';
import { actionName, condName, getLang, leagueName, presetText, t, type UiKey } from './i18n';
import type { ShopAccess } from './wallet';

const ROLE_LABEL: Record<Role, UiKey> = { mv: 'roleMv', at: 'roleAt', df: 'roleDf' };
const ROLE_DEFAULT: Record<Role, UiKey> = { mv: 'dfltMv', at: 'dfltAt', df: 'dfltDf' };

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

const total = (c: ChipSet) => ROLES.reduce((n, r) => n + c[r].length, 0);
const copy = (c: ChipSet): ChipSet => ({ mv: [...c.mv], at: [...c.at], df: [...c.df] });
/** 「自分で組む」を開いたままにするか（画面を描き直しても閉じないように） */
let ownOpen = false;

/** 作戦タブの中身を作る。変えたら onChips で新しいチップ一式を返す。読む条件を買ったら onBuy */
export function renderChips(
  b: Build,
  onChips: (c: ChipSet) => void,
  shop: ShopAccess,
  onBuy: () => void,
): HTMLElement[] {
  const D = GAME_DATA;
  const s = stats(D, b);
  const max = D.rules.maxChips;
  const n = total(b.chips);
  const out: HTMLElement[] = [];

  // よく使う道を先に（ADR-102）: 見本を選ぶのが先、自分で組むのは開いてから
  const same = (a: ChipSet, b2: ChipSet) => JSON.stringify(a) === JSON.stringify(b2);
  out.push(h('div', 'group', t('presets')));
  const grid = h('div', 'presets');
  let matched = false;
  for (const p of PRESETS) {
    const from = NPCS.find((x) => x.name === p.from);
    if (!from) continue;
    const [name, d] = presetText(p.name, p.d);
    const on = same(from.chips, b.chips);
    matched ||= on;
    // 持っていない読む条件を使う見本は選べない。何を買えばよいかをその場で出す（ADR-102）
    const missing = [...new Set(ROLES.flatMap((r) => from.chips[r].map((c) => c.if)))].filter(
      (k) => shop.state(`cond.${k}`) !== 'owned',
    );
    const btn = h('button', 'opt' + (on ? ' on' : '')) as HTMLButtonElement;
    const tp = h('div', 'top');
    tp.append(h('b', '', name));
    btn.append(tp);
    if (d) btn.append(h('small', '', d));
    if (missing.length) {
      btn.disabled = true;
      const names = missing.map((k) => condName(k, D.conditions[k].name)).join('・');
      btn.append(h('small', 'why', `${t('needCond')}${names}`));
    }
    btn.onclick = () => onChips(copy(from.chips));
    grid.append(btn);
  }
  out.push(grid);

  const own = h('details', 'own') as HTMLDetailsElement;
  own.open = ownOpen || !matched;
  own.ontoggle = () => (ownOpen = own.open);
  const sum = h('summary');
  sum.append(h('b', '', t('ownTactics')), h('span', 'count' + (n >= max ? ' full' : ''), `${n} / ${max}`));
  own.append(sum, h('p', 'note', t('chipsNote')));
  out.push(own);

  // 読む条件の棚: まだ持っていない読む条件を、値段・並ぶリーグつきで並べる（ADR-097）
  const shelf = Object.entries(D.conditions).filter(([k, c]) => c.g === '読む' && shop.state(`cond.${k}`) !== 'owned');
  if (shelf.length) {
    const box = h('div', 'shelf');
    box.append(h('div', 'group', t('readShelf')));
    for (const [k, c] of shelf) {
      const key = `cond.${k}`;
      const row = h('div', 'shelfrow');
      row.append(h('span', 'cname', condName(k, c.name)));
      if (shop.state(key) === 'locked') {
        const lg = LEAGUES[shop.league(key)];
        row.append(h('span', 'ptag lock', `${lg ? leagueName(lg.key, lg.name) : ''}${t('unlockAt')}`));
      } else {
        const price = shop.price(key);
        const btn = h('button', 'buy', `${price} ${t('coins')}${t('buyOnly')}`) as HTMLButtonElement;
        const short = price - shop.money();
        btn.disabled = short > 0;
        btn.onclick = () => shop.buy(key) && onBuy();
        row.append(btn);
        if (short > 0) row.append(h('span', 'why', `${t('short')}${short} ${t('coins')}`));
      }
      box.append(row);
    }
    out.push(box);
  }

  const condSelect = (cur: string, onPick: (k: string) => void) => {
    const sel = h('select', 'if') as HTMLSelectElement;
    for (const [k, c] of Object.entries(D.conditions)) {
      const o = document.createElement('option');
      o.value = k;
      const tag = getLang() === 'en' ? `[${t('readTag')}] ` : `【${t('readTag')}】`;
      const has = shop.state(`cond.${k}`) === 'owned';
      o.textContent = (c.g === '読む' ? tag : '') + condName(k, c.name) + (has ? '' : ` (${t('inShop')})`);
      o.selected = k === cur;
      o.disabled = !has && k !== cur;
      sel.append(o);
    }
    sel.onchange = () => onPick(sel.value);
    return sel;
  };
  const actSelect = (role: Role, cur: string, onPick: (k: string) => void) => {
    const sel = h('select', 'do') as HTMLSelectElement;
    for (const [k, a] of Object.entries(D.actions)) {
      if (a.role !== role) continue;
      const o = document.createElement('option');
      o.value = k;
      o.textContent = actionName(k, a.name);
      o.selected = k === cur;
      sel.append(o);
    }
    sel.onchange = () => onPick(sel.value);
    return sel;
  };

  for (const role of ROLES) {
    const sec = h('div', 'role');
    const top = h('div', 'rolehead');
    top.append(h('b', '', t(ROLE_LABEL[role])), h('span', 'dflt', t(ROLE_DEFAULT[role])));
    sec.append(top);
    const list = b.chips[role];
    const change = (fn: (l: Chip[]) => void) => {
      const c = copy(b.chips);
      const l = [...c[role]];
      fn(l);
      c[role] = l;
      onChips(c);
    };
    list.forEach((chip, i) => {
      const row = h('div', 'chiprow2');
      row.append(
        h('span', 'num', String(i + 1)),
        condSelect(chip.if, (k) => change((l) => (l[i] = { ...l[i], if: k }))),
        h('span', 'arrow', '→'),
        actSelect(role, chip.do, (k) => change((l) => (l[i] = { ...l[i], do: k }))),
      );
      const btn = (label: string, aria: UiKey, disabled: boolean, fn: (l: Chip[]) => void) => {
        const x = h('button', 'mini', label) as HTMLButtonElement;
        x.setAttribute('aria-label', t(aria));
        x.disabled = disabled;
        x.onclick = () => change(fn);
        return x;
      };
      row.append(
        btn('▲', 'up', i === 0, (l) => ([l[i - 1], l[i]] = [l[i], l[i - 1]])),
        btn('▼', 'down', i === list.length - 1, (l) => ([l[i + 1], l[i]] = [l[i], l[i + 1]])),
        btn('✕', 'remove', false, (l) => l.splice(i, 1)),
      );
      // パーツが無くて使えない行動は、試合で飛ばされることを知らせる（ADR-024）
      const a = D.actions[chip.do];
      if (a?.need && chip.do !== 'hide' && !s.acts.includes(chip.do)) {
        const w = h('div', 'need', `${getLang() === 'en' ? 'A required part' : a.need}${t('needPart')}`);
        row.append(w);
      }
      sec.append(row);
    });
    const add = h('button', 'addchip', t('addChip')) as HTMLButtonElement;
    add.disabled = n >= max;
    add.onclick = () => {
      const first = Object.entries(D.actions).find(([, a]) => a.role === role)![0];
      change((l) => l.push({ if: 'always', do: first }));
    };
    sec.append(add);
    own.append(sec);
  }
  return out;
}
