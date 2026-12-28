/**
 * 拾うパーツ（ADR-119・120）。試合に勝つと、ときどき癖（追加オプション）付きのパーツが落ちる。
 * 癖は1つのパーツに最大2つ。癖どうしや作戦チップと噛み合うと一気に強くなる。
 * 画面に依存しない純粋な計算だけを置く（乱数は引数で受け取る）。
 */
import type { Build, Ench, GameData, Quirk, Shop, Slot } from '@toybot/types';
import { sameEnch, sanitizeEnch } from './ench';

export type LootSlot = 'main' | 'sub' | 'device';
export const LOOT_SLOTS: readonly LootSlot[] = ['main', 'sub', 'device'];

/** 拾ったパーツ1つ。id は財布の中で一意 */
export interface Loot {
  id: number;
  slot: LootSlot;
  part: string;
  opts: string[];
  /** エンチャントの中身（枠の順）。まだかけていなければない */
  ench?: Ench[];
}

/** 落ちる確率（勝ったときだけ）。フリー対戦は少なめ */
export const DROP_RATE = { league: 0.4, free: 0.25 } as const;
/** 癖が2つ付く確率 */
export const TWO_QUIRKS = 0.35;
/** 持てる数の上限（古い物から捨てる） */
export const LOOT_MAX = 40;

const pickOf = <T>(xs: readonly T[], r: () => number): T => xs[Math.floor(r() * xs.length) % xs.length];

/**
 * 勝ったときに落ちるパーツを決める（落ちなければ null）。
 * 落ちるのは、今のリーグまでに店に並ぶ主武器・サブ・装置（勝ち抜きの品と、予想ポイントの交換だけで届く品は除く）
 */
export function rollDrop(
  data: GameData,
  shop: Shop,
  league: number,
  kind: 'league' | 'free',
  r: () => number,
  id: number,
  first = false,
): Loot | null {
  if (r() >= DROP_RATE[kind]) return null;
  return rollLoot(data, shop, league, r, id, first);
}

/** ほかの装備や動きがなくても働くオプションか（傷を受けた後・残り耐久・連続ヒットで、与える傷・再使用待ち・受ける傷が変わる物） */
const easy = ({ when, eff }: Quirk): boolean =>
  ['hurt', 'low', 'chain'].includes(when) && ['dmg', 'cd', 'armor'].includes(eff);

/**
 * 癖付きのパーツを1つ決める（必ず決まる。品物や癖がなければ null）。ランク戦の報酬にも使う（ADR-183）。
 * first = はじめての拾い物: どの組みでも働くオプションだけを付ける。装置や網のオプションが主武器に付くと、何の得か分からない
 */
export function rollLoot(
  data: GameData,
  shop: Shop,
  league: number,
  r: () => number,
  id: number,
  first = false,
): Loot | null {
  const pool = Object.entries(shop.items)
    .filter(
      ([k, it]) =>
        it.league <= league &&
        it.reward == null &&
        it.points == null &&
        LOOT_SLOTS.includes(k.split('.')[0] as LootSlot),
    )
    .map(([k]) => k.split('.') as [LootSlot, string])
    .filter(([s, p]) => p !== 'none' && !!data.parts[s][p]);
  const quirks = Object.entries(data.quirks ?? {})
    .filter(([, q]) => !first || easy(q))
    .map(([k]) => k);
  if (!pool.length || !quirks.length) return null;
  const [slot, part] = pickOf(pool, r);
  const opts = [pickOf(quirks, r)];
  if (r() < TWO_QUIRKS) {
    const rest = quirks.filter((q) => q !== opts[0]);
    if (rest.length) opts.push(pickOf(rest, r));
  }
  return { id, slot, part, opts };
}

/** 拾ったパーツを付けるときの構成の差分（その枠の癖とエンチャントを入れ替える） */
export function equipLoot(b: Build, l: Loot): Partial<Build> {
  const ench = { ...(b.ench ?? {}) };
  if (l.ench?.length) ench[l.slot] = [...l.ench];
  else delete ench[l.slot];
  return { [l.slot]: l.part, opts: { ...(b.opts ?? {}), [l.slot]: [...l.opts] }, ench } as Partial<Build>;
}

/** 普通のパーツを付けるときの差分（その枠の癖とエンチャントを外す） */
export function equipPlain(b: Build, slot: Slot, part: string): Partial<Build> {
  const opts = { ...(b.opts ?? {}) };
  const ench = { ...(b.ench ?? {}) };
  delete opts[slot];
  delete ench[slot];
  return { [slot]: part, opts, ench } as Partial<Build>;
}

/** 今の構成がその拾い物を付けているか */
export function wearing(b: Build, l: Loot): boolean {
  const o = b.opts?.[l.slot] ?? [];
  return (
    b[l.slot] === l.part &&
    o.length === l.opts.length &&
    o.every((q, i) => q === l.opts[i]) &&
    sameEnch(b.ench?.[l.slot], l.ench)
  );
}

/** 構成の癖とエンチャントが、持っている拾い物と合っているか（合わない枠は外す。保存の読み込み・不正対策） */
export function keepOwnedOpts(b: Build, loot: readonly Loot[]): Build {
  if (!b.opts && !b.ench) return b;
  const opts: Build['opts'] = {};
  const ench: Build['ench'] = {};
  for (const s of LOOT_SLOTS) {
    const o = b.opts?.[s];
    if (!o?.length) continue;
    const e = b.ench?.[s];
    const one = { ...b, opts: { [s]: o }, ench: e?.length ? { [s]: e } : {} };
    if (!loot.some((l) => l.slot === s && wearing(one, l))) continue;
    opts[s] = o;
    if (e?.length) ench[s] = e;
  }
  return { ...b, opts, ench };
}

/** 保存から読んだ拾い物の一覧を確かめる（知らないパーツ・癖は捨てる。おかしいエンチャントは外す） */
export function sanitizeLoot(x: unknown, data: GameData, shop: Shop): Loot[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter(
      (l): l is Loot =>
        !!l &&
        typeof l.id === 'number' &&
        LOOT_SLOTS.includes(l.slot) &&
        !!data.parts[l.slot as LootSlot]?.[l.part] &&
        Array.isArray(l.opts) &&
        l.opts.length >= 1 &&
        l.opts.length <= 2 &&
        l.opts.every((q: unknown) => typeof q === 'string' && !!data.quirks?.[q]),
    )
    .map((l) => {
      const { ench: raw, ...rest } = l;
      const ench = sanitizeEnch(raw, data, shop, rest);
      return { ...rest, ...(ench.length ? { ench } : {}) };
    })
    .slice(-LOOT_MAX);
}
