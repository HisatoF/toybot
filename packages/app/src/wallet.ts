/**
 * お金と持ち物（ADR-097）。パーツは稼いだコインで店で買い、店の品ぞろえはリーグの昇格で増える。
 * 画面に依存しない純粋な計算だけを置く（サーバーで同じ判定が要る段階4で別パッケージへ移す）。
 */
import type { Build, Shop, Winner } from '@toybot/types';

export interface Wallet {
  money: number;
  /** 持っている品物（「main.blaster」の形） */
  owned: string[];
}

/** 構成が使っている店の品物（車体は車体の名前で数える。チップの条件も含む。店にない物は使う側で無視する） */
export function itemsOf(b: Build, chassisKey: string | undefined): string[] {
  const out = [`main.${b.main}`, `sub.${b.sub}`, `device.${b.device}`];
  for (const r of Object.values(b.chips))
    for (const c of r) if (!out.includes(`cond.${c.if}`)) out.push(`cond.${c.if}`);
  if (chassisKey) out.push(`chassis.${chassisKey}`);
  return out;
}

/** 最初の財布: 値段 0 の品物と、今の構成で使っている品物（前の版の保存を引き継ぐため）を持つ */
export function startWallet(shop: Shop, using: string[]): Wallet {
  const owned = Object.entries(shop.items)
    .filter(([, it]) => it.price === 0)
    .map(([k]) => k);
  for (const k of using) if (shop.items[k] && !owned.includes(k)) owned.push(k);
  return { money: shop.startMoney, owned };
}

export type ItemState = 'owned' | 'buy' | 'locked';

/** 店とお金への窓口（main.ts が持つ財布を読む・買う） */
export interface ShopAccess {
  money(): number;
  state(key: string): ItemState;
  price(key: string): number;
  /** その品物が店に並ぶリーグ */
  league(key: string): number;
  /** 買えたら true */
  buy(key: string): boolean;
  /** 今のリーグでフリー対戦に勝ったときの賞金 */
  freePrize(): number;
}

/** 品物の状態。league は今いるリーグ（制覇後はリーグの数） */
export function itemState(w: Wallet, shop: Shop, key: string, league: number): ItemState {
  const it = shop.items[key];
  if (!it || w.owned.includes(key)) return 'owned';
  return it.league <= league ? 'buy' : 'locked';
}

/** 買う。買えなければ null */
export function buy(w: Wallet, shop: Shop, key: string, league: number): Wallet | null {
  const it = shop.items[key];
  if (!it || itemState(w, shop, key, league) !== 'buy' || w.money < it.price) return null;
  return { money: w.money - it.price, owned: [...w.owned, key] };
}

/**
 * 試合の賞金。勝ったときだけ出る（負け・引き分けは 0）。フリー対戦はリーグ戦より少ない（ADR-106）。
 * 制覇後は最後のリーグの額
 */
export function prize(shop: Shop, league: number, win: Winner, kind: 'league' | 'free'): number {
  const table = shop.prize[kind];
  return win === 0 ? table[Math.min(league, table.length - 1)] : 0;
}

/** 保存から読んだ値を確かめる */
export function sanitizeWallet(x: unknown, shop: Shop, using: string[]): Wallet {
  const w = x as Partial<Wallet> | null;
  if (!w || typeof w.money !== 'number' || !Array.isArray(w.owned)) return startWallet(shop, using);
  const owned = w.owned.filter((k): k is string => typeof k === 'string' && !!shop.items[k]);
  for (const k of startWallet(shop, using).owned) if (!owned.includes(k)) owned.push(k);
  return { money: Math.max(0, Math.floor(w.money)), owned };
}
