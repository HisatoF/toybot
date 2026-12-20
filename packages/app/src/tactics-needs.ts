/**
 * 作戦（チップ）が、今の構成のパーツで使えるかどうか。
 * hisato:「作戦は、チップの他にパーツが持ってない場合も選べないようにした方が良い」
 * - 行動のうちパーツが要る物（盾を構える・踏み込み・設置物を置く など）は、そのパーツを付けているときだけ使える
 *   （engine の stats().acts と同じ物差し。試合では、使えない行動のチップは飛ばされる）
 * - 「障害物に隠れる」はステージで決まるので、パーツでは判定しない
 */
import { actUsable } from '@toybot/engine';
import type { ChipSet, GameData } from '@toybot/types';
import { ROLES } from '@toybot/types';

export { actUsable };

/** チップ一式が使う行動のうち、パーツがなくて使えない物（重なりなし・出てくる順） */
export function lackingActs(D: GameData, chips: ChipSet, acts: readonly string[]): string[] {
  return [...new Set(ROLES.flatMap((r) => chips[r].map((c) => c.do)))].filter((k) => !actUsable(D, k, acts));
}

/**
 * 行動に要るパーツの短い呼び名 [日本語, 英語]（作戦タブの札に出す。長い言い方はデータの need にある）。
 * パーツが要る行動を足したら、ここにも足す（テストが止める）
 */
export const NEED_SHORT: Record<string, [string, string]> = {
  sub: ['サブ武器', 'Sub weapon'],
  lunge: ['踏み込む武器', 'Lunge weapon'],
  finish: ['しめのバズーカ', 'Finisher bazooka'],
  place: ['置く装置', 'Placeable device'],
  guard: ['盾', 'Shield'],
  dodge: ['ブースター', 'Booster'],
};
export const needName = (D: GameData, key: string, en: boolean): string =>
  NEED_SHORT[key]?.[en ? 1 : 0] ?? (en ? key : (D.actions[key]?.need ?? key));

/** 装置を付けているのに、作戦に「設置物を置く」チップがないか（装備しただけでは一生置かれない落とし穴。ADR-212） */
export const deviceWithoutPlaceChip = (D: GameData, device: string, chips: ChipSet): boolean =>
  D.parts.device[device]?.act === 'place' && !chips.at.some((c) => c.do === 'place');

/** 設置は攻撃の先頭。元の札は動かさず、満杯なら一枚も捨てない。 */
export function withPlaceChip(D: GameData, device: string, chips: ChipSet): ChipSet | undefined {
  if (!deviceWithoutPlaceChip(D, device, chips)) return;
  if (ROLES.reduce((n, r) => n + chips[r].length, 0) >= D.rules.maxChips) return;
  return { ...chips, at: [{ if: 'always', do: 'place' }, ...chips.at] };
}
