/**
 * 画面の文言（日本語・英語、ADR-095）。文言は必ずこの表を通す。
 * データの名前（NPC・行動・ステージ）の英語もここに置く。データ側に言語の項目を持たせるかは段階3で決める。
 */
import { AIMS, GAME_DATA } from '@toybot/data';
import { comboOf } from '@toybot/engine';
import { MENU } from './i18n-menu';
import { PLAY } from './i18n-play';
import { ONLINE } from './i18n-online';
import { COLORS, EMBLEMS, PATTERNS, TITLES } from './i18n-paint';
import { RUN } from './i18n-run';
import { TEAM } from './i18n-team';
import { MACHINES_UI } from './i18n-machines';
import { CHIPS_UI } from './i18n-chips';
import { TIPS } from './i18n-tips';
import { COACH_UI } from './i18n-coach';
import { ACT_HELP, SPEC } from './i18n-spec';
import {
  ACTIONS_EN,
  AIMS_EN,
  CHASSIS_DESC_EN,
  CHASSIS_EN,
  CONDS_EN,
  PARTS_EN,
  PART_BONUS_EN,
  PART_DESC_EN,
} from './i18n-en';

export type Lang = 'ja' | 'en';

const UI = {
  ...MENU,
  ...RUN,
  ...TEAM,
  ...MACHINES_UI,
  ...CHIPS_UI,
  ...TIPS,
  ...COACH_UI,
  ...SPEC,
  ...PLAY,
  ...ONLINE,
  title: { ja: 'トイボット・ギャンビット', en: 'Toybot Gambit' },
  play: { ja: '再生', en: 'Play' },
  pause: { ja: '一時停止', en: 'Pause' },
  again: { ja: 'もう一度', en: 'Replay' },
  next: { ja: '別の試合', en: 'New match' },
  speed: { ja: '速さ', en: 'Speed' },
  stage: { ja: 'ステージ', en: 'Stage' },
  vs: { ja: 'たい', en: 'vs' },
  win: { ja: 'の勝ち！', en: ' wins!' },
  draw: { ja: '引き分け', en: 'Draw' },
  ko: { ja: 'ノックアウト', en: 'Knockout' },
  timeUp: { ja: '時間切れ・残り体力で判定', en: 'Time up: decided on remaining HP' },
  readWin: { ja: '読み勝ち！', en: 'Read!' },
  dodged: { ja: '回避', en: 'Dodged' },
  guardPop: { ja: 'ガード', en: 'Guard' },
  launched: { ja: '浮かせた！', en: 'Launched!' },
  finish: { ja: '締め！', en: 'Finisher!' },
  hits: { ja: 'HIT', en: 'HIT' },
  hold: { ja: '留まる', en: 'Hold' },
  lang: { ja: 'English', en: '日本語' },
  back: { ja: 'ガレージへ', en: 'Garage' },
  garage: { ja: 'ガレージ', en: 'Garage' },
  tabChassis: { ja: '車体', en: 'Chassis' },
  tabArms: { ja: '武装', en: 'Weapons' },
  tabPaint: { ja: '塗り', en: 'Paint' },
  slotMain: { ja: '主武器', en: 'Main weapon' },
  slotSub: { ja: 'サブ武器', en: 'Sub weapon' },
  slotDevice: { ja: '装置', en: 'Device' },
  hp: { ja: '耐久', en: 'HP' },
  spd: { ja: '速さ', en: 'Speed' },
  weight: { ja: '重量', en: 'Weight' },
  output: { ja: '出力', en: 'Power' },
  acts: { ja: '使える行動', en: 'Actions' },
  none: { ja: 'なし', en: 'None' },
  fit: { ja: '向き', en: ' fit' },
  // マシンの大きさの呼び方（ADR-280）。データの鍵 S・M・L は画面に出さず、この名前で出す
  sizeS: { ja: '小型', en: 'Small' },
  sizeM: { ja: '中型', en: 'Medium' },
  sizeL: { ja: '大型', en: 'Large' },
  traits: { ja: '特徴', en: 'Traits' },
  traitsEquipped: { ja: 'パーツの特徴', en: 'Part traits' },
  overW: { ja: '重量オーバー: このままでは出られません', en: 'Overweight: cannot enter' },
  overO: { ja: '出力オーバー: {0}', en: 'Over power limit: {0}' },
  powSpd: { ja: '速さ', en: 'speed' },
  powCd: { ja: '連射', en: 'fire rate' },
  powDmg: { ja: '威力', en: 'damage' },
  powSep: { ja: '・', en: ', ' },
  fight: { ja: '挑戦する', en: 'Challenge' },
  retry: { ja: '再挑戦', en: 'Rematch' },
  coins: { ja: 'コイン', en: 'coins' },
  getFrom: { ja: '入手先: ', en: 'Get: ' },
  getReach: { ja: '{0}に上がる', en: 'reach {0}' },
  getClear: { ja: '{0}を勝ち抜く', en: 'clear {0}' },
  gotReward: { ja: 'もらった: ', en: 'Got: ' },
  gotLoot: { ja: '拾った: ', en: 'Found: ' },
  noTicket: {
    ja: '試合券がないので賞金なし（つながると補充）',
    en: 'No match tickets: no prize (refilled when online)',
  },
  pending: { ja: '確認待ち', en: 'Pending' },
  predictTitle: { ja: '勝敗予想', en: 'Match predictions' },
  predictOffline: { ja: 'サーバーにつながっていません', en: 'Not connected to the server' },
  predictNone: { ja: '次の試合を準備しています', en: 'The next match is being set up' },
  closesIn: { ja: '締め切りまで', en: 'Closes in' },
  closed: { ja: '締め切り', en: 'Closed' },
  pool: { ja: '票', en: 'Votes' },
  pickSide: { ja: '勝つと思う方を選ぶ', en: 'Pick the winner' },
  betOn: { ja: 'に 1 票', en: ' — vote' },
  coinsShort: { ja: 'コイン', en: 'coins' },
  winShort: { ja: '勝', en: 'W' },
  lossShort: { ja: '敗', en: 'L' },
  gotPayout: { ja: '予想ポイント', en: 'Points' },
  missed: { ja: 'はずれ', en: 'Missed' },
  refunded: { ja: '返金', en: 'Refunded' },
  recent: { ja: '終わった試合', en: 'Finished' },
  npcTag: { ja: 'NPC', en: 'NPC' },
  ghostTitle: { ja: 'あなたのゴースト', en: 'Your ghost' },
  ghostNote: {
    ja: '今のマシンを予想試合に出せます（作戦は見せず、出るたびにコインの報酬）',
    en: 'Enter your machine in prediction matches (tactics stay hidden, coins every match)',
  },
  ghostRegister: { ja: '今のマシンを登録', en: 'Enter current machine' },
  ghostUpdate: { ja: '今のマシンで登録し直す', en: 'Re-enter current machine' },
  lootGroup: { ja: '拾ったパーツ（オプションつき）', en: 'Found parts (with options)' },
  comboTag: { ja: '組: ', en: 'Combo: ' },
  comboEff: { ja: '組が揃って、両方の効き目が倍', en: 'Combo complete: both effects doubled' },
  enchant: { ja: '✦ エンチャント', en: '✦ Enchant' },
  enchantGo: { ja: 'エンチャント', en: 'Enchant' },
  scrap: { ja: '分解', en: 'Scrap' },
  scrapSure: { ja: '本当に分解する', en: 'Really scrap' },
  shards: { ja: 'かけら', en: 'shards' },
  locks: { ja: '固定シール', en: 'Lock seals' },
  wornNoScrap: { ja: '付けている物は分解できません', en: "Can't scrap an equipped part" },
  rerollHint: { ja: '固定していない枠を全部引き直します', en: 'Rerolls every unlocked slot' },
  lockHint: { ja: '固定シールで枠を残す', en: 'Use a seal to keep a slot' },
  needOnline: {
    ja: 'エンチャントはサーバーにつながっているときだけできます',
    en: 'Enchanting needs a server connection',
  },
  shortShards: { ja: 'かけらが足りません。あと ', en: 'Not enough shards. Need ' },
  shortLocks: { ja: '固定シールが足りません', en: 'Not enough lock seals' },
  enchQuirk: { ja: 'オプション', en: 'Option' },
  slotOpens: { ja: 'で開く', en: 'unlocks this slot' },
  enchPlus: { ja: '強化', en: 'Boost' },
  buyEquip: { ja: 'で買って付ける', en: ': buy & equip' },
  short: { ja: 'コインが足りません。あと ', en: 'Not enough coins. Need ' },
  winGet: { ja: '勝てば +', en: 'Win +' },
  needParts: { ja: 'パーツ: ', en: 'Part: ' },
  noPart: { ja: 'パーツなし', en: 'no part' },
  readShelf: { ja: '読みチップ', en: 'Read chips' },
  buyOnly: { ja: 'で買う', en: ': buy' },
  inShop: { ja: '店', en: 'shop' },
  freeFight: { ja: 'フリー対戦', en: 'Free match' },
  lostLast: { ja: '前回は負け。組み直して再挑戦', en: 'Lost last time. Rebuild and try again' },
  allClear: { ja: '全リーグ制覇！', en: 'All leagues cleared!' },
  promoted: { ja: 'へ昇格！', en: ': promoted!' },
  champion: { ja: '全リーグ制覇！ おめでとう', en: 'All leagues cleared! Congratulations' },
  lap2: {
    ja: '全リーグ制覇！ 強くなった相手が待つ2周目へ: ',
    en: 'All leagues cleared! Round two, with stronger rivals: ',
  },
  toPromote: { ja: '昇格まであと', en: 'Wins to promotion: ' },
  people: { ja: '人', en: '' },
  tryAgain: { ja: '組み直してもう一度挑もう', en: 'Rebuild and try again' },
  nextOpp: { ja: '次の相手', en: 'Next opponent' },
  watch: { ja: '観戦', en: 'Spectate' },
  name: { ja: 'マシン名', en: 'Machine name' },
  body: { ja: '本体の色', en: 'Body color' },
  accent: { ja: '模様の色', en: 'Accent color' },
  pattern: { ja: '模様', en: 'Pattern' },
  emblem: { ja: 'エンブレム', en: 'Emblem' },
  paintNote: {
    ja: '形は車体と武装で決まり、全員共通です。黄色は溜めの光り用なので塗れません。',
    en: 'Shape comes from chassis and weapons. Yellow is reserved for the wind-up glow.',
  },
  resTitle: { ja: '戦闘結果', en: 'Battle results' },
  resVictory: { ja: '勝利', en: 'WIN' },
  youWin: { ja: 'あなたの勝ち！', en: 'You win!' },
  youLose: { ja: 'あなたの負け', en: 'You lose' },
  drag: { ja: 'ドラッグで回せます', en: 'Drag to rotate' },
  tabChips: { ja: '作戦', en: 'Tactics' },
  roleMv: { ja: '移動', en: 'Move' },
  roleAt: { ja: '攻撃', en: 'Attack' },
  roleDf: { ja: '防御', en: 'Defense' },
  dfltMv: { ja: 'なければ留まる', en: 'Else: hold' },
  dfltAt: { ja: 'なければ自動射撃だけ', en: 'Else: auto-fire only' },
  dfltDf: { ja: 'なければ何もしない', en: 'Else: nothing' },
  addChip: { ja: '＋ チップを足す', en: '+ Add chip' },
  chipCount: { ja: 'チップ', en: 'Chips' },
  chipsNote: {
    ja: '移動・攻撃・防御でそれぞれ、条件に合う一番上の札を使います。',
    en: 'Each role uses its first matching chip. Edit either block to change it.',
  },
  presets: { ja: '見本', en: 'Presets' },
  up: { ja: '上へ', en: 'Up' },
  down: { ja: '下へ', en: 'Down' },
  remove: { ja: '外す', en: 'Remove' },
  readTag: { ja: '読む', en: 'Read' },
  // 試合の演出と結果カード
  start: { ja: 'スタート！', en: 'Go!' },
  skip: { ja: 'クリックで飛ばす', en: 'Click to skip' },
  replay: { ja: 'もう一度見る', en: 'Watch again' },
  resDealt: { ja: '与えたダメージ', en: 'Damage dealt' },
  resAcc: { ja: '命中率', en: 'Accuracy' },
  resChain: { ja: '最大連続HIT', en: 'Best combo' },
  resReads: { ja: '読み勝ち', en: 'Reads won' },
  // タイトル画面
  startGame: { ja: 'はじめる', en: 'Start' },
  pressStart: { ja: 'Enter でもはじめられます', en: 'or press Enter' },
  devBuild: { ja: '開発中の版', en: 'Development build' },
  toTitle: { ja: 'タイトルへ', en: 'Title' },
  dmgK: { ja: '威力', en: 'Dmg' },
  rangeK: { ja: '射程', en: 'Range' },
  cdK: { ja: '間隔', en: 'Reload' },
  sec: { ja: '秒', en: 's' },
  wcapK: { ja: '積める重量', en: 'Max weight' },
  ocapK: { ja: '出力の上限', en: 'Max power' },
  overOShort: { ja: '付けると出力オーバー（{0}）', en: 'Over power limit ({0})' },
  overWShort: { ja: '付けると重量オーバー（出られない）', en: 'Overweight (cannot enter)' },
  laterGroup: { ja: 'これから並ぶ', en: 'Coming later' },
  sortBy: { ja: '押すたびに、並べ替える項目が替わる', en: 'Tap to change what to sort by' },
  sortBest: { ja: '良い順（押すと逆順）', en: 'Best first (tap to reverse)' },
  sortRev: { ja: '逆順（押すと良い順）', en: 'Reversed (tap for best first)' },
  sortLabel: { ja: '並べ替え', en: 'Sort' },
  favOn: { ja: 'お気に入りにする（上に並ぶ）', en: 'Add to favorites (listed first)' },
  favOff: { ja: 'お気に入りから外す', en: 'Remove from favorites' },
  shop: { ja: '店', en: 'Shop' },
  shopCond: { ja: 'チップ', en: 'Chips' },
  capS: { ja: '上限', en: 'Max' },
  wcapS: { ja: '重量上限', en: 'Max wt' },
  ocapS: { ja: '出力上限', en: 'Max pw' },
  catPlain: { ja: 'オプションなし', en: 'Standard' },
  catQuirk: { ja: 'オプションあり', en: 'With options' },
  catShow: { ja: '押すと出す', en: 'Show' },
  catHide: { ja: '押すと隠す', en: 'Hide' },
  catNone: { ja: '上の札で、出す種類を選んでください', en: 'Pick which kinds to show above' },
  details: { ja: '詳しく', en: 'Details' },
  equip: { ja: '付ける', en: 'Equip' },
  equipped: { ja: '付けている', en: 'Equipped' },
  qNoneHint: { ja: 'オプションは拾ったパーツに付きます', en: 'Found parts come with options' },
  qComboX2: { ja: '組で2倍', en: 'Combo x2' },
  qAdded: { ja: '＋エンチャント', en: '+Enchant' },
  // オプションの欄の短い文（{d} は秒、{v} は組・強化を入れた後の倍率）
  qwHurt: { ja: '傷を受けてから{d}秒、', en: 'For {d}s after a hit, ' },
  qwDodge: { ja: '避けてから{d}秒、', en: 'For {d}s after a dodge, ' },
  qwGuard: { ja: '構えで受けてから{d}秒、', en: 'For {d}s after a guard, ' },
  qwChain: { ja: '3ヒット以上つながっている間、', en: 'During a 3+ hit chain, ' },
  qwLow: { ja: '耐久が3割以下の間、', en: 'At 30% HP or less, ' },
  qwAir: { ja: '相手が空中にいる間、', en: 'While the foe is airborne, ' },
  qwSlow: { ja: '相手が足止めされている間、', en: 'While the foe is slowed, ' },
  qwWind: { ja: '相手が溜めている間、', en: 'While the foe is charging, ' },
  qwAlways: { ja: '', en: '' },
  qeDmg: { ja: '与える傷が{v}倍', en: 'deal {v}x damage' },
  qeCd: { ja: '再使用待ちが{v}倍の速さで減る', en: 'cooldowns run {v}x faster' },
  qeWind: { ja: '溜めが{v}倍の速さで進む', en: 'charging runs {v}x faster' },
  qeArmor: { ja: '受ける傷が{v}倍', en: 'take {v}x damage' },
  qeSlow: { ja: '足止めする時間が{v}倍', en: 'snares last {v}x longer' },
  qePlace: { ja: '装置を{v}つ多く置ける', en: 'deploy {v} more device(s)' },
  onSale: { ja: '並んでいる品', en: 'On sale' },
  noSale: { ja: '今のリーグで買える品はもうありません', en: 'Nothing more to buy in this league' },
  settings: { ja: '設定', en: 'Settings' },
  close: { ja: '閉じる', en: 'Close' },
  setLang: { ja: '言語', en: 'Language' },
  setFull: { ja: '全画面', en: 'Fullscreen' },
  setQuality: { ja: '画質', en: 'Graphics' },
  setQualityNote: { ja: '重いと感じたら「軽め」に', en: 'Pick Light if it feels slow' },
  setMotion: { ja: '動きを減らす', en: 'Reduce motion' },
  setMotionNote: { ja: 'スロー・止め・光る演出を控える', en: 'Tones down slow-mo, hit-stop and flashes' },
  setShake: { ja: '画面の揺れ', en: 'Screen shake' },
  setManual: { ja: '自分で動かす（補助）', en: 'Drive it yourself (assist)' },
  setManualNote: {
    ja: '補助操作。動かしている間だけ移動を自分で動かす。手を離すと作戦どおり。攻撃・防御は常に作戦',
    en: 'Assist only: steer movement while you hold; let go and tactics drive. Attacks and defense always follow tactics.',
  },
  setManualLocked: {
    ja: '1試合終えると開きます。まずは作戦で戦ってみましょう',
    en: 'Complete your first match using tactics to unlock.',
  },
  liveHint: {
    ja: '作戦で戦っています（補助: WASD・矢印 / 左スティック / 画面をなぞると移動だけ自分で）',
    en: 'Fighting on tactics (assist: WASD / arrows · left stick · drag to steer movement only)',
  },
  autoHint: {
    ja: '作戦どおりに戦っています。足元の矢印と、結果の振り返りで作戦の働きが見えます',
    en: 'Fighting on your tactics. Watch the arrows at its feet and the post-match review to see the plan work.',
  },
  liveOn: { ja: '自分で動かしています（手を離すと作戦どおり）', en: 'You are driving (let go for tactics)' },
  setIntent: { ja: '足元の移動マーク', en: 'Movement markers' },
  setIntentNote: {
    ja: '二重の矢印は接近・離脱、一重は回り込み、線付きは隠れる、平行線は射程維持',
    en: 'Double arrows close in or back off, single arrows circle, a bar ahead means cover, parallel bars mean hold range',
  },
  setAimGuide: { ja: '主武器の向き（開発用）', en: 'Main weapon aim (dev)' },
  setAimGuideNote: {
    ja: '試合中、主武器が向いている方向と撃てる向きの扇を床に出す（相手が扇の内なら黄色）',
    en: 'Draws where each main weapon points and its firing arc (yellow when the foe is inside)',
  },
  setMaster: { ja: '音量（全体）', en: 'Volume' },
  setBgm: { ja: 'BGM', en: 'Music' },
  setSe: { ja: '効果音', en: 'Sound effects' },
  credits: { ja: 'クレジット', en: 'Credits' },
  creditsSound: { ja: '音の素材', en: 'Sound' },
  creditsIcon: { ja: '絵の素材', en: 'Icons' },
  optHigh: { ja: 'きれい', en: 'Sharp' },
  optLow: { ja: '軽め', en: 'Light' },
  optAuto: { ja: '端末に合わせる', en: 'System' },
  optReduce: { ja: '減らす', en: 'Reduce' },
  optFull: { ja: '減らさない', en: 'Full' },
  optOn: { ja: 'オン', en: 'On' },
  optOff: { ja: 'オフ', en: 'Off' },
  padOk: { ja: '決定', en: 'Select' },
  padBack: { ja: '戻る', en: 'Back' },
  padTabs: { ja: 'タブ', en: 'Tabs' },
  padSlots: { ja: '武器の口', en: 'Slot' },
  padFight: { ja: '挑戦', en: 'Fight' },
  padStart: { ja: 'はじめる', en: 'Start' },
  padPlay: { ja: '再生/停止', en: 'Play/Pause' },
  padSeek: { ja: '1秒戻す/進める', en: 'Seek' },
  padSpeed: { ja: '速さ', en: 'Speed' },
  padNext: { ja: '次へ', en: 'Next' },
  padSettings: { ja: '設定', en: 'Settings' },
} as const;
export type UiKey = keyof typeof UI;

