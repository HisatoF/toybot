/**
 * 勝敗予想の予想ポイント（ADR-222）。予想ではコインを賭けない。1 試合に 1 票を無料で入れ、当たるとオッズに応じた予想ポイントが入る。
 * 人気の薄い側を当てるほど多い（票の割合の逆数。ADR-007 のオッズの考え方だけ残す）。
 * 予想ポイントは予想専用の品と交換する（looks.ts）。画面に依存しない純粋な計算だけを置く。
 */
import type { Shop } from '@toybot/types';
import type { Wallet } from './wallet';

/** 決まりがないデータの値: 当てたときの最低と最高 */
const DEFAULT = { base: 10, max: 100 };
const ruleOf = (shop: Shop) => shop.predict ?? DEFAULT;

/**
 * 当てたときの予想ポイント。votes は締め切りの票の数 [A, B]、side は当てた側。
 * 票の割合の逆数 × base（半々なら base の 2 倍）。片側にしか票がなければ base。base〜max の間に収める
 */
export function votePoints(shop: Shop, votes: readonly [number, number], side: 0 | 1): number {
  const { base, max } = ruleOf(shop);
  const total = votes[0] + votes[1];
  const mine = votes[side];
  if (!mine || mine === total) return base;
  return Math.max(base, Math.min(max, Math.round((base * total) / mine)));
}

/** 持っている予想ポイント */
export const pointsOf = (w: Wallet): number => w.points ?? 0;

/** 予想ポイントで交換する予想専用の品（ADR-222）。交換できなければ null */
export function tradePoints(w: Wallet, shop: Shop, key: string): Wallet | null {
  const cost = shop.items[key]?.points;
  if (cost == null || w.owned.includes(key) || pointsOf(w) < cost) return null;
  return { ...w, points: pointsOf(w) - cost, owned: [...w.owned, key] };
}

/** 予想ポイントで交換する品の名前の一覧（データの並び順） */
export const pointItems = (shop: Shop): string[] =>
  Object.entries(shop.items)
    .filter(([, it]) => it.points != null)
    .map(([k]) => k);
