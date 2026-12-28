/**
 * リーグの優勝の場面の台本（ADR-311〜314）。結果の札の前に、リーグごとに 1 回だけ出す。絵は render の LeagueWinView。
 *
 * - 1 周目: いたずら団から取りもどしたバッジをケースにはめ、机の奥の 1・2・3 の台を登る。ブリキで 3 の台、ゼンマイで 2 の台、ラジコンでは
 *   1 の台に次のリーグの最後の相手が現れる。チャンピオンで 4 つ目がそろい、1 の台へ跳び上がって金のカップを受け取る
 * - 改リーグ: 仲直り。リーグごとに、勝った相手がお祝いに加わり、金のふちのバッジをくれる
 */
import { LEAGUES } from '@toybot/data';
import { FIT, LEAGUE_WIN, LeagueWinView, fitAt, type BattleView, type LeagueShow } from '@toybot/render';
import type { League } from '@toybot/types';
import { promoOf } from '@toybot/economy';
import { TalkScene, type Script } from './after-scene';
import { npcName, t, type UiKey } from './i18n';
import { lastRival, prizeBadge } from './league-story';

/** そのリーグの優勝の場面に、だれが・どの段に立つか */
export function leagueShow(cleared: League, leagues: readonly League[] = LEAGUES): LeagueShow {
  const lap = (l: League) => l.lap ?? 1;
  const round = leagues.filter((l) => lap(l) === lap(cleared));
  const i = round.findIndex((l) => l.key === cleared.key);
  const badge = prizeBadge(cleared);
  if (lap(cleared) > 1) return { step: 1, crown: true, guests: round.slice(0, i + 1).map(lastRival), badge };
  const left = round.length - 1 - i;
  if (left === 0) return { step: 1, crown: true, guests: [], badge };
  if (left === 1) return { step: 2, crown: false, guard: lastRival(round[i + 1]), guests: [], badge };
  return { step: left === 2 ? 2 : 3, crown: false, guests: [], badge };
}

/** せりふ（リーグの鍵ごとに 2 つ）。{0} は最後に倒した相手 */
const LINES: Record<string, [UiKey, UiKey]> = {
  tin: ['lsTin', 'lsTin2'],
  windup: ['lsWindup', 'lsWindup2'],
  rc: ['lsRc', 'lsRc2'],
  champ: ['lsChamp', 'lsChamp2'],
  tin2: ['lsTinK', 'lsTinK2'],
  windup2: ['lsWindupK', 'lsWindupK2'],
  rc2: ['lsRcK', 'lsRcK2'],
  champ2: ['lsChampK', 'lsChampK2'],
};

export function leagueScript(cleared: League, show: LeagueShow): Script {
  const { land, say, turn, frame, end } = LEAGUE_WIN;
  const [one, two] = LINES[cleared.key] ?? LINES.tin;
  const name = show.guard?.build.name ?? promoOf(cleared);
  const text = (key: UiKey) => () => t(key).replace('{0}', npcName(name));
  const beats: Script['beats'] = [
    { at: 0.25, cue: 'leap', sounds: [['dash', 0, 1.1, 0.8]] },
    { at: land, cue: 'land', sounds: [['land', 0, 1, 1.15]] },
    { at: say, cue: 'say', sounds: [['cheer', 0, 1, 1]] },
  ];
  // 4 つ目のバッジがそろうリーグでは、1 の台へ跳び上がってから受け取る
  const top = show.crown && fitAt(show) < turn ? turn + 0.55 : land + 0.05;
  if (show.crown) beats.push({ at: top, cue: 'cup', sounds: [['chipHeal', 0, 1.2, 0.9]] });
  if (show.guests.length) beats.push({ at: say + 1.5, cue: 'guest', sounds: [['land', 0, 0.6, 1.3]] });
  if (show.guard)
    beats.push({
      at: turn + 0.6,
      cue: 'guard',
      sounds: [
        ['land', 0, 1.1, 0.85],
        ['charge', 0, 1, 0.8],
      ],
    });
  else
    beats.push({
      at: turn,
      cue: 'turn',
      sounds: [
        ['applause', 0, 1, 1],
        ['boing', 0, 0.6, 1.4],
      ],
    });
  if (show.badge)
    beats.push({
      at: fitAt(show) + FIT.long,
      cue: 'badge',
      sounds: [
        ['guard', 0.2, 1, 1.25],
        ['chipHeal', 0.2, 1.1, 1],
      ],
    });
  return {
    end,
    beats: beats.sort((a, b) => a.at - b.at),
    lines: [
      { from: say, to: turn - 0.3, text: text(one) },
      { from: turn + (show.guard ? 0.5 : 0), to: frame + 0.1, text: text(two) },
    ],
  };
}

export function leagueScene(view: BattleView, cleared: League): TalkScene {
  const show = leagueShow(cleared);
  return new TalkScene(view, leagueScript(cleared, show), () => new LeagueWinView(show));
}
