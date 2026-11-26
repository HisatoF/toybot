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
  // 試合の山場（実況の札）
  mFirst: { ja: '先制！', en: 'First hit!' },
  mTurn: { ja: '逆転！', en: 'Lead change!' },
  mChase: { ja: '追い上げ！', en: 'Closing in!' },
  mClutch: { ja: 'どちらもあとわずか！', en: 'Both on the brink!' },
  // はじめての案内（ホームの上の「次の一歩」）
  gdTitle: { ja: 'つぎの一歩', en: 'Next step' },
  gdFight: {
    ja: 'まずは1試合。マシンは作戦どおりに自分で動きます。挑戦して、動きを見てみましょう。',
    en: 'Start with one match. Your machine acts on its own tactics. Challenge someone and watch.',
  },
  gdScout: {
    ja: '次の相手を下見しましょう。対戦の画面の「相手を見る」で、得意な距離と装備が分かります。',
    en: 'Scout your next rival. "Scout" on the Battle screen shows their best range and loadout.',
  },
  gdRead: {
    ja: '読みチップを使ってみましょう。ガレージの「作戦」で、相手の溜めを見て構える1枚を足せます。',
    en: 'Try a read chip. In Garage > Tactics you can add one that guards when the rival winds up.',
  },
  gdShop: {
    ja: '賞金でパーツを買いましょう。店には今のリーグの品が並んでいます。',
    en: 'Spend your winnings. The shop stocks parts for your current league.',
  },
  gdToVersus: { ja: '対戦へ', en: 'To Battle' },
  gdToGarage: { ja: 'ガレージへ', en: 'To Garage' },
  gdToShop: { ja: '店へ', en: 'To Shop' },
  gdOff: { ja: '案内を閉じる', en: 'Hide tips' },
  // 作戦タブ: 持っている読みチップを使っていないときの一押し
  readTry: {
    ja: '読みチップを持っています。この1枚を足すと、相手の大技を読んで受けられます。',
    en: "You own a read chip. Add this one to answer the rival's big moves.",
  },
  readAdd: { ja: '足す', en: 'Add' },
  // 机の上の時間帯（リーグが進むと変わる）
  mood0: { ja: '昼下がり', en: 'Afternoon' },
  mood1: { ja: '夕方', en: 'Sunset' },
  mood2: { ja: '夜のあかり', en: 'Lamplight' },
  mood3: { ja: '決勝の舞台', en: 'Showtime' },
  // 練習試合（賞金・進みなし。作戦をすぐ確かめる）
  practiceBtn: { ja: 'この作戦を試す（練習試合）', en: 'Try these tactics (practice)' },
  practiceNote: {
    ja: '練習試合です。賞金とリーグの進みは変わりません',
    en: 'Practice match: no prize, no league progress',
  },
  // ひとりで遊ぶ勝敗予想（サーバーにつながないとき）
  lpTitle: { ja: '勝敗予想（ひとりで）', en: 'Predict (solo)' },
  lpNote: { ja: '勝つと思う方を選んで、賭けて観戦します', en: 'Pick the winner, place a bet and watch' },
  lpStake: { ja: '賭ける額', en: 'Stake' },
  lpGo: { ja: '予想して観戦', en: 'Bet and watch' },
  lpDeal: { ja: '別の試合', en: 'Another match' },
  lpWin: { ja: '当たれば', en: 'If right:' },
  lpShort: { ja: 'コインが足りません', en: 'Not enough coins' },
  lpHit: { ja: '的中！', en: 'Called it!' },
  lpMiss: { ja: 'はずれ', en: 'Missed' },
  // 相手の下見
  scoutBtn: { ja: '相手を見る', en: 'Scout' },
  scoutRange: { ja: '得意な距離', en: 'Best range' },
  scoutMelee: { ja: '密着（殴る）', en: 'Point blank (melee)' },
  scoutNear: { ja: '近め', en: 'Close' },
  scoutMid: { ja: '中くらい', en: 'Mid' },
  scoutFar: { ja: '遠い', en: 'Long' },
  scoutGear: { ja: '装備', en: 'Loadout' },
} as const;
