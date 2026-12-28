/**
 * 初めて勝った後の、短い場面の台本（ADR-310）。1 回だけ出す。
 * 始まりで助けた人形が跳ねてきて声をかけ、机の奥の金のカップを一緒に見る。絵は render の FirstWinView。
 */
import { FIRST_WIN, FirstWinView, type BattleView } from '@toybot/render';
import { TalkScene, type Script } from './after-scene';
import { t } from './i18n';

export const FIRST_WIN_SCRIPT: Script = {
  end: FIRST_WIN.end,
  beats: [
    { at: 0.01, cue: 'in', sounds: [['boing', -0.3, 0.7, 1.3]] },
    {
      at: FIRST_WIN.say,
      cue: 'say',
      sounds: [
        ['cheer', 0, 1, 1],
        ['boing', 0, 0.6, 1.5],
      ],
    },
    { at: FIRST_WIN.goal, cue: 'goal', sounds: [['boing', 0, 0.7, 1.4]] },
    { at: FIRST_WIN.cup, cue: 'cup', sounds: [['chipHeal', 0, 1.1, 1]] },
  ],
  lines: [
    { from: FIRST_WIN.say, to: FIRST_WIN.goal - 0.35, text: () => t('fwThanks') },
    { from: FIRST_WIN.goal, to: FIRST_WIN.cup + 0.25, text: () => t('fwInvite') },
  ],
};

export const firstWinScene = (view: BattleView) => new TalkScene(view, FIRST_WIN_SCRIPT, () => new FirstWinView());
