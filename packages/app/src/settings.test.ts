import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings';

describe('設定の読み込み', () => {
  it('保存が無い・壊れているときは既定の値', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings('x')).toEqual(DEFAULT_SETTINGS);
  });
  it('正しい値は残し、知らない値は既定に戻す', () => {
    expect(sanitizeSettings({ quality: 'low', motion: 'on', shake: false, intent: false })).toEqual({
      quality: 'low',
      motion: 'on',
      shake: false,
      intent: false,
    });
    expect(sanitizeSettings({ quality: 'ultra', motion: 1, shake: 'no', extra: true })).toEqual(DEFAULT_SETTINGS);
  });
});
