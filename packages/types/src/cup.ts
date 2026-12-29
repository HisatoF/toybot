/**
 * 世界大会の決まり（ADR-183）。時刻はすべてミリ秒（1970-01-01 UTC から）。
 * 週ごとの開催。機体をエントリーしておくと、サーバーが決まった間隔でスコア（レート）の近い人どうしを
 * ランダムに組んで試合をし、勝ち負けでスコアが動いて順位が変わる。開催の終わりの順位で報酬を配る。
 * （いつでも1試合するランクマッチ、ADR-150 とは別の遊び）
 */
export interface CupRule {
  /** 試合を組む間隔（分） */
  roundMinutes: number;
  /** 開催の長さ（日）と、第 1 回の始まり。ここから days ごとに区切る */
  days: number;
  epoch: number;
  /** 開催の始めのスコア（毎回ここから） */
  start: number;
  /** 1試合で動く大きさ（イロレーティングの K） */
  k: number;
  /** 組み合わせのばらつき: 並べるときに、スコアにこの幅までの揺れを足す（近い人どうしの中からランダムに） */
  jitter: number;
  /** 1回に組む試合の上限（n 組）。エントリーがそれより多いときは、待った回数が多い人から */
  maxPairs: number;
  /** 世界大会の最低参加台数。足りない分は順位の付く NPC で補う */
  minEntrants: number;
  /** 参加台数が奇数のとき、余った1人はリーグの NPC と戦う（NPC のスコアは動かない） */
  npcFill: boolean;
  /** 報酬をもらうのに要る、開催中の試合数 */
  minGames: number;
  /** 順位の報酬（回の終わり、勲章つき）。上から順に見て、最初に当てはまった段をもらう */
  rewards: CupReward[];
  /** 日ごとの報酬（hisato「報酬は日単位でもらえるように」）。毎日 0 時（epoch の時刻）に、その日 minGames 試合以上した人へ、その時の順位で */
  daily: { minGames: number; rewards: DayReward[] };
}

/** 勲章の種類（見た目だけ。強さには効かない） */
export type CupMedal = 'gold' | 'silver' | 'bronze' | 'star' | 'entry';

/** 配る物 */
export interface Prize {
  coins: number;
  shards: number;
  /** エンチャントの固定シール（ADR-131） */
  locks: number;
  /** 癖付きのパーツ（サーバーが抽選） */
  loot: number;
}

/** 順位の報酬の1段。place = この順位まで、pct = 上位この割合（%）まで。どちらもなければ試合数の届いた全員 */
export interface DayReward extends Prize {
  place?: number;
  pct?: number;
}
/** 回の終わりの報酬の1段（勲章つき） */
export interface CupReward extends DayReward {
  medal: CupMedal;
}
