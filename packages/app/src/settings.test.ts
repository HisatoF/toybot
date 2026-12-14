import { describe, expect, it, vi } from 'vitest';
import {
  applyManualMigration,
  DEFAULT_SETTINGS,
  loadSettings,
  migrateManual,
  sanitizeSettings,
  settings,
} from './settings';

describe('設定の読み込み', () => {
  it('保存が無い・壊れているときは既定の値', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings('x')).toEqual(DEFAULT_SETTINGS);
  });
  it('正しい値は残し、知らない値は既定に戻す', () => {
    expect(
      sanitizeSettings({
        quality: 'low',
        motion: 'on',
        shake: false,
        intent: false,
        aimGuide: true,
        manual: false,
        manualPicked: true,
        master: 25,
        bgm: 0,
        se: 100,
      }),
    ).toEqual({
      quality: 'low',
      motion: 'on',
      shake: false,
      intent: false,
      aimGuide: true,
      manual: false,
      manualPicked: true,
      manualMigrationDone: false,
      master: 25,
      bgm: 0,
      se: 100,
    });
    expect(
      sanitizeSettings({ quality: 'ultra', motion: 1, shake: 'no', master: 33, bgm: -1, se: '75', extra: true }),
    ).toEqual(DEFAULT_SETTINGS);
  });
  it('「自分で動かす」は既定が切で、自分で選んだ値だけを使う（ADR-210）', () => {
    expect(sanitizeSettings(null).manual).toBe(false);
    expect(sanitizeSettings({ manual: true }).manual).toBe(false);
    expect(sanitizeSettings({ manual: false, manualPicked: true }).manual).toBe(false);
    expect(sanitizeSettings({ manual: true, manualPicked: true }).manual).toBe(true);
  });
  it('移行: 試合済み・未選択の既存プレイヤーは入を維持し、未試合は切のまま', () => {
    const base = sanitizeSettings(null);
    expect(migrateManual(base, 1, false)).toMatchObject({ manual: true, manualPicked: true });
    expect(migrateManual(base, 0, true)).toMatchObject({ manual: true, manualPicked: true });
    expect(migrateManual(base, 0, false)).toMatchObject({
      manual: false,
      manualPicked: false,
      manualMigrationDone: true,
    });
    const picked = sanitizeSettings({ manual: false, manualPicked: true });
    expect(migrateManual(picked, 3, true)).toBe(picked);
  });
});

describe('手動移動の初回移行', () => {
  it('未試合で起動したプレイヤーは初戦後に再起動しても、手動移動が勝手に入らない', () => {
    const storage = new Map<string, string>();
    const setItem = vi.fn((key: string, value: string) => storage.set(key, value));
    vi.stubGlobal('localStorage', { getItem: (key: string) => storage.get(key) ?? null, setItem });
    vi.stubGlobal('document', { documentElement: { classList: { toggle: vi.fn() } } });
    try {
      loadSettings();
      applyManualMigration(0, false);
      expect(settings().manual).toBe(false);
      expect(setItem).toHaveBeenCalledTimes(1);

      loadSettings();
      applyManualMigration(1, true);
      expect(settings()).toMatchObject({ manual: false, manualPicked: false, manualMigrationDone: true });
      expect(setItem).toHaveBeenCalledTimes(1);
    } finally {
      storage.clear();
      loadSettings();
      vi.unstubAllGlobals();
    }
  });
});
