/**
 * 画面の幅が、作りの基準（1280px。Steam Deck の幅）より細いときは、同じ並びを縮めて見せる。
 * hisato:「スマホレイアウトだとどうなる？pc想定だが検証などはスマホでやっているため。」
 * - スマホ・タブレットは index.html の viewport（幅 1280）が同じことをしている。ここは、PC で窓を細くしたとき用
 * - 細い画面用の並べ替え（縦に積むなど）は作らない。画面ごとに 2 つの並びを確かめることになり、
 *   作りかけの並べ替えが崩れの元になっていた（ガレージの一覧が 190px、対戦前の札の文字が縦に折れる など）
 * - だから CSS に「幅が細いとき」の @media は書かない（npm run check:tokens が止める）
 */
export const DESIGN_WIDTH = 1280;
/** 縮める下限（窓の幅が 0 に近いときに、割合が 0 にならないように） */
const MIN_ZOOM = 0.25;

/** 画面の幅（CSS の px）から、縮める割合を出す（1 = そのまま） */
export const zoomFor = (width: number): number =>
  width >= DESIGN_WIDTH ? 1 : Math.max(MIN_ZOOM, Math.round((width / DESIGN_WIDTH) * 1000) / 1000);

/**
 * 今の画面の幅に合わせて、ページ全体の縮め方を決め直す（起動時と、窓の大きさが変わったとき）。
 * 細いかどうかは CSS と同じ物差し（media query）で見る: スマホは viewport で幅 1280 になっているので、ここでは何もしない
 * （スマホでは、つまんで拡大すると innerWidth が変わるブラウザがあるので、innerWidth だけでは決めない）
 */
export function applyZoom(): void {
  const narrow = window.matchMedia(`(max-width: ${DESIGN_WIDTH - 1}px)`).matches;
  const z = narrow ? zoomFor(window.innerWidth) : 1;
  const style = document.documentElement.style;
  if (z === 1) style.removeProperty('zoom');
  else style.setProperty('zoom', String(z));
}
