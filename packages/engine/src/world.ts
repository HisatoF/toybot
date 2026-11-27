import type { ActionDef, ActionKey, BattleEvent, Belt, FrameRecord, MotionRules, Obstacle, Role } from '@toybot/types';
import type { Bomb, Chaff, Decoy, Machine, Magnet, Mine, Shot, Turret } from './state';

/**
 * 1試合の計算中に共有する状態。sim がフレームごとに各フェーズへ渡す。
 * 試作では sim の中のクロージャ変数だったもの。
 */
export interface World {
  /** 2台のマシン（0 = 先手、1 = 後手） */
  M: Machine[];
  /** シード付き乱数。対戦計算で使ってよい乱数はこれだけ */
  r: () => number;
  obs: Obstacle[];
  /** ベルトコンベア（ないステージは空） */
  belts: Belt[];
  /** 1フレームの秒数 */
  dt: number;
  /** 経過秒数とフレーム番号 */
  t: number;
  fi: number;
  /** 記録を取るか。取るときは F（フレーム）と E（出来事）に足していく */
  rec: boolean;
  F: FrameRecord[];
  E: BattleEvent[];
  acts: Record<ActionKey, ActionDef>;
  justWindow: number;
  guardMax: number;
  /** 動き方の数値（慣性・遊び幅・切り返し・ノックバックの滑り） */
  motion: MotionRules;
  /** 弾の先読みの度合い（rules.lead） */
  lead: number;
  /** 回避の無敵でもかわせない弾（rules.dodgeThrough、ADR-143） */
  dodgeThrough: { net: boolean; hack: boolean; splash: boolean };
  /** 鈍っている間は回避を出せない（rules.slowNoDodge、ADR-143） */
  slowNoDodge: boolean;
  /** 跳び込み・物陰越しの締め（rules.leap・rules.lob、ADR-144） */
  leap: { mul: number; cd: number } | null;
  lob: { spd: number } | null;
  /** クリティカル（rules.crit）。無しなら出ない */
  crit: { chance: number; mul: number; kinds: string[]; read?: number } | null;
  /** 後半の出来事「ぜんまいの鍵」（rules.key）と、鍵の場所・状態（on = 場に落ちている、done = もう拾われた） */
  key: { at: number; heal: number } | null;
  item: { x: number; y: number; on: boolean; done: boolean };
  /** ため撃ち（rules.subCharge）。無しなら付かない */
  subCharge: { perSec: number; max: number } | null;
  /** 装甲で引いても通る割合（rules.armorMin） */
  armorMin: number;
  /** 場外のあるステージの「ふち」の幅（stage.fall。0 = 場外なし）。マシンは自分からはふちに入らない */
  fall: number;
  /** 押し出しの道具（rules.ringOut）。無しなら今までどおり */
  ringOut: { throw: { base: number; min: number; max: number; recoil: number } } | null;
  /** ガードレールのある辺（stage.rails）。地上では越えられず、浮いている間だけ越える */
  rails: { left: boolean; right: boolean; top: boolean; bottom: boolean };
  defaultAction: Record<Role, ActionKey | null>;
  mines: Mine[];
  turrets: Turret[];
  bombs: Bomb[];
  shots: Shot[];
  /** はね返しで生まれた弾。弾の更新が終わってから shots に加える */
  extra: Shot[];
  magnets: Magnet[];
  chaffs: Chaff[];
  decoys: Decoy[];
}
