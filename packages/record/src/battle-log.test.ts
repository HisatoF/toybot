import { describe, expect, it } from 'vitest';
import type { Build } from '@toybot/types';
import { buildHash, buildKeys, canonicalBuild, lagOf, OFFLINE_LAG_MS } from './battle-log';

const PAINT = { c1: '#fff', c2: '#000', pat: 'x', em: 'y' };

const base: Build = {
  name: 'あ',
  frame: 'M',
  main: 'blaster',
  sub: 'missile',
  device: 'none',
  legs: 'dash',
  defense: 'shield',
  chips: { mv: [{ if: 'far', do: 'approach' }], at: [{ if: 'always', do: 'fire' }], df: [] },
};

describe('戦績の記録の形（ADR-133）', () => {
  it('見た目（名前・塗り・ひとこと）とキーの順は構成のハッシュに効かない', () => {
    const looks: Build = { ...base, name: 'い', tip: 'やあ', paint: { ...PAINT } };
    const { chips, ...rest } = base;
    const reordered = JSON.parse(JSON.stringify({ chips, ...rest })) as Build;
    expect(buildHash(looks)).toBe(buildHash(base));
    expect(buildHash(reordered)).toBe(buildHash(base));
    expect(canonicalBuild(looks)).not.toContain('name');
    expect(buildHash(base)).toMatch(/^[0-9a-f]{16}$/);
  });

  it('戦い方が違えばハッシュも違う', () => {
    expect(buildHash({ ...base, main: 'scatter' })).not.toBe(buildHash(base));
    expect(buildHash({ ...base, opts: { main: ['renda'] } })).not.toBe(buildHash(base));
  });

  it('索引の名前は自動対戦の分析にそろえ、重ならない', () => {
    const b: Build = {
      ...base,
      chips: { ...base.chips, df: [{ if: 'far', do: 'approach' }] },
      opts: { main: ['renda'] },
      ench: {
        sub: [
          { k: 'stat', stat: 'dmg', v: 0.1 },
          { k: 'plus', q: 'renda' },
        ],
      },
    };
    const keys = buildKeys(b).map((k) => `${k.kind} ${k.key}`);
    expect(keys).toEqual(
      expect.arrayContaining([
        'frame frame.M',
        'part main.blaster',
        'part device.none',
        'quirk main:renda',
        'ench sub:stat.dmg',
        'ench sub:plus.renda',
        'chip far>approach',
        'chip always>fire',
      ]),
    );
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('送るまでの遅れでオフラインかを決める。わからなければオンライン扱い', () => {
    expect(lagOf(1000, 2000)).toEqual({ lagMs: 1000, offline: false });
    expect(lagOf(0, OFFLINE_LAG_MS + 1)).toEqual({ lagMs: OFFLINE_LAG_MS + 1, offline: true });
    expect(lagOf(undefined, 5)).toEqual({ lagMs: null, offline: false });
    expect(lagOf(5000, 1000)).toEqual({ lagMs: 0, offline: false });
  });
});
