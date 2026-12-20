/**
 * 特殊チップの言葉: 名前と、きっかけ・効き目の 1 文。
 * hisato:「ゲームとしてのUXを意識して作って。副(30%)という表記はあまりにもイケてない」
 *        「特殊チップのところ、プロダクト全体の世界観から浮いていない？」「ミニとか何もいらなくないか。」
 * - 特殊チップは「癖」と同じ仕組み（きっかけ × 効き目）なので、言い方も癖の札に揃える:
 *   「耐久が3割以下になった時から5秒、与える傷が 1.35 倍」（倍率だけ強調する）
 * - 決まり（主は 100%・副は 30%）は言葉で説明せず、実際に効く倍率で見せる（副なら 1.1 倍）
 * - 副に呼び名は付けない（チップの名前のまま出す）
 */
import type { Special } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { LATE_SEC, specialSubOf } from '@toybot/engine';
import { getLang } from './i18n';
import type { StatIcon } from './stat-icons';

/** きっかけ・効き目・強さ（主はデータのまま、副は弱めた値） */
export type Fx = Pick<Special, 'when' | 'eff' | 'v'> & { dur?: number };
/** 効き目の仲間（癖の札と同じ色分け: 攻め＝黄・守り＝青紫・速さ＝緑） */
export type Family = 'dmg' | 'armor' | 'speed';

const NAME_EN: Record<string, string> = {
  guts: 'Last Stand',
  brace: 'Dig In',
  rewind: 'Rewind',
  steady: 'Mid-fight Grit',
  opening: 'Rocket Start',
  late: 'Closing Push',
  grit: 'Underdog',
  flow: 'Read Rush',
  keen: 'Weak Spot',
  counter: 'Riposte',
  slip: 'Slip Through',
  rage: 'Temper',
  skyhunt: 'Sky Hunter',
  trap: 'Trapper',
  windbreak: 'Seen It Coming',
  drift: 'Quick Drift',
  siege: 'Siege Stance',
  adapt: 'Adapt',
};

/**
 * サイズの技（ADR-216）の 1 文 [きっかけ, 数字の前, 数字, 数字の後ろ] の [日本語, 英語]。
 * 技は倍率 1 つでは言えないので、癖の札の言い方（きっかけ＋強調する数字）に合わせて書き分ける
 */
const TECH_SAY: Record<string, [string[], string[]]> = {
  drift: [
    ['相手が溜めに入ったら、', '', '2', '倍の速さで背後へ回り込む'],
    ['When the rival winds up, ', 'drift behind it at ', '2', 'x speed'],
  ],
  siege: [
    ['押されてきたら5秒止まり、', 'どの向きへも撃てて与える傷が', '1.3', '倍・受ける傷は半分'],
    ['When behind, plant for 5s: ', 'fire any direction for ', '1.3', 'x damage, take half'],
  ],
  adapt: [
    ['押されてきたら6秒、', '一番多く受けている種類の傷が', '0.6', '倍・同じ種類の攻撃は1.15倍'],
    ['When behind, for 6s ', 'take ', '0.6', 'x from the most-taken kind, deal 1.15x of it'],
  ],
};

type Say = (d: number) => string;
/** きっかけの言い方 [日本語, 英語]。d = 効く秒数。言い回しは癖の札・データの説明文と同じ */
const WHEN: Partial<Record<Special['when'], [Say, Say]>> = {
  lowOnce: [
    (d) => (d >= 1 ? `耐久が3割以下になった時から${d}秒、` : '耐久が3割以下になった時に1回、'),
    (d) => (d >= 1 ? `For ${d}s after HP first drops to 30%, ` : 'Once, when HP first drops to 30%, '),
  ],
  halfOnce: [(d) => `耐久が半分以下になった時から${d}秒、`, (d) => `For ${d}s after HP first drops to half, `],
  start: [(d) => `試合の始めから${d}秒、`, (d) => `For the first ${d}s, `],
  late: [() => `試合が${LATE_SEC}秒を過ぎたら、`, () => `After ${LATE_SEC}s, `],
  behind: [() => '耐久の割合で負けている間、', () => 'While behind on HP, '],
  read: [(d) => `ジャスト防御から${d}秒、`, (d) => `For ${d}s after a perfect defense, `],
  chain: [() => '3回続けて当てている間、', () => 'While landing 3 hits in a row, '],
  guarded: [(d) => `盾で受けた直後の${d}秒、`, (d) => `For ${d}s after a block, `],
  dodge: [(d) => `回避した直後の${d}秒、`, (d) => `For ${d}s after a dodge, `],
  hurt: [(d) => `傷を受けた直後の${d}秒、`, (d) => `For ${d}s after a hit, `],
  eair: [() => '相手が空中にいる間、', () => 'While the rival is airborne, '],
  eslow: [() => '相手が足止めされている間、', () => 'While the rival is slowed, '],
  ewind: [() => '相手が溜めている間、', () => 'While the rival is winding up, '],
};

