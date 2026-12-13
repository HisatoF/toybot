/**
 * 待ち続けられない決まり（rules.stall、ADR-242）。無しなら、今までどおり。
 * どのマシンにも傷が入らない時間が after 秒続くと、次に傷が入るまで acts の移動の行動は選べない（作戦は次のチップへ進む）。
 * 選べるチップがなければ then の行動をとる。acts・then は行動の鍵（actions.json）。
 */
export interface StallRule {
  after: number;
  acts: string[];
  then: string;
}
