/** 払う額（コインとかけら） */
export interface CraftCost {
  coins: number;
  shards: number;
}

/**
 * エンチャントの決まり（ADR-131）。拾い物を分解すると癖1つにつき scrapPerQuirk 個のかけら。
 * 枠の数は進みで開く: slotLeagues[i] のリーグに着いたら i+1 枠目が使える（どの拾い物も同じ。最初は0）。
 * cost は1回の値段で、かけるたびに固定していない枠を全部引き直す。
 * 枠を固定するには1枠につき「固定シール」を1つ使う（ランキングの報酬などで配る）。
 * weights は抽選の重み。能力の強化の割合は statMin〜statMax（引きの差が出る）。癖はエンチャント込みで maxQuirks まで
 */
export interface CraftRule {
  scrapPerQuirk: number;
  slotLeagues: number[];
  cost: CraftCost;
  weights: { stat: number; quirk: number; plus: number };
  statMin: number;
  statMax: number;
  maxQuirks: number;
  /** 固定シール 1 枚と交換するかけらの数（ADR-219。とても高くする）。古いデータにはない（交換できない） */
  lockShards?: number;
}
