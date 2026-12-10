/**
 * 作戦（チップ）が、今の構成のパーツで使えるかどうか。
 * hisato:「作戦は、チップの他にパーツが持ってない場合も選べないようにした方が良い」
 * - 行動のうちパーツが要る物（盾を構える・踏み込み・設置物を置く など）は、そのパーツを付けているときだけ使える
 *   （engine の stats().acts と同じ物差し。試合では、使えない行動のチップは飛ばされる）
 * - 「障害物に隠れる」はステージで決まるので、パーツでは判定しない
 */
import type { ChipSet, GameData } from '@toybot/types';
import { ROLES } from '@toybot/types';

/** この行動は、今の構成で使えるか（acts = stats().acts） */
export const actUsable = (D: GameData, key: string, acts: readonly string[]): boolean =>
  !D.actions[key]?.need || key === 'hide' || acts.includes(key);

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
  lunge: ['ハンマー', 'Hammer'],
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
