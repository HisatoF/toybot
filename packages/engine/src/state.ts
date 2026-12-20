import type { ActionKey, BattleEvent, Build, FrameRecord, Obstacle, Role, StageKey, Winner } from '@toybot/types';
import type { BurnSpec, ClusterSpec, Quirk, StopTally, TechSpec } from '@toybot/types';
import type { Contribution } from './contribution';
import type { MachineStats, ResolvedPart } from './stats';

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
  /** 自分の攻撃が止められた内訳（振り返り用、ADR-237）。結果には効かない。何も撃っていなければない */
  stop?: StopTally;
  /** 記録を取る 1 対 1 のみ。記録のフレーム・出来事には入れない。 */
  contribution?: Contribution;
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
  /** 回避開始時の位置。動いて弾道や爆発範囲から抜けたときの判定に使う。 */
  dodgeX?: number;
  dodgeY?: number;
  evAtk: number;
  evGuard: number;
  evPulled: number;
  pullT: number;
  pullV: number;
  pullBy: number;
  slowT: number;
  /** ぬかるみの中にいる間の速さの倍率（ADR-224。外にいる間は無い） */
  mudK?: number;
  /** にらみ札で、次の溜めにのせる秒数（ADR-222。当てられたら入り、次の溜めで使い切る） */
  glare?: number;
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
  /** 外からの押し（引き寄せ・磁石など）。毎フレーム足し直す */
  px: number;
  py: number;
  /** 壁ばさみ（ADR-171）: 挟まれ続けている秒数（tick ごとに傷が入る）。挟まれていなければ 0 */
  pinT?: number;
  /** 砲の向き（ラジアン、atan2(dy, dx)）。rules.facing があるときだけ持つ（ADR-169） */
  face?: number;
  /** 車体の向き（ラジアン、atan2(dy, dx)）。rules.drive があるときだけ持つ（ADR-205） */
  head?: number;
  /** 背負い物（サブ武器）の回転台の向き。rules.body.subTurret があるときだけ持つ（ADR-229） */
  sface?: number;
  /** 車体の後ろへ行きたい向きが続いている秒数（バックの長さ）と、車体を回し始めたときの回る向き */
  backT?: number;
  backSide?: number;
  /** ノックバックの滑り。位置を飛ばさず、この速さで押されて減っていく（ADR-115） */
  kbx: number;
  kby: number;
  /** 回り込みの向きを壁・障害物で変えたあとの待ち（ADR-115） */
  turnCd: number;
  /** 「敵が射程外」「敵が近い」の今の判定（境目の遊び幅つき。ADR-142） */
  farOn?: boolean;
  nearOn?: boolean;
  aimShot: boolean;
  aimX: number;
  aimY: number;
  pendingShot: string | null;
  burstT: number;
  burstLeft: number;
  /** ハッキングで一番上のチップが止まっている残り秒数（癖パーツ） */
  hackT?: number;
  /** 燃える地面の傷を、次に受けられるフレームの番号（ADR-208） */
  burnAt?: number;
  /** 追加オプションの癖と、その「直後」条件の時刻（癖がないときは未定義、ADR-120） */
  q?: Quirk[];
  evHurt?: number;
  /** サイズの技チップ（ADR-216）: 技の中身、出ている残り秒、次に出せるまでの秒、受けた傷の種類ごとの合計（適応） */
  tech?: TechSpec & { key: string };
  techT?: number;
  techCd?: number;
  recv?: Record<string, number>;
  /** クイックドリフトの終わりに砲を向ける向き */
  techTo?: number;
  evGuarded?: number;
  /** 特殊チップ（付けていなければ未定義）と、そのきっかけの時刻・効いているか */
  sp?: { key: string; q: Quirk; sub?: { key: string; q: Quirk } };
  /** 耐久が初めて3割以下・半分以下になった時刻 */
  evLow?: number;
  evHalf?: number;
  /** 特殊チップの主（0）と副（1）の状態: 効いているか・回復をもう使ったか・合図を最後に出した時刻 */
  spSt?: { on?: boolean; healed?: boolean; evT?: number }[];
  /** いちばん新しい読み勝ちの時刻と、数え終えた読み勝ちの数 */
  evRead?: number;
  readsSeen?: number;
  /** 踏み込みが終わった時刻（その直後の一撃も読める攻撃に数える。rules.readThreat、ADR-172） */
  lungeEnd?: number;
  /** いっきうちランス（ADR-281）: 踏み込みを始めた所。助走の長さを数える */
  runX?: number;
  runY?: number;
  /** ほうきぼしロケット（ADR-282）: 噴射の残り秒数、最後に火を置いた所、もう 1 つ目の火を置いたか */
  jetT?: number;
  jetX?: number;
  jetY?: number;
  /** 試作の sim が参照しているが、どこでも設定されない（常に未定義） */
  dead?: boolean;
  /** 場外に落ちた（その試合は負け） */
  out?: boolean;
  /** チーム戦で、いま狙っている相手の番号（team.ts。1 対 1 では使わない） */
  tg?: number;
  /** チーム向けの距離の条件が成り立っているか（遊び幅のために覚える。team.ts の teamCond） */
  mfarOn?: boolean;
  enear2On?: boolean;
  /** サブ武器を、作戦のチップ（行動 sub）が選ばれたときだけ撃つ（そのチップを持つ構成）。無ければ射程に入ると自動で撃つ */
  subHold?: boolean;
  /** このフレームのサブの指示。発射・見送りのどちらも選べないときは未定義 */
  subOrder?: 'fire' | 'wait';
  /** ため撃ちのたまり具合（0〜rules.subCharge.max。撃つと 0 に戻る） */
  subCharge?: number;
  /** 押す技で押されている間（この時刻まで）。この間だけ、押しが端を越える */
  shoveT?: number;
  /** 射程外になった時刻（条件「敵に届かない時間が続く」、ADR-187）。射程の内にいる間は未定義 */
  farSince?: number;
  // 動きを落ち着かせる（rules.motion.steady、ADR-188）
  /** 砲の向きを見て回る向きを変えたあとの待ち（秒） */
  sideT?: number;
  /** 今の移動のチップを選んでからの秒 */
  mvT?: number;
  /** 固定物のそばで進めないときだけ、抜け出すまでの短い進路を持つ。 */
  escape?: {
    since: number;
    move: ActionKey;
    target: number;
    exit?: { x: number; y: number; dx: number; dy: number; length: number };
  };
  /** 条件「壁際」「押している」「押されている」の今の成り立ち（遊び幅つき） */
  wallOn?: boolean;
  aheadOn?: boolean;
  behindOn?: boolean;
  /** 壁沿いに逃げている向き（x の壁に沿うときの y の向き・y の壁に沿うときの x の向き。離れたら忘れる） */
  slideY?: number;
  slideX?: number;
  /** 経路探索の今の通り道の点と、それを決めたフレーム（nav.ts、ADR-241） */
  nav?: { f: number; x: number; y: number };
}