const STAGES_EN: Record<string, string> = {
  open: 'Open Plaza',
  blocks: 'Cluttered Garden',
  corridor: 'Colored Pencil Corridor',
  factory: 'Toy Factory Belts',
  desk: 'Desk Edge',
  town: 'Block Town',
};
const NPCS_EN: Record<string, string> = {
  ドスコイ: 'Dosukoi',
  ピョンタ: 'Pyonta',
  カタメ: 'Katame',
  ガジェットくん: 'Gadget Kid',
  モチモチ号: 'Mochi-Mochi',
  ゴロンゴ: 'Goronngo',
  カクレンボ: 'Hide-n-Seek',
  ヨミスケ: 'Yomisuke',
  ドッカン: 'Dokkan',
  ハネカエシ: 'Bounceback',
  ツリアゲ: 'Reeler',
  カベウチ: 'Wallbanger',
  ジシャクヤ: 'Magneteer',
  ウチアゲ: 'Uppercut',
  シメクク: 'Closer',
  ネライ: 'Sniper',
  モクモク: 'Smokey',
  バラバラ: 'Scatterbug',
  オトリン: 'Decoyer',
  バネバネ: 'Boing-Boing',
  マガリ: 'Curvy',
  イレカエ: 'Switcheroo',
  テレポン: 'Teleporty',
  ハッカー: 'Hacker',
  マメデッポウ: 'Peashooter',
  クイウチ: 'Piledriver',
  テッペキ: 'Ironwall',
  ボウソウ: 'Runaway',
  アチチ: 'Ouch-Hot',
  ヤマナリ: 'Lobber',
};

