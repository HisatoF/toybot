/**
 * 見た目の品（ADR-222・223）。塗りの模様とエンブレムのうち、店の表（shop.looks）にある物は、
 * コインで買う（店の見た目の品）か、予想ポイントと交換する（予想専用の品）まで使えない。表にない物は最初から使える。
 * 順位の限定品（rank、ADR-281）は買えず、ランクの季節をその順位以内で終えたときにもらう（rank-season.ts の closeSeason）。
 * 強さには関わらない。画面に依存しない純粋な計算だけを置く。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { Paint, Shop } from '@toybot/types';
import { pointsOf } from './predict';
import type { Wallet } from './wallet';

/** 模様とエンブレムの品の名前 */
export const lookKey = (kind: 'pat' | 'em', key: string) => `${kind}.${key}`;

/** free = 最初から使える、owned = 持っている、coins・points = その通貨で手に入る、rank = 季節の順位でもらう（どれも、まだ持っていない） */
export type LookState = 'free' | 'owned' | 'coins' | 'points' | 'rank';

export function lookState(w: Wallet, shop: Shop, key: string): LookState {
  const it = shop.looks?.[key];
  if (!it) return 'free';
  if (w.owned.includes(key)) return 'owned';
  if (it.rank !== undefined) return 'rank';
  return it.points !== undefined ? 'points' : 'coins';
}

/** 値段（コインか予想ポイント）。順位の限定品は、もらえる順位。最初から使える物は 0 */
export const lookPrice = (shop: Shop, key: string): number => {
  const it = shop.looks?.[key];
  return it?.points ?? it?.price ?? it?.rank ?? 0;
};

/** ランクの季節を place 位で終えたときにもらえる、順位の限定品（まだ持っていない物） */
export const seasonLooks = (w: Wallet, shop: Shop, place: number): string[] =>
  Object.entries(shop.looks ?? {})
    .filter(([k, it]) => it.rank !== undefined && place <= it.rank && !w.owned.includes(k))
    .map(([k]) => k);

/** 買う（予想ポイントの品は交換する）。できなければ null */
export function buyLook(w: Wallet, shop: Shop, key: string): Wallet | null {
  const st = lookState(w, shop, key);
  const n = lookPrice(shop, key);
  if (st === 'coins' && w.money >= n) return { ...w, money: w.money - n, owned: [...w.owned, key] };
  if (st === 'points' && pointsOf(w) >= n) return { ...w, points: pointsOf(w) - n, owned: [...w.owned, key] };
  return null;
}

/** 塗りが、持っていない見た目の品を使っていれば、その品の名前。全部使えれば null */
export function missingLook(w: Wallet, shop: Shop, p: Paint | undefined): string | null {
  if (!p) return null;
  for (const k of [lookKey('pat', p.pat), lookKey('em', p.em)]) {
    const st = lookState(w, shop, k);
    if (st === 'coins' || st === 'points' || st === 'rank') return k;
  }
  return null;
}
