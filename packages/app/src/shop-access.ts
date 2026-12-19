// 店とお金への窓口の型。計算そのものは @toybot/economy（ADR-127）
import type { ItemState, LookState, Loot } from '@toybot/economy';
import type { Ench } from '@toybot/types';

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
  /** 拾い物を分解したかけら（ADR-131） */
  shards(): number;
  /** 今の進みで使えるエンチャントの枠の数 */
  enchSlots(): number;
  /** エンチャントで枠を固定する印 */
  locks(): number;
  /** 拾い物を分解する。できたら true */
  scrap(loot: number): boolean;
  /** 固定シール 1 枚に要るかけら（ADR-219。交換できなければ null） */
  lockCost(): number | null;
  /** かけらを固定シールと交換する。できたら true */
  tradeLock(): boolean;
  /** 見た目の品（ADR-222・223） */
  looks: LookAccess;
  /** 持っている特殊チップ（主）に付いている副（なければ undefined） */
  specialSub(key: string): string | undefined;
  /** 副を引く値段（まだ付いていなければ 0） */
  specialRollCost(key: string): number;
  /** 副を引く（引き直す）。付いた副、できなければ null（オンラインでは抽選をサーバーが決める） */
  rollSpecial(key: string): Promise<string | null>;
  /** エンチャントする（lock は固定する枠）。付いた中身、できなければ null（オンラインでは抽選をサーバーが決める） */
  enchant(loot: number, lock: number[]): Promise<Ench[] | null>;
}

/** 見た目の品（ADR-222・223）への窓口。ガレージの塗りのタブが使う（reward-access.ts が作る） */
export interface LookAccess {
  state(key: string): LookState;
  /** 値段（コインか予想ポイント）。順位の限定品は、もらえる順位 */
  price(key: string): number;
  money(): number;
  points(): number;
  /** 買えたら（交換できたら）true */
  buy(key: string): boolean;
}
