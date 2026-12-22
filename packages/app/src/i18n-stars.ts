/**
 * 星のリーグ（ADR-217）と、報酬まわり（ADR-219〜223）の文言。i18n.ts の表に混ぜて使う。
 * 課題の文は短い 1 文、数字は economy の TASK_RULE と合わせる（変えたら両方）。
 */
export const STARS = {
  stTitle: { ja: '星を集めて昇格戦へ', en: 'Collect stars, then take the promotion match' },
  stHave: { ja: '星', en: 'Stars' },
  stPromo: { ja: '昇格戦', en: 'Promotion' },
  stPromoLocked: { ja: '星をあと', en: 'Stars needed: ' },
  stPromoLocked2: { ja: '個で挑める', en: '' },
  stPromoOpen: { ja: '挑める！', en: 'Ready!' },
  stGroup: { ja: '{0}組', en: 'Group {0}' },
  stMore: { ja: '勝つと、課題の星が 2 つ増える', en: 'Win to reveal 2 bonus stars' },
  stWin: { ja: '勝つと', en: 'Win' },
  stLock: { ja: '固定シール', en: 'Lock seal' },
  stShard: { ja: 'かけら', en: 'Shards' },
  stGoalAll: { ja: '星の節目でもらえる品', en: 'Star goals' },
  stFirst: { ja: '初めて勝つ', en: 'Win once' },
  stHp50: { ja: '体力を半分以上残して勝つ', en: 'Win with half your HP or more' },
  stRead: { ja: 'ジャスト防御を決めて勝つ', en: 'Win with a perfect guard or dodge' },
  stQuick: { ja: '15 秒より前に勝つ', en: 'Win in under 15 seconds' },
  stKo: { ja: 'ノックアウトで勝つ', en: 'Win by knockout' },
  stLoot: { ja: '拾い物（オプションつき）を付けて勝つ', en: 'Win wearing a found part (with options)' },
  stNewMain: { ja: '前と違う主武器で勝つ', en: 'Win with a different main weapon than before' },
  stGot: { ja: '星 +', en: 'Stars +' },
  stNone: { ja: '新しい星なし（フリー対戦の額）', en: 'No new star (free match prize)' },
  stShards: { ja: 'かけら +', en: 'Shards +' },
  stLocks: { ja: '固定シール +', en: 'Lock seals +' },
  stAll: { ja: '全部そろった！', en: 'All stars!' },
  // ランクマッチのコイン（ADR-221）
  rkCoinsLeft: { ja: '勝つとコイン（今日あと', en: 'Win for coins (left today: ' },
  rkCoinsLeft2: { ja: '回）', en: ')' },
  rkCoinsDone: {
    ja: '今日のコインはもらい終わり（レートは動きます）',
    en: 'Coins done for today (rating still moves)',
  },
  // 勝敗予想の予想ポイント（ADR-222）
  ptsIf: { ja: '当たれば', en: 'If right: ' },
  ptsHave: { ja: '予想ポイント', en: 'Points' },
  voted: { ja: '1 票済み', en: 'Voted' },
  ptsShopNote: {
    ja: '予想ポイントは、ガレージの「塗り」で専用の模様・エンブレムと交換できます',
    en: 'Trade points for exclusive patterns and emblems in the Garage Paint tab',
  },
  // 週の予想ランキングと称号（ADR-222）
  pwTitle: { ja: '今週の予想ランキング', en: 'Weekly prediction ranking' },
  pwEnds: { ja: '締めまで', en: 'Ends in' },
  pwDays: { ja: '日', en: 'd' },
  pwHours: { ja: '時間', en: 'h' },
  pwHits: { ja: '当てた数 / 票の数', en: 'Hits / votes' },
  pwEmpty: { ja: 'まだ誰も載っていません', en: 'No one ranked yet' },
  getPoints: { ja: '勝敗予想のポイント {0} で交換', en: 'trade {0} prediction points' },
  pwOwned: { ja: '持っている', en: 'Owned' },
  // ランクマッチの季節（ADR-221）
  rsSeason: { ja: '季節', en: 'Season' },
  rsPeak: { ja: '最高レート', en: 'Best rating' },
  rsGames: { ja: '試合', en: 'Games' },
  rsGot: { ja: 'もらった物', en: 'Trophies' },
  rsLimited: { ja: '限定の見た目', en: 'Limited looks' },
  rsPlaceUnit: { ja: '位', en: '' },
  rsUnranked: { ja: '順位なし', en: 'Unranked' },
  rsNeedGames: { ja: 'あと {0} 試合で順位に載る', en: '{0} more games to get ranked' },
  rsNextUp: { ja: 'あと {0} 位で', en: '{0} places to' },
  rsPlace: { ja: '季節の順位', en: 'Season place' },
  rsPlaceN: { ja: '{0}位', en: '#{0}' },
  rsTopN: { ja: 'トップ{0}', en: 'Top {0}' },
  pwShop: { ja: '予想ポイントで交換（予想専用の品）', en: 'Trade points (prediction-only items)' },
  pwNeed: { ja: 'あと', en: 'Vote' },
  pwNeed2: { ja: ' 票でランキングに載る', en: ' more times to get ranked' },
  // 見た目の品（ADR-222・223）
  lookBuy: { ja: '買う', en: 'Buy' },
  lookTrade: { ja: '交換', en: 'Trade' },
  lookShort: { ja: 'あと ', en: 'Need ' },
  lookRankHow: {
    ja: 'ランクマッチの季節を {0} 位以内で終えるともらえる',
    en: 'Finish a ranked season in the top {0} to earn this',
  },
  // リーグ・称号の限定品（ADR-284）の達成条件（前に「入手先: 」を付けて出す）
  lookEarnRank: { ja: 'ランクマッチの季節を {0} 位以内で終える', en: 'finish a ranked season in the top {0}' },
  lookEarnTitle: { ja: '週の予想で「{0}」以上の称号を取る', en: 'earn the weekly prediction title "{0}" or better' },
  // かけらと固定シールの交換（ADR-219）
  lockTrade: { ja: '交換', en: 'Trade' },
  lockTradeHint: { ja: 'かけらを固定シール 1 枚と交換する', en: 'Trade shards for 1 lock seal' },
} as const;
