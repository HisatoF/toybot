/**
 * 音の一覧（ADR-116）。鳴らす側はこの名前だけを使い、どのファイルかはここで決める。
 * ファイルは packages/app/public/sounds/ に置く。出どころ・ライセンス・取得日は credits.ts と
 * public/sounds/LICENSES.md に1件ずつ書く（ファイルを足したら必ず両方）。
 * ファイルがまだ無い音は鳴らないだけで、画面は止まらない。
 */
export type SoundKey =
  // 試合の出来事
  | 'fire'
  | 'beam'
  | 'hit'
  | 'hitBig'
  | 'guard'
  | 'boom'
  | 'boomBig'
  | 'read'
  | 'launch'
  | 'finish'
  | 'quirk'
  | 'bounce'
  | 'ko'
  // 試合の始まりと終わり
  | 'intro'
  | 'go'
  | 'win'
  | 'lose'
  | 'end'
  // 画面の操作
  | 'click'
  | 'buy';

/**
 * BGM（ADR-173）。title = タイトル画面、menu = ホーム・対戦の選択など、garage = ガレージと店、battle = 1周目のリーグ・フリー対戦・観戦、
 * kai = 2周目（「改」リーグ）の対戦、final = 大一番（リーグの最後の相手・勝ち抜き戦の最後・ランクマッチ）。
 * どの場面でどれを流すかは scene-music.ts
 */
export type MusicKey = 'title' | 'menu' | 'garage' | 'battle' | 'kai' | 'final';

export interface SoundDef {
  /** public/sounds/ からの場所。候補が複数あれば毎回どれかを選ぶ（同じ音の繰り返しを避ける） */
  files: string[];
  /** 音の大きさ（0〜1、素材ごとの差をここでそろえる） */
  gain: number;
  /** 同じ音を続けて鳴らさない間（秒）。連射でうるさくしない */
  gap: number;
}

const se = (files: string[], gain = 0.8, gap = 0.05): SoundDef => ({ files, gain, gap });

export const SOUNDS: Record<SoundKey, SoundDef> = {
  fire: se(['se/fire-1.ogg', 'se/fire-2.ogg'], 0.45, 0.06),
  beam: se(['se/beam.ogg'], 0.5, 0.15),
  hit: se(['se/hit-1.ogg', 'se/hit-2.ogg', 'se/hit-3.ogg'], 0.6, 0.04),
  hitBig: se(['se/hit-big.ogg'], 0.85, 0.08),
  guard: se(['se/guard.ogg'], 0.6, 0.08),
  boom: se(['se/boom.ogg'], 0.6, 0.08),
  boomBig: se(['se/boom-big.ogg'], 0.85, 0.12),
  read: se(['se/read.ogg'], 0.8, 0.3),
  launch: se(['se/launch.ogg'], 0.7, 0.2),
  finish: se(['se/finish.ogg'], 0.85, 0.3),
  quirk: se(['se/quirk.ogg'], 0.6, 0.15),
  bounce: se(['se/bounce.ogg'], 0.35, 0.06),
  ko: se(['se/ko.ogg'], 1, 1),
  intro: se(['se/intro.ogg'], 0.8, 1),
  go: se(['se/go.ogg'], 0.9, 1),
  win: se(['jingle/win.ogg'], 0.9, 1),
  lose: se(['jingle/lose.ogg'], 0.9, 1),
  end: se(['jingle/end.ogg'], 0.9, 1),
  click: se(['ui/click.ogg'], 0.5, 0.03),
  buy: se(['ui/buy.ogg'], 0.7, 0.1),
};

export interface MusicDef {
  file: string;
  gain: number;
}

export const MUSIC: Record<MusicKey, MusicDef> = {
  // title・garage はメニューの曲と同じくらいの聞こえ方にそろえた（素材の大きさの差を打ち消す）
  title: { file: 'bgm/title.ogg', gain: 0.55 },
  menu: { file: 'bgm/menu.ogg', gain: 0.7 },
  garage: { file: 'bgm/garage.ogg', gain: 0.7 },
  battle: { file: 'bgm/battle.ogg', gain: 0.6 },
  // kai・final は battle と同じくらいの聞こえ方にそろえた（素材の大きさの差を打ち消す）
  kai: { file: 'bgm/kai.ogg', gain: 0.67 },
  final: { file: 'bgm/final.ogg', gain: 0.5 },
};
