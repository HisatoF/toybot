/** 窓の入口と操作の印。外周は周りの文字色、色面の上の線はマットでも紙でも読める紺。 */
import { CUP, FLAG, iconSvg } from './ui-icons';

const art = {
  settings:
    '<path fill="var(--a)" d="M10 2h4l.5 2.5 1.5.6L18 4l2 2-1.1 2 .6 1.5L22 10v4l-2.5.5-.6 1.5L20 18l-2 2-2-1.1-1.5.6L14 22h-4l-.5-2.5-1.5-.6L6 20l-2-2 1.1-2-.6-1.5L2 14v-4l2.5-.5.6-1.5L4 6l2-2 2 1.1 1.5-.6Z"/>' +
    '<circle cx="12" cy="12" r="3.6" fill="var(--paper)" stroke="var(--ink)"/>',
  tips:
    '<path fill="var(--trait)" d="M7 3h10a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5h-5l-6 4v-4a5 5 0 0 1-4-5V8a5 5 0 0 1 5-5Z"/>' +
    '<circle cx="12" cy="7" r="1.5" fill="var(--ink)" stroke="none"/><path d="M10.5 11H12v3.5m-1.5 0h3" stroke="var(--ink)" stroke-width="2.2"/>',
  close: '<path d="m5.5 5.5 13 13m0-13-13 13" stroke-width="2.8"/>',
  swap:
    '<path d="M3 5.5h11V2.5L21 7l-7 4.5v-3H3Z" fill="var(--a)" stroke-width="1.6"/>' +
    '<path d="M21 18.5H10v3L3 17l7-4.5v3h11Z" fill="currentColor" stroke-width="1.6"/>',
  rename:
    '<path d="M3 21l1.5-6.5L16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9.5 19.5Z" fill="var(--paper)"/>' +
    '<path d="m4.5 14.5 9-9 5 5-9 9Z" fill="var(--trait)" stroke="var(--ink)"/><path d="M14 21h7"/>',
  delete:
    '<path d="M6 8h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z" fill="var(--paper)"/>' +
    '<path d="M9 6V3h6v3M4 6h16v3H4Z" fill="var(--b)"/><path d="M10 12v5m4-5v5" stroke="var(--ink)"/>',
  // 今のマシンの写しを足す。重ねた札に＋。
  add:
    '<path d="M16 4H6a3 3 0 0 0-3 3v9"/><rect x="7" y="8" width="14" height="13" rx="3" fill="var(--a)"/>' +
    '<path d="M11 14.5h6m-3-3v6" stroke="var(--ink)" stroke-width="2.2"/>',
  win: CUP,
  finish: FLAG,
  draw: '<path d="M4 8h16M4 16h16" stroke-width="3.5"/>',
  replay: '<path d="M4 5v14" stroke-width="3"/><path d="m9 4 12 8-12 8Z" fill="var(--trait)"/>',
  next: '<path d="M3 12h17m-7-7 7 7-7 7" stroke-width="3"/>',
  again: '<path d="m4 5 7 7-7 7m9-14 7 7-7 7" stroke-width="3"/>',
  retry: '<path d="M4 11a8.5 8.5 0 1 1 2 7" stroke-width="2.6"/><path d="M3 4v8h8Z" fill="var(--a)"/>',
  fix:
    '<path d="M21 6a6.5 6.5 0 0 1-8 8.5L7 21a3 3 0 0 1-4-4l6.5-6a6.5 6.5 0 0 1 8.5-8l-4.5 4.5 3 3Z" fill="var(--a)"/>' +
    '<circle cx="5.6" cy="18.5" r="1" stroke="none" fill="var(--ink)"/>',
};

export type FunctionIcon = keyof typeof art;
export const FUNCTION_ICONS: readonly FunctionIcon[] = Object.keys(art) as FunctionIcon[];

export function functionIcon(key: FunctionIcon, size = 20): string {
  return iconSvg(art[key], size);
}
