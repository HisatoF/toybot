import { describe, expect, it } from 'vitest';
import { modeShown } from './modes';

describe('隠した戦い方（ADR-215）', () => {
  it('勝ち抜き戦はメニューに出さない', () => {
    expect(modeShown('run', '')).toBe(false);
  });
  it('?modes=all なら隠したものも出す', () => {
    expect(modeShown('run', '?modes=all')).toBe(true);
  });
});
