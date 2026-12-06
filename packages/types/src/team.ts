/**
 * チーム戦（2 対 2）の作戦（ADR-201）: 狙う相手を決める「狙いの札」と、チーム向けの条件の線。
 *
 * 狙い方:
 * - near  = 近い敵（狙いの札が無いときと同じ）
 * - weak  = 弱っている敵（耐久の割合がいちばん少ない敵）
 * - mate  = 味方と同じ敵（味方が狙っている敵。2 台で 1 台を集中して撃つ）
 * - cover = 味方を狙っている敵（味方を助ける。いなければ近い敵）
 */
export type AimKey = 'near' | 'weak' | 'mate' | 'cover';
export const AIM_KEYS: readonly AimKey[] = ['near', 'weak', 'mate', 'cover'];

/** 狙いの札 1 枚 = 条件 × 狙う相手。上から順に見て、最初に条件が成り立った札の相手を狙う。どれも成り立たなければ近い敵 */
export interface AimChip {
  if: string;
  to: AimKey;
}
/** 狙いの札の上限（枚） */
export const AIM_MAX = 3;

/**
 * チーム向けの条件の線（rules.team。無しなら下の既定の値）。
 * - mateFar: 「味方と離れている」とみなす距離
 * - bothNear: 「敵が 2 台とも近い」とみなす距離
 * - weakBand: 「弱っている敵」へ狙いを替える線（今の相手より、耐久の割合がこれだけ少ないときに替える。行き来しない）
 * - reach: 狙いの札で選べる敵の遠さ（近い敵までの距離 + これ以内の敵だけ。遠い敵を追って、近い敵に撃たれ続けないため）
 * - wary: 防御のチップの条件のうち、自分を狙っているもう 1 台の敵で成り立っても使う物（ADR-207。無しなら、守りは狙っている相手だけを見る）
 */
export interface TeamRule {
  mateFar: number;
  bothNear: number;
  weakBand: number;
  reach: number;
  wary?: readonly string[];
}
export const TEAM_DEFAULT: TeamRule = { mateFar: 280, bothNear: 200, weakBand: 0.1, reach: 120 };