/** 最初の使用直前に決まる値だけは、組み立て時には未定義のままにする。 */
type Late = 'windStart' | 'jx' | 'jy' | 'jv' | 'px' | 'py' | 'aimX' | 'aimY' | 'pendingShot' | 'burstT' | 'burstLeft';
export type InitialMachine = Omit<Machine, Late> & Partial<Pick<Machine, Late>>;

/** 場に置かれるものの共通部分。o は持ち主（0 = 先手、1 = 後手） */
interface Placed {
  x: number;
  y: number;
  o: number;
}

/** 飛んでいる弾（クラスターの子弾・はね返しの弾を含む） */
export interface Shot extends Placed {
  vx: number;
  vy: number;
  dmg: number;
  /** 何から出た弾か（main・missile・net・turret・finish・reflect など） */
  kind: string;
  size: number;
  shape: string;
  splash: number;
  home: number;
  /** 飛んだ距離と最大距離 */
  dist: number;
  max: number;
  /** 溜めのある攻撃の弾（避けると読み勝ち） */
  tele: boolean;
  dodged: boolean;
  /** ジャスト回避した機体のビット集合。貫通弾の命中履歴 hitOn とは別に保持する。 */
  avoided?: number;
  slow: number;
  pull?: number;
  bounce?: number;
  aa?: boolean;
  cluster?: ClusterSpec | null;
  /** 癖パーツ：当たると位置の入れ替え／チップを止める秒数 */
  swap?: boolean;
  hack?: number;
  /** 山なりの弾（物陰越しの締め）。障害物を越える */
  lob?: boolean;
  /** クラスターが割れる距離 */
  split?: number;
  /** 当てた相手を押す距離（はじき弾）。無ければ傷の大きさで決まる */
  kb?: number;
  /** 爆発した所を燃やす（ADR-208） */
  burn?: BurnSpec;
  /** 回避の無敵の間も当たる霧（もくもくスプレー、ADR-218） */
  mist?: boolean;
  /** ふたごニードル（ADR-282）: 置き物に止められず、当たった相手も突き抜ける針。hitOn = もう当たった相手の番号 */
  thread?: boolean;
  hitOn?: number[];
  /** にらみ札（ADR-222）: 当てた相手の次の溜めがのびる秒数 */
  glare?: number;
}

