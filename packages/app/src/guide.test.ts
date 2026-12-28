import { beforeEach, describe, expect, it, vi } from 'vitest';
import { guideOff, guideOpened, guidePlayed, guidePlayedCount, guideScouted, isFirstTime, nextStep } from './guide';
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

  it('始まりの場面は、何も遊んでいない人に 1 回だけ出す（ADR-306）', () => {
    const start = { league: 0, beaten: 0 };
    expect(isFirstTime(start)).toBe(true);
    expect(isFirstTime({ league: 0, beaten: 1 })).toBe(false);
    expect(isFirstTime({ league: 2, beaten: 0 })).toBe(false);
    for (const done of [guideOpened, guidePlayed, guideOff]) {
      store.clear();
      done();
      expect(isFirstTime(start)).toBe(false);
    }
    store.clear();
    store.set('toybot.build.v1', '{}');
    expect(isFirstTime(start)).toBe(false);
  });
});
