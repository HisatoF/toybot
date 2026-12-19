/**
 * お金と持ち物（ADR-097）。パーツは稼いだコインで店で買い、店の品ぞろえはリーグの昇格で増える。
 * 画面に依存しない純粋な計算だけを置く。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { Build, Shop, Winner } from '@toybot/types';
import type { Loot } from './loot';

export interface Wallet {
  money: number;
  /** 持っている品物（「main.blaster」の形） */
  owned: string[];
  /** 拾った癖付きのパーツ（ADR-119・120）。古い保存にはない */
  loot?: Loot[];
  /** 拾い物を分解したかけら（ADR-131）。古い保存にはない */
  shards?: number;
  /** エンチャントで枠を固定する印（ADR-131、ランキングの報酬などで配る）。古い保存にはない */
  locks?: number;
  /** 勝敗予想で集めた予想ポイント（ADR-222）。古い保存にはない */
  points?: number;
  /** 週の予想ランキングでもらった称号（ADR-222。鍵は shop.predict.titles、week は世界大会の回）。古い保存にはない */
  titles?: { key: string; week: number }[];
  /** ランクマッチの季節の勲章（ADR-221）。古い保存にはない */
  rankMedals?: {
    season: number;
    /** レートの段の勲章（届かなければない） */
    medal?: 'gold' | 'silver' | 'bronze';
    peak: number;
    /** 季節の順位と、順位の飾り（ADR-221） */
    place?: number;
    ribbon?: string;
  }[];
  /** 持っている特殊チップ（主）ごとの、副の効き目（抽選で付く。special.ts）。古い保存にはない */
  spSubs?: Record<string, string>;
}

/** 構成が使っている店の品物（車体は車体の名前で数える。チップの条件・特殊チップも含む。店にない物は使う側で無視する） */
export function itemsOf(b: Build, chassisKey: string | undefined): string[] {
  const out = [`main.${b.main}`, `sub.${b.sub}`, `device.${b.device}`];
  for (const r of Object.values(b.chips))
    for (const c of r) if (!out.includes(`cond.${c.if}`)) out.push(`cond.${c.if}`);
  // 狙いの札（チーム戦、ADR-201）の条件も、作戦チップの条件と同じに数える
  for (const c of b.aims ?? []) if (!out.includes(`cond.${c.if}`)) out.push(`cond.${c.if}`);
  if (chassisKey) out.push(`chassis.${chassisKey}`);
  if (b.special !== undefined) out.push(`special.${b.special}`);
  return out;
}

/** 最初の財布: 値段 0 の品物と、今の構成で使っている品物（前の版の保存を引き継ぐため）を持つ */
export function startWallet(shop: Shop, using: string[]): Wallet {
  const owned = Object.entries(shop.items)
    .filter(([, it]) => it.price === 0 && it.reward == null && it.points == null)
    .map(([k]) => k);
  for (const k of using) if (shop.items[k] && !owned.includes(k)) owned.push(k);
  return { money: shop.startMoney, owned };
}

/** reward = 勝ち抜きでもらえる癖パーツか、予想ポイントで交換する品で、まだ持っていない（店には並ばない、ADR-109・222） */
export type ItemState = 'owned' | 'buy' | 'locked' | 'reward';

/** 品物の状態。league は今いるリーグ（制覇後はリーグの数） */
export function itemState(w: Wallet, shop: Shop, key: string, league: number): ItemState {
  const it = shop.items[key];
  if (!it || w.owned.includes(key)) return 'owned';
  if (it.reward != null || it.points != null) return 'reward';
  return it.league <= league ? 'buy' : 'locked';
}

/**
 * リーグを勝ち抜いたときにもらえる癖パーツ（ADR-109）。cleared は勝ち抜いたリーグの番号の一覧。
 * 前の版で先に進んでいた人にも、読み込みのときに勝ち抜き済みの分を渡す
 */
export function grantRewards(w: Wallet, shop: Shop, cleared: number[]): { wallet: Wallet; got: string[] } {
  // 限定の見た目の品（ADR-283）も、勝ち抜いたリーグの分をここで渡す
  const got = [...Object.entries(shop.items), ...Object.entries(shop.looks ?? {})]
    .filter(([k, it]) => it.reward != null && cleared.includes(it.reward) && !w.owned.includes(k))
    .map(([k]) => k);
  return { wallet: got.length ? { ...w, owned: [...w.owned, ...got] } : w, got };
}

/** 買う。買えなければ null */
export function buy(w: Wallet, shop: Shop, key: string, league: number): Wallet | null {
  const it = shop.items[key];
  if (!it || itemState(w, shop, key, league) !== 'buy' || w.money < it.price) return null;
  return { ...w, money: w.money - it.price, owned: [...w.owned, key] };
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
  const owned = w.owned.filter((k): k is string => typeof k === 'string' && (!!shop.items[k] || !!shop.looks?.[k]));
  for (const k of startWallet(shop, using).owned) if (!owned.includes(k)) owned.push(k);
  const count = (n: unknown) => (typeof n === 'number' && n > 0 ? Math.floor(n) : 0);
  // 特殊チップの副: 持っている主に付いた物だけ残す（主と副はどちらも店の特殊チップの名前）
  const subs = Object.fromEntries(
    Object.entries((w.spSubs ?? {}) as Record<string, unknown>).filter(
      ([k, v]) => typeof v === 'string' && v !== k && owned.includes(`special.${k}`) && !!shop.items[`special.${v}`],
    ),
  ) as Record<string, string>;
  // 称号: データにある鍵で、週ごとに 1 つまで
  const keys = (shop.predict?.titles ?? []).map((t) => t.key);
  const titles: { key: string; week: number }[] = [];
  for (const t of (Array.isArray(w.titles) ? w.titles : []) as { key?: unknown; week?: unknown }[])
    if (
      typeof t?.key === 'string' &&
      keys.includes(t.key) &&
      typeof t.week === 'number' &&
      !titles.some((x) => x.week === t.week)
    )
      titles.push({ key: t.key, week: t.week });
  // ランクマッチの季節の勲章: 季節ごとに 1 つまで
  const medals: NonNullable<Wallet['rankMedals']> = [];
  const ribbons = (shop.rankSeason?.places ?? []).map((p) => p.key);
  for (const m of (Array.isArray(w.rankMedals) ? w.rankMedals : []) as Record<string, unknown>[]) {
    if (typeof m?.season !== 'number' || typeof m.peak !== 'number' || medals.some((x) => x.season === m.season))
      continue;
    const medal = m.medal === 'gold' || m.medal === 'silver' || m.medal === 'bronze' ? m.medal : undefined;
    const ribbon = typeof m.ribbon === 'string' && ribbons.includes(m.ribbon) ? m.ribbon : undefined;
    if (!medal && !ribbon) continue;
    medals.push({
      season: m.season,
      peak: m.peak,
      ...(medal ? { medal } : {}),
      ...(typeof m.place === 'number' ? { place: m.place } : {}),
      ...(ribbon ? { ribbon } : {}),
    });
  }
  const extra = {
    ...(count(w.shards) ? { shards: count(w.shards) } : {}),
    ...(count(w.locks) ? { locks: count(w.locks) } : {}),
    ...(count(w.points) ? { points: count(w.points) } : {}),
    ...(Object.keys(subs).length ? { spSubs: subs } : {}),
    ...(titles.length ? { titles } : {}),
    ...(medals.length ? { rankMedals: medals } : {}),
  };
  return { money: Math.max(0, Math.floor(w.money)), owned, ...extra };
}
