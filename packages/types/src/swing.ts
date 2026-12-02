/** 山場と逆転の試し（実験。どれも無しなら今までどおり） */
export interface SwingRule {
  /** 白い傷: 受けた傷の share は、delay 秒当たらずにいると毎秒 rate（上限の割合）で戻る */
  white?: { share: number; delay: number; rate: number };
  /** 切り札: at 秒から試合に 1 回、wind 秒の溜めのあと、相手の耐久の上限の dmg 倍を当てる（避ける・構えるで読める） */
  trump?: { at: number; wind: number; dmg: number; range: number };
}