export const PATTERN_KEYS = Object.keys(PATTERNS);
export const EMBLEM_KEYS = Object.keys(EMBLEMS);

const PRESETS_EN: Record<string, [string, string]> = {
  張り付き: ['Brawler', 'Lunge in and keep swinging (for hammers)'],
  逃げ回り: ['Runner', 'Dodge and back off when pressed, keep circling'],
  待ち伏せ: ['Ambush', 'Mine the approach, guard when you see a wind-up'],
  隠れん坊: ['Hide-n-Seek', 'Flee melee, take cover when hurt'],
  読み合い: ['Mind game', 'Dodge wind-ups, punish openings (uses Read conditions)'],
  引き寄せ: ['Reel-in', 'Lunge right after pulling with the wire (hammer + wire)'],
  浮かせて追撃: ['Juggle', 'Launch with the uppercut, chase with AA vulcan'],
  締め: ['Closer', 'Finisher after a 5-hit combo'],
  はね返し: ['Rebound', 'Net them, close in, reflect wind-ups with the panel'],
  撃ち合い: ['Shootout', 'Fire from max range, focus fire on a weakened rival'],
  突撃: ['Charge', 'Drive straight in and focus fire up close'],
  回り込み: ['Circle', 'Keep circling to make them miss'],
  堅守: ['Fortress', 'Shield up on wind-ups and when they close in'],
  跳ね回り: ['Hopper', 'Jump over wind-ups, shove them away on landing'],
  壁際攻め: ['Corner', 'Close in and focus fire when they back into a wall'],
};