/** 燃える地面（ADR-208）。via = どの枠の武装が付けた火か（振り返りの集計に使う） */
export interface Fire extends Placed {
  life: number;
  rad: number;
  dmg: number;
  via: 'main' | 'sub' | 'device' | 'legs';
}

export interface Mine extends Placed {
  /** 起動までの残り秒数 */
  arm: number;
}

export interface Chaff extends Placed {
  life: number;
  rad: number;
}

/** ぬかるみ（ADR-218・224）: 中にいる間の速さの倍率を大きさごとに持つ */
export interface Mud extends Chaff {
  sink: Record<'S' | 'M' | 'L', number>;
}

export interface Magnet extends Placed {
  life: number;
  dv: ResolvedPart;
}

/** おとり人形：置いている間、相手の狙いがこちらへ向く */
export interface Decoy extends Placed {
  life: number;
}

export interface Turret extends Placed {
  life: number;
  cd: number;
  dv: ResolvedPart;
  /** 砲の向き（rules.body.turretTurn があるときだけ。ADR-229） */
  face?: number;
}

/** 時間差で落ちる・爆発するもの（ボム・上空攻撃） */
export interface Bomb extends Placed {
  /** 爆発までの残り秒数 */
  t: number;
  sb: ResolvedPart;
  /** 相手を追いかける残り秒数 */
  follow: number;
  /** ため撃ちの倍率（無ければ 1） */
  k?: number;
  /** 主武器の山なりの弾（ADR-208）。主武器の傷に数える（傷の種類は mortar） */
  main?: boolean;
  /** 投げた所と、落ちるまでの秒数（山なりに飛ぶ姿を描くときだけ入れる） */
  sx?: number;
  sy?: number;
  t0?: number;
  /** クラスター爆弾がばらまいた子爆弾（ADR-209）。描き分けにだけ使う */
  child?: boolean;
}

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

/** 壊れる障害物 1 つ（ADR-181）。i = ステージの障害物の番号、o = ctx.obs の中の同じ入れ物、hp = 残りの耐久、max = 最初の耐久 */
export interface Breakable {
  i: number;
  o: Obstacle;
  hp: number;
  max: number;
}

/** 衝撃で動く障害物 1 つ。i = ステージの障害物の番号、o = ctx.obs の中の同じ入れ物、mass = 重さ（大きいほど動きにくい） */
export interface Loose {
  i: number;
  o: Obstacle;
  vx: number;
  vy: number;
  mass: number;
}
