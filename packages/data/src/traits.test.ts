// パーツの挙動のタグ（ADR-206）: 決まり（traits.json）がパーツの数値・仕組みに正しく当たるか
import { describe, expect, it } from 'vitest';
import type { Part, Slot, Trait } from '@toybot/types';
import { buildTraits, GAME_DATA, traitFits, traitsOf, TRAITS } from './index';
import { traitsOf as wikiTraitsOf } from '../../../scripts/wiki-traits.mjs';

const SLOTS: Slot[] = ['main', 'sub', 'device', 'legs', 'defense'];
const parts = SLOTS.flatMap((slot) =>
  Object.entries(GAME_DATA.parts[slot]).map(([key, part]) => ({ slot, key, part })),
);
const keys = (slot: Slot, key: string) => traitsOf(slot, GAME_DATA.parts[slot][key]).map((t) => t.key);

describe('挙動のタグの決まり', () => {
  it('鍵は重ならず、名前は札に収まる長さ（全角 5 文字まで）で、手がかりの文がある', () => {
    expect(new Set(TRAITS.map((t) => t.key)).size).toBe(TRAITS.length);
    for (const t of TRAITS) {
      expect(t.name.length, t.key).toBeGreaterThan(0);
      expect(t.name.length, t.key).toBeLessThanOrEqual(5);
      expect(t.d.endsWith('。'), t.key).toBe(true);
    }
  });

  it('どのタグも、少なくとも 1 つのパーツに付く（付く先のないタグを残さない）', () => {
    for (const t of TRAITS) expect(parts.filter((p) => traitFits(t, p.slot, p.part)).length, t.key).toBeGreaterThan(0);
  });

  it('決まりが読む項目は、どれかのパーツに実際にある（項目の名前の書き間違いを止める）', () => {
    const read = (part: Part, path: string): unknown =>
      path
        .split('.')
        .reduce<unknown>((v, k) => (v && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined), part);
    for (const t of TRAITS) {
      const paths = [
        ...(t.any ?? []),
        ...(t.all ?? []),
        ...(t.not ?? []),
        ...Object.keys(t.min ?? {}),
        ...Object.keys(t.max ?? {}),
        ...Object.keys(t.is ?? {}),
      ];
      expect(paths.length, t.key).toBeGreaterThan(0);
      for (const p of paths)
        expect(
          parts.some((x) => read(x.part, p) !== undefined),
          `${t.key}: ${p}`,
        ).toBe(true);
    }
  });
});

describe('パーツに付くタグ', () => {
  it('数値・仕組みから決まる（溜めて撃つ・近づいて当てる・構えを貫く・押す）', () => {
    expect(keys('main', 'rifle')).toEqual(['wind']);
    expect(keys('main', 'pile')).toEqual(['wind', 'melee', 'break', 'push']);
    expect(keys('main', 'cannon')).toEqual(['wind', 'blast']);
    expect(keys('sub', 'missile')).toEqual(['wind', 'homing']);
    expect(keys('legs', 'treads')).toEqual(['slide', 'firm']);
    expect(keys('defense', 'reflector')).toEqual(['guard', 'reflect']);
  });

  it('置き物: 傷を与えて撃たない物は「待ち伏せ」、勝手に撃つ物は「自動で撃つ」', () => {
    expect(keys('device', 'mine')).toEqual(['trap']);
    expect(keys('device', 'turret')).toEqual(['sentry']);
    // 「待ち伏せ」は装置だけ（傷のある主武器には付かない）
    expect(
      parts.filter((p) => p.slot !== 'device').some((p) => traitsOf(p.slot, p.part).some((t) => t.key === 'trap')),
    ).toBe(false);
  });

  it('「なし」のパーツと、無いパーツにはタグが付かない', () => {
    expect(keys('sub', 'none')).toEqual([]);
    expect(keys('device', 'none')).toEqual([]);
    expect(traitsOf('main', undefined)).toEqual([]);
  });

  it('パーツの数値を変えると、タグも付く・外れる（パーツにタグの名前は書かない）', () => {
    const rifle = GAME_DATA.parts.main.rifle;
    const { aim: _aim, ...quick } = rifle as Part & { aim?: number };
    expect(traitsOf('main', quick as Part).map((t) => t.key)).not.toContain('wind');
    expect(traitsOf('main', { ...rifle, pierce: true }).map((t) => t.key)).toContain('break');
  });

  it('決まりの並びが、札に出す順', () => {
    const order = TRAITS.map((t) => t.key);
    for (const p of parts) {
      const got = traitsOf(p.slot, p.part).map((t) => order.indexOf(t.key));
      expect(got, p.key).toEqual([...got].sort((a, b) => a - b));
    }
  });

  it('決まりの表を差し替えられる（slots・min・max・is・not）', () => {
    const table: Trait[] = [
      { key: 'a', name: 'A', d: 'a。', slots: ['sub'], any: ['dmg'] },
      { key: 'b', name: 'B', d: 'b。', min: { dmg: 1 }, not: ['melee'] },
      { key: 'c', name: 'C', d: 'c。', is: { act: 'guard' } },
    ];
    expect(traitsOf('main', GAME_DATA.parts.main.rifle, table).map((t) => t.key)).toEqual(['b']);
    expect(traitsOf('main', GAME_DATA.parts.main.drill, table).map((t) => t.key)).toEqual([]);
    expect(traitsOf('defense', GAME_DATA.parts.defense.shield, table).map((t) => t.key)).toEqual(['c']);
  });
});

describe('構成のタグ（作戦タブの「パーツの特徴」）', () => {
  it('積んでいるパーツごとに出し、タグのないスロットは出さない', () => {
    const b = { main: 'pile', sub: 'none', device: 'spring', legs: 'treads', defense: 'none' };
    const rows = buildTraits(GAME_DATA, b);
    expect(rows.map((r) => r.slot)).toEqual(['main', 'device', 'legs']);
    expect(rows[0].traits.map((t) => t.key)).toEqual(['wind', 'melee', 'break', 'push']);
    expect(rows.every((r) => r.traits.length > 0)).toBe(true);
  });
});

describe('Wiki の一覧（一覧-挙動のタグ）', () => {
  it('一覧を作る側（scripts/wiki-traits.mjs）の当て方が、data と同じ結果になる', () => {
    for (const p of parts)
      expect(
        wikiTraitsOf(TRAITS, p.slot, p.part).map((t) => t.key),
        `${p.slot}.${p.key}`,
      ).toEqual(traitsOf(p.slot, p.part).map((t) => t.key));
  });
});
