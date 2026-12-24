import { beforeEach, describe, expect, it, vi } from 'vitest';
import { guidePlayed, guidePlayedCount, guideScouted, nextStep } from './guide';
import type { Build } from '@toybot/types';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
});

// 作戦チップが空の構成（読みチップ未使用）
const build = { chips: { mv: [], at: [], df: [] } } as unknown as Build;

describe('はじめての案内', () => {
  beforeEach(() => store.clear());

  it('試合 → 下見 → 読みチップの順に、一歩ずつ出す', () => {
    expect(guidePlayedCount()).toBe(0);
    expect(nextStep(build, false)).toBe('fight');
    guidePlayed();
    expect(nextStep(build, false)).toBe('scout');
    guideScouted();
    expect(nextStep(build, false)).toBe('read');
  });

  it('リーグが進んでいる人には、まず1試合とは言わない', () => {
    expect(nextStep(build, false, true)).toBe('scout');
  });
});
