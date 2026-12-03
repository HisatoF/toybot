/**
 * ランクマッチと世界大会の決まり（ADR-183）。時刻はすべてミリ秒（1970-01-01 UTC から）。
 * - ランクマッチ: 常設のレート戦。機体をエントリーしておくと、サーバーが決まった間隔で
 *   レートの近い人どうしを組んで試合をし、勝ち負けでレートが動く。シーズンの区切りで到達した階級の報酬
 * - 世界大会: 定期開催の勝ち抜き戦。受付を締めたらレート順に表へ置き、決まった間隔で1回戦ずつ進む。勝ち残りで報酬
 */
export interface RankedRule {
  /** 試合を組む間隔（分） */
  roundMinutes: number;
  /** 最初のレート */
  start: number;
  /** 1試合で動く大きさ（イロレーティングの K） */
  k: number;
  /** 組み合わせのばらつき: 並べるときに、レートにこの幅までの揺れを足す（近い人どうしの中から選ぶ） */
  jitter: number;
  /** 1回に組む試合の上限（n 組）。エントリーがそれより多いときは、待った回数が多い人から */
  maxPairs: number;
  /** 人が奇数のとき、余った1人はリーグの NPC と戦う（NPC のレートは動かない） */
  npcFill: boolean;
  /** シーズンの長さ（日）と、シーズン 1 の始まり。ここから seasonDays ごとに区切る */
  seasonDays: number;
  seasonEpoch: number;
  /** シーズンの切り替えで、最初のレートからの差をこの割合だけ残す（0.5 = 半分だけ戻す） */
  carry: number;
  /** 報酬をもらうのに要る、シーズン中の試合数 */
  minGames: number;
  /** 階級（下から）。シーズン中に一度でも届いた一番上の階級の報酬をもらう */
  tiers: RankTier[];
}

export type TierKey = 'screw' | 'gear' | 'spring' | 'crown';
export interface RankTier {
  key: TierKey;
  /** レートがこの値以上 */
  at: number;
  reward: Prize;
}

/** 世界大会の決まり */
export interface CupRule {
  /** 開催の間隔（日）と、第 1 回の受付の締め切り。締め切りから roundMinutes ごとに1回戦ずつ進む */
  periodDays: number;
  closeEpoch: number;
  roundMinutes: number;
  /** 人が少ないときは、表がこの人数になるまでリーグの NPC で埋める */
  fillTo: number;
  /** 表の大きさの上限。エントリーがそれより多いときはレートの高い順 */
  maxSize: number;
  /** 勝ち残りの報酬。上から順に見て、最初に当てはまった段をもらう */
  rewards: CupReward[];
}

/** 勲章の種類（見た目だけ。強さには効かない） */
export type CupMedal = 'gold' | 'silver' | 'bronze' | 'star' | 'entry';

/** 配る物 */
export interface Prize {
  coins: number;
  shards: number;
  /** エンチャントの固定の印（ADR-131） */
  locks: number;
  /** 癖付きのパーツ（サーバーが抽選） */
  loot: number;
}

/** 大会の報酬の1段。best = ベスト何まで（1 = 優勝、2 = 準優勝、4 = ベスト4）。なければ出た全員 */
export interface CupReward extends Prize {
  best?: number;
  medal: CupMedal;
}
