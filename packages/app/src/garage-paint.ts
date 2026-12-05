/**
 * ガレージの「塗り」タブ: 名前・本体と模様の色・模様・エンブレム（ADR-054・055）。
 * 形は変わらず見た目だけ。触るとその場で展示台に出る。
 * 模様とエンブレムは名前の札ではなく、今の色で描いた絵の札から選ぶ。
 */
import { drawEmblem, drawPattern } from '@toybot/render';
import type { Build } from '@toybot/types';
import { EMBLEM_KEYS, PATTERN_KEYS, emblemName, patternName, t, type UiKey } from './i18n';
import { NAME_MAX, nameFor } from './machines';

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

/** 選ぶ札の絵の高さ（画素。表示はこの半分で、細かい画面でもにじまない） */
const TILE = 112;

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
  input.maxLength = NAME_MAX;
  input.value = b.name;
  // マシンは名前で見分けるので、控えのマシンとかぶる名前には番号を付ける（machines.ts、ADR-198）
  input.onchange = () => set({ name: nameFor(input.value) });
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
  // 模様とエンブレムは、マシンに付くのと同じ絵（render の drawPattern・drawEmblem）を今の色で札に描いて選ぶ
  const tiles = (
    label: UiKey,
    keys: string[],
    cur: string,
    name: (k: string) => string,
    k2: 'pat' | 'em',
    w: number,
    draw: (c: CanvasRenderingContext2D, k: string) => void,
  ) => {
    out.push(h('div', 'group', t(label)));
    const row = h('div', 'tilerow');
    for (const k of keys) {
      const btn = h('button', `ptile pt-${k2}` + (cur === k ? ' on' : '')) as HTMLButtonElement;
      btn.setAttribute('aria-pressed', String(cur === k));
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = TILE;
      const c = cv.getContext('2d');
      if (c) draw(c, k);
      btn.append(cv, h('span', '', name(k)));
      btn.onclick = () => set({ paint: { ...p, [k2]: k } });
      row.append(btn);
    }
    out.push(row);
  };
  tiles('pattern', PATTERN_KEYS, p.pat, patternName, 'pat', TILE * 2, (c, k) =>
    drawPattern(c, TILE * 2, TILE, k, p.c1, p.c2),
  );
  tiles('emblem', EMBLEM_KEYS, p.em, emblemName, 'em', TILE, (c, k) => {
    c.fillStyle = p.c1;
    c.fillRect(0, 0, TILE, TILE);
    drawEmblem(c, TILE, k, p.c2, b.name);
  });
  out.push(h('p', 'note', t('paintNote')));
  return out;
}
