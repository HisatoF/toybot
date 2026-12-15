import type { Camera } from 'three';
import type { Build, FrameRecord } from '@toybot/types';
import type { MachineSnapshot } from '@toybot/record';
import type { Effects } from './fx';
import type { ArmTrack } from './melee-track';
import type { VisibleShot } from './shots';
import type { VehicleRig } from './vehicle';

/** 演出（fx-director・fx-quirks）が読む出来事の項目。記録の BattleEvent のうち、絵に使う物だけ */
export type FxEvent = {
  f: number;
  from?: number;
  /** チーム戦だけ: 当たった相手の番号（team.ts の hitOf で読む） */
  to?: number;
  fire?: boolean;
  hit?: boolean;
  beam?: boolean;
  boom?: boolean;
  /** nx, ny は止まった弾では接触面の法線、跳弾や射程切れでは進行方向。 */
  blockedAt?: 'obstacle' | 'wall';
  bounceAt?: boolean;
  expired?: boolean;
  shape?: string;
  size?: number;
  nx?: number;
  ny?: number;
  read?: boolean;
  /** 読み勝ちで武器の待ちが消えた（撃ち返しの合図、rules.counter） */
  counter?: boolean;
  launch?: boolean;
  /** 癖パーツ（fx-quirks.ts） */
  blink?: boolean;
  swap?: boolean;
  hack?: boolean;
  finish?: boolean;
  /** クリティカル（装甲を抜いた深い当たり）・特殊チップが効き始めた（quiet = 合図なしの付き直し、sub = 副）・効き終わった */
  crit?: boolean;
  /** 読み勝ちからのクリティカル・装甲が大きく弾いた命中 */
  rd?: boolean;
  ar?: boolean;
  /** 横（1）・背後（2）から入った当たり（ADR-169） */
  fc?: 1 | 2;
  special?: string;
  quiet?: boolean;
  sub?: boolean;
  spEnd?: string;
  /** 壊れる障害物が壊れた（障害物の番号。ADR-181） */
  brk?: number;
  /** 場外に落ちた（from が落ちた側） */
  out?: boolean;
  dmg?: number;
  g?: boolean;
  kind?: string;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  tx: number;
  ty: number;
  rad: number;
};

/** 読み（盾で受けた・読み勝ち）の紫と、クリティカル（装甲を抜いた深い当たり）の朱 */
export const READ = '#9B8CFF',
  CRIT = '#FF8A5C';

/** 演出に渡すもの（view.ts が持っている再生の状態） */
export interface FxScene {
  fx: Effects;
  frames: FrameRecord[];
  /** 今のフレームで見える弾。弾の形・綱と同じ位置から尾を引く */
  shots: readonly VisibleShot[];
  /** マシンの番号の順（1 対 1 は 2 台、チーム戦は 4 台） */
  builds: Build[];
  win: number;
  rigs: VehicleRig[];
  /** 各フレームの向き（エンジンの角度） */
  head: number[][];
  /** f フレーム目の出来事 */
  evAt: FxEvent[][];
  /** 近接の武器の振りの並びと、いまの姿（melee-track.ts。動きのある近接でないマシンは null） */
  arms: (ArmTrack | null)[];
  snaps: MachineSnapshot[];
  /** 全フレームの車体の記録（読み済み。snapAt[陣営][フレーム]）。毎フレーム読み直さない */
  snapAt: MachineSnapshot[][];
  /** チーム戦で、マシンが倒れたフレーム（まだなら Infinity。1 対 1 はいつも Infinity）と、場外に落ちたフレーム（なければ -1） */
  down: number[];
  fell: number[];
  i: number;
  pos: number;
  post: number;
  /** 再生の時刻（秒）。ゆらぎや点滅に使う */
  t: number;
  camera: Camera;
}

/** 演出が返すもの: 画面の揺れと、観客の盛り上がり（どちらも 0〜1） */
export interface FxOut {
  shake: number;
  cheer: number;
}
