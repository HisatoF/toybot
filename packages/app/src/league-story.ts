/**
 * リーグの物語（ADR-312・313）: 最後の相手が場所をひとりじめし、勝つたびに観客の人形が戻り、最後の試合に勝つとバッジと場所が戻る。
 * 2 周目は腕だめし: 工場で直された相手が正々堂々と挑んできて、勝つと金のふちのバッジをくれる。
 * リーグの進みから、机の上の様子（render の StoryState）と、試合の前に挟む場面を決める。話すのは旗の人形だけ。
 *
 * 物語のあるリーグは TALES の表に 1 つずつ足す。表にないリーグでは、ケースのバッジだけが増える。
 */
import {
  ARRIVE,
  ArriveView,
  BOSS_IN,
  BossInView,
  THROWS,
  drives,
  isBadge,
  isGold,
  landings,
  placeOf,
  type BadgeKey,
  type BattleView,
  type Guest,
  type StoryState,
  type Way,
} from '@toybot/render';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import type { League } from '@toybot/types';
import { countStars, promoOf } from '@toybot/economy';
import { TalkScene, type AfterScene, type Script } from './after-scene';
import { npcName, t, type UiKey } from './i18n';
import type { NextMatch } from './menu-panels';

export type Chapter = 'arrive' | 'boss';
interface Tale {
  /** 最後の相手の出てき方（マップの物と、相手の武器に合わせる） */
  way: Way;
  /** 最後の相手が居すわるのは、何人倒した後か（ブリキは、始まりの場面と初戦が先にある） */
  from?: number;
  lines: Record<Chapter, [UiKey, UiKey]>;
}
const TALES: Partial<Record<string, Tale>> = {
  tin: { way: 'drop', from: 1, lines: { arrive: ['stTinArrive', 'stTinArrive2'], boss: ['stTinBoss', 'stTinBoss2'] } },
  windup: {
    way: 'fire',
    lines: { arrive: ['stWindupArrive', 'stWindupArrive2'], boss: ['stWindupBoss', 'stWindupBoss2'] },
  },
  rc: { way: 'wall', lines: { arrive: ['stRcArrive', 'stRcArrive2'], boss: ['stRcBoss', 'stRcBoss2'] } },
  champ: { way: 'edge', lines: { arrive: ['stChampArrive', 'stChampArrive2'], boss: ['stChampBoss', 'stChampBoss2'] } },
  // 2 周目は腕だめし（ADR-313）。負けた相手が工場で直されて、正々堂々と挑んでくる
  tin2: { way: 'belt', lines: { arrive: ['stTinKArrive', 'stTinKArrive2'], boss: ['stBossK', 'stBossK2'] } },
  windup2: { way: 'fire', lines: { arrive: ['stWindupKArrive', 'stWindupKArrive2'], boss: ['stBossK', 'stBossK2'] } },
  rc2: { way: 'wall', lines: { arrive: ['stRcKArrive', 'stRcKArrive2'], boss: ['stBossK', 'stBossK2'] } },
  champ2: { way: 'edge', lines: { arrive: ['stChampKArrive', 'stChampKArrive2'], boss: ['stBossK', 'stBossK2'] } },
};

/** ケースにはまっているバッジ。制覇したリーグの数だけ増え、2 周目は同じくぼみの金のバッジに入れ替わる */
export function earned(league: number, leagues: readonly League[] = LEAGUES): BadgeKey[] {
  const got = leagues
    .slice(0, league)
    .map((l) => l.key)
    .filter(isBadge);
  return got.filter((k) => isGold(k) || !got.some((g) => isGold(g) && placeOf(g) === k));
}
/** 優勝の場面でケースにはめるバッジ（物語のあるリーグだけ） */
export const prizeBadge = (lg: League): BadgeKey | undefined => (TALES[lg.key] && isBadge(lg.key) ? lg.key : undefined);

