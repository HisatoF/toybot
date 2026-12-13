/** 作戦タブ（チップの札）の言葉。i18n.ts の UI に混ぜて使う */
export const CHIPS_UI = {
  chipsTitle: { ja: 'チップ', en: 'Chips' },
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
  deviceChipTry: {
    ja: '装置を付けていますが、置くチップがありません。このままでは置かれません: ',
    en: 'A device is equipped but no chip places it. It will never be placed: ',
  },
  deviceChipAdd: { ja: '一番上に入れる', en: 'Add at top' },
  rvFix: { ja: 'この札を直しに行く', en: 'Edit this chip' },
} as const;
