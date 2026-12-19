/**
 * 見た目の品の手に入れ方（ADR-222・223・281・283）。コインの値段 price か予想ポイント points で買う品と、
 * 買えない限定の品（rank・reward・title）がある。
 */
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

/** マシンの塗り: 本体の色 c1・模様の色 c2・模様 pat・エンブレム em（ADR-054・055） */
export interface Paint {
  c1: string;
  c2: string;
  pat: string;
  em: string;
}
