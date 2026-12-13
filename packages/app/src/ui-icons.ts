/** 24角の原画を各画面の表示寸法で描く。名前はボタンや見出し側に持たせる。 */
export function iconSvg(content: string, size = 20): string {
  return `<svg class="ui-icon" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${content}</svg>`;
}

/** 行き先と試合結果で同じ印を使う。 */
export const CUP = `<g stroke="var(--ink)">
  <path fill="var(--paper)" d="M7 5H2q0 7 7 7m8-7h5q0 7-7 7M10 13h4v6h-4z"/>
  <path fill="var(--a)" d="M5.5 3h13l-.7 6a5.85 5.85 0 0 1-11.6 0z"/>
  <path fill="var(--paper)" d="M8 18h8l1 3H7z"/>
  <path fill="var(--ink)" stroke="none" d="m12 5 1.1 2.2 2.5.4-1.8 1.7.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.7 2.5-.4z"/>
</g>`;
export const FLAG = `<g transform="rotate(9 12 12)">
  <path stroke-width="2.5" d="M5 3v19"/>
  <path fill="var(--paper)" stroke="none" d="M5 4h15v10H5z"/>
  <path fill="var(--ink)" stroke="none" d="M5 4h5v5H5zm10 0h5v5h-5zm-5 5h5v5h-5z"/>
  <path stroke="var(--ink)" d="M5 4h15v10H5z"/>
</g>`;
