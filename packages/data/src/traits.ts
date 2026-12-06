/**
 * パーツの挙動のタグ（ADR-206）。タグの決まり（json/traits.json）を、パーツの数値・仕組みに当てて、付くタグを出す。
 * パーツにタグの名前は書かない: パーツを足す・数値を変えると、タグは自動で付く・外れる。
 */
import type { Build, GameData, Part, Slot, Trait } from '@toybot/types';
import traits from '../json/traits.json' with { type: 'json' };

/** タグの決まり。並びが、札に出す順（先頭ほど先に出す） */
export const TRAITS: readonly Trait[] = traits as Trait[];

/** パーツの項目を名前で読む（弾の項目は sh.burst のように点でつなぐ） */
function read(part: Part, path: string): unknown {
  let v: unknown = part;
  for (const k of path.split('.')) v = v && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined;
  return v;
}
const has = (part: Part, path: string): boolean => {
  const v = read(part, path);
  return !!v;
};
const num = (part: Part, path: string): number | null => {
  const v = read(part, path);
  return typeof v === 'number' ? v : null;
};

/** そのタグが、このスロットのこのパーツに付くか */
export function traitFits(t: Trait, slot: Slot, part: Part): boolean {
  if (t.slots && !t.slots.includes(slot)) return false;
  if (t.any && !t.any.some((p) => has(part, p))) return false;
  if (t.all && !t.all.every((p) => has(part, p))) return false;
  if (t.not && t.not.some((p) => has(part, p))) return false;
  if (t.min && !Object.entries(t.min).some(([p, v]) => (num(part, p) ?? -Infinity) >= v)) return false;
  if (t.max && !Object.entries(t.max).some(([p, v]) => (num(part, p) ?? Infinity) <= v)) return false;
  if (t.is && !Object.entries(t.is).every(([p, v]) => read(part, p) === v)) return false;
  return true;
}

/** パーツに付く挙動のタグ（決まりの並びの順） */
export function traitsOf(slot: Slot, part: Part | undefined, table: readonly Trait[] = TRAITS): Trait[] {
  return part ? table.filter((t) => traitFits(t, slot, part)) : [];
}

/** 構成に積んでいるパーツのタグを、スロットごとに出す（タグのないスロットは出さない）。作戦を組むときの手がかりに使う */
export function buildTraits(
  data: GameData,
  b: Pick<Build, Slot>,
  slots: readonly Slot[] = ['main', 'sub', 'device', 'legs', 'defense'],
): { slot: Slot; part: string; traits: Trait[] }[] {
  return slots
    .map((slot) => ({ slot, part: b[slot], traits: traitsOf(slot, data.parts[slot][b[slot]]) }))
    .filter((r) => r.traits.length > 0);
}
