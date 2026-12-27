/** 始まりの場面・続く初戦・初勝利の後の場面の文言（ADR-306・310）。場面の文字は短い 6 行と、人形のせりふ 2 つだけ。i18n.ts の表に混ぜて使う。 */
export const OPENING_UI = {
  opLine1: { ja: 'おもちゃの闘技場を、荒らしまわるやつがいる。', en: 'Someone is running wild in the toy arena.' },
  opLine2: { ja: '止められるのは、きみの 1 台だけ。', en: 'Only your machine can stop it.' },
  opLine3: { ja: '組み立てて、止めに行こう。', en: 'Put it together and take it on.' },
  opLine4: { ja: 'ぜんまいを巻こう。', en: 'Now wind it up.' },
  opLine5: { ja: '近づいて戦う？ 離れて戦う？', en: 'Fight up close, or keep your distance?' },
  opLine6: { ja: 'あとは、見守るだけ。', en: 'Now, just watch.' },
  fwThanks: { ja: 'ありがとう！ きみ、強いね！', en: 'Thank you! You’re strong!' },
  fwInvite: { ja: 'いっしょに、ナンバーワンを目指そうぜ！', en: 'Let’s go for number one, together!' },
  opWing: { ja: 'ウィング', en: 'Tail wing' },
  opKey: { ja: 'ぜんまいの鍵', en: 'Wind-up key' },
  opFit: { ja: 'つかんで車体へ', en: 'Drag onto the body' },
  opFitPad: { ja: 'パーツを付ける', en: 'Attach part' },
  opWind: { ja: '長押しで巻く', en: 'Hold to wind' },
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
