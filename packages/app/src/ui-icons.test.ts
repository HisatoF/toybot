import { describe, expect, it, vi } from 'vitest';
import { GARAGE_TABS, garageTabs, tabIcon } from './garage-tabs';
import { DEST_LABEL, navIcon, type Dest } from './nav';
import { shopTabs } from './shop-screen';

describe('画面の目印', () => {
  it('行き先と分類は絵だけでも区別でき、文字の読み上げを重ねない', () => {
    const dest = Object.keys(DEST_LABEL) as Dest[];
    const icons = [
      ...dest.map((key) => navIcon(key, 24)),
      navIcon('free', 24),
      navIcon('predict', 24),
      navIcon('back', 24),
      ...GARAGE_TABS.map((tab) => tabIcon(tab, 24)),
    ];
    expect(new Set(icons).size).toBe(icons.length);
    for (const svg of icons) {
      expect(svg).toContain('viewBox="0 0 24 24" width="24" height="24"');
      expect(svg).toContain('aria-hidden="true"');
      expect(svg).toContain('focusable="false"');
      expect(svg).not.toMatch(/\bid=|<title|<text|undefined/);
    }
  });

  it('店とガレージで同じ分類の絵を共用し、操作先と名前をそれぞれ保つ', () => {
    const element = () => {
      const attrs = new Map<string, string>();
      return { append: vi.fn(), setAttribute: attrs.set.bind(attrs), getAttribute: attrs.get.bind(attrs) };
    };
    vi.stubGlobal('document', { createElement: element });
    try {
      const go = vi.fn();
      const buy = vi.fn();
      const garage = garageTabs('chips', go);
      const shop = shopTabs('cond', buy);
      expect(garage).toHaveLength(4);
      expect(shop).toHaveLength(3);
      shop.forEach((b, i) => expect(b.innerHTML).toBe(garage[i].innerHTML));
      expect(shop[2].title).not.toBe(garage[2].title);
      for (const tabs of [garage, shop]) {
        tabs.forEach((b, i) => {
          expect(b.getAttribute('aria-keyshortcuts')).toBe(String(i + 1));
          expect(b.getAttribute('aria-pressed')).toBe(String(i === 2));
          b.onclick?.call(b, {} as PointerEvent);
        });
      }
      expect(go.mock.calls.flat()).toEqual(['chassis', 'arms', 'chips', 'paint']);
      expect(buy.mock.calls.flat()).toEqual(['chassis', 'arms', 'cond']);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
