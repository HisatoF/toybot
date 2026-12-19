/**
 * @toybot/types — 構成・パーツ・チップ・対戦記録の型だけを置く。
 * ほかのどのパッケージにも依存しない（依存の向きは技術整理文書「コンポーネントの分け方」）。
 *
 * フィールド名は試作（proto/v013.html）のデータに合わせた短い名前のまま。
 * 本番での名前の整理は、エンジンが試作と同じ結果を返すことを確かめた後に行う。
 */

import type { Quirk, QuirkCombo, QuirkKey, Special, SpecialKey } from './quirk';
import type { Stage, StageProp } from './stage';

/** マシンの大きさ。S=バギー / M=装甲車 / L=重機（ADR-057） */
export type FrameSize = 'S' | 'M' | 'L';

/** パーツの差し込み口 */
export type Slot = 'main' | 'sub' | 'device' | 'legs' | 'defense';
export const SLOTS: readonly Slot[] = ['main', 'sub', 'device', 'legs', 'defense'];
/** チップの役割。移動・攻撃・防御（ADR-048） */
export type Role = 'mv' | 'at' | 'df';
export const ROLES: readonly Role[] = ['mv', 'at', 'df'];
export type StageKey = string;
export type PartKey = string;
export type ConditionKey = string;
export type { ShrinkRule } from './shrink';
export type { StarRule, StarTask, StarBonus } from './stars';
import type { StarRule, StarBonus } from './stars';
export type { CraftCost, CraftRule } from './craft';
import type { CraftRule } from './craft';
import type { FacingRule } from './facing';
export type { FacingRule } from './facing';
import type { PushRule } from './push';
export type { PushRule } from './push';
export type { CounterRule } from './counter';
export type { PaceRule } from './pace';
export type { DriveRule } from './drive';
import type { BurnRule, BurnSpec } from './burn';
import type { KaiPartFields } from './kai';
import type { OneoffPartFields } from './oneoff';
import type { PredictRule } from './predict';
import type { RankSeasonRule } from './rank-season';
export type { RankSeasonRule } from './rank-season';
export type { PredictRule, PredictTitle } from './predict';
export type { KaiPartFields } from './kai';
export type { OneoffPartFields } from './oneoff';
export type { BurnRule, BurnSpec } from './burn';
import type { BombletSpec } from './bomblets';
export type { BombletSpec } from './bomblets';
export type { Trait } from './trait';
export { SITU_DEFAULT, type SituRule } from './situ';
export type { StallRule } from './stall';
import type { AimChip } from './team';
export { AIM_KEYS, AIM_MAX, TEAM_DEFAULT, type AimChip, type AimKey, type TeamRule } from './team';
export type ActionKey = string;

/** 着地の衝撃波を伴うジャンプ */
export interface JumpSpec {
  wind: number;
  air: number;
  rad: number;
  kb: number;
  dmg: number;
  cd: number;
  dist: number;
}

export interface Frame {
  name: string;
  trait: string;
  jump: JumpSpec;
  hp: number;
  spd: number;
  /** 重量の上限 */
  wcap: number;
  /** 出力の上限 */
  ocap: number;
  /** 体の半径 */
  r: number;
  hitMod: number;
  /**
   * 装甲: 1発ごとに、受ける傷から引く固定値（無しは 0）。大きさの差は耐久の多さより装甲の厚さで付ける。
   * 小さい連射は弾かれ、重い一撃は通る。引いても元の傷の rules.armorMin 倍は通る。クリティカル（rules.crit）は装甲を無視する。
   * hisato:「マシンサイズごとの特徴は、HPの多さではなくて装甲の厚さ(ダメージ減衰)を強めるとか」「装甲は固定値にしてはどうか？」
   */
  armor?: number;
  /** 向き直る速さ（度/秒）。rules.facing があるときだけ使う（ADR-169） */
  turn?: number;
}

/** 大きさごとの武装の倍率 */
export interface SizeScale {
  size: number;
  dmg: number;
  spd: number;
  splash: number;
  cd: number;
}

export interface ClusterSpec {
  n: number;
  spd: number;
  size: number;
  splash: number;
  life: number;
}

