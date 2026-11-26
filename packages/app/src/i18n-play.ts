/**
 * 遊びの流れを支える文言: 試合の振り返り・相手の下見・実況・はじめての案内など。i18n.ts の表に混ぜて使う。
 */
export const PLAY = {
  // 試合の振り返り（結果の札）
  rvTitle: { ja: '振り返り', en: 'Review' },
  rvHurt: { ja: '何に削られたか', en: 'What hurt you' },
  rvChips: { ja: '作戦の働き（選ばれていた時間）', en: 'Your tactics (time active)' },
  rvIdle: { ja: '一度も当てはまらず', en: 'never matched' },
  rvJump: { ja: 'ジャンプの着地', en: 'Jump landing' },
  rvReflect: { ja: 'はね返された弾', en: 'Reflected shots' },
  rvNoHurt: { ja: 'ダメージを受けていません', en: 'No damage taken' },
  rvNoChips: {
    ja: 'チップがありません（武器は射程に入ると自動で撃ちます）',
    en: 'No chips (weapons fire on their own in range)',
  },
  // 相手の下見
  scoutBtn: { ja: '相手を見る', en: 'Scout' },
  scoutRange: { ja: '得意な距離', en: 'Best range' },
  scoutMelee: { ja: '密着（殴る）', en: 'Point blank (melee)' },
  scoutNear: { ja: '近め', en: 'Close' },
  scoutMid: { ja: '中くらい', en: 'Mid' },
  scoutFar: { ja: '遠い', en: 'Long' },
  scoutGear: { ja: '装備', en: 'Loadout' },
} as const;
