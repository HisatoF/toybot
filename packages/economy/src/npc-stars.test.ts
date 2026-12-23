import { describe, expect, it } from 'vitest';
import type { Build } from '@toybot/types';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { sim, stats } from '@toybot/engine';
import { afterMatch, START } from './league';
import { factsOf } from './stars';

// 留まってライフルで迎え撃ち、近づかれたら地雷を置く。追加効果や手動操作は使わない。
const player: Build = {
  ...DEFAULT_BUILD,
  main: 'rifle',
  sub: 'bomb',
  device: 'mine',
  chips: {
    mv: [{ if: 'always', do: 'hold' }],
    at: [{ if: 'near', do: 'place' }],
    // ジシャクヤ改の着地に合わせて盾を構える。近づいた時点で構えるとジャストガードには早すぎる。
    df: [{ if: 'ewind', do: 'guard' }],
  },
};

describe('チャンピオンリーグ・改の星を実戦で取れる', () => {
  it.each([
    ['ジシャクヤ改', 'read'],
    ['ドスコイ改', 'ko'],
  ] as const)('%s に勝って %s を獲得できる', (name, task) => {
    const league = LEAGUES.findIndex((l) => l.key === 'champ2');
    const opponent = NPCS.find((n) => n.name === name)!;
    expect(stats(GAME_DATA, player).valid).toBe(true);
    // 全部の組が開いている進み（ADR-295）
    const [p, q, r3] = LEAGUES[league].npcs;
    const progress = { ...START, league, stars: { [p]: 7, [q]: 7, [r3]: 7 } };
    const earned = new Set<string>();
    for (let seed = 1; seed <= 12 && !earned.has(task); seed++) {
      const r = sim(GAME_DATA, player, opponent, LEAGUES[league].stage, seed, false);
      const outcome = afterMatch(progress, LEAGUES, r.win, name, factsOf(r, player));
      for (const star of outcome.stars ?? []) earned.add(star);
    }
    expect(earned).toContain(task);
  });
});
