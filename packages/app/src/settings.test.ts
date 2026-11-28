import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings';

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
  it('「自分で動かす」は、自分で選んだ値だけを使う（最初の状態が切だった頃の保存は、入に戻す）', () => {
    expect(sanitizeSettings({ manual: false }).manual).toBe(true);
    expect(sanitizeSettings({ manual: false, manualPicked: true }).manual).toBe(false);
    expect(sanitizeSettings({ manual: true, manualPicked: true }).manual).toBe(true);
  });
});
