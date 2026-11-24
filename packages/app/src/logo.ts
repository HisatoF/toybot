/**
 * ロゴ（仮タイトル「トイボット・ギャンビット」）。名前が決まったら WORD1・WORD2・KANA を差し替えるだけで作り直せる。
 *
 * 形の決まり（ADR-090・111 に合わせる）:
 * - 上の段は1文字ずつ積み木（対戦場の柵と同じ色）。少しずつ傾けて、子どもが並べた感じを出す
 * - 下の段は溜めの黄で、濃い紺の縁取り。横にコイン（勝敗予想・配当、ADR-100）
 * - 字体は同梱の丸ゴシック（M PLUS Rounded 1c 800）。画像に焼かず SVG の文字なので、くっきり拡大できる
 */
const WORD1 = 'TOYBOT';
const WORD2 = 'GAMBIT';
const KANA = 'トイボット・ギャンビット';
/** 積み木の色（render/arena.ts の柵と同じ。陣営の色と溜めの黄は避ける） */
const BLOCKS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C', '#F08A3C'];
const INK = '#1B1F2E';
const GLOW = '#FFC845';

/** 色を暗くする（積み木の下の面） */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => Math.round(((n >> s) & 255) * k);
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

/** 文字の色: 明るい積み木には紺、それ以外は白 */
const letterColor = (bg: string) => (bg === '#F1EDE2' ? INK : '#FFFFFF');

/** ロゴの SVG（文字列）。kana=false で英字だけ */
export function logoSvg(opts: { kana?: boolean; tag?: string } = {}): string {
  const S = 96,
    G = 10,
    W = WORD1.length * (S + G) - G;
  const blocks = [...WORD1]
    .map((ch, i) => {
      const bg = BLOCKS[i % BLOCKS.length];
      const x = i * (S + G);
      const rot = [-5, 3, -2, 4, -3, 2][i % 6];
      const dy = [4, -2, 6, 0, 3, -3][i % 6];
      return `<g transform="translate(${x + S / 2} ${S / 2 + 14 + dy}) rotate(${rot})">
  <rect x="${-S / 2}" y="${-S / 2 + 10}" width="${S}" height="${S}" rx="16" fill="${shade(bg, 0.68)}"/>
  <rect x="${-S / 2}" y="${-S / 2}" width="${S}" height="${S}" rx="16" fill="${bg}"/>
  <rect x="${-S / 2 + 8}" y="${-S / 2 + 6}" width="${S - 16}" height="14" rx="7" fill="#fff" opacity=".28"/>
  <text x="0" y="24" text-anchor="middle" font-size="70" font-weight="800" fill="${letterColor(bg)}">${ch}</text>
</g>`;
    })
    .join('\n');
  // 下の段: 黄の太字に紺の縁取り、左にコイン
  const y2 = S + 92;
  const coin = `<g transform="translate(${W / 2 - 200} ${y2 - 26})">
  <circle r="30" fill="#C99419"/><circle r="30" cy="-5" fill="${GLOW}" stroke="${INK}" stroke-width="5"/>
  <circle r="18" cy="-5" fill="none" stroke="${INK}" stroke-width="3" opacity=".35"/>
  <path d="M-4 -19 L6 -19 L1 -7 L9 -7 L-5 11 L-1 -1 L-8 -1 Z" fill="${INK}"/>
</g>`;
  const word2 = `<text x="${W / 2 + 24}" y="${y2}" text-anchor="middle" font-size="76" font-weight="800" letter-spacing="6"
  fill="${GLOW}" stroke="${INK}" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${WORD2}</text>`;
  const kana =
    opts.kana === false
      ? ''
      : `<text x="${W / 2}" y="${y2 + 52}" text-anchor="middle" font-size="26" font-weight="800" letter-spacing="4"
  fill="#F3F1EA" stroke="${INK}" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${KANA}</text>`;
  // 札の幅は文字数に合わせる（英語は長い）
  const tw = opts.tag
    ? Math.max(
        128,
        [...opts.tag].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 19 : 11), 36),
      )
    : 0;
  const tag = opts.tag
    ? `<g transform="translate(${W - 8} ${y2 + 40}) rotate(-6)"><rect x="${-tw / 2}" y="-20" width="${tw}" height="34" rx="17" fill="${INK}"/>
  <text x="0" y="4" text-anchor="middle" font-size="18" font-weight="800" fill="${GLOW}">${opts.tag}</text></g>`
    : '';
  const H = y2 + (opts.kana === false ? 24 : 70);
  return `<svg class="logo" viewBox="-12 -6 ${W + 24} ${H}" role="img" aria-label="${WORD1} ${WORD2}" xmlns="http://www.w3.org/2000/svg" font-family="'M PLUS Rounded 1c', system-ui, sans-serif">
${blocks}
${coin}
${word2}
${kana}
${tag}
</svg>`;
}

/**
 * アイコン（タブ・Electron の窓）。字体に頼らず図形だけで描く: 赤の積み木に白い T とコイン
 */
export function iconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect x="4" y="10" width="56" height="50" rx="12" fill="${shade(BLOCKS[0], 0.68)}"/>
<rect x="4" y="4" width="56" height="50" rx="12" fill="${BLOCKS[0]}"/>
<rect x="10" y="8" width="44" height="7" rx="3.5" fill="#fff" opacity=".3"/>
<rect x="16" y="17" width="32" height="9" rx="3" fill="#fff"/><rect x="27" y="17" width="10" height="29" rx="3" fill="#fff"/>
<circle cx="50" cy="46" r="11" fill="${GLOW}" stroke="${INK}" stroke-width="3"/>
</svg>`;
}
