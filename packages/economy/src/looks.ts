/**
 * 見た目の品（ADR-222・223・281）。塗りの模様・エンブレム・色のうち、店の表（shop.looks）にある物は、
 * コインで買う（店の見た目の品）か、予想ポイントと交換する（予想専用の品）か、実績でもらう（限定の品）まで使えない。
 * 表にない物は最初から使える。
 * 強さには関わらない。画面に依存しない純粋な計算だけを置く。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { LookItem, Paint, Shop } from '@toybot/types';
import { pointsOf } from './predict';
import type { Wallet } from './wallet';

/** 模様・エンブレム・色の品の名前 */
export const lookKey = (kind: 'pat' | 'em' | 'col', key: string) => `${kind}.${key}`;

/**
 * free = 最初から使える、owned = 持っている、coins・points = その通貨で手に入る（まだ持っていない）、
 * earn = 実績でもらう限定の品（まだ手に入れていない。買えない）
 */
export type LookState = 'free' | 'owned' | 'coins' | 'points' | 'earn';

/** 限定の品か（買えず、実績でもらう） */
export const isEarnedLook = (it: LookItem | undefined): boolean => it?.reward !== undefined || it?.honor !== undefined;

/**
 * 名誉の条件を満たしているか（財布に残っている季節の勲章・飾りと予想の称号から決める。もらう操作はない）。
 * 「rank:medal」は金・銀・銅の勲章。「rank:top100」はその飾りか、それより上の飾り・勲章。「title:sharp」はその称号か上の称号
 */
export function honorMet(w: Wallet, shop: Shop, honor: string): boolean {
  const [kind, key] = honor.split(':');
  if (kind === 'rank') {
    const medals = w.rankMedals ?? [];
    if (medals.some((m) => m.medal)) return true;
    if (key === 'medal') return false;
    const order = (shop.rankSeason?.places ?? []).map((p) => p.key);
    const need = order.indexOf(key);
    return (
      need >= 0 &&
      medals.some((m) => m.ribbon !== undefined && order.indexOf(m.ribbon) >= 0 && order.indexOf(m.ribbon) <= need)
    );
  }
  if (kind === 'title') {
    const order = (shop.predict?.titles ?? []).map((t) => t.key);
    const need = order.indexOf(key);
    return need >= 0 && (w.titles ?? []).some((t) => order.indexOf(t.key) >= 0 && order.indexOf(t.key) <= need);
  }
  return false;
}

export function lookState(w: Wallet, shop: Shop, key: string): LookState {
  const it = shop.looks?.[key];
  if (!it) return 'free';
  if (w.owned.includes(key)) return 'owned';
  if (it.honor !== undefined) return honorMet(w, shop, it.honor) ? 'owned' : 'earn';
  if (it.reward !== undefined) return 'earn';
  return it.points !== undefined ? 'points' : 'coins';
}

/** 塗りの色の品の名前（表の color と同じ色なら）。ふつうの色は undefined */
export const colorLook = (shop: Shop, color: string): string | undefined =>
  Object.entries(shop.looks ?? {}).find(([, it]) => it.color === color)?.[0];

/** 値段（コインか予想ポイント）。最初から使える物は 0 */
export const lookPrice = (shop: Shop, key: string): number =>
  shop.looks?.[key]?.points ?? shop.looks?.[key]?.price ?? 0;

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
    if (st === 'coins' || st === 'points' || st === 'earn') return k;
  }
  return null;
}
