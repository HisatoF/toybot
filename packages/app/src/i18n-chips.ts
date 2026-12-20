/** 作戦タブ（チップの札）の言葉。i18n.ts の UI に混ぜて使う */
export const CHIPS_UI = {
  chipsTitle: { ja: 'チップ', en: 'Chips' },
  chipsNote: {
    ja: '移動・攻撃・防御でそれぞれ、条件に合う一番上の札を使います。',
    en: 'Each role uses its first matching chip. Edit either block to change it.',
  },
  presets: { ja: '見本', en: 'Presets' },
  chipIf: { ja: 'もし', en: 'If' },
  presetsMore: { ja: 'パーツが足りない見本', en: 'Presets that need a part' },
  chipIdle: { ja: '出番なし', en: 'not selected' },
  chipUseHelp: {
    ja: '上の札ほど優先。％ は前の試合で選ばれた時間の割合',
    en: 'Higher chips take priority. % = time selected in your last match',
  },
  chipUseHint: {
    ja: 'この札が選ばれていた時間の割合です。別の札に切り替わっても効果が続くことがあります。',
    en: 'Share of match time this chip was selected. Its effect can continue after another chip is selected.',
  },
  chipIdleHint: {
    ja: '一度も選ばれませんでした。条件が合っても、上の札が優先されることがあります。',
    en: 'Never selected. A higher chip can take priority even when this condition is met.',
  },
  presetHelp: { ja: '見本を選ぶと下のチップが入れ替わります。', en: 'Pick a preset to replace the chips below.' },
  ownHelp: { ja: '自分で組んだチップの組み合わせです。', en: 'Your custom set of chips.' },
  showParts: { ja: '表示する', en: 'Show' },
  deviceChipTry: {
    ja: '装置を使うには「設置物を置く」チップが必要です。',
    en: 'Add a Deploy chip to use this device.',
  },
  deviceChipFull: {
    ja: '装置が使えません。作戦で攻撃の札を「設置物を置く」に替えるか、1枠空けましょう。',
    en: 'To use this device, free a chip slot or change an attack chip to Deploy in Tactics.',
  },
  deviceChipAdd: { ja: '攻撃の先頭に「常に設置」を追加', en: 'Add Always → Deploy first' },
  rvFix: { ja: 'この札を直しに行く', en: 'Edit this chip' },
} as const;
