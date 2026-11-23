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
