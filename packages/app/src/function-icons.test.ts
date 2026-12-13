import { describe, expect, it } from 'vitest';
import { FUNCTION_ICONS, functionIcon } from './function-icons';
import { navIcon } from './nav';

describe('窓と操作の印', () => {
  it('試合結果も対戦メニューと同じカップ・旗を使う', () => {
    expect(functionIcon('win')).toBe(navIcon('versus', 20));
    expect(functionIcon('finish')).toBe(navIcon('run', 20));
  });

  it('操作ごとに別の絵を持ち、繰り返し表示してもボタンの名前や焦点を奪わない', () => {
    const icons = FUNCTION_ICONS.map((key) => functionIcon(key, 18));
    expect(new Set(icons).size).toBe(icons.length);
    for (const svg of icons) {
      expect(svg).toContain('width="18" height="18"');
      expect(svg).toContain('aria-hidden="true"');
      expect(svg).toContain('focusable="false"');
      expect(svg).not.toMatch(/\bid=|<text|<title|undefined/);
    }
  });
});
