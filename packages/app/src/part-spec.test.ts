import { describe, expect, it } from 'vitest';
import { GAME_DATA } from '@toybot/data';
import { actionHelp } from './i18n';
import { armAxes, armRows } from './part-spec';

describe('詳しくの札の細かい数値', () => {
  const parts = GAME_DATA.parts;
  it('武装はどれもレーダーチャートが描ける（軸が3本以上、値は 0〜1）', () => {
    for (const slot of ['main', 'sub', 'device'] as const)
      for (const k of Object.keys(parts[slot])) {
        if (k === 'none') continue;
        const axes = armAxes(slot, k, 'none');
        expect([k, axes.length >= 3]).toEqual([k, true]);
        for (const a of axes) expect([k, a.label, a.v >= 0 && a.v <= 1]).toEqual([k, a.label, true]);
      }
  });
  it('今付けている物は破線で重ねる（同じ品を見ているときは重ねない）', () => {
    expect(armAxes('main', 'rifle', 'blaster').every((a) => a.base !== undefined)).toBe(true);
    expect(armAxes('main', 'rifle', 'rifle').every((a) => a.base === undefined)).toBe(true);
  });
  it('細かい数値: 撃つ武器には 1秒あたりの威力が出て、向きの特典があればそれも出る', () => {
    const rows = armRows(parts.main.blaster, parts.main.blaster);
    expect(rows.length).toBeGreaterThan(2);
    expect(rows.some(([, v]) => v === parts.main.blaster.bt)).toBe(true);
  });
  it('パーツと車体が足す行動には、どれも説明がある（ガレージの「使える行動」）', () => {
    const acts = new Set(['jump']);
    for (const slot of Object.values(parts)) for (const p of Object.values(slot)) if (p.act) acts.add(p.act);
    for (const a of acts) expect([a, actionHelp(a) !== '']).toEqual([a, true]);
  });
});
