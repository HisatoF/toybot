/**
 * 設定（言語以外の遊びやすさの好み）。手元に保存し、保存できない環境でも既定の値で動く。
 * 言語は今までどおり store.ts の toybot.lang に置く（設定画面からも切り替えられる）。
 */
export interface Settings {
  /** 画質: low=細かさ1（Deck 相当）、high=細かさ1.5まで */
  quality: 'low' | 'high';
  /** 動きを減らす: auto=端末の設定に従う、on=いつも減らす、off=減らさない */
  motion: 'auto' | 'on' | 'off';
  /** 画面の揺れ（大きな当たり・爆発・KO） */
  shake: boolean;
  /** 試合中、足元にいまの動きの向き（詰める・保つ・回り込む・離れる）を出す（ADR-115） */
  intent: boolean;
  /** 開発用: 試合中、主武器が向いている方向のガイドを出す（既定は切。?dev=1 でも出る、ADR-228） */
  aimGuide: boolean;
  /**
   * 自分の試合で、自分のマシンの移動を自分で動かせる補助操作（既定は切。自分の試合を1試合終えると開く、ADR-210）。
   * 動かしている間だけ自分で動き、手を離すと作戦チップどおりに動く。動かせるのは移動だけで、攻撃・防御は作戦チップのまま。
   * 切のとき、試合は先に全部計算して再生する（巻き戻し・早送りが最初から使える）。
   * hisato:「設定の有無で、バトル中自機を動かせるようにして。」「デフォルトは操作できるようにしておこう。」
   * → 2026-12-08 の決定（核は「作戦を組んで勝つ」）で上書き。初試合は作戦のみ、手動は解放制の補助になった。
   */
  manual: boolean;
  /**
   * 「自分で動かす」を、設定の窓で自分で選んだか。自分で選んだ値だけを尊重する
   * （選んでいない保存値は既定の切。試合済みの既存プレイヤーは migrateManual で実効値を維持する）
   */
  manualPicked: boolean;
  /** 旧版の既定値を引き継ぐかどうかは、初回起動の時点で一度だけ決める。 */
  manualMigrationDone: boolean;
  /** 音量（0・25・50・75・100）。全体・BGM・効果音。実際の大きさは 全体×各項目 */
  master: number;
  bgm: number;
  se: number;
}

/** 音量の段（設定の窓のボタン） */
export const VOLUME_STEPS = [0, 25, 50, 75, 100] as const;
const isStep = (v: unknown): v is number => typeof v === 'number' && (VOLUME_STEPS as readonly number[]).includes(v);

const KEY = 'toybot.settings.v1';
export const DEFAULT_SETTINGS: Settings = {
  quality: 'high',
  motion: 'auto',
  shake: true,
  intent: true,
  aimGuide: false,
  manual: false,
  manualPicked: false,
  manualMigrationDone: false,
  master: 100,
  bgm: 50,
  se: 75,
};

/** 保存された値のうち、知っている項目と正しい値だけを使う */
export function sanitizeSettings(x: unknown): Settings {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<Record<keyof Settings, unknown>>;
  return {
    quality: o.quality === 'low' || o.quality === 'high' ? o.quality : DEFAULT_SETTINGS.quality,
    motion: o.motion === 'on' || o.motion === 'off' || o.motion === 'auto' ? o.motion : DEFAULT_SETTINGS.motion,
    shake: typeof o.shake === 'boolean' ? o.shake : DEFAULT_SETTINGS.shake,
    intent: typeof o.intent === 'boolean' ? o.intent : DEFAULT_SETTINGS.intent,
    aimGuide: typeof o.aimGuide === 'boolean' ? o.aimGuide : DEFAULT_SETTINGS.aimGuide,
    manual: o.manualPicked === true && typeof o.manual === 'boolean' ? o.manual : DEFAULT_SETTINGS.manual,
    manualPicked: o.manualPicked === true,
    manualMigrationDone: o.manualMigrationDone === true,
    master: isStep(o.master) ? o.master : DEFAULT_SETTINGS.master,
    bgm: isStep(o.bgm) ? o.bgm : DEFAULT_SETTINGS.bgm,
    se: isStep(o.se) ? o.se : DEFAULT_SETTINGS.se,
  };
}

/**
 * 既存プレイヤーの移行（ADR-210）: 試合済み（played >= 1）かリーグが進んでいて、まだ自分で選んでいない人は、
 * 今までの実効値（入）を自分で選んだ値として保存し直し、体感を変えない。新規・未試合は既定の切のまま。
 */
export function migrateManual(s: Settings, played: number, started: boolean): Settings {
  if (s.manualMigrationDone || s.manualPicked) return s;
  if (played < 1 && !started) return { ...s, manualMigrationDone: true };
  return { ...s, manual: true, manualPicked: true, manualMigrationDone: true };
}

let current: Settings = DEFAULT_SETTINGS;

export function loadSettings(): Settings {
  try {
    current = sanitizeSettings(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    current = { ...DEFAULT_SETTINGS };
  }
  applyMotionClass();
  return current;
}

export function saveSettings(s: Settings): void {
  current = s;
  applyMotionClass();
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 保存できなくても今の間は効く */
  }
}

export const settings = (): Settings => current;

/** 起動時の移行（ADR-210）: 変わったときだけ保存し直す。played・started の意味は migrateManual と同じ */
export function applyManualMigration(played: number, started: boolean): void {
  const migrated = migrateManual(settings(), played, started);
  if (migrated !== settings()) saveSettings(migrated);
}

/** 動きを減らすか（設定が auto なら端末の設定に従う） */
export function motionReduced(): boolean {
  if (current.motion !== 'auto') return current.motion === 'on';
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** CSS 側にも伝える（html に reduce-motion / full-motion を付ける） */
function applyMotionClass(): void {
  const el = document.documentElement;
  el.classList.toggle('reduce-motion', current.motion === 'on');
  el.classList.toggle('full-motion', current.motion === 'off');
}

/** 画質から描画の細かさを決める（端末の細かさを超えない） */
export const pixelRatioFor = (s: Settings): number =>
  Math.min(window.devicePixelRatio || 1, s.quality === 'low' ? 1 : 1.5);