/** 弾の性質 */
export interface ShotSpec {
  spd: number;
  n?: number;
  spread?: number;
  burst?: number;
  bgap?: number;
  size: number;
  shape: string;
  splash?: number;
  home?: number;
  acc?: number;
  cluster?: ClusterSpec;
  /** 砲口が 2 つの武器（ADR-282）: 2 本を砲の線の左右へ「車体の半径 × pair」ずつ離して平行に撃つ。見た目の砲口（muzzle.z）と同じ割合 */
  pair?: number;
}

/**
 * パーツ1つ。差し込み口ごとに使う項目が違うので、項目はほぼすべて任意。
 * 共通: name / w（重量）/ o（出力）/ fit（相性の良い大きさ）/ bonus（相性ボーナスで上書きする値）
 */
export interface Part extends KaiPartFields, OneoffPartFields {
  name: string;
  w: number;
  o: number;
  d?: string;
  fit?: FrameSize;
  bonus?: Partial<Part>;
  /** 相性ボーナスの説明 */
  bt?: string;
  /** このパーツが足すチップ行動 */
  act?: ActionKey;
  /** 装甲: 大きさの装甲に足す固定値（厚手アーマー） */
  armor?: number;
  sh?: ShotSpec;
  range?: number;
  dmg?: number;
  cd?: number;
  aim?: number;
  /** 撃てる向きの広さ（度、砲の向きからの許容半角。ADR-211）。未指定は rules.facing.arc。近接主武器の未指定はその2倍 */
  arc?: number;
  bounce?: number;
  beam?: boolean;
  melee?: boolean;
  /** 構えて受けても減らない一撃（盾・はねかえし板を貫く。くいうちバンカー） */
  pierce?: boolean;
  launch?: number;
  /** 当てた相手を押す距離（近接の一撃・はじき弾）。傷の大きさで決まる押しの代わりに使う */
  kb?: number;
  lwind?: number;
  spread?: number;
  radius?: number; // ここから sub（主武器に付けると、山なりの砲撃になる。ADR-208）
  /** 山なりの一斉砲撃（主武器、ADR-208）: 1 回に落とす弾の数と、狙った所からの散らばりの半径 */
  salvo?: number;
  scatter?: number;
  /** 着弾した所を燃やす（爆発する弾・爆弾に付ける。ADR-208） */
  burn?: BurnSpec;
  /** 爆発した所から子爆弾をばらまく（クラスター爆弾、ADR-209） */
  bomblets?: BombletSpec;
  delay?: number;
  slow?: number;
  pull?: number;
  aa?: boolean;
  perChain?: number;
  maxChain?: number;
  noAuto?: boolean;
  follow?: number;
  chase?: number; // 張り付き中に相手を追う速さ（ねばねばボム。これより速く走れば振り切れる。ないときは真上に付いて回る）
  sky?: boolean;
  split?: number;
  // device
  max?: number;
  trig?: number;
  dur?: number;
  magnet?: boolean;
  mrad?: number;
  mpull?: number;
  chaff?: boolean;
  crad?: number;
  rate?: number;
  // legs
  mul?: number;
  noKB?: boolean;
  hover?: boolean;
  dodgeCd?: number;
  /** 足回り: 加速・減速の速さの倍率（小さいほど重く滑る、大きいほどきびきび。ADR-115） */
  acc?: number;
  // defense
  guard?: number;
  gcd?: number;
  reflect?: number;
  hp?: number;
  // 癖パーツの仕組み（ADR-108）
  /** 主武器: 撃ち出す向きのずらし（ラジアン）。見えない相手にも曲げて撃てる */
  curve?: number;
  /** 副武器: 当たると自分と相手の位置を入れ替える */
  swap?: boolean;
  /** 副武器: 当たると相手の各役割の一番上のチップを止める秒数 */
  hack?: number;
  /** 装置: おとり人形（置いている間、相手の狙いがそちらへ向く） */
  decoy?: boolean;
  /** 装置: ばね床（踏んだ相手を浮かせる秒数） */
  spring?: number;
  /** 足回り: 回避の代わりに相手の背後へ瞬間移動する */
  blink?: boolean;
}

export type PartTable = Record<Slot, Record<PartKey, Part>>;

/** 車体 = 大きさ＋足回り＋防御の組（ADR-071） */
export interface Chassis {
  name: string;
  frame: FrameSize;
  legs: PartKey;
  defense: PartKey;
  d: string;
}

