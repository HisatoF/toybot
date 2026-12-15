import { describe, expect, it } from 'vitest';
import type { Build } from '@toybot/types';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { sim, stats } from '@toybot/engine';
import { afterMatch, START } from './league';
import { factsOf } from './stars';

// ライフルの間合いを保ち、詰められたら地雷と盾で迎える。追加効果や手動操作は使わない。
const player: Build = {
  ...DEFAULT_BUILD,
  main: 'rifle',
  sub: 'bomb',
  device: 'mine',
  chips: {
    mv: [{ if: 'always', do: 'keep' }],
    at: [{ if: 'near', do: 'place' }],
    df: [{ if: 'near', do: 'guard' }],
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
    // 散弾やねばねばボムを盾で受けても読み勝ちにはならない。ジャンプの着地を読んで勝つ必要がある。
    const earned = new Set<string>();
    for (let seed = 1; seed <= 12 && !earned.has(task); seed++) {
      const r = sim(GAME_DATA, player, opponent, LEAGUES[league].stage, seed, false);
      const outcome = afterMatch({ ...START, league }, LEAGUES, r.win, name, factsOf(r, player));
      for (const star of outcome.stars ?? []) earned.add(star);
    }
    expect(earned).toContain(task);
  });
});
