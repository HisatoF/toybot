/**
 * メニュー（上の段の行き先・対戦・予想と観戦・結果の次の一手）の文言（ADR-137）。i18n.ts の表に混ぜて使う。
 */
import { DEMO_UI } from './i18n-demo';
import { STARS } from './i18n-stars';

export const MENU = {
  ...STARS,
  ...DEMO_UI,
  navHome: { ja: 'ホーム', en: 'Home' },
  // 対戦（戦い方を選ぶ画面、ADR-204）
  navPlay: { ja: '対戦', en: 'Battle' },
  playSub: {
    ja: 'リーグ戦、フリー対戦、チーム戦、予想・観戦',
    en: 'League, free match, team battle, watch',
  },
  shopSub: { ja: '車体・武装・特殊チップを買う', en: 'Buy chassis, weapons and special chips' },
  readHelp: {
    ja: '買うと、相手の溜めやスキを作戦の「もし◯◯なら」で選べます。ジャストガードかジャスト回避に成功すると、1.5 秒間は主武器などの命中が必ずクリティカルになります。',
    en: 'Buy these chips to use enemy wind-ups and openings as tactic conditions. A perfect guard or dodge guarantees critical hits with eligible weapons for 1.5s.',
  },
  shopNewSub: { ja: '新しい品が並んでいます', en: 'New items in stock' },
  watchSub: { ja: '勝敗予想・NPC どうしの試合', en: 'Predictions and NPC matches' },
  toWatch: { ja: '予想・観戦へ', en: 'Back to Watch' },
  navGarage: { ja: 'ガレージ', en: 'Garage' },
  navShop: { ja: '店', en: 'Shop' },
  navVersus: { ja: 'リーグ戦', en: 'League' },
  navWatch: { ja: '予想・観戦', en: 'Watch' },
  ladder: { ja: 'リーグの表', en: 'League table' },
  bkChampion: { ja: '優勝', en: 'Winner' },
  bkLeagueWon: { ja: '{0} 優勝！', en: '{0} champion!' },
  bkToStars: {
    ja: '{0}では相手を選び、星を{1}個集めると昇格戦に挑めます。',
    en: 'In {0}, choose opponents and earn {1} stars to unlock the promotion match.',
  },
  bkNextLeague: { ja: '次のリーグ表へ', en: 'View next league' },
  bkBackToPlay: { ja: '対戦メニューへ', en: 'Back to play menu' },
  bkFinal: { ja: '決勝', en: 'Final' },
  bkSemi: { ja: '準決勝', en: 'Semi' },
  bkRound: { ja: '{n}回戦', en: 'Rd {n}' },
  bkQual: { ja: '予選', en: 'Qualifiers' },
  bkTitle: { ja: 'トーナメント', en: 'Tournament' },
  bkChamp: { ja: '優勝', en: 'Champion' },
  nextOpp: { ja: '次の相手', en: 'Next opponent' },
  ladderBeat: { ja: '倒した', en: 'Beaten' },
  ladderNext: { ja: '次の相手', en: 'Next' },
  ladderLater: { ja: 'この後', en: 'Later' },
  leagues: { ja: 'リーグ', en: 'Leagues' },
  lgDone: { ja: '制覇', en: 'Cleared' },
  lgNow: { ja: '挑戦中', en: 'Now' },
  lgLocked: { ja: 'まだ', en: 'Locked' },
  lapTwo: { ja: '2周目', en: 'Round 2' },
  freeSub: { ja: 'いつでも稼げる · リーグに数えない', en: 'Earn coins any time · not counted in the league' },
  freeNote: {
    ja: 'いつでも今のリーグの誰かと戦えます。勝てばコイン。リーグの進みには数えません。',
    en: 'Fight someone from your current league any time. Win coins; it does not count toward promotion.',
  },
  predictCard: { ja: '勝敗予想', en: 'Predict' },
  predictNote: {
    ja: '時刻ごとの試合で勝つ方に 1 票。当たると予想ポイントが入り、専用の品と交換できます（コインは使いません）。',
    en: 'Vote for the winner of scheduled matches. Correct picks earn points to trade for exclusive items (no coins used).',
  },
  predictOff: { ja: 'オンラインのときに遊べます', en: 'Available when online' },
  predictOpen: { ja: '予想する', en: 'Predict' },
  watchNpc: { ja: 'NPC どうしの試合', en: 'NPC matches' },
  watchNpcNote: {
    ja: 'リーグの相手どうしの試合を見て、作戦の手がかりにします。',
    en: 'Watch league rivals fight each other for ideas.',
  },
  watchGo: { ja: '観戦する', en: 'Watch' },
  rebuild: { ja: 'ガレージで組み直す', en: 'Tune in garage' },
  nextMatch: { ja: '次の試合', en: 'Next match' },
  toGarage: { ja: 'ガレージへ', en: 'Garage' },
} as const;
