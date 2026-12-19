/**
 * 見た目の品（ADR-222・223・281・283）。塗りの模様・エンブレム・色のうち、店の表（shop.looks）にある物は、
 * コインで買う（店の見た目の品）か、予想ポイントと交換する（予想専用の品）か、実績でもらう（限定の品）まで使えない。
 * 表にない物は最初から使える。限定の品は買えない: 順位の限定品（rank、ADR-281）はランクの季節をその順位以内で
 * 終えたときにもらう（rank-season.ts の closeSeason）。リーグの限定品（reward、ADR-284）はそのリーグを勝ち抜いたときに
 * もらう（wallet.ts の grantRewards）。称号の限定品（title、ADR-284）は財布に残る週の予想の称号で使えるようになる。
 * 強さには関わらない。画面に依存しない純粋な計算だけを置く。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { Paint, Shop } from '@toybot/types';
import { pointsOf } from './predict';
import type { Wallet } from './wallet';

/** 模様・エンブレム・色の品の名前 */
export const lookKey = (kind: 'pat' | 'em' | 'col', key: string) => `${kind}.${key}`;

/**
 * free = 最初から使える、owned = 持っている、coins・points = その通貨で手に入る、rank = 季節の順位でもらう、
 * earn = リーグを勝ち抜く・予想の称号で手に入る（どれも、まだ持っていない）
 */
export type LookState = 'free' | 'owned' | 'coins' | 'points' | 'rank' | 'earn';

/** 週の予想でその称号か、それより上の称号を取ったことがあるか（shop.predict.titles の並びが上から） */
export function titleMet(w: Wallet, shop: Shop, title: string): boolean {
  const order = (shop.predict?.titles ?? []).map((t) => t.key);
  const need = order.indexOf(title);
  return need >= 0 && (w.titles ?? []).some((t) => order.indexOf(t.key) >= 0 && order.indexOf(t.key) <= need);
}

export function lookState(w: Wallet, shop: Shop, key: string): LookState {
  const it = shop.looks?.[key];
  if (!it) return 'free';
  if (w.owned.includes(key)) return 'owned';
  if (it.rank !== undefined) return 'rank';
  if (it.title !== undefined) return titleMet(w, shop, it.title) ? 'owned' : 'earn';
  if (it.reward !== undefined) return 'earn';
  return it.points !== undefined ? 'points' : 'coins';
}

/** 塗りの色の品の名前（表の color と同じ色なら）。ふつうの色は undefined */
export const colorLook = (shop: Shop, color: string): string | undefined =>
  Object.entries(shop.looks ?? {}).find(([, it]) => it.color === color)?.[0];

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
  const keys = [lookKey('pat', p.pat), lookKey('em', p.em)];
  for (const c of [p.c1, p.c2]) {
    const k = colorLook(shop, c);
    if (k) keys.push(k);
  }
  for (const k of keys) {
    const st = lookState(w, shop, k);
    if (st === 'coins' || st === 'points' || st === 'rank' || st === 'earn') return k;
  }
  return null;
}