export interface ConditionDef {
  name: string;
  /** 分類（基本・自分・相手・位置・読む・流れ・チーム）。「チーム」はチーム戦でだけ成り立つ */
  g: string;
  /** 試作の値段（使っていない。店の値段は shop.json） */
  price?: number;
}

export interface ActionDef {
  name: string;
  role: Role;
  need?: string;
  note?: string;
}

/** AIチップ1枚 = 条件×行動（ADR-016、ADR-045〜047） */
export interface Chip {
  if: ConditionKey;
  do: ActionKey;
}

export type ChipSet = Record<Role, Chip[]>;

export interface Paint {
  c1: string;
  c2: string;
  pat: string;
  em: string;
}

/** 見た目の品の手に入れ方（ADR-223・281・283） */
export interface LookItem {
  price?: number;
  points?: number;
  /** 限定の品: ランクマッチの季節をこの順位以内で終えるともらえる（ADR-281） */
  rank?: number;
  /** 限定の品: このリーグ（番号）を勝ち抜くともらえる（ADR-283） */
  reward?: number;
  /** 限定の品: 週の予想でこの称号か、それより上の称号を取ると使える（ADR-283） */
  title?: string;
  /** 色の品だけ: 塗りの色（Paint.c1 と同じ書き方）。描き方は render の METAL_PAINTS */
  color?: string;
}

/** マシンの構成 */
export interface Build {
  name: string;
  frame: FrameSize;
  main: PartKey;
  sub: PartKey;
  device: PartKey;
  legs: PartKey;
  defense: PartKey;
  chips: ChipSet;
  tip?: string;
  paint?: Paint;
  /** パーツに付いた追加オプション（癖）。枠ごとに最大2つ（ADR-119・120）。ないときは今までと同じ結果 */
  opts?: Partial<Record<Slot, QuirkKey[]>>;
  /** 特殊チップ（1枚だけ。specials.json の名前）。ないときは今までと同じ結果 */
  special?: SpecialKey;
  /** 特殊チップの副の効き目（主とは別の specials.json の名前。持っているチップに抽選で付いた物。弱く効く） */
  specialSub?: SpecialKey;
  /** パーツに付いたエンチャント。差し込み口ごとに2〜3枠（ADR-131）。ないときは今までと同じ結果 */
  ench?: Partial<Record<Slot, Ench[]>>;
  /** チーム戦の狙いの札（ADR-201）。上から順に見る。ないとき・1 対 1 では、今までと同じ結果 */
  aims?: AimChip[];
}

/** 能力の強化で伸びる数値（威力・射程・再使用待ちの短さ） */
export type EnchStat = 'dmg' | 'range' | 'cd';
/**
 * エンチャントの枠1つ（ADR-131）。抽選で次のどれかが付く。同じパーツの中で同じ中身は重ならない。
 * stat = 能力の強化（v は伸びる割合。0.1 なら威力×1.1、射程×1.1、再使用待ち÷1.1）
 * quirk = 癖の追加（化ける組の判定にも入る）
 * plus = 付いている癖の強化（効き目の 1 からの差が rules.ench.plus 倍）
 */
export type Ench = { k: 'stat'; stat: EnchStat; v: number } | { k: 'quirk'; q: QuirkKey } | { k: 'plus'; q: QuirkKey };

/** 作戦の見本（ADR-052、どれも最初から選べる ADR-176）。中身は NPC の作戦（from）か、直に書く（chips）のどちらか */
export interface Preset {
  name: string;
  from?: string;
  chips?: ChipSet;
  d: string;
}

/** 一人遊びのリーグ（ADR-096）。相手（npcs は NPC の名前、弱い順）に並び順に挑み、全員に勝つと次のリーグへ昇格する */
export interface League {
  key: string;
  name: string;
  npcs: string[];
  /** 2 なら制覇後の2周目（同じ相手の強化版「改」、ADR-118） */
  lap?: number;
  /**
   * このリーグの試合のステージ（リーグ戦は、リーグごとに決まったステージで戦う。フリー対戦・ランクマッチ・観戦はランダム）。
   * hisato:「リーグに関しては、リーグごとにステージ固定で良いと思う。ランクマッチなどはランダム（または期間指定）」
   */
  stage: StageKey;
  /** 星のリーグ（ADR-217、stars.ts）。なければ前から順の勝ち抜き（ADR-103） */
  stars?: StarRule;
}

