/**
 * 店とガレージが使う財布の窓口（main.ts から分けた）。買う・分解・調整・特殊チップの抽選を 1 か所で受け、
 * 手元の保存とオンラインの送り待ちの両方に通す。計算は economy。
 */
import { GAME_DATA, SHOP } from '@toybot/data';
import {
  buy,
  enchant,
  itemState,
  locksOf,
  prize,
  rollSpecialSub,
  scrap,
  shardsOf,
  slotsAt,
  specialRollCost,
  specialSubOf,
  type Wallet,
} from '@toybot/economy';
import { sound } from './audio/player';
import type { Online } from './online/online';
import { rewardAccess } from './reward-access';
import type { ShopAccess } from './shop-access';

/** wallet は今の財布、put は財布を替えて保存する、league は今いるリーグ、online はオンラインの送り先 */
export function walletShop(
  wallet: () => Wallet,
  put: (w: Wallet) => void,
  league: () => number,
  online: Online | null,
): ShopAccess {
  /** 手元で決まる操作（分解・固定シールの交換）を当てて保存し、オンラインなら送り待ちに足す */
  const apply = (w: Wallet | null, send: () => void): boolean => {
    if (!w) return false;
    put(w);
    if (online?.ready) send();
    return true;
  };
  return {
    money: () => wallet().money,
    state: (k) => itemState(wallet(), SHOP, k, league()),
    price: (k) => SHOP.items[k]?.price ?? 0,
    league: (k) => SHOP.items[k]?.league ?? 0,
    freePrize: () => prize(SHOP, league(), 0, 'free'),
    loot: () => wallet().loot ?? [],
    pending: () => online?.pending() ?? 0,
    buy: (k) => {
      const ok = apply(buy(wallet(), SHOP, k, league()), () => online?.addBuy(k));
      if (ok) sound.play('buy');
      return ok;
    },
    shards: () => shardsOf(wallet()),
    locks: () => locksOf(wallet()),
    enchSlots: () => slotsAt(SHOP, league()),
    scrap: (id) => apply(scrap(wallet(), SHOP, id), () => online?.addScrap(id)),
    ...rewardAccess(wallet, apply, online),
    specialSub: (k) => specialSubOf(wallet(), k),
    specialRollCost: () => specialRollCost(SHOP),
    // 特殊チップの副の抽選も、オンラインならサーバーが決める
    rollSpecial: async (k) => {
      if (online) {
        const got = await online.rollSpecial(k);
        if (got) sound.play('buy');
        return got;
      }
      const x = rollSpecialSub(wallet(), SHOP, GAME_DATA, k, Math.random);
      if (!x) return null;
      put(x.wallet);
      sound.play('buy');
      return x.sub;
    },
    // 抽選はオンラインならサーバーが決める（ADR-131）。サーバーがない版だけ手元で引く
    enchant: async (id, lock) => {
      if (online) {
        const ench = await online.enchant(id, lock);
        if (ench) sound.play('buy');
        return ench;
      }
      const x = enchant(wallet(), SHOP, GAME_DATA, id, lock, league(), Math.random);
      if (!x) return null;
      put(x.wallet);
      sound.play('buy');
      return x.ench;
    },
  };
}
