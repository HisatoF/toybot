/**
 * 一人遊びの1試合の決着（賞金・ドロップ・リーグの進み・勝ち抜きの報酬）をまとめて計算する。
 * 本体は見込みとして、サーバーは確定として同じ関数を呼ぶ（ADR-125・126・127）。
 */
import type { Build, GameData, League, Shop, Winner } from '@toybot/types';
import { afterMatch, nextOpponent, type Outcome, type Progress } from './league';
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
): SoloResult {
  if (kind === 'league' && nextOpponent(s.progress, leagues) === null) kind = 'free';
  const coins = prize(shop, s.progress.league, win, kind);
  let wallet: Wallet = { ...s.wallet, money: s.wallet.money + coins };
  let drop: Loot | null = null;
  if (win === 0) {
    const list = wallet.loot ?? [];
    const id = list.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    drop = rollDrop(data, shop, s.progress.league, kind, r, id);
    if (drop) wallet = { ...wallet, loot: [...list, drop].slice(-LOOT_MAX) };
  }
  let progress = s.progress;
  let outcome: Outcome | undefined;
  let rewards: string[] = [];
  if (kind === 'league') {
    const cleared = progress.league;
    outcome = afterMatch(progress, leagues, win);
    progress = outcome.progress;
    if (outcome.champion || outcome.promotedTo) {
      const g = grantRewards(wallet, shop, [cleared]);
      wallet = g.wallet;
      rewards = g.got;
    }
  }
  return { state: { wallet, progress }, coins, drop, outcome, rewards };
}
