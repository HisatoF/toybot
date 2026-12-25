import type { Replay } from './online/predict-api';
import { GAME_DATA } from '@toybot/data';
import type { BattleView, Match, StoryState } from '@toybot/render';
import { aimGuideSpec } from './aim-guide';
import { earned } from './league-story';
import { loadProgress } from './store';
import type { Winner } from '@toybot/types';
import { ENGINE_VERSION, type BattleResult } from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import type { MatchInput } from './match-record';
import type { Trial } from './trial';
import type { CoachView } from './coach';
import type { Gain, Wearer } from './gain-box';
import type { AfterScene } from './after-scene';
import type { LeagueWin } from './league-win';
import type { MusicKey } from './audio/sounds';

/** 決着で起きたこと。結果の札（result.ts）と優勝の場面（league-win.ts）に出す */
export interface MatchOutcome {
  note?: string;
  promo?: string;
  coach?: CoachView;
  /** 増えた物と、それを付ける自分のマシン */
  gain?: Gain;
  wearer?: Wearer;
  leagueWin?: LeagueWin;
  /** 結果の札の前に挟む場面（初めて勝った後 = ADR-310、リーグの優勝 = ADR-311） */
  after?: AfterScene;
}

/** 試合の頼み。構成・ステージ・シードと、チーム戦の相棒（mates）は MatchInput */
export interface MatchSetup extends MatchInput {
  /** ガレージからのローカル対戦だけが、次の比較試運転の基準になる。 */
  canCompare?: boolean;
  /** 比較試運転では前の試合と同じ条件で自動運転する。 */
  compare?: Trial;
  /** 練習・試運転の相手がリーグの次の相手なら、勝った後そのまま本番へ進む。 */
  toLeague?: () => void;
  /** 自分のマシンが A のとき true（結果を「あなたの勝ち」で出す） */
  mine?: boolean;
  /** チーム戦で、A の相棒も自分のマシン（名前をそのまま出す） */
  mateMine?: boolean;
  /** 机の上の時間帯（リーグの番号。描画の MOODS。なければ昼下がり） */
  mood?: number;
  /**
   * 勝敗が決まったら呼ぶ（リーグの進みを更新する）。返した文は結果の下に出す。
   * promo は昇格・制覇の見出し（結果の札の上に大きく出す）。run はエンジンの結果（星の課題を見る、ADR-217）
   */
  onResult?: (win: Winner, rec: BattleRecord, run: BattleResult) => string | MatchOutcome | undefined;
  /** 戻るボタンの言葉（勝ち抜き戦は「つぎへ」）。あれば、結果の札に「次の試合」は出さない */
  backLabel?: string;
  /** 練習はもう一度練習、リーグは負けたときに再挑戦と示す。 */
  rematch?: 'always' | 'loss';
  /** 始まりの場面から続けて入る初戦（ADR-306）: 記録を読み込んだ直後に呼び、机とカメラを引き継ぐ。VS の札は出さない */
  opening?: () => void;
  /** リーグの物語の進み（ADR-312）。なければ、ケースのバッジだけを今の進みで出す */
  story?: StoryState;
  /** 試合の前に挟む場面。終わると VS の札へ進む */
  before?: (view: BattleView) => AfterScene;
  /** 流す BGM（ADR-173、audio/scene-music.ts）。なければ 1周目の対戦の曲 */
  music?: MusicKey;
}

export function replayRecord(r: Replay): BattleRecord {
  return createRecord(
    { engineVersion: ENGINE_VERSION, a: r.builds[0], b: r.builds[1], stage: r.stage, seed: 0 },
    { win: r.win, t: r.t, ko: r.ko },
    { frames: r.frames, events: r.events },
  );
}

/** 表示する機体は記録の順番（チーム戦は A、B、A の相棒、B の相棒）。 */
export function viewMatch(rec: BattleRecord, mood: number, story?: StoryState): Match {
  const { a, b, stage, mates } = rec.input;
  const builds = [a, b, ...(mates ?? [])];
  return {
    builds,
    radii: builds.map((x) => GAME_DATA.frames[x.frame].r),
    stage: GAME_DATA.stages[stage],
    stageKey: stage,
    mood,
    frames: rec.frames!,
    events: rec.events!,
    win: rec.result.win,
    shrink: GAME_DATA.stages[stage].shrink,
    guides: builds.map(aimGuideSpec),
    story: story ?? { badges: earned(loadProgress().league) },
  };
}
