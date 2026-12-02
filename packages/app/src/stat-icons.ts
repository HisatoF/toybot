/**
 * 数値の印（線の絵、24×24）。一覧の見出し・詳しくの札・展示台の数値で同じ絵にして、
 * 文字を読まなくても見分けられるようにする。
 * - 制約の2軸: 重量（分銅）・出力（稲妻）
 * - 車体: 耐久（ハート）・装甲（盾）・速さ（羽の付いた靴）
 * - 武装: 威力（はじける星）・射程（照準）・間隔（ストップウォッチ）
 * - 特殊チップの効き目: クリティカル（4 つ角のきらめき）。ほかは上の印を使う
 *
 * 絵の出どころ（hisato:「フリー素材とかで一式が揃えられるものを探すのが良い」「R-028は推奨で良い」）:
 * 意味がそのまま合う絵は、フリーの一式の物をそのまま使う。合う絵のない物（速さ = 羽の付いた靴）は手描きのまま。
 * - Lucide（https://lucide.dev、v1.82.0、ISC License）: weight = weight、output = zap、hp = heart、armor = shield、range = crosshair、cd = timer、crit = sparkle
 * - Tabler Icons（https://tabler.io/icons、v3.52.0、MIT License）: dmg = boom
 * ライセンスの全文は packages/app/public/licenses/ に同梱し、設定の窓の「クレジット」にも出す（render の ICON_CREDITS）。
 */
export type StatIcon = 'weight' | 'output' | 'hp' | 'armor' | 'spd' | 'dmg' | 'range' | 'cd' | 'crit';

const PATH: Record<StatIcon, string> = {
  // 分銅（Lucide: weight）
  weight:
    '<circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"/>',
  // 稲妻（Lucide: zap）
  output:
    '<path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"/>',
  // ハート（Lucide: heart）
  hp: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  // 盾（Lucide: shield）
  armor:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  // 羽の付いた靴（かかとから後ろへ、重なった羽が3枚）。手描き
  spd:
    '<path d="M12.5 4.5h4v6.3l3.2 1.7a3 3 0 0 1 1.6 2.7V19h-8.8z"/><path d="M21.3 19H11"/>' +
    '<path d="M12.5 8C9.5 8.3 5.5 7.3 2.5 4c0 2.3.8 4 2.5 5.2M12.5 11.5c-2.5.3-5-.4-7-2.3.2 1.8 1.1 3.2 2.7 4M12.5 15c-1.7.2-3.2-.2-4.3-1.3"/>',
  // はじける形（Tabler: boom）
  dmg: '<path d="M3 9.662C5 12 5 14 3 16c3 .5 4.5 1 5 4c2-3 6-4 9 0c0-3 1-4 4-4.004Q18 13.001 21 10c-3 0-5-2-5-5c-2 4-5 3-7.5-1C8 7 6 9 3 9.662"/>',
  // 照準（Lucide: crosshair）
  range:
    '<circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/>',
  // ストップウォッチ（Lucide: timer）
  cd: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  // 4 つ角のきらめき（Lucide: sparkle）
  crit: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/>',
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

/** 絵（SVG）の中に置く印。x, y は左上、size は一辺（ヒント集の絵で使う） */
export function statIconAt(k: StatIcon, x: number, y: number, size: number): string {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PATH[k]}</svg>`;
}