let lang: Lang = 'ja';
/**
 * 配信先の言語（ADR-179）。起動のたびに外から取り、最初に言語を聞く画面は出さない。
 * デスクトップ版はアプリの外側が Steam のゲームの言語（"japanese" など）を window.toybotHost.lang で渡す。
 * 無ければ OS・ブラウザの言語。日本語のほかは英語
 */
export function platformLang(): Lang {
  const host = (globalThis as { toybotHost?: { lang?: () => string } }).toybotHost?.lang?.();
  const first = host || navigator.languages?.[0] || navigator.language || '';
  return /^(ja|japanese)/i.test(first) ? 'ja' : 'en';
}
export const getLang = (): Lang => lang;
export const setLang = (l: Lang): void => {
  lang = l;
  document.documentElement.lang = l;
};
export const t = (k: UiKey): string => UI[k][lang];
/** マシンの大きさの名前（S → 小型・M → 中型・L → 大型、ADR-280） */
export const sizeName = (z: string): string => (z === 'S' || z === 'M' || z === 'L' ? t(`size${z}`) : z);
export const actionName = (key: string, ja: string): string => (lang === 'en' ? (ACTIONS_EN[key] ?? key) : ja);
/** 使える行動の説明（なければ空） */
export const actionHelp = (key: string): string => ACT_HELP[key]?.[lang === 'en' ? 1 : 0] ?? '';
export const stageName = (key: string, ja: string): string => (lang === 'en' ? (STAGES_EN[key] ?? key) : ja);
/** 強化版（名前の末尾が「改」）は英語で Mk-II を付ける（ADR-118） */
export const npcName = (ja: string): string => {
  if (lang !== 'en') return ja;
  const kai = ja.endsWith('改'),
    base = kai ? ja.slice(0, -1) : ja;
  return (NPCS_EN[base] ?? base) + (kai ? ' Mk-II' : '');
};
export const chassisName = (key: string, ja: string): string => (lang === 'en' ? (CHASSIS_EN[key] ?? key) : ja);
export const partName = (key: string, ja: string): string => (lang === 'en' ? (PARTS_EN[key] ?? key) : ja);
/** 品物の表示名（chassis.<車体> / main.<主武器> など。店の品の鍵から引く） */
export function itemName(key: string): string {
  const [slot, k] = key.split('.');
  if (slot === 'chassis') return chassisName(k, GAME_DATA.chassis[k]?.name ?? k);
  if (slot === 'pat' || slot === 'em' || slot === 'col')
    return (slot === 'pat' ? patternName : slot === 'em' ? emblemName : colorName)(k);
  const p = GAME_DATA.parts[slot as 'main' | 'sub' | 'device']?.[k];
  return partName(k, p?.name ?? k);
}
export const patternName = (key: string): string => (PATTERNS[key] ?? [key, key])[lang === 'en' ? 1 : 0];
export const emblemName = (key: string): string => (EMBLEMS[key] ?? [key, key])[lang === 'en' ? 1 : 0];
export const colorName = (key: string): string => (COLORS[key] ?? [key, key])[lang === 'en' ? 1 : 0];
export const titleName = (key: string): string => (TITLES[key] ?? [key, key])[lang === 'en' ? 1 : 0];
/** パーツの説明文（データの d）。英語は i18n-en の PART_DESC_EN */
export const partDesc = (key: string, ja: string | undefined): string =>
  lang === 'en' ? (PART_DESC_EN[key] ?? '') : (ja ?? '');
