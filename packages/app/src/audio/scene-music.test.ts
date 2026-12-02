import { describe, expect, it } from 'vitest';
import { LEAGUES } from '@toybot/data';
import { MUSIC } from './sounds';
import { leagueMusic, menuMusic, runMusic } from './scene-music';

describe('場面ごとの BGM（ADR-173）', () => {
  it('タイトルとガレージは別の曲、ほかの画面はメニューの曲', () => {
    expect(menuMusic('garage')).toBe('garage');
    expect(menuMusic('title')).toBe('title');
    expect(menuMusic('home')).toBe('menu');
    expect(menuMusic('watch')).toBe('menu');
  });
  it('1周目は battle、改は kai、どちらもリーグの最後の相手は大一番', () => {
    const first = LEAGUES.find((l) => (l.lap ?? 1) === 1)!;
    const kai = LEAGUES.find((l) => l.lap === 2)!;
    expect(leagueMusic(first, 0)).toBe('battle');
    expect(leagueMusic(kai, 0)).toBe('kai');
    expect(leagueMusic(first, first.npcs.length - 1)).toBe('final');
    expect(leagueMusic(kai, kai.npcs.length - 1)).toBe('final');
    expect(leagueMusic(null, 0)).toBe('battle');
  });
  it('勝ち抜き戦は最後の試合だけ大一番', () => {
    expect(runMusic(0, 5)).toBe('battle');
    expect(runMusic(4, 5)).toBe('final');
  });
  it('選ばれる曲はどれも一覧にある', () => {
    for (const k of [menuMusic('garage'), leagueMusic(LEAGUES[0], 0), runMusic(0, 1)]) expect(MUSIC[k]).toBeDefined();
  });
});
