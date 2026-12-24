/** 始まりの場面と、続く初戦の文言（ADR-306）。場面の文字は短い 5 行だけ。i18n.ts の表に混ぜて使う。 */
export const OPENING_UI = {
  opLine1: { ja: '机の上は、おもちゃたちの闘技場。', en: 'On this desk, toys come to battle.' },
  opLine2: { ja: 'きみの 1 台を、組み立てよう。', en: 'This one is yours. Put it together.' },
  opLine3: { ja: 'ぜんまいを巻こう。', en: 'Now wind it up.' },
  opLine4: { ja: '近づいて戦う？ 離れて戦う？', en: 'Fight up close, or keep your distance?' },
  opLine5: { ja: 'あとは、見守るだけ。', en: 'Now, just watch.' },
  opWing: { ja: 'ウィング', en: 'Tail wing' },
  opKey: { ja: 'ぜんまいの鍵', en: 'Wind-up key' },
  opFit: { ja: 'つかんで車体へ', en: 'Drag onto the body' },
  opFitPad: { ja: 'パーツを付ける', en: 'Attach part' },
  opWind: { ja: '押して巻く', en: 'Press to wind' },
  opNear: { ja: '近づいて戦う', en: 'Fight up close' },
  opFar: { ja: '離れて戦う', en: 'Keep your distance' },
  opPlan: { ja: '作戦：{0}', en: 'Tactics: {0}' },
  opSkip: { ja: 'とばす', en: 'Skip' },
  opHome: { ja: 'ホームへ', en: 'To home' },
  opWon: {
    ja: 'きみの作戦「{0}」で勝った。作戦はガレージで組み替えられる。',
    en: 'Your tactics “{0}” won the match. You can rebuild them in the garage.',
  },
  opLost: {
    ja: '作戦「{0}」では届かなかった。作戦はガレージで組み替えられる。',
    en: '“{0}” fell short. You can rebuild your tactics in the garage.',
  },
} as const;
