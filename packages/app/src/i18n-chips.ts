/** 作戦タブ（チップの札）の言葉。i18n.ts の UI に混ぜて使う */
export const CHIPS_UI = {
  chipsTitle: { ja: 'チップ', en: 'Chips' },
  chipIf: { ja: 'もし', en: 'If' },
  presetsMore: { ja: 'パーツが足りない見本', en: 'Presets that need a part' },
  chipIdle: { ja: '出番なし', en: 'unused' },
  chipUseHelp: { ja: '上の札ほど優先。％ は前の試合で動いていた時間', en: 'Top chip wins. % = time active last match' },
  deviceChipTry: {
    ja: '装置を付けていますが、置くチップがありません。このままでは置かれません: ',
    en: 'A device is equipped but no chip places it. It will never be placed: ',
  },
  deviceChipAdd: { ja: '一番上に入れる', en: 'Add at top' },
  rvFix: { ja: 'この札を直しに行く', en: 'Edit this chip' },
} as const;
