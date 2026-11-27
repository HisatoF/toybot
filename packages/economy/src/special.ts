// 特殊チップの「副」の抽選。主（店で買う特殊チップ）ごとに、別の特殊チップの効き目が 1 つ、弱く付く。
// hisato:「15種類を用意し、主:100%, 副:30%みたいな効果にしても良いと思う」
// 最初の 1 回は無料、引き直しはコイン（shop.specialRoll）。乱数は引数で受け取る（オンラインではサーバーが引く）
import type { GameData, Shop } from '@toybot/types';
import type { Wallet } from './wallet';

/** 持っている特殊チップ（主）に、今付いている副（なければ undefined） */
export const specialSubOf = (w: Wallet, key: string): string | undefined => w.spSubs?.[key];

/** 副を引く値段。まだ付いていなければ無料 */
export function specialRollCost(w: Wallet, shop: Shop, key: string): number {
  return specialSubOf(w, key) === undefined ? 0 : (shop.specialRoll ?? 0);
}

/**
 * 副を引く（引き直す）。主と同じ物・今付いている物は出ない。r は 0 以上 1 未満の乱数。
 * できなければ null（その特殊チップを持っていない・コインが足りない・候補がない）
 */
export function rollSpecialSub(
  w: Wallet,
  shop: Shop,
  data: GameData,
  key: string,
  r: () => number,
): { wallet: Wallet; sub: string } | null {
  if (!data.specials?.[key] || !w.owned.includes(`special.${key}`)) return null;
  const cost = specialRollCost(w, shop, key);
  if (w.money < cost) return null;
  const now = specialSubOf(w, key);
  const pool = Object.keys(data.specials).filter((k) => k !== key && k !== now);
  if (!pool.length) return null;
  const sub = pool[Math.min(pool.length - 1, Math.floor(r() * pool.length))]!;
  return { wallet: { ...w, money: w.money - cost, spSubs: { ...(w.spSubs ?? {}), [key]: sub } }, sub };
}