/** 店の品物1つ（ADR-097）。league のリーグに上がると店に並ぶ。値段 0 は最初から持っている */
export interface ShopItem {
  price: number;
  league: number;
  /** 癖パーツ（ADR-109）: このリーグを勝ち抜くともらえる。店には並ばない */
  reward?: number;
  /** 予想専用の癖パーツ（ADR-222）: 予想ポイントで交換する。店には並ばない */
  points?: number;
}

/**
 * 店とお金の決まり（ADR-097）。品物の名前は「chassis.<車体>」「main.<主武器>」「sub.<副武器>」「device.<装置>」「cond.<読む条件>」。
 * 賞金は勝ったときだけ、リーグごと（0 から）。league はリーグ戦、free はフリー対戦（ADR-106）。数値は仮で、数値調整でまとめて決める。
 */
export interface Shop {
  startMoney: number;
  /** star = 星のリーグで星 1 つのコイン（ADR-217） */
  prize: { league: number[]; free: number[]; star?: number[] };
  starBonus?: StarBonus;
  /** ランクマッチで勝ってコインがもらえる、1 日の回数（ADR-221。額はフリー対戦と同じ）。なければ 0 */
  rankCoinsPerDay?: number;
  /** 勝敗予想の予想ポイント（ADR-222）: 当てたときの最低 base と最高 max */
  predict?: PredictRule;
  /** ランクマッチの季節と勲章（ADR-221） */
  rankSeason?: RankSeasonRule;
  /**
   * 見た目の品（ADR-222・223・281・283）。「pat.なみ」「em.肉球」「col.gold」の形の名前と、手に入れ方。
   * コインの値段 price か予想ポイント points で買う品と、買えない限定の品（rank: ランクの季節の順位、
   * reward: 勝ち抜いたリーグの番号、title: 予想の称号）がある。ここにない模様・エンブレム・色は最初から使える
   */
  looks?: Record<string, LookItem>;
  items: Record<string, ShopItem>;
  /** エンチャント（ADR-131）。古いデータにはない */
  craft?: CraftRule;
  /** 特殊チップの副を引く値段（コイン。最初の 1 回も引き直しも同じ）。古いデータにはない */
  specialRoll?: number;
}

