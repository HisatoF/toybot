/**
 * 一人遊びの1試合の決着（賞金・ドロップ・リーグの進み・勝ち抜きの報酬）をまとめて計算する。
 * 本体は見込みとして、サーバーは確定として同じ関数を呼ぶ（ADR-125・126・127）。
 */
import type { Build, GameData, League, Shop, Winner } from '@toybot/types';
import { afterMatch, nextOpponent, type Outcome, type Progress } from './league';
import { leagueStars, maxStars, type WinFacts } from './stars';
import { missingLook } from './looks';
import { LOOT_MAX, rollDrop, wearing, type Loot } from './loot';
import { grantRewards, itemsOf, prize, type Wallet } from './wallet';

export type MatchKind = 'league' | 'free';

export interface SoloState {
  wallet: Wallet;
  progress: Progress;
}

export interface SoloResult {
  state: SoloState;
  coins: number;
  drop: Loot | null;
  /** リーグ戦のときの進み（フリー対戦では undefined） */
  outcome?: Outcome;
  /** 勝ち抜きでもらった品物 */
  rewards: string[];
  /** 星の節目でもらったかけらと固定シール（ADR-217・219） */
  bonus?: { shards: number; locks: number };
}

/** 星のリーグの試合の、相手と課題を見る中身（なければ次の相手の既定・課題なし） */
export interface StarMatch {
  opp?: string | null;
  facts?: WinFacts;
}

/** 試合の賞金（ADR-106・217）。星のリーグでは、新しい星 1 つにつき星の額。新しい星がなければフリー対戦の額 */
function coinsOf(shop: Shop, p: Progress, win: Winner, kind: MatchKind, o: Outcome | undefined): number {
  if (kind !== 'league' || !o?.stars) return prize(shop, p.league, win, kind);
  const star = shop.prize.star?.[p.league] ?? 0;
  return o.stars.length && star ? o.stars.length * star : prize(shop, p.league, win, 'free');
}

/** 星の節目の品: every 個ごとにかけら、リーグの星を全部そろえたら固定シール */
function starBonus(shop: Shop, lg: League, before: Progress, after: Progress): { shards: number; locks: number } {
  const b = shop.starBonus;
  if (!b) return { shards: 0, locks: 0 };
  const n0 = leagueStars(before.stars, lg),
    n1 = leagueStars(after.stars, lg);
  const shards = (Math.floor(n1 / b.every) - Math.floor(n0 / b.every)) * b.shards;
  const locks = n1 >= maxStars(lg) && n0 < maxStars(lg) ? b.fullLocks : 0;
  return { shards, locks };
}

/** 構成の足回り・防御・車体の組から、店の「車体」の名前を探す */
export function chassisOf(data: GameData, b: Build): string | undefined {
  return Object.entries(data.chassis).find(
    ([, c]) => c.frame === b.frame && c.legs === b.legs && c.defense === b.defense,
  )?.[0];
}

/** 持っていない物を使っていれば、その品物の名前（癖・エンチャントは拾い物と合うかを見る）。全部持っていれば null */
export function missingItem(w: Wallet, shop: Shop, data: GameData, b: Build): string | null {
  for (const k of itemsOf(b, chassisOf(data, b))) if (shop.items[k] && !w.owned.includes(k)) return k;
  // 見た目の品（ADR-222・223）も、持っていなければ使えない
  const look = missingLook(w, shop, b.paint);
  if (look) return look;
  // 特殊チップの副は、その主に抽選で付いた物だけ使える
  if (b.specialSub !== undefined && (b.special === undefined || w.spSubs?.[b.special] !== b.specialSub))
    return `special.${b.special ?? ''}+${b.specialSub}`;
  // 癖とエンチャントは、その枠に付けている拾い物と合うか（ADR-119・131）
  const slots = new Set([
    ...Object.entries(b.opts ?? {})
      .filter(([, o]) => o?.length)
      .map(([k]) => k),
    ...Object.entries(b.ench ?? {})
      .filter(([, e]) => e?.length)
      .map(([k]) => k),
  ]);
  for (const slot of slots) {
    const l = (w.loot ?? []).find((x) => x.slot === slot && wearing(b, x));
    if (!l) return `opts.${slot}`;
  }
  return null;
}

/**
 * 1試合の決着。kind=league は次の相手との試合、free はフリー対戦（ADR-106）。
 * r はドロップの抽選に使う乱数（サーバーは自分の決めた種から作る）
 */
export function settleSolo(
  s: SoloState,
  data: GameData,
  shop: Shop,
  leagues: readonly League[],
  win: Winner,
  kind: MatchKind,
  r: () => number,
  sm: StarMatch = {},
): SoloResult {
  if (kind === 'league' && nextOpponent(s.progress, leagues, sm.opp) === null) kind = 'free';
  let progress = s.progress;
  let outcome: Outcome | undefined;
  if (kind === 'league') outcome = afterMatch(progress, leagues, win, sm.opp, sm.facts);
  const coins = coinsOf(shop, progress, win, kind, outcome);
  let wallet: Wallet = { ...s.wallet, money: s.wallet.money + coins };
  let drop: Loot | null = null;
  if (win === 0) {
    const list = wallet.loot ?? [];
    const id = list.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    drop = rollDrop(data, shop, progress.league, kind, r, id);
    if (drop) wallet = { ...wallet, loot: [...list, drop].slice(-LOOT_MAX) };
  }
  let rewards: string[] = [];
  let bonus: SoloResult['bonus'];
  if (outcome) {
    const cleared = progress.league;
    if (outcome.stars?.length) {
      bonus = starBonus(shop, leagues[cleared], progress, outcome.progress);
      if (bonus.shards || bonus.locks)
        wallet = {
          ...wallet,
          ...(bonus.shards ? { shards: (wallet.shards ?? 0) + bonus.shards } : {}),
          ...(bonus.locks ? { locks: (wallet.locks ?? 0) + bonus.locks } : {}),
        };
      else bonus = undefined;
    }
    progress = outcome.progress;
    if (outcome.champion || outcome.promotedTo) {
      const g = grantRewards(wallet, shop, [cleared]);
      wallet = g.wallet;
      rewards = g.got;
    }
  }
  return { state: { wallet, progress }, coins, drop, outcome, rewards, ...(bonus ? { bonus } : {}) };
}