export const lastRival = (lg: League): Guest => {
  const build = NPCS.find((n) => n.name === promoOf(lg))!;
  return { build, r: GAME_DATA.frames[build.frame].r };
};

/** 居すわられた直後にも残っている観客の割合。ここから、最後の試合の前までに全員が戻る */
const BRAVE = 0.12;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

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
  const { stars, retry } = next;
  const from = tale?.from ?? 0,
    k = next.beaten;
  if (!lg || !tale || !badge || k < from) return { state: { badges } };
  const base = { badges, badge, way: tale.way };
  // 腕だめし（2 周目）は、はじめから満員で見守る
  const duel = isGold(badge);
  const last = lg.npcs.length - 1;
  // 進み具合（0〜1）: 星のリーグでは、昇格戦に要る星の割合。ほかは、倒した人数
  const far = (n: number) => clamp01(stars ? n / stars.need : (n - from) / (last - from));
  const now = stars ? stars.have : k;
  const crowd = (n: number) => (duel ? 1 : BRAVE + (1 - BRAVE) * far(n));
  // 直前の試合で進んだぶんだけ戻ってくる。負けて挑み直すときは、もう席にいる
  const won = stars ? countStars(stars.fresh?.bits ?? 0) : Number(k > from && !retry);
  const back = crowd(now) - crowd(now - won);
  const state: StoryState = { ...base, crowd: crowd(now), back };
  if (next.opp.name === promoOf(lg)) return { state, chapter: 'boss' };
  return { state: { ...state, boss: lastRival(lg) }, chapter: now === (stars ? 0 : from) ? 'arrive' : undefined };
}

type Beat = Script['beats'][number];
export function chapterScript(lg: League, chapter: Chapter): Script {
  const { way, lines } = TALES[lg.key]!;
  const [one, two] = lines[chapter];
  const duel = isGold(prizeBadge(lg)!);
  const text = (key: UiKey) => () => t(key).replace('{0}', npcName(promoOf(lg)));
  if (chapter === 'arrive') {
    const { drop, land, say, up, sit, turn, end } = ARRIVE;
    return {
      end,
      beats: [
        { at: 0.05, cue: 'play', sounds: [['cheer', 0, 0.8, 1]] },
        { at: drop, cue: 'drop', sounds: [[way === 'drop' ? 'fallStart' : 'dash', 0, 0.8, way === 'drop' ? 1 : 0.8]] },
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
  const { glare, land, say, turn, end } = BOSS_IN[way];
  const beats: Script['beats'] = [
    { at: glare, cue: 'glare', sounds: [['charge', -0.2, 1, 0.75]] },
    { at: say, cue: 'say', sounds: [['cheer', 0, 1, 1]] },
    { at: turn + 0.2, cue: 'turn', sounds: [['boing', 0, 0.7, 1.4]] },
    ...landings(way).map((at, i): Beat => ({
      at,
      cue: `land${i}`,
      // 試合の所へ着くときが、いちばん重い
      sounds:
        at === land
          ? [
              ['hitHuge', 0.2, 0.9, 0.75],
              ['land', 0.2, 1.2, 0.75],
            ]
          : [['land', -0.1, 1, 0.9]],
    })),
    ...landings(way).map((at, i): Beat => ({ at: at - 0.7, cue: `leap${i}`, sounds: [['dash', -0.2, 1.1, 0.75]] })),
    ...drives(way).map((at, i): Beat => ({ at: at + 0.02, cue: `drive${i}`, sounds: [['dash', 0.1, 0.8, 1.15]] })),
  ];
  if (way === 'fire')
    THROWS.forEach((f, i) => {
      beats.push({ at: f.from, cue: `throw${i}`, sounds: [['dash', -0.3, 0.7, 1.3]] });
      beats.push({ at: f.from + f.long, cue: `burst${i}`, sounds: [['hitHuge', 0.2, 0.55, 1.15]] });
    });
  return {
    end,
    beats: beats.sort((a, b) => a.at - b.at),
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
