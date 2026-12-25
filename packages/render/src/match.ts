/** 再生に渡す試合の形。記録（フレームと出来事）と、見た目に要る物だけ */
import type { BattleEvent, Build, FrameRecord, ShrinkRule, Stage, Winner } from '@toybot/types';
import type { AimGuideSpec } from './aim-guide';
import type { StoryState } from './story-set';

export interface Match {
  /** マシンの番号の順（1 対 1 は 2 台。チーム戦は 4 台で、2 = A の相棒、3 = B の相棒。ADR-196） */
  builds: Build[];
  /** 体の半径（データの frames[大きさ].r）。builds と同じ並び */
  radii: number[];
  stage: Stage;
  /** ステージの種類（見た目の切り替えに使う。open=プレイマット、blocks=庭） */
  stageKey?: string;
  /** 机の上の時間帯（arena.ts の MOODS の番号。リーグが進むと変わる） */
  mood?: number;
  frames: FrameRecord[];
  /** 自機を手で動かした入力の記録。進行中の試合では末尾に追記される。 */
  hand?: readonly number[];
  events: BattleEvent[];
  win: Winner;
  /** 終盤に場が縮む規則（ステージの shrink、ADR-167）。無ければ柵を描かない */
  shrink?: ShrinkRule;
  /** 開発用の主武器の向きのガイドの形（builds と同じ並び、ADR-228）。無ければ出さない */
  guides?: AimGuideSpec[];
  /** リーグの物語の進み（ケースのバッジ・観客・居すわる相手。ADR-312） */
  story?: StoryState;
}
