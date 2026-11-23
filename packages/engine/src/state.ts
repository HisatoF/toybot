import type { ActionKey, BattleEvent, Build, FrameRecord, Role, StageKey, Winner } from '@toybot/types';
import type { MachineStats } from './stats';

/**
 * 対戦中のマシン1台の状態（試作の形のまま）。
 * windStart・jx〜jv・px/py・aimX/aimY・pendingShot・burstT/burstLeft は初期値がなく、最初に使う直前に入る。
 */
export interface Machine {
  /** 0 = 先手、1 = 後手 */
  i: number;
  b: Build;
  s: MachineStats;
  hp: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 主武器・副武器の再使用待ち */
  cd: number;
  scd: number;
  /** 今の行動と、それを選んだチップの番号（-1 は既定の行動） */
  act: Record<Role, ActionKey | null>;
  rule: Record<Role, number>;
  /** チップごとの発動回数 */
  fired: Record<Role, number[]>;
  /** 行動ごとの時間 */
  tally: Record<string, number>;
  dir: number;
  dirT: number;
  uses: number;
  dealt: number;
  taken: number;
  blocked: number;
  shots: number;
  hits: number;
  reads: number;
  guard: boolean;
  guardT: number;
  guardCd: number;
  dodgeT: number;
  dodgeCd: number;
  dx: number;
  dy: number;
  lungeT: number;
  lungeCd: number;
  placeCd: number;
  windT: number;
  windAct: string | null;
  windStart: number;
  focusT: number;
  focusCd: number;
  focusRec: number;
  /** 直前の出来事の時刻（「直後」条件で使う） */
  evDodge: number;
  evAtk: number;
  evGuard: number;
  evPulled: number;
  pullT: number;
  pullV: number;
  pullBy: number;
  slowT: number;
  chainN: number;
  maxChain?: number;
  lastHit: number;
  /** 高さ：空中にいる残り時間と、打ち上げられたか */
  airT: number;
  airMax: number;
  launched: boolean;
  jumpCd: number;
  jx: number;
  jy: number;
  jv: number;
  /** 引き寄せ・押し出しの前の位置 */
  px: number;
  py: number;
  aimShot: boolean;
  aimX: number;
  aimY: number;
  pendingShot: string | null;
  burstT: number;
  burstLeft: number;
  /** 試作の sim が参照しているが、どこでも設定されない（常に未定義） */
  dead?: boolean;
}

/**
 * 弾・地雷・タレット・ボムなど、場に置かれるもの。
 * 移植の第一段では試作の形のまま緩い型にしている。種類ごとの型に分けるのは次の段。
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WorldObject = Record<string, any>;

export interface BattleResult {
  win: Winner;
  /** 試合時間（秒、最長60） */
  t: number;
  M: Machine[];
  /** 記録あり（rec=true）のときだけ中身が入る */
  F: FrameRecord[];
  E: BattleEvent[];
  ko: boolean;
  stage: StageKey;
}
