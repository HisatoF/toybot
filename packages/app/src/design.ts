/** デザインの見本（開発用）。本番と同じ CSS・部品を使い、値と名前の表を二重に持たない。 */
import { $, h } from './dom';
import './design-parts';
import './design-battle';
import './design-online';
import './design-icons';
import './design-paint';

/** 見出しごとに共有できるリンクを作る。部品内の見出しは目次に入れない。 */
function indexSections(): void {
  const jump = $<HTMLSelectElement>('dsJump');
  const sections = document.querySelectorAll<HTMLElement>('#ds-top > section');
  h('option', '', `すべての見本（${sections.length}）`, jump).value = '';
  sections.forEach((section, i) => {
    const heading = section.querySelector('h2')!;
    const n = String(i + 1).padStart(2, '0');
    h('option', '', `${n}　${heading.textContent}`, jump).value = section.id;
    const link = h('a', '', n);
    link.href = '#' + section.id;
    link.setAttribute('aria-label', heading.textContent + 'へのリンク');
    heading.prepend(link);
  });
  jump.onchange = () => {
    if (!jump.value) return;
    const section = $(jump.value);
    location.hash = section.id;
    section.scrollIntoView({ block: 'start' });
    jump.selectedIndex = 0;
  };
}

function tokens() {
  const base = new Map<string, string>();
  const mat = new Map<string, string>();
  const paper = new Map<string, string>();
  // Vite が <style> に展開した場合は href がない。リンク・埋め込みとも面のセレクタで判定。
  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // 別の配信元のスタイルシートは読めない
    }
    for (const rule of rules) {
      if (!(rule instanceof CSSStyleRule)) continue;
      const selectors = rule.selectorText.split(',').map((s) => s.trim());
      const dest = selectors.includes('.on-paper')
        ? paper
        : selectors.includes('.on-mat')
          ? mat
          : selectors.includes(':root')
            ? base
            : null;
      if (!dest) continue;
      for (const name of rule.style)
        if (name.startsWith('--')) dest.set(name, rule.style.getPropertyValue(name).trim());
    }
  }
  return { base, mat, paper };
}

function swatch(parent: string, name: string, value: string): void {
  const card = h('div', 'swatch', '', $(parent));
  const sample = h('i', '', '', card);
  h('span', '', '', sample).style.backgroundColor = `var(${name})`;
  card.append(h('b', '', name), h('small', '', value));
}

function filterColors(): void {
  const input = $<HTMLInputElement>('dsQuery');
  const chips = Array.from(document.querySelectorAll<HTMLElement>('.ds-palette .swatch'));
  const filter = () => {
    const query = input.value.trim().toLowerCase();
    let total = 0;
    for (const card of chips) {
      card.hidden = !card.textContent?.toLowerCase().includes(query);
      if (!card.hidden) total++;
    }
    for (const palette of document.querySelectorAll<HTMLElement>('.ds-palette'))
      palette.hidden = !palette.querySelector('.swatch:not([hidden])');
    $('dsCount').textContent = `${total} / ${chips.length} 色`;
  };
  input.oninput = filter;
  filter();
}

function renderTokens(): void {
  const { base, mat, paper } = tokens();
  const root = getComputedStyle(document.documentElement);
  const onPaper = getComputedStyle($('dsPaper'));
  // 同じ名前が両面で同じ位置に来るようにする。--ring-focus の既定値は :root にある。
  for (const name of new Set([...mat.keys(), ...paper.keys()])) {
    const dark = mat.get(name) ?? base.get(name);
    const light = paper.get(name) ?? base.get(name);
    if (!dark || !light) continue;
    base.delete(name);
    if (CSS.supports('color', onPaper.getPropertyValue(name))) {
      swatch('dsPaper', name, light);
      swatch('dsMat', name, dark);
    } else {
      $('dsValues').append(h('dt', '', name), h('dd', '', `紙　${light}　／　マット　${dark}`));
    }
  }
  for (const [name, value] of base) {
    const ref = `var(${name})`;
    const resolved = root.getPropertyValue(name);
    const label = `${name}　${value}`;
    if (CSS.supports('color', resolved)) {
      swatch('colors', name, value);
    } else if (/^--fs-(?!glyph)/.test(name)) {
      const row = h('div', 'typerow', '', $('type'));
      h('code', '', label, row);
      h('span', '', 'マシンを組んで、作戦を立てよう Toybot 123', row).style.fontSize = ref;
    } else if (name.startsWith('--r-')) {
      const box = h('div', 'box', name, $('radii'));
      box.style.borderRadius = ref;
      h('small', '', value, box);
    } else if (/^--(sp-|control-|focus-offset|mat-grid)/.test(name)) {
      const row = h('div', 'typerow', '', $('space'));
      h('code', '', label, row);
      h('i', 'spbar', '', row).style.width = ref;
    } else if (name.startsWith('--shadow')) {
      const box = h('div', 'box ds-shadow', name, $('dsSamples'));
      if (CSS.supports('filter', resolved)) box.style.filter = ref;
      else box.style.boxShadow = ref;
      box.title = value;
    } else if (CSS.supports('background-image', resolved) || resolved.includes('gradient(')) {
      const box = h('div', 'box', name, $('dsSamples'));
      box.style.background = `${ref}, var(--bg)`;
      box.title = value;
    } else {
      $('dsValues').append(h('dt', '', name), h('dd', '', value));
    }
  }
  filterColors();
}

indexSections();
renderTokens();
