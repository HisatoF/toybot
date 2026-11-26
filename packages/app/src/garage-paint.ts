/**
 * ガレージの「塗り」タブ: 名前・本体と模様の色・模様・エンブレム（ADR-054・055）。
 * 形は変わらず見た目だけ。触るとその場で展示台に出る。
 */
import type { Build } from '@toybot/types';
import { EMBLEM_KEYS, PATTERN_KEYS, emblemName, patternName, t, type UiKey } from './i18n';

/** 塗りに使える色（黄色は溜めの光り用に外してある、ADR-055） */
const PAINTS = [
  '#F1EDE2',
  '#3A3F55',
  '#D9473B',
  '#3C7BD9',
  '#3BA55C',
  '#F08A3C',
  '#B45CD6',
  '#F2A7C3',
  '#7A5536',
  '#8FD3E8',
];

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export function paintPanel(b: Build, set: (patch: Partial<Build>) => void): HTMLElement[] {
  const p = b.paint!;
  const out: HTMLElement[] = [];
  out.push(h('div', 'group', t('name')));
  const input = h('input', 'name') as HTMLInputElement;
  input.maxLength = 12;
  input.value = b.name;
  input.onchange = () => set({ name: input.value.trim() || b.name });
  out.push(input);
  const swatches = (key: 'c1' | 'c2', label: UiKey) => {
    out.push(h('div', 'group', t(label)));
    const row = h('div', 'swrow');
    for (const c of PAINTS) {
      const sw = h('button', 'sw' + (p[key] === c ? ' on' : '')) as HTMLButtonElement;
      sw.style.background = c;
      sw.setAttribute('aria-label', c);
      sw.onclick = () => set({ paint: { ...p, [key]: c } });
      row.append(sw);
    }
    out.push(row);
  };
  swatches('c1', 'body');
  swatches('c2', 'accent');
  const choice = (label: UiKey, keys: string[], cur: string, name: (k: string) => string, k2: 'pat' | 'em') => {
    out.push(h('div', 'group', t(label)));
    const row = h('div', 'chiprow');
    for (const k of keys) {
      const btn = h('button', 'chip' + (cur === k ? ' on' : ''), name(k)) as HTMLButtonElement;
      btn.onclick = () => set({ paint: { ...p, [k2]: k } });
      row.append(btn);
    }
    out.push(row);
  };
  choice('pattern', PATTERN_KEYS, p.pat, patternName, 'pat');
  choice('emblem', EMBLEM_KEYS, p.em, emblemName, 'em');
  out.push(h('p', 'note', t('paintNote')));
  return out;
}
