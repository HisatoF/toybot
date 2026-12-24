/**
 * 作戦タブが覚えておく物（画面を描き直しても、ガレージを出入りしても残す）。
 * - 自分で組んだ作戦: 見本などに入れ替える前の、自分で組んだチップ一式（新しい順に 3 つまで）。押せば戻せる。
 *   手元に保存する（保存できなくても動く）
 * - 札への案内: 結果の札の振り返りで押したチップ。作戦タブを開いて、その札を少しの間だけ光らせる
 */
import type { Build, ChipSet, GameData, Role } from '@toybot/types';
import { ROLES } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { presetOf } from './preset-of';

const KEY = 'toybot.tactics.own.v1';

/** 読み込んだ物がチップ一式の形で、今のデータにある条件・行動だけなら、その写しを返す（違えば null） */
export function cleanChips(D: GameData, x: unknown): ChipSet | null {
  if (!x || typeof x !== 'object') return null;
  const out: ChipSet = { mv: [], at: [], df: [] };
  for (const r of ROLES) {
    const list = (x as Record<string, unknown>)[r];
    if (!Array.isArray(list)) return null;
    for (const c of list as { if?: unknown; do?: unknown }[]) {
      if (typeof c?.if !== 'string' || typeof c?.do !== 'string') return null;
      if (!D.conditions[c.if] || D.actions[c.do]?.role !== r) return null;
      out[r].push({ if: c.if, do: c.do });
    }
  }
  return ROLES.reduce((n, r) => n + out[r].length, 0) <= D.rules.maxChips ? out : null;
}

/** 取っておく数。見本を手直ししただけの物で、前に組んだ作戦を押し出さないようにする */
const OWN_MAX = 3;
let own: ChipSet[] | undefined;
const same = (a: ChipSet, b: ChipSet) =>
  ROLES.every((r) => JSON.stringify(a[r].map((c) => [c.if, c.do])) === JSON.stringify(b[r].map((c) => [c.if, c.do])));

/** 取っておいた「自分で組んだ作戦」（新しい順。今の作戦 now は除く）。前の版の 1 つだけの保存も読む */
export function ownChips(D: GameData, now?: ChipSet): readonly ChipSet[] {
  if (!own) {
    try {
      const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      own = (Array.isArray(x) ? x : [x]).map((c) => cleanChips(D, c)).filter((c) => c !== null);
    } catch {
      own = [];
    }
  }
  return now ? own.filter((c) => !same(c, now)) : own;
}

/** 自分で組んだ作戦を取っておく（見本や直し方に入れ替える直前に呼ぶ）。見本そのままなら何もしない */
export function keepOwnChips(c: ChipSet): void {
  if (presetOf(c)) return;
  own = [{ mv: [...c.mv], at: [...c.at], df: [...c.df] }, ...ownChips(GAME_DATA, c)].slice(0, OWN_MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(own));
  } catch {
    /* 保存できなくても遊べる */
  }
}

/** 光らせておく長さ（ミリ秒）。画面は続けて何度か描き直されるので、その間は同じ札を指し続ける */
const SPOT_MS = 4000;
interface Spot {
  role: Role;
  n: number;
  step: 'tab' | 'focus' | 'shown';
  until: number;
  build?: Build;
}
let spot: Spot | null = null;

/** 結果の札の振り返りで、チップを押したとき（このあとガレージへ移る） */
export function spotChip(role: Role, n: number): void {
  spot = { role, n, step: 'tab', until: 0 };
}

/** 作戦タブへ切り替える合図（1 回だけ true） */
export function takeSpotTab(): boolean {
  if (spot?.step !== 'tab') return false;
  spot.step = 'focus';
  return true;
}

/** 作戦タブが開いてから案内を始める。機体を替えたときは同じ番号の別の札を指さない。 */
export function spotNow(now: number, build: Build): Readonly<Spot> | null {
  if (!spot || spot.step === 'tab') return null;
  if (!spot.build) {
    spot.build = build;
    spot.until = now + SPOT_MS;
  }
  if (spot.build !== build || !build.chips[spot.role][spot.n] || now >= spot.until) spot = null;
  return spot;
}

/** 実際に画面に残った札だけが1度だけ焦点を取る。描き直すたびに選び窓から焦点を奪わない。 */
export function takeSpotFocus(target: Readonly<Spot>): boolean {
  if (spot !== target || spot.step !== 'focus') return false;
  spot.step = 'shown';
  return true;
}

/** 案内を終える（チップを直した・ほかの見出しへ移った・ガレージを出た） */
export function clearSpot(): void {
  spot = null;
}
