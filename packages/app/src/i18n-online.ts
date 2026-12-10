/**
 * 世界大会の窓の文言（ADR-183）。i18n.ts の表に混ぜて使う。ランクマッチ（いつでも1試合）の文言は i18n-play.ts。
 * 試合は決定的なので「運」とは言わない（相手が変わるのは「組み合わせ」と言う）
 */
export const ONLINE = {
  cpBtn: { ja: '世界大会', en: 'World Cup' },
  cpBtnSub: { ja: 'エントリーして自動で対戦', en: 'Enter and auto-battle' },
  cpTitle: { ja: '世界大会', en: 'World Cup' },
  cpNo: { ja: '第', en: 'Cup #' },
  cpNoSuf: { ja: '回', en: '' },
  cpLeft: { ja: '残り', en: 'Ends in' },
  cpScore: { ja: 'スコア', en: 'Score' },
  cpEntered: { ja: 'エントリー中', en: 'Entered' },
  cpNotEntered: { ja: 'まだエントリーしていません', en: 'Not entered yet' },
  cpNextMatch: { ja: '次の組み合わせまで', en: 'Next matchmaking in' },
  cpStale: { ja: 'ゲームの版が変わったので出し直してください', en: 'The game was updated. Please re-enter' },
  cpEnter: { ja: '今のマシンでエントリー', en: 'Enter my current machine' },
  cpReenter: { ja: '今のマシンで出し直す', en: 'Re-enter current machine' },
  cpLeave: { ja: '取り下げる', en: 'Withdraw' },
  cpPlaceN: { ja: '位', en: '' },
  cpDayPrize: { ja: '日ごとの報酬', en: 'Daily prizes' },
  cpToday: { ja: '今日の報酬', en: 'Today’s prizes' },
  cpDayEnd: { ja: '締めまで', en: 'closes in' },
  cpBouts: { ja: '最近の試合', en: 'Recent matches' },
  cpNoBouts: { ja: '試合は15分ごとに自動で組まれます', en: 'Matches are made automatically every 15 minutes' },
  cpWatch: { ja: '見る', en: 'Watch' },
  cpRewards: { ja: '週の終わりの報酬', en: 'End-of-week prizes' },
  cpMinGames: { ja: '試合以上で', en: '+ matches to qualify' },
  cpPlace1: { ja: '1位', en: '1st' },
  cpPlaceTo: { ja: '位まで', en: ' and above' },
  cpPct: { ja: '上位', en: 'Top ' },
  cpAll: { ja: '参加', en: 'Played' },
  cpLast: { ja: '前回の上位', en: 'Last cup' },
  cpMedals: { ja: 'もらった勲章', en: 'Your medals' },
  cpBack: { ja: '世界大会に戻る', en: 'Back to World Cup' },
  cpHow: {
    ja: 'エントリーしたマシンが、15分ごとにスコアの近い相手と自動で戦います。毎日0時に、その日4試合以上した人へ順位で今日の報酬。毎週月曜0時に締めて順位で報酬と勲章を配り、スコアは1000から始め直します。相手の作戦は見えません。',
    en: 'Your entered machine auto-battles a rival of similar score every 15 minutes. Every day at 0:00 (JST), players with 4+ matches that day get daily prizes by place. Each Monday the cup closes, prizes and medals go out by place, and scores restart at 1000. Rivals’ tactics stay hidden.',
  },
  // 報酬の品
  przCoins: { ja: 'コイン', en: 'Coins' },
  przShards: { ja: 'かけら', en: 'Shards' },
  przLocks: { ja: '固定シール', en: 'Lock seals' },
  przLoot: { ja: 'オプション付きパーツ', en: 'Parts with options' },
  // 残り時間
  tDay: { ja: '日', en: 'd' },
  tHour: { ja: '時間', en: 'h' },
  tMin: { ja: '分', en: 'm' },
} as const;
