/**
 * 体験版の範囲と、体験版のセーブの引き継ぎ（ADR-307）。
 * 範囲は本体の体験版とサーバーの受け取りが同じ物を使う（体験版で手に入らない物は、サーバーも受け取らない）。
 */
import type { GameData, League, Shop } from '@toybot/types';
import { sanitizeProgress } from './league';
import { sanitizeLoot } from './loot';
import type { SoloState } from './solo';
import { sanitizeWallet } from './wallet';

/** 体験版で遊べるリーグの数 */
export const DEMO_LEAGUES = 2;
/** 引き継ぐときの上限。体験版で普通に遊んで貯まる分より大きく、手元の書き換えで得をしすぎない額 */
export const DEMO_CAP = { money: 3000, shards: 30, locks: 1 } as const;

/** 体験版で手に入る品か（店の品・見た目の品の鍵。店の表にない鍵は誰でも使える物） */
export function inDemo(shop: Shop, key: string): boolean {
  const it = shop.items[key];
  if (it) return it.points == null && (it.reward ?? it.league) < DEMO_LEAGUES;
  const look = shop.looks?.[key];
  return !look || look.price != null || (look.reward ?? DEMO_LEAGUES) < DEMO_LEAGUES;
}

/**
 * 手元のセーブから、体験版で手に入る分だけを取り出す（サーバーが初めての人から一度だけ受け取る）。
 * 手元の値は書き換えられるので信じず、体験版の範囲と上限で切る
 */
export function demoSave(x: unknown, data: GameData, shop: Shop, leagues: readonly League[]): SoloState {
  const s = (x && typeof x === 'object' ? x : {}) as { wallet?: unknown; progress?: unknown };
  const p = sanitizeProgress(s.progress, leagues.slice(0, DEMO_LEAGUES));
  const progress = {
    league: p.league,
    beaten: p.beaten,
    lostTo: p.lostTo,
    ...(p.lostRun ? { lostRun: p.lostRun } : {}),
  };
  const w = sanitizeWallet(s.wallet, shop, []);
  // 勝ち抜きの報酬は、そのリーグを抜けた人だけ。品ぞろえは今いるリーグまで
  const mine = (k: string) => {
    const it = shop.items[k] ?? shop.looks?.[k];
    if (!inDemo(shop, k)) return false;
    if (it?.reward != null) return it.reward < progress.league;
    return (shop.items[k]?.league ?? 0) <= progress.league;
  };
  const owned = w.owned.filter(mine);
  const loot = sanitizeLoot((s.wallet as { loot?: unknown } | undefined)?.loot, data, shop)
    .filter((l) => mine(`${l.slot}.${l.part}`))
    // エンチャントの枠は体験版では開かない
    .map(({ ench: _, ...l }) => l);
  const spSubs = Object.fromEntries(Object.entries(w.spSubs ?? {}).filter(([k]) => owned.includes(`special.${k}`)));
  const shards = Math.min(w.shards ?? 0, DEMO_CAP.shards),
    locks = Math.min(w.locks ?? 0, DEMO_CAP.locks);
  return {
    progress,
    wallet: {
      money: Math.min(w.money, DEMO_CAP.money),
      owned,
      ...(loot.length ? { loot } : {}),
      ...(shards ? { shards } : {}),
      ...(locks ? { locks } : {}),
      ...(Object.keys(spSubs).length ? { spSubs } : {}),
    },
  };
}
