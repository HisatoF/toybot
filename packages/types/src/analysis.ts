/**
 * パーツの見立て（マスクデータ、ADR-121）と強さの分析（ADR-132）の型。ゲーム画面には出さず、分析と調整にだけ使う。
 */

/**
 * 相手や場面の物差し。見立ての得意・苦手と、自動対戦の根拠の集計に同じ名前を使う。
 * 相手: frame.S/M/L（大きさ）、melee/ranged（主武器が近接か射撃か）、guard（盾か板を構える）、
 * armor（厚手アーマー）、evasive（回避ダッシュかテレポ）、hover、treads、device（装置を置く）。
 * 場面: stage.<ステージのキー>。
 */
export type MatchTag = string;

/** パーツ1つの見立て。人が書く（仕組みから読み取った強み・弱み） */
export interface PartProfile {
  /** 役どころ（1行） */
  role: string;
  /** 強み。仕組み（どの数値・どの処理）と、何に対して効くかを書く */
  strengths: string[];
  /** 弱み。同じく仕組みと、何に対して崩れるか */
  weaknesses: string[];
  /** 得意と見立てた相手・場面 */
  goodVs: MatchTag[];
  /** 苦手と見立てた相手・場面 */
  badVs: MatchTag[];
  /** 活きる組み合わせ（"main.hammer" のようなパーツ、"chip.eair" のような条件、"quirk.renda" のような癖） */
  synergy: string[];
  /** 使いこなすのに要る作戦チップ（"chip.<行動>"）。ないと仕組みが動かない */
  needs?: string[];
  /** 調整するときに触る数値の項目（parts.json の項目名） */
  knobs: string[];
  /** hisato が伝えたコンセプト（言葉のまま）。要件（得意・苦手・強さ）はここから落とす（ADR-132） */
  concept?: string;
  /** 強さスコアの要件（0〜100）。外れたら調整の宿題 */
  score?: { min?: number; max?: number };
  /**
   * 測るときに一緒に積む別の枠のパーツ（{"main": "hammer"} など）。組んで初めて意味が出るパーツ（引き寄せワイヤーなど）を、
   * 標準の構成のままでは測れないときに使う。比べる基準も同じものを積んだ構成になる
   */
  measureWith?: Partial<Record<'main' | 'sub' | 'device' | 'legs' | 'defense', string>>;
}

/** 自動対戦で測った根拠（道具が書き出す。手で直さない） */
export interface PartEvidence {
  /** 標準の構成のうちその枠だけ差し替えたときの勝率（引き分けは 0.5） */
  win: number;
  /** 同じ大きさの標準の構成との勝率の差 */
  lift: number;
  /** 1試合あたりの与ダメ・被ダメ */
  dealt: number;
  taken: number;
  /** 命中 / 発射（撃たない部品は null） */
  hitRate: number | null;
  /** 倒して勝った割合 */
  koWin: number;
  /** 標準の構成に入っているパーツ。伸びは、同じ枠のほかのパーツの平均の裏返し */
  host?: boolean;
  /** 相手・場面ごとの得意苦手。その物差しでの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（正なら得意） */
  byTag: Record<MatchTag, number>;
  /** 標準の構成の勝率が底・天井に張り付いていて、勝率ではなく傷の取り分（与 ÷（与 + 被））の差で比べた物差し */
  shareTags?: MatchTag[];
  /** 測るときに一緒に積んだ別の枠のパーツ（見立ての measureWith） */
  measuredWith?: string;
  /** 平均からのずれにする前の値（標準の構成との差そのまま） */
  rawTag?: Record<MatchTag, number>;
  /** 机上のマシンスペック（そのパーツを積んだ構成） */
  spec?: MachineSpec;
  /** AIチップを1枚ずつ替えたときの強さスコア */
  strength?: PartStrength;
}

/** 机上のマシンスペック。対戦はせず、データとエンジンの stats だけから出す（ADR-132） */
export interface MachineSpec {
  /** 耐久（アーマー込み） */
  hp: number;
  /** 速さ（足回りの倍率と積みすぎの減速込み） */
  spd: number;
  /** 主武器＋副武器の机上の火力（1秒あたりの傷。外れ・連続ヒットの上乗せは数えず、溜めは待ち時間に足す） */
  dps: number;
  /** 主武器の射程 */
  range: number;
  /** 重さの余り（上限 − 重さ）と出力の余り（上限 − 出力）。負なら積みすぎ・出力超え */
  wRoom: number;
  oRoom: number;
}

/** 強さスコア（0〜100 = 全 NPC への勝率）。AIチップの顔ぶれを替えて測る（ADR-132） */
export interface PartStrength {
  /** いちばん合うチップでの勝率（そのパーツの天井） */
  best: number;
  /** 試したチップの平均（扱いやすさ） */
  mean: number;
  /** いちばん合うチップ（"条件>行動"、"なし" は足さないとき） */
  bestChip: string;
  /** いちばん合うチップと合わないチップの差（チップ次第で化ける度合い） */
  spread: number;
}

/** AIチップ1枚（条件 × 行動）の効き目（ADR-132） */
export interface ChipEvidence {
  /** 標準の構成のその役割の一番上に足したときの勝率の差 */
  lift: number;
  /** 1回でも発動した試合の割合（低いと空振り。条件が成り立たない・行動が使えない） */
  fireRate: number;
  /** 1試合あたりの発動回数 */
  fires: number;
  /** 行動を動かすために替えたパーツ（"main.hammer" など。空なら標準のまま） */
  needs: string;
  /** 物差しごとの差 − 全体の差 */
  byTag: Record<MatchTag, number>;
}
