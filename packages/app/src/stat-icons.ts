/**
 * 数値の印（線の絵、24×24）。一覧の見出し・詳しくの札・展示台の数値で同じ絵にして、
 * 文字を読まなくても見分けられるようにする。
 * - 制約の2軸: 重量（分銅）・出力（稲妻）
 * - 車体: 耐久（ハート）・装甲（盾）・速さ（羽の付いた靴）
 * - 武装: 威力（はじける星）・射程（照準）・間隔（ストップウォッチ）
 * - 特殊チップの効き目: クリティカル（4 つ角のきらめき）。ほかは上の印を使う
 */
export type StatIcon = 'weight' | 'output' | 'hp' | 'armor' | 'spd' | 'dmg' | 'range' | 'cd' | 'crit';

const PATH: Record<StatIcon, string> = {
  // 分銅
  weight: '<circle cx="12" cy="6" r="2.5"/><path d="M7.5 9h9l2.5 11H5z"/>',
  // 稲妻
  output: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  // ハート
  hp: '<path d="M12 20.5S4 15.6 4 9.7A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 8 2.1c0 5.9-8 10.8-8 10.8z"/>',
  // 盾
  armor: '<path d="M12 3l7.5 2.8v5.4c0 4.8-3.1 8.2-7.5 9.8-4.4-1.6-7.5-5-7.5-9.8V5.8z"/><path d="M12 7.5v9"/>',
  // 羽の付いた靴（かかとから後ろへ、重なった羽が3枚）
  spd:
    '<path d="M12.5 4.5h4v6.3l3.2 1.7a3 3 0 0 1 1.6 2.7V19h-8.8z"/><path d="M21.3 19H11"/>' +
    '<path d="M12.5 8C9.5 8.3 5.5 7.3 2.5 4c0 2.3.8 4 2.5 5.2M12.5 11.5c-2.5.3-5-.4-7-2.3.2 1.8 1.1 3.2 2.7 4M12.5 15c-1.7.2-3.2-.2-4.3-1.3"/>',
  // はじける星
  dmg: '<path d="M12 2.5l2.3 5.3 5.5-1.8-2 5.4 4.7 3.1-5.4 1.5.3 5.5-4.4-3.4L8.6 21.5l.3-5.5-5.4-1.5 4.7-3.1-2-5.4 5.5 1.8z"/>',
  // 照準
  range: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>',
  // ストップウォッチ
  cd: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 2.8h5M12 2.8V6"/>',
  // 4 つ角のきらめき
  crit: '<path d="M12 2.5l2.4 7.1 7.1 2.4-7.1 2.4-2.4 7.1-2.4-7.1L2.5 12l7.1-2.4z"/>',
};

/** 数値の見出しの鍵（文言の鍵）→ 印。印のない見出しは文字のまま出す */
const BY_KEY: Record<string, StatIcon> = {
  weight: 'weight',
  output: 'output',
  wcapS: 'weight',
  ocapS: 'output',
  hp: 'hp',
  armorS: 'armor',
  spd: 'spd',
  dmgK: 'dmg',
  rangeK: 'range',
  cdK: 'cd',
};
export const statIconOf = (key: string): StatIcon | undefined => BY_KEY[key];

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

/** 見出しの鍵から作る: 印があれば 印＋言葉（iconOnly なら印だけ）、なければ言葉だけ */
export function keyLabel(key: string, text: string, iconOnly = false, size = 16): HTMLElement | string {
  const k = BY_KEY[key];
  return k ? statLabel(k, text, iconOnly, size) : text;
}
