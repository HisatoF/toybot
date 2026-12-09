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
    ja: 'まずは1試合。マシンは組んだ作戦どおりに、完全オートで戦います。挑戦して、作戦がどう働くか見てみましょう。',
    en: 'Start with one match. Your machine fights fully automatically, exactly as your tactics say. Challenge someone and watch the plan work.',
  },
  gdManual: {
    ja: '『自分で動かす』が開きました。設定で入れると、移動だけ自分で動かせます。勝敗を決めるのは作戦のままです。',
    en: 'Driving is unlocked. Turn it on in Settings to steer movement only — tactics still decide the match.',
  },
  gdToSettings: { ja: '設定へ', en: 'To Settings' },
  gdScout: {
    ja: '次の相手を下見しましょう。リーグ戦の画面の「相手を見る」で、得意な距離と装備が分かります。',
    en: 'Scout your next rival. "Scout" on the League screen shows their best range and loadout.',
  },
  gdRead: {
    ja: '読みチップを使ってみましょう。ガレージの「作戦」で、相手の溜めを見て構える1枚を足せます。',
    en: 'Try a read chip. In Garage > Tactics you can add one that guards when the rival winds up.',
  },
  gdShop: {
    ja: '賞金でパーツを買いましょう。店には今のリーグの品が並んでいます。',
    en: 'Spend your winnings. The shop stocks parts for your current league.',
  },
  gdToVersus: { ja: 'リーグ戦へ', en: 'To League' },
  gdToGarage: { ja: 'ガレージへ', en: 'To Garage' },
  gdToShop: { ja: '店へ', en: 'To Shop' },
  gdOff: { ja: '案内を閉じる', en: 'Hide tips' },
  // 作戦タブ: 持っている読みチップを使っていないときの一押し
  readTry: { ja: 'おすすめの1枚', en: 'Suggested chip' },
  readAdd: { ja: '足す', en: 'Add' },
  // 机の上の時間帯（リーグが進むと変わる）
  mood0: { ja: '昼下がり', en: 'Afternoon' },
  mood1: { ja: '夕方', en: 'Sunset' },
  mood2: { ja: '夜のあかり', en: 'Lamplight' },
  mood3: { ja: '決勝の舞台', en: 'Showtime' },
  // 練習試合（賞金・進みなし。作戦をすぐ確かめる）
  practiceBtn: { ja: '練習試合で試す', en: 'Try in practice' },
  practiceNote: {
    ja: '練習試合です。賞金とリーグの進みは変わりません',
    en: 'Practice match: no prize, no league progress',
  },
  // 相手の下見
  scoutBtn: { ja: '相手を見る', en: 'Scout' },
  scoutRange: { ja: '得意な距離', en: 'Best range' },
  scoutMelee: { ja: '密着（殴る）', en: 'Point blank (melee)' },
  scoutNear: { ja: '近め', en: 'Close' },
  scoutMid: { ja: '中くらい', en: 'Mid' },
  scoutFar: { ja: '遠い', en: 'Long' },
  scoutGear: { ja: '装備', en: 'Loadout' },
  // 特殊チップ（1枚だけ付ける切り札）
  spTitle: { ja: '特殊チップ', en: 'Special chip' },
  spSlotNone: { ja: '付けていない', en: 'None' },
  // サイズの技（ADR-216）: その大きさの車体にだけ付けられる。{f} = S・M・L
  spFrameOnly: { ja: '{f}専用', en: '{f} only' },
  spFrameOff: { ja: 'この車体では効かない', en: 'No effect on this chassis' },
  spEmpty: { ja: '特殊チップを付けていません', en: 'No special chip equipped' },
  spEmptyHelp: {
    ja: '下の持ち物から 1 枚選ぶと、試合中にきっかけが来たとき効きます。',
    en: 'Pick one below. It kicks in when its trigger comes up in a match.',
  },
  spSubHint: {
    ja: 'もう 1 つ、別の効き目が小さく付きます。',
    en: 'One more effect can ride along, at reduced strength.',
  },
  spSubNone: { ja: 'もう 1 つの効き目は、まだ引いていない', en: 'Second effect not drawn yet' },
  spSubNot: { ja: 'まだ引いていない', en: 'Not drawn yet' },
  spDraw: { ja: '引く', en: 'Draw' },
  spRedraw: { ja: '引き直す', en: 'Redraw' },
  spSwap: { ja: '入れ替える', en: 'Swap it' },
  spSwapNote: {
    ja: '今の効き目は、新しい物と入れ替わります。もう一度押すと引き直します。',
    en: 'The current effect will be replaced. Press again to redraw.',
  },
  spOwned: { ja: '持っている特殊チップ', en: 'Your special chips' },
  spLater: { ja: 'まだ持っていない', en: 'Not owned yet' },
  tacticsSlot: { ja: '作戦', en: 'Tactics' },
  tacticsOwn: { ja: '自分で組んだ作戦', en: 'Custom' },
  spShelf: { ja: '特殊チップ', en: 'Special chips' },
  spShelfHelp: {
    ja: '作戦に1枚だけ付けられる切り札です。買ったらガレージの「作戦」で付けます。もう 1 つ、別の効き目が小さく付きます（ガレージで引きます）。',
    en: 'A trump card: one per machine. After buying, equip it under Garage > Tactics, where you can also draw one more, weaker effect for it.',
  },
  spInShop: { ja: '店で買える', en: 'In shop' },
  scoutSpecial: { ja: '特殊チップ', en: 'Special chip' },
  // クリティカルと装甲
  critPop: { ja: 'クリティカル', en: 'Critical' },
  readCritPop: { ja: '読みクリティカル', en: 'Read crit' },
  counterPop: { ja: '撃ち返し！', en: 'Counter!' },
  chargedPop: { ja: 'ため撃ち', en: 'Charged' },
  armorS: { ja: '装甲', en: 'Armor' },
  armorHelp: {
    ja: '装甲: 1発ごとに受ける傷をこの数だけ減らします（半分までは必ず通る）。クリティカルは装甲を無視します。',
    en: 'Armor: each hit you take is reduced by this much (at least half always gets through). Critical hits ignore armor.',
  },
  // ランクマッチ（ネットの対人戦）
  rkTitle: { ja: 'ランクマッチ', en: 'Ranked match' },
  rkBtn: { ja: 'ランクマッチ', en: 'Ranked' },
  rkBtnSub: { ja: 'ネットの相手と対戦', en: 'Play online rivals' },
  rkOffline: { ja: 'サーバーにつながっていません', en: 'Not connected to the server' },
  rkLoading: { ja: '読み込み中…', en: 'Loading…' },
  rkRating: { ja: 'レート', en: 'Rating' },
  rkRecord: { ja: '戦績', en: 'Record' },
  rkW: { ja: '勝', en: 'W' },
  rkL: { ja: '敗', en: 'L' },
  rkD: { ja: '分', en: 'D' },
  rkPlace: { ja: '順位', en: 'Place' },
  rkPlaceOf: { ja: ' 位 / ', en: ' of ' },
  rkNoPlace: { ja: '1試合すると付きます', en: 'Play one match to place' },
  rkTier0: { ja: 'ねじ級', en: 'Screw' },
  rkTier1: { ja: '歯車級', en: 'Gear' },
  rkTier2: { ja: 'ぜんまい級', en: 'Spring' },
  rkTier3: { ja: '王冠級', en: 'Crown' },
  rkNext: { ja: '次の', en: 'Next: ' },
  rkNextIn: { ja: 'まで あと ', en: ' in ' },
  rkTopTier: { ja: 'いちばん上の階級です', en: 'Top tier' },
  rkWon: { ja: '勝ち', en: 'Won' },
  rkLost: { ja: '負け', en: 'Lost' },
  rkDrew: { ja: '引き分け', en: 'Draw' },
  rkNote1: {
    ja: '相手は、ほかの人が出したマシンです（人がそろうまではリーグの NPC も出ます）。',
    en: 'You face machines other players entered (league NPCs fill in until more players join).',
  },
  rkNote2: {
    ja: '対戦すると、今のマシンがあなたの代表として登録され、ほかの人の相手にもなります。留守のあいだの守りでも、レートが少し動きます。',
    en: 'Playing enters your current machine as your stand-in, and others may face it. Its defenses also move your rating a little.',
  },
  rkNote3: {
    ja: '相手の作戦は見えません。勝ち負けでレートが動きます。勝つとコインも入りますが、1 日の最初の数勝だけです。',
    en: "Rivals' tactics stay hidden. Wins and losses move your rating. Wins also pay coins, but only your first few each day.",
  },
  rkAway: { ja: '留守のあいだの守り', en: 'While you were away' },
  rkTop: { ja: '上位の人', en: 'Top players' },
  rkPlay: { ja: '対戦する', en: 'Play' },
  rkBack: { ja: 'ランクマッチに戻る', en: 'Back to ranked' },
  rkPlaying: { ja: '相手を探しています…', en: 'Finding a rival…' },
  rkErr: { ja: '対戦できませんでした: ', en: 'Could not play: ' },
  // 場外（机のはし）
  outPop: { ja: '場外！', en: 'Ring out!' },
  ringOut: { ja: '場外（机のはしから落ちた）', en: 'Ring out (fell off the desk edge)' },
  fallHint: {
    ja: '端の外へ落ちたら負け（柵のない辺は押し出し、ガードレールは掬い上げて越える）。マシンは自分からは端に近づきません',
    en: 'Fall off the edge and you lose (push out the open sides, launch over the guardrails). Machines keep away from the edge on their own',
  },
  vsStage: { ja: 'ステージ:', en: 'Stage:' },
} as const;
