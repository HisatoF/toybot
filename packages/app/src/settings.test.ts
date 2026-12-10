import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, migrateManual, sanitizeSettings } from './settings';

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
    expect(migrateManual(base, 0, false)).toMatchObject({ manual: false, manualPicked: false });
    const picked = sanitizeSettings({ manual: false, manualPicked: true });
    expect(migrateManual(picked, 3, true)).toBe(picked);
  });
});