/** 車体の説明文（データの d）。英語は i18n-en の CHASSIS_DESC_EN */
export const chassisDesc = (key: string, ja: string | undefined): string =>
  lang === 'en' ? (CHASSIS_DESC_EN[key] ?? '') : (ja ?? '');
/** 向きが合うときの利点（データの bt）。英語は i18n-en の PART_BONUS_EN */
export const bonusText = (ja: string): string => (lang === 'en' ? (PART_BONUS_EN[ja] ?? '') : ja);
/** 旧来の説明文（鍵が分からない所用）。パーツ・車体は partDesc / chassisDesc を使う */
export const descText = (ja: string | undefined): string => (lang === 'en' ? '' : (ja ?? ''));
const LEAGUES_EN: Record<string, string> = {
  tin: 'Tin League',
  windup: 'Wind-up League',
  rc: 'R/C League',
  champ: 'Champion League',
};
/** 2周目のリーグ（キーの末尾が 2）は英語で II を付ける */
export const leagueName = (key: string, ja: string): string => {
  if (lang !== 'en') return ja;
  const base = key.endsWith('2') ? key.slice(0, -1) : key;
  return (LEAGUES_EN[base] ?? base) + (base !== key ? ' II' : '');
};
const FRAMES_EN: Record<string, string> = { S: 'Small buggy', M: 'Medium armored car', L: 'Large heavy machine' };
/** 大きさの種類の名前（データの frames[大きさ].name。「小型バギー」） */
export const frameName = (key: string, ja: string): string => (lang === 'en' ? (FRAMES_EN[key] ?? key) : ja);
export const condName = (key: string, ja: string): string => (lang === 'en' ? (CONDS_EN[key] ?? key) : ja);
/** チーム戦の狙い方の名前（狙いの札の右の積み木、ADR-201） */
export const aimName = (key: string): string =>
  lang === 'en' ? (AIMS_EN[key] ?? key) : ((AIMS as Record<string, { name: string }>)[key]?.name ?? key);
