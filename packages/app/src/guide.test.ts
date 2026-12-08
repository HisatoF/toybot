import { beforeEach, describe, expect, it, vi } from 'vitest';
import { guideManualShown, guidePlayed, manualUnlocked, nextStep } from './guide';
import type { Build } from '@toybot/types';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
});

// 作戦チップが空の構成（読みチップ未使用）
const build = { chips: { mv: [], at: [], df: [] } } as unknown as Build;

describe('「自分で動かす」の解放（ADR-210）', () => {
  beforeEach(() => store.clear());

  it('初試合前は未解放で、案内はまず1試合', () => {
    expect(manualUnlocked()).toBe(false);
    expect(nextStep(build, false)).toBe('fight');
  });

  it('1試合終えると解放され、案内は1回だけ出る', () => {
    guidePlayed();
    expect(manualUnlocked()).toBe(true);
    expect(nextStep(build, false)).toBe('manual');
    guideManualShown();
    expect(nextStep(build, false)).not.toBe('manual');
  });

  it('リーグが進んでいる既存プレイヤーには解放案内を出さない', () => {
    guidePlayed();
    expect(manualUnlocked(true)).toBe(true);
    expect(nextStep(build, false, true)).not.toBe('manual');
  });
});
