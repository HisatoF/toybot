import { mkdtempSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Items = Record<string, string>;
interface Store {
  load(): Items | null;
  write(items: Items): void;
}
const { carryOver, saveStore } = createRequire(import.meta.url)('../electron/save.cjs') as {
  saveStore(dir: string): Store;
  carryOver(save: Store, demo: Store | null): Items | null;
};

describe('体験版のセーブの引き継ぎ（ADR-307）', () => {
  const store = () => saveStore(mkdtempSync(join(tmpdir(), 'toybot-')));
  it('製品版のセーブがなければ体験版の分を写し、あれば触らない', () => {
    const full = store(),
      demo = store();
    expect(carryOver(full, demo)).toBeNull();
    demo.write({ 'toybot.a': '1' });
    expect(carryOver(full, demo)).toEqual({ 'toybot.a': '1' });
    demo.write({ 'toybot.a': '2' });
    expect(carryOver(full, demo)).toEqual({ 'toybot.a': '1' });
  });
  it('体験版そのものは、ほかのセーブを見ない', () => {
    expect(carryOver(store(), null)).toBeNull();
  });
});
