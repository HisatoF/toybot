import { describe, expect, it } from 'vitest';
import { COACH, GAME_DATA, LEAGUES, NPCS, PRESETS } from './index';
import {
  CHIP_EVIDENCE,
  LESSONS,
  PART_EVIDENCE,
  PART_PROFILES,
  knownTags,
  matchTags,
  profileKeys,
  soloConds,
  validateProfiles,
} from './analysis';

describe('パーツの見立て（マスクデータ、ADR-121・132）', () => {
  it('すべてのパーツに見立てがあり、物差し・組み合わせ・項目が実在する', () => {
    expect(validateProfiles(GAME_DATA)).toEqual([]);
  });
  it('抜けや知らない物差しを見つける', () => {
    const { ['main.blaster']: _gone, ...rest } = PART_PROFILES;
    const bad = { ...rest, 'main.rifle': { ...PART_PROFILES['main.rifle'], goodVs: ['nope'] } };
    expect(validateProfiles(GAME_DATA, bad)).toEqual([
      '見立て: main.blaster がない',
      '見立て main.rifle: 物差し nope がない',
    ]);
  });
  it('NPC の物差しはすべて知っている名前', () => {
    const tags = knownTags(GAME_DATA);
    for (const n of NPCS) for (const t of matchTags(GAME_DATA, n)) expect(tags.has(t)).toBe(true);
  });
  it('自動対戦の根拠がすべてのパーツぶんある（パーツを足したら npm run parts:profile）', () => {
    expect(Object.keys(PART_EVIDENCE.parts).sort()).toEqual(profileKeys(GAME_DATA).sort());
  });
  it('強さスコアとマシンスペックがすべてのパーツぶんある（ADR-132）', () => {
    for (const e of Object.values(PART_EVIDENCE.parts)) {
      expect(e.strength?.best).toBeGreaterThanOrEqual(0);
      expect(e.spec?.hp).toBeGreaterThan(0);
    }
  });
  it('AIチップ1枚ずつの根拠が条件 × 行動のすべてぶんある（条件や行動を足したら npm run parts:profile）', () => {
    // チーム向けの条件は 1 対 1 では成り立たないので、ここには入らない（soloConds）
    const want = Object.keys(GAME_DATA.actions).flatMap((a) => soloConds(GAME_DATA).map((c) => `${c}>${a}`));
    expect(Object.keys(CHIP_EVIDENCE.chips).sort()).toEqual(want.sort());
  });
});

describe('リーグ前半の狙い（lessons.json、ADR-177）', () => {
  it('並びは leagues.json の頭と同じで、見本・パーツ・チップは実在する', () => {
    for (const lg of new Set(LESSONS.map((l) => l.league))) {
      const want = LESSONS.filter((l) => l.league === lg).map((l) => l.npc);
      expect(LEAGUES.find((l) => l.key === lg)?.npcs.slice(0, want.length)).toEqual(want);
    }
    const bad: string[] = [];
    for (const l of LESSONS)
      for (const b of [...l.before, ...l.keys]) {
        if (b.preset && !PRESETS.some((p) => p.name === b.preset)) bad.push(`${l.npc}: 見本 ${b.preset}`);
        for (const [slot, key] of Object.entries(b.parts ?? {}))
          if (slot !== 'frame' && !(GAME_DATA.parts as Record<string, Record<string, unknown>>)[slot]?.[key as string])
            bad.push(`${l.npc}: ${slot}.${key}`);
        for (const c of b.add ?? [])
          if (!GAME_DATA.conditions[c.if] || !GAME_DATA.actions[c.do]) bad.push(`${l.npc}: ${c.if}→${c.do}`);
      }
    expect(bad).toEqual([]);
  });
});

describe('案内の直し方（coach.json、ADR-178）', () => {
  it('前半の相手（最初の1人を除く）に案内があり、直し方は狙いの1つめの答えと同じ', () => {
    for (const l of LESSONS.slice(1)) {
      expect(COACH[l.npc], l.npc).toBeDefined();
      const fix = COACH[l.npc]!.fix;
      if (!fix) continue;
      const key = l.keys[0]!;
      expect({ preset: fix.preset, add: fix.add, parts: fix.parts }, l.npc).toEqual({
        preset: key.preset,
        add: key.add,
        parts: key.parts,
      });
    }
  });
});
