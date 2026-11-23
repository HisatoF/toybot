/**
 * 画面の文言（日本語・英語、ADR-095）。文言は必ずこの表を通す。
 * データの名前（NPC・行動・ステージ）の英語もここに置く。データ側に言語の項目を持たせるかは段階3で決める。
 */
export type Lang = 'ja' | 'en';

const UI = {
  title: { ja: 'トイボット・ギャンビット（仮）', en: 'Toybot Gambit (working title)' },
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
  overW: { ja: '重量オーバー: 遅くなります', en: 'Overweight: slower' },
  overO: { ja: '出力オーバー: このままでは出られません', en: 'Over power limit: cannot enter' },
  fight: { ja: 'リーグ戦へ', en: 'To league match' },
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
  youWin: { ja: 'あなたの勝ち！', en: 'You win!' },
  youLose: { ja: 'あなたの負け', en: 'You lose' },
  drag: { ja: 'ドラッグで回せます', en: 'Drag to rotate' },
} as const;
export type UiKey = keyof typeof UI;

const ACTIONS_EN: Record<string, string> = {
  hold: 'Hold',
  approach: 'Approach',
  retreat: 'Back off',
  strafe: 'Circle',
  keep: 'Keep range',
  hide: 'Take cover',
  focus: 'Focus fire',
  lunge: 'Lunge',
  jump: 'Jump',
  finish: 'Finisher',
  place: 'Deploy',
  guard: 'Guard',
  dodge: 'Dodge',
};
const STAGES_EN: Record<string, string> = { open: 'Open Plaza', blocks: 'Cluttered Garden' };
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
};

const CHASSIS_EN: Record<string, string> = {
  buggy: 'Speed Buggy',
  jump: 'Jump Buggy',
  mirror: 'Mirror Buggy',
  apc: 'Shield APC',
  hover: 'Hover APC',
  scout: 'Scout APC',
  dozer: 'Bulldozer',
  shovel: 'Guard Dozer',
};
const PARTS_EN: Record<string, string> = {
  blaster: 'Pop Blaster',
  scatter: 'Scatter Shot',
  rifle: 'Long Rifle',
  cannon: 'Boom Cannon',
  bounce: 'Bouncer',
  laser: 'Aim Laser',
  upper: 'Uppercut Arm',
  hammer: 'Swing Hammer',
  bomb: 'Roll Bomb',
  net: 'Sticky Net',
  missile: 'Mini Missile',
  cluster: 'Cluster Shell',
  wire: 'Grapple Wire',
  aa: 'AA Vulcan',
  shime: 'Finisher Bazooka',
  sky: 'Sky Drop',
  rockets: 'Rocket Spread',
  mine: 'Pop Mine',
  magnet: 'Magnet Buoy',
  chaff: 'Chaff',
  turret: 'Mini Turret',
  none: 'None',
};
const PATTERNS: Record<string, [string, string]> = {
  none: ['無地', 'Plain'],
  stripe: ['ストライプ', 'Stripes'],
  check: ['チェック', 'Checks'],
  dots: ['ドット', 'Dots'],
  flame: ['ほのお', 'Flames'],
};
const EMBLEMS: Record<string, [string, string]> = {
  none: ['なし', 'None'],
  star: ['星', 'Star'],
  heart: ['ハート', 'Heart'],
  bolt: ['いなずま', 'Bolt'],
  ring: ['わっか', 'Ring'],
  initial: ['頭文字', 'Initial'],
};
export const PATTERN_KEYS = Object.keys(PATTERNS);
export const EMBLEM_KEYS = Object.keys(EMBLEMS);

let lang: Lang = 'ja';
export const getLang = (): Lang => lang;
export const setLang = (l: Lang): void => {
  lang = l;
  document.documentElement.lang = l;
};
export const t = (k: UiKey): string => UI[k][lang];
export const actionName = (key: string, ja: string): string => (lang === 'en' ? (ACTIONS_EN[key] ?? key) : ja);
export const stageName = (key: string, ja: string): string => (lang === 'en' ? (STAGES_EN[key] ?? key) : ja);
export const npcName = (ja: string): string => (lang === 'en' ? (NPCS_EN[ja] ?? ja) : ja);
export const chassisName = (key: string, ja: string): string => (lang === 'en' ? (CHASSIS_EN[key] ?? key) : ja);
export const partName = (key: string, ja: string): string => (lang === 'en' ? (PARTS_EN[key] ?? key) : ja);
export const patternName = (key: string): string => (PATTERNS[key] ?? [key, key])[lang === 'en' ? 1 : 0];
export const emblemName = (key: string): string => (EMBLEMS[key] ?? [key, key])[lang === 'en' ? 1 : 0];
/** 日本語だけの説明文（データの d）。英語では出さない（データ側の多言語化は段階3） */
export const descText = (ja: string | undefined): string => (lang === 'en' ? '' : (ja ?? ''));
const FRAMES_EN: Record<string, string> = { S: 'S Buggy', M: 'M Armored car', L: 'L Heavy machine' };
/** 大きさの名前（データの frames[大きさ].name） */
export const frameName = (key: string, ja: string): string => (lang === 'en' ? (FRAMES_EN[key] ?? key) : ja);
