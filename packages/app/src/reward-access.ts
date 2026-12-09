/**
 * 報酬まわりの財布の操作の窓口（main.ts から分けた）: 見た目の品（ADR-222・223、ガレージの塗りのタブ）と、
 * かけらと固定シールの交換（ADR-219）。計算は economy（looks.ts・craft.ts）。
 * どれも抽選がないので、手元で当てて保存し、オンラインなら送り待ちに積む（サーバーも同じ計算で確かめる）。
 */
import { SHOP } from '@toybot/data';
import { buyLook, lockCost, lookPrice, lookState, pointsOf, tradeLock, type Wallet } from '@toybot/economy';
import type { LookAccess, ShopAccess } from './shop-access';
export type { LookAccess };

/** 送り待ちに積む先（オンラインのときだけ） */
export interface RewardSend {
  addLook(key: string): void;
  addLock(): void;
}

/** wallet は今の財布、apply は財布の操作を当てて保存する（main.ts の applyWallet）、online は送り待ちに積む先 */
export function rewardAccess(
  wallet: () => Wallet,
  apply: (w: Wallet | null, send: () => void) => boolean,
  online: RewardSend | null,
): Pick<ShopAccess, 'lockCost' | 'tradeLock' | 'looks'> {
  return {
    lockCost: () => lockCost(SHOP),
    tradeLock: () => apply(tradeLock(wallet(), SHOP), () => online?.addLock()),
    looks: {
      state: (k) => lookState(wallet(), SHOP, k),
      price: (k) => lookPrice(SHOP, k),
      money: () => wallet().money,
      points: () => pointsOf(wallet()),
      buy: (k) => apply(buyLook(wallet(), SHOP, k), () => online?.addLook(k)),
    },
  };
}