export const presetText = (name: string, d: string): [string, string] =>
  lang === 'en' ? (PRESETS_EN[name] ?? [name, '']) : [name, d];

const QUIRKS_EN: Record<string, [string, string]> = {
  gyakujo: ['Fury', 'For 2s after taking damage, charging runs twice as fast'],
  mikiri: ['Read & Strike', 'For 2.5s after dodging, deal 1.5x damage'],
  kaeshi: ['Counter', 'For 1.5s after guarding a hit, cooldowns run 2.5x faster'],
  renda: ['Flurry', 'While on a 3+ hit chain, cooldowns run 1.6x faster'],
  nebari: ['Last Stand', 'At 30% durability or less, deal 1.35x damage'],
  taikuu: ['Sky Hunter', 'Deal 1.4x damage to airborne foes'],
  oiuchi: ['Pursuit', 'Deal 1.4x damage to slowed foes'],
  saki: ['Foresight', 'Deal 1.6x damage while the foe is charging'],
  kokoroe: ['Brace', 'For 1.5s after taking damage, take 0.7x damage'],
  kiai: ['Grit', 'At 30% durability or less, cooldowns run 1.4x faster'],
  nagamochi: ['Long Snare', 'Nets and snares last 1.6x longer'],
  okijouzu: ['Extra Deploy', 'Deploy one more device'],
};
const COMBOS_EN: Record<string, string> = {
  狩人: 'Hunter',
  返し打ち: 'Riposte',
  読み切り: 'Mind Reader',
  火事場: 'Clutch',
  空中コンボ: 'Air Combo',
  我慢: 'Endure',
};
/** パーツのオプション（コードでは quirk、ADR-120・226）の名前と説明 */
export const quirkText = (key: string): [string, string] => {
  const q = GAME_DATA.quirks?.[key];
  if (lang === 'en') return QUIRKS_EN[key] ?? [key, ''];
  return [q?.name ?? key, q?.d ?? ''];
};
/** 化ける組の名前 */
export const comboName = (ja: string): string => (lang === 'en' ? (COMBOS_EN[ja] ?? ja) : ja);
/** 拾い物の表示名「ガトリング［逆上・連打］」 */
export const lootLabel = (l: { slot: 'main' | 'sub' | 'device'; part: string; opts: string[] }): string => {
  const p = GAME_DATA.parts[l.slot][l.part];
  const combo = comboOf(GAME_DATA, l.opts);
  const name = `${partName(l.part, p?.name ?? l.part)}［${l.opts.map((q) => quirkText(q)[0]).join('・')}］`;
  return combo ? `${name} ${t('comboTag')}${comboName(combo.name)}` : name;
};
