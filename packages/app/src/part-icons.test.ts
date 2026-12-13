import { describe, expect, it } from 'vitest';
import { GAME_DATA } from '@toybot/data';
import { chassisKind, partIcon, partKind } from './part-icons';

describe('パーツの絵', () => {
  it('「なし」以外のパーツには、どれも絵が付く（data に足すだけで絵が決まる）', () => {
    for (const [slot, parts] of Object.entries(GAME_DATA.parts))
      for (const [k, p] of Object.entries(parts)) expect([k, partKind(slot, p) === 'none']).toEqual([k, k === 'none']);
  });
  it('異なるパーツは同じ絵を使わない（ADR-182）', () => {
    const seen = new Map<string, string>();
    const twins: string[] = [];
    for (const [slot, parts] of Object.entries(GAME_DATA.parts))
      for (const [k, p] of Object.entries(parts)) {
        const kind = partKind(slot, p);
        if (kind === 'none') continue;
        if (seen.has(kind)) twins.push(`${seen.get(kind)} と ${slot}.${k}（${kind}）`);
        else seen.set(kind, `${slot}.${k}`);
      }
    expect(twins).toEqual([]);
  });
  it('性質から選ぶ: 近接・光線・足回り', () => {
    expect(partKind('main', GAME_DATA.parts.main.hammer)).toBe('melee');
    expect(partKind('main', GAME_DATA.parts.main.laser)).toBe('beam');
    expect(partKind('legs', GAME_DATA.parts.legs.treads)).toBe('treads');
  });
  it('同じ足回りでも車格や防御の異なる車体にはそれぞれ別の絵が付く', () => {
    const marks = Object.values(GAME_DATA.chassis).map((c) => {
      const mark = partIcon(chassisKind(c, GAME_DATA.parts));
      expect(mark).not.toBe(partIcon(partKind('legs', GAME_DATA.parts.legs[c.legs])));
      return mark;
    });
    expect(new Set(marks).size).toBe(marks.length);
  });
  it('装備欄では面を透かして再使用待ちを見せ、一覧と同じ形を残す', () => {
    const marks = new Set<string>();
    for (const [slot, parts] of Object.entries(GAME_DATA.parts))
      for (const [id, part] of Object.entries(parts)) {
        if (id === 'none') continue;
        const kind = partKind(slot, part);
        const small = partIcon(kind, 18);
        const card = partIcon(kind);
        expect(small).not.toContain('fill="var(');
        expect(card).toContain('fill="var(');
        expect(small).toContain('aria-hidden="true"');
        expect(small).toContain('focusable="false"');
        expect(marks.has(small), `${slot}.${id}`).toBe(false);
        marks.add(small);
      }
  });
});
