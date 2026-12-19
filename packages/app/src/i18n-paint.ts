/** 塗りの模様とエンブレムの名前（render/livery.ts の表と同じ名前。揃っているかは looks.test.ts が見る） */
export const PATTERNS: Record<string, [string, string]> = {
  none: ['無地', 'Plain'],
  stripe: ['ストライプ', 'Stripes'],
  check: ['チェック', 'Checks'],
  dots: ['ドット', 'Dots'],
  flame: ['ほのお', 'Flames'],
  twotone: ['ツートン', 'Two-tone'],
  zigzag: ['ギザギザ', 'Zigzag'],
  wave: ['なみ', 'Waves'],
  blotch: ['まだら', 'Blotches'],
  sparkle: ['きらきら', 'Sparkles'],
  quarter: ['もんしょう割り', 'Quartered'],
  finish: ['ゴールライン', 'Finish Line'],
  argyle: ['ダイヤ', 'Argyle'],
};
export const EMBLEMS: Record<string, [string, string]> = {
  none: ['なし', 'None'],
  star: ['星', 'Star'],
  heart: ['ハート', 'Heart'],
  bolt: ['いなずま', 'Bolt'],
  ring: ['わっか', 'Ring'],
  gear: ['歯車', 'Gear'],
  crown: ['王冠', 'Crown'],
  paw: ['肉球', 'Paw'],
  rocket: ['ロケット', 'Rocket'],
  trophy: ['トロフィー', 'Trophy'],
  clover: ['よつば', 'Clover'],
  knight: ['ナイト', 'Knight'],
  comet: ['ほうきぼし', 'Comet'],
  laurel: ['月桂樹', 'Laurel'],
  medal: ['勲章', 'Medal'],
  initial: ['頭文字', 'Initial'],
};

/** 限定の色（ADR-283。shop.json の looks の col.* と同じ鍵。色は data、描き方は render の METAL_PAINTS） */
export const COLORS: Record<string, [string, string]> = {
  gold: ['金ぴか', 'Gold'],
  silver: ['銀ぴか', 'Silver'],
  copper: ['銅ぴか', 'Copper'],
};

/** 週の予想ランキングの称号（ADR-222。shop.json の predict.titles と同じ鍵） */
export const TITLES: Record<string, [string, string]> = {
  seer: ['予想王', 'Prediction King'],
  sharp: ['目きき', 'Sharp Eye'],
  reader: ['読み手', 'Reader'],
};
