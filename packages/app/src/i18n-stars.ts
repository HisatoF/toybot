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
  stPick: { ja: '戦う相手を選ぶ', en: 'Pick your opponent' },
  stFirst: { ja: '初めて勝つ', en: 'Win once' },
  stHp50: { ja: '体力を半分以上残して勝つ', en: 'Win with half your HP or more' },
  stRead: { ja: '読み勝ちして勝つ', en: 'Win with at least one read' },
  stQuick: { ja: '15 秒より前に勝つ', en: 'Win in under 15 seconds' },
  stKo: { ja: 'ノックアウトで勝つ', en: 'Win by knockout' },
  stLoot: { ja: '拾い物（癖つき）を付けて勝つ', en: 'Win wearing a found part (quirk)' },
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
  // かけらと固定シールの交換（ADR-219）
  lockTrade: { ja: '交換', en: 'Trade' },
  lockTradeHint: { ja: 'かけらを固定シール 1 枚と交換する', en: 'Trade shards for 1 lock seal' },
} as const;
