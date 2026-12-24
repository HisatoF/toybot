/** 体験版（ADR-307）だけで出す文言。i18n.ts の表に混ぜて使う。 */
export const DEMO_UI = {
  demoTag: { ja: '体験版', en: 'Demo' },
  demoFull: { ja: '製品版', en: 'full version' },
  demoCleared: { ja: '体験版クリア！', en: 'Demo cleared!' },
  demoPlaySub: { ja: 'リーグ戦、フリー対戦、観戦', en: 'League, free match, watch' },
  demoWatch: { ja: '観戦', en: 'Watch' },
  demoWatchSub: { ja: 'NPC どうしの試合', en: 'NPC matches' },
  demoToWatch: { ja: '観戦へ', en: 'Back to Watch' },
  demoNext: { ja: '次へ', en: 'Continue' },
  demoEndTitle: { ja: '続きは製品版で！', en: 'Continue in the full version!' },
  demoEndNote: {
    ja: '{0}から先の相手が、新しい作戦で待っています。体験版でもフリー対戦は続けられます。',
    en: 'New rivals with new tactics await from {0} on. You can keep playing free matches in the demo.',
  },
  demoLeagues: { ja: 'リーグ', en: 'Leagues' },
  demoRivals: { ja: '相手', en: 'Rivals' },
  demoParts: { ja: '車体と武装', en: 'Chassis & weapons' },
  demoOnline: { ja: '勝敗予想・ランクマッチ・世界大会', en: 'Predictions, ranked matches and the World Cup' },
  demoWish: { ja: 'ウィッシュリストに入れる', en: 'Add to wishlist' },
} as const;
