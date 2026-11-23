/**
 * ガレージの「作戦」タブ: AIチップ（条件×行動）の編集（ADR-014・045〜053）。
 * 役割（移動・攻撃・防御）ごとに上から並べ、上ほど優先。枚数は合計で上限まで（rules.maxChips）。
 * 読む条件の購入（ADR-097 の店）は段階3。今はすべての条件を使える。
 */
import type { Build, Chip, ChipSet, Role } from '@toybot/types';
import { ROLES } from '@toybot/types';
import { GAME_DATA, NPCS, PRESETS } from '@toybot/data';
import { stats } from '@toybot/engine';
import { actionName, condName, getLang, presetText, t, type UiKey } from './i18n';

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

/** 作戦タブの中身を作る。変えたら onChips で新しいチップ一式を返す */
export function renderChips(b: Build, onChips: (c: ChipSet) => void): HTMLElement[] {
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
    const btn = h('button', 'opt' + (on ? ' on' : '')) as HTMLButtonElement;
    const tp = h('div', 'top');
    tp.append(h('b', '', name));
    btn.append(tp);
    if (d) btn.append(h('small', '', d));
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

  const condSelect = (cur: string, onPick: (k: string) => void) => {
    const sel = h('select', 'if') as HTMLSelectElement;
    for (const [k, c] of Object.entries(D.conditions)) {
      const o = document.createElement('option');
      o.value = k;
      const tag = getLang() === 'en' ? `[${t('readTag')}] ` : `【${t('readTag')}】`;
      o.textContent = (c.g === '読む' ? tag : '') + condName(k, c.name);
      o.selected = k === cur;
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
