import { describe, expect, it } from 'vitest';
import { STAGE_AMB } from './ambience';
import { SOUND_CREDITS } from './credits';
import { MUSIC, SOUNDS } from './sounds';

declare global {
  interface ImportMeta {
    /** Vite（vitest）がテストを読むときに、合うファイルの一覧に置き換える */
    glob(pattern: string): Record<string, unknown>;
  }
}

/** public/sounds/ にあるファイル（public/sounds/ からの場所） */
const ON_DISK = new Set(
  Object.keys(import.meta.glob('../../public/sounds/**/*.ogg')).map((k) => k.split('public/sounds/')[1]),
);

describe('音の素材の記録（ADR-116）', () => {
  const used = new Set<string>([
    ...Object.values(SOUNDS).flatMap((d) => d.files),
    ...Object.values(MUSIC).map((m) => m.file),
    ...Object.values(STAGE_AMB).flatMap((ls) => ls.map((l) => `amb/${l.file}.ogg`)),
    'amb/crickets.ogg',
  ]);
  const credited = new Set(SOUND_CREDITS.flatMap((c) => c.files));
  it('使う音のファイルがあり、どれもクレジットに載っている', () => {
    for (const f of used) {
      expect(ON_DISK.has(f), f).toBe(true);
      expect(credited.has(f), f).toBe(true);
    }
  });
});
