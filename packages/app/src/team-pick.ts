/**
 * チーム戦（2 対 2、ADR-196）の顔ぶれの決め方（画面は team-screen.ts）。
 * - 自分のチームの 2 台: 自分のマシン（ガレージで作ったマシン）から選ぶ。出せるマシンが 2 台そろうまで、チーム戦は遊べない（ADR-203）。
 *   hisato:「チーム戦は基本的に、自分のプリセットからマシンを選択する形にする」
 *   「助っ人は不要。プリセットで2台以上マシンが設定されてる状態じゃないと利用できないようにする」
 * - 相手の 2 台: 今いるリーグの誰か（フリー対戦と同じ。制覇後は全員から）
 */
import type { Build } from '@toybot/types';
import { LEAGUES, NPCS } from '@toybot/data';

const npc = (name: string): Build | undefined => NPCS.find((n) => n.name === name);
const builds = (names: readonly string[]): Build[] => names.map(npc).filter((b): b is Build => !!b);

/** 自分のマシン 1 台。ok = 試合に出せる（今の持ち物で組めて、重量と出力が足りている） */
export interface OwnPick {
  build: Build;
  ok: boolean;
}
/** 選んだ顔ぶれ（保存する物）: 自分の 2 台の名前 */
export interface TeamPref {
  me: string | null;
  mate: string | null;
}
/** 自分のチームの 2 台（own の番号）。me = 自分で動かせる 1 台、mate = 相棒 */
export interface Lineup {
  me: number;
  mate: number;
}
/** チーム戦に要るマシンの数 */
export const TEAM_NEED = 2;

/** 保存から読んだ物を確かめる（読めなければ、何も選んでいない形） */
export function sanitizePref(x: unknown): TeamPref {
  const p = (x ?? {}) as Partial<TeamPref>;
  const name = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return { me: name(p.me), mate: name(p.mate) };
}

/** 出せるマシンが 2 台そろっているか（チーム戦を遊べるか） */
export const canTeam = (own: readonly OwnPick[]): boolean => own.filter((o) => o.ok).length >= TEAM_NEED;

/**
 * 自分のチームの 2 台を決める。own = 自分のマシン（ガレージに並ぶ順）、cur = 今のマシンの番号。
 * 選んだマシンが無い・出せないときは、今のマシンと、ほかの出せる 1 台。出せるマシンが 2 台そろわなければ null
 */
export function lineup(own: readonly OwnPick[], cur: number, pref: TeamPref): Lineup | null {
  if (!canTeam(own)) return null;
  const at = (name: string | null) => (name ? own.findIndex((o) => o.ok && o.build.name === name) : -1);
  let me = at(pref.me);
  if (me < 0) me = own[cur]?.ok ? cur : own.findIndex((o) => o.ok);
  let mate = at(pref.mate);
  if (mate < 0 || mate === me) mate = own.findIndex((o, i) => o.ok && i !== me);
  return { me, mate };
}

/**
 * 「あなた」か「相棒」に、自分のマシン i を選んだ後の顔ぶれ。
 * もう片方にいるマシンを選んだら、2 台を入れ替える（同じマシンを 2 台は出せない）
 */
export function pickOwn(own: readonly OwnPick[], now: Lineup, slot: 'me' | 'mate', i: number): TeamPref {
  const name = (k: number) => own[k]?.build.name ?? null;
  const other = slot === 'me' ? now.mate : now.me,
    // 入れ替え: 選ばれた側にいたマシンが、もう片方へ移る
    rest = i === other ? (slot === 'me' ? now.me : now.mate) : other;
  return slot === 'me' ? { me: name(i), mate: name(rest) } : { me: name(rest), mate: name(i) };
}

/** 相手の 2 台。r = 0〜1 の乱数 */
export function pickFoes(league: number, r: () => number): [Build, Build] {
  const lg = LEAGUES[league];
  let pool = lg ? builds(lg.npcs) : [...NPCS];
  if (pool.length < 2) pool = [...NPCS];
  const a = pool[Math.floor(r() * pool.length)];
  const rest = pool.filter((b) => b.name !== a.name);
  return [a, rest[Math.floor(r() * rest.length)]];
}
