/**
 * メニュー（上の段の行き先・対戦・予想と観戦・結果の次の一手）の文言（ADR-137）。i18n.ts の表に混ぜて使う。
 */
export const MENU = {
  navHome: { ja: 'ホーム', en: 'Home' },
  shopSub: { ja: '車体・武装・作戦の条件を買う', en: 'Buy chassis, weapons and conditions' },
  shopNewSub: { ja: '新しい品が並んでいます', en: 'New items in stock' },
  watchSub: { ja: '勝敗予想・NPC どうしの試合', en: 'Predictions and NPC matches' },
  toWatch: { ja: '予想・観戦へ', en: 'Back to Watch' },
  navGarage: { ja: 'ガレージ', en: 'Garage' },
  navShop: { ja: '店', en: 'Shop' },
  navVersus: { ja: '対戦', en: 'Battle' },
  navWatch: { ja: '予想・観戦', en: 'Watch' },
  ladder: { ja: 'リーグの表', en: 'League table' },
  ladderBeat: { ja: '倒した', en: 'Beaten' },
  ladderNext: { ja: '次の相手', en: 'Next' },
  ladderLater: { ja: 'この後', en: 'Later' },
  leagues: { ja: 'リーグ', en: 'Leagues' },
  lgDone: { ja: '制覇', en: 'Cleared' },
  lgNow: { ja: '挑戦中', en: 'Now' },
  lgLocked: { ja: 'まだ', en: 'Locked' },
  lapTwo: { ja: '2周目', en: 'Round 2' },
  freeNote: {
    ja: 'いつでも今のリーグの誰かと戦えます。勝てばコイン。リーグの進みには数えません。',
    en: 'Fight someone from your current league any time. Win coins; it does not count toward promotion.',
  },
  predictCard: { ja: '勝敗予想', en: 'Predict' },
  predictNote: {
    ja: '時刻ごとの試合で勝つ方を予想して、コインを増やします。',
    en: 'Pick the winner of scheduled matches to grow your coins.',
  },
  predictOff: { ja: 'オンラインのときに遊べます', en: 'Available when online' },
  predictOpen: { ja: '予想する', en: 'Predict' },
  watchNpc: { ja: 'NPC どうしの試合', en: 'NPC matches' },
  watchNpcNote: {
    ja: 'リーグの相手どうしの試合を見て、作戦の手がかりにします。',
    en: 'Watch league rivals fight each other for ideas.',
  },
  watchGo: { ja: '観戦する', en: 'Watch' },
  rebuild: { ja: '組み直す', en: 'Rebuild' },
  nextMatch: { ja: '次の試合', en: 'Next match' },
  toGarage: { ja: 'ガレージへ', en: 'Garage' },
} as const;