/** 効き目の印・仲間・言い方（数字の前と後ろ）[日本語, 英語]。pct = 数字を割合（%）で言う */
const EFF: Record<Special['eff'], { icon: StatIcon; fam: Family; pct?: boolean; say: [string[], string[]] }> = {
  dmg: {
    icon: 'dmg',
    fam: 'dmg',
    say: [
      ['与える傷が', '倍'],
      ['deal ', 'x damage'],
    ],
  },
  crit: {
    icon: 'crit',
    fam: 'dmg',
    say: [
      ['クリティカルが', '倍出やすい'],
      ['critical hits are ', 'x as likely'],
    ],
  },
  armor: {
    icon: 'armor',
    fam: 'armor',
    say: [
      ['受ける傷が', '倍'],
      ['take ', 'x damage'],
    ],
  },
  heal: {
    icon: 'hp',
    fam: 'armor',
    pct: true,
    say: [
      ['耐久が上限の', '%回復する'],
      ['restore ', '% of max HP'],
    ],
  },
  cd: {
    icon: 'cd',
    fam: 'speed',
    say: [
      ['再使用待ちが', '倍の速さで減る'],
      ['cooldowns run ', 'x faster'],
    ],
  },
  wind: {
    icon: 'cd',
    fam: 'speed',
    say: [
      ['溜めが', '倍の速さで進む'],
      ['wind-up runs ', 'x faster'],
    ],
  },
  slow: {
    icon: 'spd',
    fam: 'armor',
    say: [
      ['足止めする時間が', '倍'],
      ['slows last ', 'x longer'],
    ],
  },
  place: {
    icon: 'range',
    fam: 'speed',
    say: [
      ['装置を', 'つ多く置ける'],
      ['place ', ' more'],
    ],
  },
};

const en = () => getLang() === 'en';
/** 小数 2 桁まで（1.35・1.1・0.9）。端数の誤差で 1.105 が 1.1 と 1.11 に割れないよう少し足す */
const num = (x: number) => String(Math.round(x * 100 + 1e-6) / 100);

export function specialName(key: string): string {
  const sp = GAME_DATA.specials?.[key];
  return en() ? (NAME_EN[key] ?? key) : (sp?.name ?? key);
}

export const effIcon = (fx: Fx): StatIcon => EFF[fx.eff].icon;
export const effFamily = (fx: Fx): Family => EFF[fx.eff].fam;

/**
 * 1 文を 4 つに分けて返す: [きっかけ, 数字の前, 数字, 数字の後ろ]。
 * 数字だけ強調し、「与える傷が 1.35 倍」の途中では折り返さないようにするため
 */
export function fxParts(fx: Fx): [string, string, string, string] {
  const tech = (fx as Partial<Special>).tech;
  if (tech) {
    const [ja, enSay] = TECH_SAY[tech.eff];
    return (en() ? enSay : ja) as [string, string, string, string];
  }
  const e = EFF[fx.eff];
  const [pre, post] = e.say[en() ? 1 : 0];
  const when = WHEN[fx.when]?.[en() ? 1 : 0](fx.dur ?? 0) ?? '';
  return [when, pre, num(e.pct ? fx.v * 100 : fx.v), post];
}
/** サイズの技（ADR-216）なら、付けられる車体の大きさ */
export const specialFrame = (key: string) => GAME_DATA.specials?.[key]?.frame;

/** 1 文の説明（読み上げ用） */
export function specialDesc(key: string): string {
  const sp = GAME_DATA.specials?.[key];
  return sp ? fxParts(sp).join('') : '';
}

/** main に付いた副 sub が実際に効く強さ（エンジンと同じ計算）。付かない組み合わせなら undefined */
export const subFx = (main: string, sub: string): Fx | undefined =>
  specialSubOf(GAME_DATA, { special: main, specialSub: sub });
