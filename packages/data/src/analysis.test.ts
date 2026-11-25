import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from './index';
import { PART_EVIDENCE, PART_PROFILES, knownTags, matchTags, profileKeys, validateProfiles } from './analysis';

describe('パーツの見立て（マスクデータ、ADR-121）', () => {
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
});
