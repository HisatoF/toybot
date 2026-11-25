// 店とお金への窓口の型。計算そのものは @toybot/economy（ADR-127）
import type { ItemState, Loot } from '@toybot/economy';

/** 店とお金への窓口（main.ts が持つ財布を読む・買う） */
export interface ShopAccess {
  money(): number;
  /** 確認待ちのコイン（オンラインで、まだサーバーが確かめていない分、ADR-126） */
  pending(): number;
  state(key: string): ItemState;
  price(key: string): number;
  /** その品物が店に並ぶリーグ */
  league(key: string): number;
  /** 買えたら true */
  buy(key: string): boolean;
  /** 今のリーグでフリー対戦に勝ったときの賞金 */
  freePrize(): number;
  /** 拾った癖付きのパーツ */
  loot(): readonly Loot[];
}
