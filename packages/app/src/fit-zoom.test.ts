import { describe, expect, it } from 'vitest';
import { DESIGN_WIDTH, zoomFor } from './fit-zoom';

describe('細い画面では、同じ並びを縮めて見せる', () => {
  it('基準の幅（Steam Deck の 1280）以上は、そのまま', () => {
    expect(zoomFor(DESIGN_WIDTH)).toBe(1);
    expect(zoomFor(1920)).toBe(1);
  });

  it('基準より細いと、幅の割合で縮める（縮めた後の並びの幅が、基準の 1280 になる）', () => {
    expect(zoomFor(1000)).toBe(0.781);
    expect(zoomFor(640)).toBe(0.5);
    for (const w of [1279, 1000, 800, 700, 500]) expect(Math.round(w / zoomFor(w))).toBeGreaterThanOrEqual(1279);
  });

  it('幅が 0 に近くても、割合は 0 にならない', () => {
    expect(zoomFor(0)).toBe(0.25);
    expect(zoomFor(100)).toBe(0.25);
  });
});
