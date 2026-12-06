// wiki-traits.mjs の型（packages/data/src/traits.test.ts から、data の当て方と同じ結果かを確かめるために読む）
export interface WikiTrait {
  key: string;
  name: string;
  d: string;
}
export function traitFits(t: WikiTrait, slot: string, part: unknown): boolean;
export function traitsOf<T extends WikiTrait>(traits: readonly T[], slot: string, part: unknown): T[];
export function ruleText(t: WikiTrait, code: (s: string) => string): string;
