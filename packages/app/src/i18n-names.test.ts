// 行動・条件・狙い方の英語名が、データの鍵のぶん全部あるか（足し忘れると、英語の画面に鍵がそのまま出る）
import { describe, expect, it } from 'vitest';
import { AIMS, GAME_DATA, TRAITS } from '@toybot/data';
import { AIM_KEYS } from '@toybot/types';
import { ACTIONS_EN, AIMS_EN, CHASSIS_DESC_EN, CONDS_EN, PARTS_EN, PART_BONUS_EN, PART_DESC_EN } from './i18n-en';
import { TRAITS_EN } from './i18n-traits';

describe('英語名の表', () => {
  it('行動と条件は、データの鍵と同じだけある', () => {
    expect(Object.keys(ACTIONS_EN).sort()).toEqual(Object.keys(GAME_DATA.actions).sort());
    expect(Object.keys(CONDS_EN).sort()).toEqual(Object.keys(GAME_DATA.conditions).sort());
  });
  it('狙い方（チーム戦の狙いの札）は、日本語も英語も鍵と同じだけある', () => {
    expect(Object.keys(AIMS_EN).sort()).toEqual([...AIM_KEYS].sort());
    expect(Object.keys(AIMS).sort()).toEqual([...AIM_KEYS].sort());
  });
  it('パーツと車体の英語名・説明は、データの鍵と同じだけあり、空白がない', () => {
    const partKeys = [...new Set(Object.values(GAME_DATA.parts).flatMap((ps) => Object.keys(ps)))].sort();
    expect(Object.keys(PARTS_EN).sort()).toEqual(partKeys);
    expect(Object.keys(PART_DESC_EN).sort()).toEqual(partKeys);
    for (const k of partKeys) expect(PART_DESC_EN[k].length, k).toBeGreaterThan(0);
    expect(Object.keys(CHASSIS_DESC_EN).sort()).toEqual(Object.keys(GAME_DATA.chassis).sort());
    const bonusJa = [
      ...new Set(
        Object.values(GAME_DATA.parts).flatMap((ps) =>
          Object.values(ps)
            .map((p) => p.bt)
            .filter(Boolean),
        ),
      ),
    ];
    for (const bt of bonusJa) expect(PART_BONUS_EN[bt as string]?.length, bt as string).toBeGreaterThan(0);
  });
  it('パーツの挙動のタグ（ADR-206）は、データの鍵と同じだけあり、名前と手がかりの文がある', () => {
    expect(Object.keys(TRAITS_EN).sort()).toEqual(TRAITS.map((t) => t.key).sort());
    for (const [k, [name, hint]] of Object.entries(TRAITS_EN)) {
      expect(name.length, k).toBeGreaterThan(0);
      expect(hint.endsWith('.'), k).toBe(true);
    }
  });
});
