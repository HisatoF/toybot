// 画面づくりの小さな道具（どの画面でも同じ物を使う）

/** 要素を作る。cls はクラス名、text は中の文字、parent を渡すとその中に足す */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
  parent?: HTMLElement,
): HTMLElementTagNameMap[K];
export function h(tag: string, cls?: string, text?: string, parent?: HTMLElement): HTMLElement;
export function h(tag: string, cls = '', text = '', parent?: HTMLElement): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent?.append(e);
  return e;
}

/** id で要素を取る（画面の HTML にある前提） */
export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
