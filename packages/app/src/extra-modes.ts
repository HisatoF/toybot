/**
 * リーグ戦のほかの遊び方の画面と、その試合の始め方（main.ts から分けた）:
 * - 勝ち抜き戦（試作。run-screen.ts）: 結果は勝ち抜き戦の画面が受け取り、戻る先も勝ち抜き戦
 * - チーム戦（2 対 2。team-screen.ts、ADR-196・203）: 自分のマシン 2 台と相手の 2 台で戦う。お試しなので賞金と進みは変えない
 */
import type { Build } from '@toybot/types';
import type { Wallet } from '@toybot/economy';
import type { BattleScreen } from './battle';
import { fieldable, machines } from './machines';
import { RunScreen } from './run-screen';
import { runFoe } from './run';
import { TeamScreen } from './team-screen';
import { runMusic } from './audio/scene-music';
import { t } from './i18n';

export interface ModeHooks {
  battle: BattleScreen;
  /** 自分のマシン（いまガレージにある構成）と、持ち物 */
  mine: () => Build;
  wallet: () => Wallet;
  /** 今いるリーグの番号 */
  league: () => number;
  /** 試合の画面へ。back = 試合の「戻る」の行き先 */
  toBattle: (back: 'run' | 'team') => void;
  home: () => void;
  /** ガレージへ（チーム戦のマシンを足す） */
  garage: () => void;
}

export function extraModes(hk: ModeHooks): { runScr: RunScreen; teamScr: TeamScreen } {
  const runScr: RunScreen = new RunScreen({
    mine: hk.mine,
    home: hk.home,
    fight: (r) => {
      hk.battle.start({
        a: r.build,
        b: runFoe(r)!,
        stage: r.stages[r.step],
        seed: r.seeds[r.step],
        mine: true,
        mood: r.step,
        music: runMusic(r.step, r.foes.length),
        manual: true,
        backLabel: t('runNext'),
        onResult: (win) => runScr.result(win),
      });
      hk.toBattle('run');
    },
  });
  const teamScr: TeamScreen = new TeamScreen({
    own: () => fieldable(machines(), hk.mine(), hk.wallet()),
    cur: () => machines().cur,
    league: hk.league,
    home: hk.home,
    garage: hk.garage,
    fight: (m) => {
      hk.battle.start({
        a: m.me,
        b: m.foes[0],
        mates: [m.mate, m.foes[1]],
        mateMine: true,
        stage: m.stage,
        seed: Math.floor(Math.random() * 1e9),
        mine: true,
        mood: hk.league(),
        manual: true,
        backLabel: t('teamBack'),
        onResult: () => (teamScr.played(), t('teamNote')),
      });
      hk.toBattle('team');
    },
  });
  return { runScr, teamScr };
}