export interface Rules {
  /** 「直後」の長さ（秒） */
  justWindow: number;
  /** 構えの最長時間（秒） */
  guardMax: number;
  /** チップ枚数の上限（合計） */
  maxChips: number;
  /** どのチップも当てはまらないときの行動 */
  defaultAction: Record<Role, ActionKey | null>;
  /** 賭け試合の胴元の取り分 */
  betTake: number;
  /** 動き方（ADR-115） */
  motion: MotionRules & { steady?: import('./steady').SteadyRule }; // steady = ウロウロを抑える（ADR-188）
  /** 弾を撃つとき、相手の動きをどれだけ先読みして狙うか（0 = 今いる所、1 = 当たる時に居る所） */
  lead?: number;
  /** エンチャント（ADR-131）。plus = 癖の強化の倍率、useOutput なら能力・癖の強化は1枠 o・癖の追加はその癖の出力を使う */
  ench?: { plus: number; o: number; useOutput: boolean };
  /** 出力の超過で 上限÷出力 の倍率がかかる項目（ADR-184）: spd 足の速さ・cd 再使用待ち（伸びる）・dmg 1発の傷 */
  overOut?: { spd: boolean; cd: boolean; dmg: boolean };
  /**
   * 回避ダッシュの無敵でもかわせない弾（ADR-143）。net = 網、hack = ハッキング弾、splash = 爆風（爆発の範囲に入れば当たる）。
   * 網や妨害で回避を読み返す手を作るため。無しなら回避は何でもかわす
   */
  dodgeThrough?: ('net' | 'hack' | 'splash')[];
  /** 燃える地面（ADR-208） */
  burn: BurnRule;
  /** 網やワイヤーで鈍っている間は回避ダッシュを出せない（ADR-143）。無しなら出せる */
  slowNoDodge?: boolean;
  /** 読みの時機（ADR-172）: 「敵が溜め中」を、溜めた攻撃が届き終えるまで成り立たせる。回避は届く dodgeAt 秒前まで待つ */
  readThreat: { dodgeAt: number };
  /** 光線（beam）の狙いが止まる発射の何秒前か。それまで狙いは相手を追い、光線は砲の向きへ出る（ADR-214） */
  beamLock: number;
  /**
   * 跳び込み（ADR-144）：敵が射程外のとき、ジャンプの届く距離を越えていても跳べる。
   * 跳ぶ距離はふだんの mul 倍まで伸び、次に跳べるまでの待ちは cd 倍になる
   */
  leap: { mul: number; cd: number };
  /**
   * 物陰越しの締め（ADR-144）：見通しがないときも締めの一発を山なりに撃てる。山なりの弾は障害物を越えるが、速さは spd 倍に落ちる
   */
  lob: { spd: number };
  /**
   * クリティカル: kinds の命中（自分で撃った・殴った分）は chance の確率で、与える傷が mul 倍になり、相手の装甲を無視する。
   * 構えて受けた分（盾・はねかえし板）は無視しない。置いた物（地雷・砲台）・着地の衝撃・はね返した弾は対象外。無しなら出ない。
   * hisato:「クリティカルも実装したい。(ダメージ1.3倍、ダメージ減衰を無効にするとか)」
   * read = 読み勝ちの見返り: 読み勝ちからこの秒数のあいだ、読み勝った側の命中は必ずクリティカルになる（運ではなく読みで装甲を抜く）。無しなら見返りなし
   */
  crit?: { chance: number; mul: number; kinds: string[]; read?: number };
  /**
   * ため撃ち: サブ武器の使いどころを作戦で決めている構成（行動 sub のチップがある）は、撃てるのに撃たずに待った分だけ、次の一発が強くなる。
   * 1 秒待つごとに傷と押す距離が perSec 増え、max まで（max = 1 なら最大 2 倍）。自動で撃つ構成には付かない（待たないので）。
   * ねらい: 連射して削るか、ためて決めるか、を作戦で選べるようにする（おもちゃのぜんまいを巻いておく感じ）
   */
  subCharge: { perSec: number; max: number };
  specialSub?: number; // 特殊チップの副の効き目の強さ（主に対する割合。0.3 = 30%）。無しなら副は効かない
  armorMin?: number; // 装甲で引いても元の傷のこの割合は必ず通る（小さい弾が効かなくなるのを防ぐ）。無しは 0
  facing?: FacingRule; // 向きと背後（ADR-169）
  body?: import('./body').BodyRule; // 物としての本来の動き（ADR-229）
  push?: PushRule; // 押し込みと壁ばさみ（ADR-171）
  counter: import('./counter').CounterRule; // 撃ち返し（ADR-174）
  pace: import('./pace').PaceRule; // 動きの緩急（ADR-175）
  drive?: import('./drive').DriveRule; // 車体の向きとバック（ADR-205）
  situ?: Partial<import('./situ').SituRule>; // 試合の流れを読む条件の線（ADR-187）
  team?: Partial<import('./team').TeamRule>; // チーム向けの条件の線（ADR-201）
  stall?: import('./stall').StallRule; // 待ち続けられない決まり
  ringOut?: import('./ringout').RingOutRule; // 押し出しの道具
  /**
   * 衝撃で動く障害物（props の mass が付いた物）の動き方。無しなら、どの障害物も動かない。
   * friction = 滑りの止まりやすさ（1/秒）、push = 体当たりの速さがどれだけ伝わるか、blast = 爆発の真ん中で付く速さ（px/秒）、
   * shot = 弾の傷 1 あたりの速さ（px/秒）、max = 速さの上限（px/秒）。どれも重さで割る
   */
  loose?: { friction: number; push: number; blast: number; shot: number; max: number };
}

