/**
 * リーグの物語（ADR-312）: 最後の相手が場所をひとりじめし、勝つたびに観客の人形が戻り、最後の試合に勝つとバッジと場所が戻る。
 * リーグの進みから、机の上の様子（render の StoryState）と、試合の前に挟む場面を決める。話すのは旗の人形だけ。
 *
 * 物語のあるリーグは TALES の表に 1 つずつ足す。表にないリーグでは、ケースのバッジだけが増える。
 */
import { ARRIVE, ArriveView, BOSS_IN, BossInView, isBadge, type BadgeKey, type StoryState } from '@toybot/render';
import type { BattleView, Guest } from '@toybot/render';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import type { League } from '@toybot/types';
import { promoOf } from '@toybot/economy';
import { TalkScene, type AfterScene, type Script } from './after-scene';
import { npcName, t, type UiKey } from './i18n';
import type { NextMatch } from './menu-panels';

export type Chapter = 'arrive' | 'boss';
interface Tale {
  /** 最後の相手が居すわるのは、何人倒した後か（ブリキは、始まりの場面と初戦が先にある） */
  from: number;
  lines: Record<Chapter, [UiKey, UiKey]>;
}
const TALES: Partial<Record<string, Tale>> = {
  tin: { from: 1, lines: { arrive: ['stTinArrive', 'stTinArrive2'], boss: ['stTinBoss', 'stTinBoss2'] } },
};

/** 制覇したリーグの数だけ、ケースにバッジがはまっている */
export const earned = (league: number, leagues: readonly League[] = LEAGUES): BadgeKey[] =>
  leagues
    .slice(0, league)
    .map((l) => l.key)
    .filter(isBadge);
/** 優勝の場面でケースにはめるバッジ（物語のあるリーグだけ） */
export const prizeBadge = (lg: League): BadgeKey | undefined => (TALES[lg.key] && isBadge(lg.key) ? lg.key : undefined);

export const lastRival = (lg: League): Guest => {
  const build = NPCS.find((n) => n.name === promoOf(lg))!;
  return { build, r: GAME_DATA.frames[build.frame].r };
};

/** 居すわられた直後にも残っている観客の割合。ここから、最後の試合の前までに全員が戻る */
const BRAVE = 0.12;

export interface LeagueStory {
  state: StoryState;
  /** 試合の前に挟む場面（まだ見ていなければ出す） */
  chapter?: Chapter;
}

/** 次のリーグ戦の、机の上の様子。league = 制覇したリーグの数 */
export function leagueStory(league: number, next: NextMatch): LeagueStory {
  const lg = next.league;
  const badges = earned(league);
  const tale = lg && TALES[lg.key];
  const badge = lg && prizeBadge(lg);
  const k = next.beaten;
  if (!lg || !tale || !badge || k < tale.from) return { state: { badges } };
  const last = lg.npcs.length - 1;
  const crowd = (n: number) => BRAVE + ((1 - BRAVE) * (n - tale.from)) / (last - tale.from);
  // 負けて挑み直すときは、もう席にいる
  const back = k > tale.from && !next.retry ? crowd(k) - crowd(k - 1) : 0;
  const state: StoryState = { badges, badge, crowd: crowd(k), back };
  if (k === last) return { state, chapter: 'boss' };
  return { state: { ...state, boss: lastRival(lg) }, chapter: k === tale.from ? 'arrive' : undefined };
}

export function chapterScript(lg: League, chapter: Chapter): Script {
  const [one, two] = TALES[lg.key]!.lines[chapter];
  const text = (key: UiKey) => () => t(key).replace('{0}', npcName(promoOf(lg)));
  if (chapter === 'arrive') {
    const { drop, land, say, up, sit, turn, end } = ARRIVE;
    return {
      end,
      beats: [
        { at: 0.05, cue: 'play', sounds: [['cheer', 0, 0.8, 1]] },
        { at: drop, cue: 'drop', sounds: [['fallStart', 0, 0.8, 1]] },
        {
          at: land,
          cue: 'land',
          sounds: [
            ['hitHuge', 0.1, 0.9, 0.75],
            ['land', 0.1, 1.2, 0.75],
          ],
        },
        { at: land + 0.25, cue: 'flee', sounds: [['boing', -0.4, 0.7, 1.3]] },
        { at: land + 0.5, cue: 'flee2', sounds: [['boing', 0.4, 0.6, 1.5]] },
        { at: up, cue: 'up', sounds: [['dash', 0, 1, 0.7]] },
        { at: sit, cue: 'sit', sounds: [['land', -0.3, 1, 0.85]] },
        { at: turn + 0.15, cue: 'turn', sounds: [['boing', -0.2, 0.7, 1.4]] },
      ],
      lines: [
        { from: say, to: up - 0.1, text: text(one) },
        { from: turn, to: end - 0.45, text: text(two) },
      ],
    };
  }
  const { glare, leap, land, say, turn, end } = BOSS_IN;
  return {
    end,
    beats: [
      { at: glare, cue: 'glare', sounds: [['charge', -0.2, 1, 0.75]] },
      { at: leap, cue: 'leap', sounds: [['dash', -0.2, 1.1, 0.75]] },
      {
        at: land,
        cue: 'land',
        sounds: [
          ['hitHuge', 0.2, 0.9, 0.75],
          ['land', 0.2, 1.2, 0.75],
        ],
      },
      { at: say, cue: 'say', sounds: [['cheer', 0, 1, 1]] },
      { at: turn + 0.2, cue: 'turn', sounds: [['boing', 0, 0.7, 1.4]] },
    ],
    lines: [
      { from: say, to: turn - 0.25, text: text(one) },
      { from: turn, to: end - 0.45, text: text(two) },
    ],
  };
}

const VIEWS = { arrive: ArriveView, boss: BossInView };
export const chapterScene = (view: BattleView, lg: League, chapter: Chapter): AfterScene =>
  new TalkScene(view, chapterScript(lg, chapter), () => new VIEWS[chapter](), 0);

const KEY = 'toybot.story.v1';
function seen(): string[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(x) ? x.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}
/** その場面を、まだ見ていなければ true を返して覚える（1 回だけ出す。負けて挑み直すときは、すぐ試合に入る） */
export function firstLook(lg: League, chapter: Chapter): boolean {
  const id = `${lg.key}.${chapter}`,
    had = seen();
  if (had.includes(id)) return false;
  try {
    localStorage.setItem(KEY, JSON.stringify([...had, id]));
  } catch {
    /* 保存できなくても遊べる */
  }
  return true;
}
