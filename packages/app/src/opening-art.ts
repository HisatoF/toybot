/** 始まりの場面の線の絵（ADR-306）: 作戦の札の図と、ぜんまいを巻く輪。色は tokens.css の名前だけ。 */
import { OPENING_NOTCHES } from '@toybot/render';
import { h } from './dom';
import { presetText, t } from './i18n';
import { PLAN_PRESET, type Plan } from './opening-flow';

/** 横から見たおもちゃの戦車（ぜんまいの鍵つき）。x = 左端、右向き。flip で左向き */
const toy = (x: number, color: string, flip = false): string => `
  <g transform="translate(${flip ? x + 58 : x} 34)${flip ? ' scale(-1 1)' : ''}">
    <path d="M-1 17h7M-5 12.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9" fill="none"/>
    <path fill="${color}" d="M8 11h28l12 8v9H6V13q0-2 2-2z"/>
    <path fill="${color}" d="M15 11l3-9h12l4 9z"/>
    <path fill="var(--paper)" d="M31 3h18v5H32.5z"/>
    <g fill="var(--ink)">${[13, 27, 41].map((c) => `<circle cx="${c}" cy="29" r="6"/>`).join('')}</g>
    <g fill="var(--paper)" stroke="none">${[13, 27, 41].map((c) => `<circle cx="${c}" cy="29" r="2.2"/>`).join('')}</g>
  </g>`;
const FLOOR = '<path d="M8 70h204" stroke="var(--card-edge)"/>';

/** 作戦の図: 近づく = 相手の目の前まで詰めて撃つ、離れる = 下がりながら遠くから撃つ */
function planArt(plan: Plan): string {
  const near = `
    <path d="M10 40h22M4 50h24M14 60h16" stroke="var(--a)" stroke-width="4"/>
    ${toy(46, 'var(--a)')}${toy(134, 'var(--b)', true)}
    <path fill="var(--paper)" d="m119 24 4 9 9-4-4 9 9 4-9 4 4 9-9-4-4 9-4-9-9 4 4-9-9-4 9-4-4-9 9 4z"/>`;
  const far = `
    ${toy(16, 'var(--a)')}${toy(150, 'var(--b)', true)}
    <path d="M72 34Q110 4 142 30" fill="none" stroke-dasharray="1 9" stroke-width="4"/>
    <path d="M100 60H78m0 0 8-7m-8 7 8 7" fill="none" stroke="var(--a)" stroke-width="4"/>`;
  return `<svg viewBox="0 0 220 76" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FLOOR}${plan === 'near' ? near : far}</svg>`;
}

/** 巻く輪: 刻みの数だけの弧と、回す向きの矢印。巻いた分だけ .on を付ける（opening.ts） */
export function windRing(): string {
  const R = 52,
    step = 300 / OPENING_NOTCHES;
  const at = (deg: number, r = R) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(64 + Math.cos(a) * r).toFixed(1)} ${(64 + Math.sin(a) * r).toFixed(1)}`;
  };
  // 上の右寄りから時計回りに 300 度。残りのすき間に矢印の頭を置く
  const arcs = [...Array(OPENING_NOTCHES).keys()]
    .map((i) => {
      const from = 10 + i * step;
      return `<path class="opn" d="M${at(from + 8)}A${R} ${R} 0 0 1 ${at(from + step - 8)}"/>`;
    })
    .join('');
  const tip = 10 + 300 + 6;
  return `<svg viewBox="0 0 128 128" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${arcs}<path class="optip" d="M${at(tip, R + 9)}L${at(tip + 25)}L${at(tip, R - 9)}z"/></svg>`;
}

/** 作戦の札（始まりの場面とデザインの見本で同じ物） */
export function planCard(plan: Plan): HTMLButtonElement {
  const b = h('button', `opplan ${plan}`);
  b.type = 'button';
  b.innerHTML = planArt(plan);
  h('b', '', t(plan === 'near' ? 'opNear' : 'opFar'), b);
  h('small', '', t('opPlan').replace('{0}', presetText(PLAN_PRESET[plan], '')[0]), b);
  return b;
}

/** パーツの名札。kind = ガレージの差し込み口の呼び名（ない物は空） */
export function nameTag(kind: string, name: string): HTMLElement {
  const tag = h('div', 'optag');
  if (kind) h('small', '', kind, tag);
  h('b', '', name, tag);
  return tag;
}