/** 動き方の数値（ADR-115）。慣性・間合いの遊び幅・向きの切り返し・ノックバックの滑り */
export interface MotionRules {
  /** 自分で動く速度が狙う速度へ近づく速さ（1秒あたり。大きいほどきびきび） */
  accel: number;
  /** 射程を保つ動きの遊び幅（px）。この内側では前後に動かない */
  keepBand: number;
  /** 遊び幅の内側で横に流れる速さ（移動速度に対する割合） */
  keepDrift: number;
  /** 壁や障害物で回り込みの向きを変えたあと、次に変えられるまでの秒数 */
  turnCd: number;
  /** ノックバックの押しが減る速さ（1秒あたり。押される距離は変わらない） */
  kbDecay: number;
  /** 「回り込む」で横へ回る速さの倍率（既定 1） */
  strafeSide?: number;
  /** 横へ回る向きを変えるまでの秒数（dirHold + 0〜dirSpan）。長いほど行き来せず周回する（既定 1.5 と 1。ADR-128） */
  dirHold?: number;
  dirSpan?: number;
  /** 見通しのない相手へ、横へ回りながら詰める割合。0 か無しなら見通しを取りに行かない（ADR-128） */
  flank?: number;
  /** 詰める動きで相手にくっついたとき、横へ回る速さ（移動速度に対する割合。0 か無しなら止まる。ADR-128） */
  closeDrift?: number;
  /** 詰める・見通しを取る・隠れる動きで、体ごと行けなければ最短の道をたどる（経路探索、ADR-128・ADR-241） */
  detour?: boolean;
  /** 射程を保つ・回り込むが見通しを取りに行くとき、見通しの線ではなく「弾の太さ＋この幅(px)」の帯が通るまで出る。無しなら線だけ */
  clearShot?: number;
  /** 被弾の押し：押す距離(px) = kind[種類] × perDmg × 傷 × clamp(refWeight ÷ 重さ, minMul, maxMul)。詰めている間は × charge（ADR-129） */
  knock?: {
    perDmg: number;
    refWeight: number;
    minMul: number;
    maxMul: number;
    kind: Record<string, number>;
    charge?: number;
    /** 押されない相手（履帯）を近接で叩いたとき、押す力のこの割合が叩いた側へはね返る（無しならはね返らない。ADR-143） */
    recoil?: number;
  };
  /** 積んだ重さによる加速の倍率：重さ 0 で light、上限で heavy（ADR-129） */
  loadAcc?: { light: number; heavy: number };
  /** 隠れるで、障害物の縁に沿って陰を移るときの速さの割合（無しなら 1。ADR-129） */
  hideCreep?: number;
  /** 押されて壁に当たったとき、押しの勢いを壁沿い（中央へ向く側）に逃がす割合（無しなら止まる。ADR-129） */
  kbSlide?: number;
  /** 「敵が射程外」「敵が近い」の境目の遊び幅（px）。一度成り立ったら、この幅だけ内側（外側）へ入るまで成り立ち続ける。境目で詰める・回るを行き来して震えないように（無しなら境目ちょうどで切り替わる。ADR-142） */
  condBand?: number;
  /** 射程を保つで下がるとき、後ろの壁までがこの距離（px）より近いと下がるのを弱めて横へ流れる（隅へ下がり続けて固まらないように。無しなら弱めない。ADR-142） */
  keepRoom?: number;
  /** ベルトコンベアの流れる向きの端で押しを弱める幅（px）。端で押し出し・戻りを繰り返して震えないように（無しなら端まで同じ強さ。ADR-142） */
  beltEdge?: number;
}

/** ゲームのデータ一式。engine はこれだけを受け取って計算する */
export interface GameData {
  frames: Record<FrameSize, Frame>;
  sizeScale: Record<FrameSize, SizeScale>;
  parts: PartTable;
  chassis: Record<string, Chassis>;
  conditions: Record<ConditionKey, ConditionDef>;
  actions: Record<ActionKey, ActionDef>;
  stages: Record<StageKey, Stage>;
  rules: Rules;
  /** 追加オプションの癖（ADR-120） */
  quirks?: Record<QuirkKey, Quirk>;
  /** 化ける組：同じパーツに a と b が揃うと、両方の効き目が倍になる（ADR-120） */
  quirkCombos?: QuirkCombo[];
  /** 特殊チップ（1枚だけ付ける切り札） */
  specials?: Record<SpecialKey, Special>;
  /** 障害物になる机の上の物（文房具など）。ステージの props が、ここの鍵を指す */
  props?: Record<string, StageProp>;
}

/** 勝者。0 = 先手（A）、1 = 後手（B）、-1 = 引き分け */
export type Winner = 0 | 1 | -1;

// パーツの見立て（マスクデータ）と強さの分析の型（ADR-121・132）・癖と特殊チップ・ステージ・世界大会の型
export * from './analysis';
export * from './quirk';
export * from './stage';
export * from './cup';
export * from './frames';
export * from './tech';
