import type {
  ActionDef,
  ActionKey,
  BattleEvent,
  Belt,
  CounterRule,
  PaceRule,
  SituRule,
  FrameRecord,
  Rules,
  Obstacle,
  Role,
} from '@toybot/types';
import type { Bomb, Breakable, Chaff, Decoy, Fire, Loose, Machine, Magnet, Mine, Mud, Shot, Turret } from './state';

/**
 * 1試合の計算中に共有する状態。sim がフレームごとに各フェーズへ渡す。
 * 試作では sim の中のクロージャ変数だったもの。
 */
export interface World {
  /** マシン（0 = 先手、1 = 後手。チーム戦は 2 = 先手の相棒、3 = 後手の相棒。番号の偶数が A チーム、奇数が B チーム） */
  M: Machine[];
  /** チーム戦か（マシンが 3 台以上）と、マシンの番号ごとの相手チームのマシン（team.ts、ADR-196） */
  team: boolean;
  /** ローカル自動 1 対 1 だけ。A が作戦を選び終え、まだ行動を反映していない時点で観察する。 */
  onChipDecision?: (distance: number, state: 'busy' | 'held' | 'free') => void;
  foes: Machine[][];
  /** 手で動かす向き（このフレームのぶん。マシンの番号で引く。なければ作戦どおり動く） */
  manual?: readonly (readonly [number, number] | null | undefined)[];
  /** シード付き乱数。対戦計算で使ってよい乱数はこれだけ */
  r: () => number;
  obs: Obstacle[];
  /**
   * 攻撃の判断で射線をふさぐ障害物（ADR-181）。obs のうち、衝撃で動く物（loose）と壊れる物（brk）を除いた物。中身は obs と同じ入れ物。
   * hisato:「破壊や動かしたりできない障害物は変わらずだが、そうでない障害物が対象との間にある場合は、ないものとして攻撃を行う」
   * 撃つか・回り込むか・山なりにするかの判断だけがこれを読む。弾が実際に当たるのは今までどおり obs（当たった動く物は押される）
   */
  solid: Obstacle[];
  /** 壊れる障害物（props の hp が付いた物。breakable.ts、ADR-181）。壊れる物がなければ空。壊れても残る（hp = 0） */
  brk: Breakable[];
  /** 衝撃で動く障害物（props の mass が付いた物。loose.ts）と、その動き方（rules.loose）。動く物がなければ空 */
  loose: Loose[];
  looseRule: { friction: number; push: number; blast: number; shot: number; max: number } | null;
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
  motion: Rules['motion'];
  /** 弾の先読みの度合い（rules.lead） */
  lead: number;
  /** 回避の無敵でもかわせない弾（rules.dodgeThrough、ADR-143） */
  dodgeThrough: { net: boolean; hack: boolean; splash: boolean };
  /** 燃える地面の決まり（rules.burn、ADR-208） */
  burn: { every: number; margin: number };
  /** 鈍っている間は回避を出せない（rules.slowNoDodge、ADR-143） */
  slowNoDodge: boolean;
  /** 読みの時機（rules.readThreat、ADR-172） */
  readThreat: { dodgeAt: number };
  /** 光線の狙いが止まる、発射の何秒前か（rules.beamLock）。それまでは狙いが相手を追う */
  beamLock: number;
  /** 読み勝ちの後の反撃の隙（rules.counter） */
  counter: CounterRule;
  /** 動きの緩急（rules.pace、ADR-175） */
  pace: PaceRule;
  /** 試合の流れを読む条件の線（rules.situ に既定の値を重ねたもの、ADR-187） */
  situ: SituRule;
  /** 待ち続けられない決まり（rules.stall、ADR-242）と、最後にどれかのマシンへ傷が入った時刻。無しなら今までどおり */
  stall: import('@toybot/types').StallRule | null;
  hurtAt: number;
  /** チーム向けの条件と狙いの線（rules.team に既定の値を重ねたもの、ADR-201） */
  teamRule: import('@toybot/types').TeamRule;
  /** 跳び込み・物陰越しの締め（rules.leap・rules.lob、ADR-144） */
  leap: { mul: number; cd: number };
  lob: { spd: number };
  /** クリティカル（rules.crit）。無しなら出ない */
  crit: { chance: number; mul: number; kinds: string[]; read?: number } | null;
  /** ため撃ち（rules.subCharge） */
  subCharge: { perSec: number; max: number };
  /** 装甲で引いても通る割合（rules.armorMin） */
  armorMin: number;
  /** 場外のあるステージの「ふち」の幅（stage.fall。0 = 場外なし）。マシンは自分からはふちに入らない */
  fall: number;
  /** 終盤に場が縮む規則（ステージの shrink、ADR-167）と、今の柵の寄り（端からの幅。縮む前は 0） */
  shrink: import('@toybot/types').ShrinkRule | null;
  edge: number;
  /** 向きと背後（rules.facing、ADR-169）。無しなら向きはない */
  facing: import('@toybot/types').FacingRule | null;
  /** 物としての本来の動き（ADR-229） */
  body: NonNullable<import('@toybot/types').GameData['rules']['body']> | null;
  /** 車体の向きとバック（rules.drive、ADR-205）。無しなら車体の向きはない */
  drive: import('@toybot/types').DriveRule | null;
  /** 押し込みと壁ばさみ（rules.push、ADR-171）。無しなら重なりは半分ずつ解く */
  push: import('@toybot/types').PushRule | null;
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
  /** ぬかるみ（ぬかるみパッド、ADR-218）。形はチャフと同じ */
  muds: Mud[];
  decoys: Decoy[];
  /** 燃えている地面（ADR-208） */
  fires: Fire[];
}
