/** 勝った機体の外側に押す印。マシンの絵が読み込めなくても文字とカップを残す。 */
import { h } from './dom';
import { t } from './i18n';

let serial = 0;
export function victoryMedal(): HTMLElement {
  const medal = h('div', 'rmedal');
  // 勝敗は結果カードの読み上げ名で一度だけ伝える。
  medal.setAttribute('aria-hidden', 'true');
  // デザイン見本など、複数の結果カードが同時に並んでも参照先が混ざらないようにする。
  const id = 'victory-' + ++serial;
  medal.innerHTML = `<span><svg viewBox="0 0 152 130" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
    <linearGradient id="${id}-cupMetal" x1="0" x2="1" y2=".4">
        <stop stop-color="#ed8b15"/>
        <stop offset=".24" stop-color="#ffba20"/>
        <stop offset=".45" stop-color="#ffe673"/>
        <stop offset=".78" stop-color="#ffbd23"/>
        <stop offset="1" stop-color="#e9830c"/>
      </linearGradient>
    <linearGradient id="${id}-cupField" x2="0" y2="1">
        <stop stop-color="#0b464a"/>
        <stop offset="1" stop-color="#129b90"/>
      </linearGradient>
    <path id="${id}-cupEdge" d="M76 5 89 11 104 11 113 22 125 30 127 43 134 59 129 74 131 85 146 88 138 101 143 114 113 112 108 117 91 117 76 124 61 117 44 117 39 112 9 114 14 101 6 88 21 85 23 74 18 59 25 43 27 30 39 22 48 11 63 11Z"/>
    <path id="${id}-cupSpark" d="M0-8 2-2 7 0 2 2 0 8 -2 2 -7 0 -2-2Z"/>
    <g id="${id}-laurel"><path d="M45 78 Q32 76 32 66 Q42 68 45 78M40 68 Q28 62 32 52 Q40 57 40 68 M39 55Q31 46 38 39 Q43 46 39 55M42 43Q37 34 47 30 Q48 38 42 43" fill="#ffdf63" /></g>
    </defs>
    <g stroke-linejoin="round" stroke-linecap="round">
    <use href="#${id}-cupEdge" stroke="#fffdf0" stroke-width="10" fill="#fffdf0"/>
    <use href="#${id}-cupEdge" stroke="#1b1f2e" stroke-width="5" fill="#ffb62d"/>
    <circle cx="76" cy="63" r="49" fill="url(#${id}-cupField)" stroke="#1b1f2e" stroke-width="4"/>
    <use href="#${id}-laurel"/>
    <use href="#${id}-laurel" transform="translate(152 0) scale(-1 1)"/>
    <path d="M54 36H41Q41 56 60 56M98 36H111Q110 56 92 56" stroke="#171e31" stroke-width="10"/>
    <path d="M54 36H41Q41 56 60 56M98 36H111Q110 56 92 56" stroke="#ffca36" stroke-width="4.8"/>
    <path d="M51 31H101Q99 56 83 63L83 68L92 72V81H60V72L69 68V63Q53 56 51 31Z" fill="url(#${id}-cupMetal)" stroke="#191d2e" stroke-width="4"/>
    <path d="M57 36Q58 46 64 52" stroke="#fffacb" stroke-width="3.5"/>
    <rect x="48" y="25" width="56" height="9" rx="4" fill="#ffe574" stroke="#1b1f2e" stroke-width="4"/>
    <path d="m76 37 3.7 6.3 7.4 1.6-5.3 5.2.6 7.1-6.4-3.4-6.4 3.4.6-7.1-5.3-5.2 7.4-1.6Z" fill="#763815"/>
    <path d="M6 88 30 83 30 112 9 114 14 101ZM146 88 122 83 122 112 143 114 138 101Z" fill="#e87811" stroke="#1b1f2e" stroke-width="4"/>
    <path d="M22 79 Q76 66 130 79L127 110Q76 100 25 110Z" fill="#1b1f2e" stroke="#1b1f2e" stroke-width="5"/>
    <path d="M23 80Q76 68 129 80M26 109Q76 100 126 109" stroke="#fed34b" stroke-width="2"/>
    <text x="76" y="100.5" font-weight="700" font-size="30.5" letter-spacing="2" fill="#fff9d8" text-rendering="geometricPrecision" text-anchor="middle">${t('resVictory')}</text>
    <use href="#${id}-cupSpark" transform="translate(117 25)" fill="#fffadb"/>
    <use href="#${id}-cupSpark" transform="translate(29 89) scale(.62)" fill="#fffadb"/>
    <use href="#${id}-cupSpark" transform="translate(118 90) scale(.62)" fill="#fffadb"/>
    </g></svg></span>`;
  for (let j = 0; j < 14; j++) {
    h('i', '', '', medal).style.setProperty('--ray', (j * 360) / 14 + 6 + 'deg');
  }
  return medal;
}
