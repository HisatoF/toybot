/**
 * 癖（追加オプション・エンチャント、ADR-119・120・131）と特殊チップの型。
 * どちらも「きっかけ（when）× 効き目（eff）の倍率」の形で、エンジンの同じ仕組み（engine/quirks.ts）が読む。
 */
export type QuirkKey = string;
/** 癖が効くきっかけ（ADR-120）。always は常に、ほかは直後の秒数 dur の間や、その状態の間だけ効く */
export type QuirkWhen =
  | 'always'
  | 'hurt'
  | 'dodge'
  | 'guarded'
  | 'chain'
  | 'low'
  | 'eair'
  | 'eslow'
  | 'ewind'
  // ここから下は特殊チップ用のきっかけ（その時から dur 秒だけ効く）
  /** 耐久が初めて3割以下になった時から（試合に1回） */
  | 'lowOnce'
  /** 試合の始めから */
  | 'start'
  /** 読み勝ちした時から（何度でも） */
  | 'read';
/**
 * 癖の効き目。dmg = 与える傷の倍率、armor = 受ける傷の倍率、cd = 再使用待ちの減る速さ、
 * wind = 溜めの進む速さ、slow = 足止めを長くする倍率、place = 置ける数を足す
 */
/** crit = クリティカルの出やすさの倍率（rules.crit.chance に掛ける） */
export type QuirkEff = 'dmg' | 'armor' | 'cd' | 'wind' | 'slow' | 'place' | 'crit';
export interface QuirkCombo {
  a: QuirkKey;
  b: QuirkKey;
  name: string;
  d: string;
}
export interface Quirk {
  name: string;
  when: QuirkWhen;
  /** 出来事の直後に効く秒数（hurt・dodge・guarded で使う） */
  dur?: number;
  eff: QuirkEff;
  v: number;
  /** 使う出力 */
  o: number;
  d: string;
}

export type SpecialKey = string;
/**
 * 特殊チップ: 移動・攻撃・防御のチップとは別の枠に1枚だけ付ける切り札。
 * 「きっかけ（when）から dur 秒だけ、効き目（eff）が v 倍」の形で、仕組みは癖（Quirk）と同じ物を使う。
 * 付けていない構成の対戦の結果は、今までと同じ（NPC は付けていない）。
 * hisato:「既存の枠に加えて、新たに特殊チップを入れてはどうか？(hpが30％以下になった時、5秒間攻撃力が35%あがるとか)」
 */
export interface Special {
  name: string;
  when: QuirkWhen;
  dur: number;
  eff: QuirkEff;
  v: number;
  d: string;
}
