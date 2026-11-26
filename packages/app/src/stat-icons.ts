/**
 * 重量・出力の印（線の絵、24×24）。制約の2軸（重量と出力）を、一覧の見出し・詳しくの札・
 * 展示台の数値で同じ絵にして、文字を読まなくても見分けられるようにする。
 */
export type StatIcon = 'weight' | 'output';

const PATH: Record<StatIcon, string> = {
  // 分銅
  weight: '<circle cx="12" cy="6" r="2.5"/><path d="M7.5 9h9l2.5 11H5z"/>',
  // 稲妻
  output: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
};

export function statIcon(k: StatIcon, size = 16): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATH[k]}</svg>`;
}

/** 印と言葉を並べた要素（印だけにするときは言葉を title に回す） */
export function statLabel(k: StatIcon, text: string, iconOnly = false, size = 16): HTMLElement {
  const e = document.createElement('span');
  e.className = 'sicon s-' + k;
  e.innerHTML = statIcon(k, size);
  if (iconOnly) {
    e.title = text;
    e.setAttribute('aria-label', text);
  } else e.append(text);
  return e;
}
