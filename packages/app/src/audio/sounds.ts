/**
 * 音の一覧（ADR-116）。鳴らす側はこの名前だけを使い、どのファイルかはここで決める。
 * ファイルは packages/app/public/sounds/ に置く。出どころ・ライセンス・取得日は credits.ts と
 * public/sounds/LICENSES.md に1件ずつ書く（ファイルを足したら必ず両方）。
 * ファイルがまだ無い音は鳴らないだけで、画面は止まらない。
 */
export type SoundKey =
  // 試合の出来事
  | 'fire'
  | 'fireRocket'
  | 'fireCannon'
  | 'throw'
  | 'zap'
  | 'beam'
  | 'hit'
  | 'hitBig'
  | 'hitHuge'
  | 'crit'
  | 'flank'
  | 'pin'
  | 'ricochet'
  | 'guard'
  | 'intercept'
  | 'tap'
  | 'bump'
  | 'boom'
  | 'boomBig'
  | 'boing'
  | 'read'
  | 'counter'
  | 'launch'
  | 'finish'
  | 'quirk'
  | 'swap'
  | 'hack'
  | 'chipFlame'
  | 'chipSpark'
  | 'chipShield'
  | 'chipWind'
  | 'chipHeal'
  | 'bounce'
  | 'fall'
  | 'fallStart'
  | 'land'
  // マシンの動き（フレームの状態の変わり目、battle-audio.ts）
  | 'charge'
  | 'dash'
  | 'dodge'
  | 'sputter'
  | 'wheels'
  | 'tracks'
  | 'hover'
  // 決着と観客
  | 'ko'
  | 'koParts'
  | 'scatter'
  | 'cheer'
  | 'applause'
  // 試合の始まりと終わり
  | 'intro'
  | 'go'
  | 'win'
  | 'stamp'
  | 'stampWood'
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
  /** 音が立ち上がる直前まで読み飛ばす秒数。素材自体は変えない */
  offset?: number;
  /** 続けて鳴りやすい音だけ、余韻を含めてこの秒数までに消す */
  tail?: number;
}

const se = (files: string[], gain = 0.8, gap = 0.05): SoundDef => ({ files, gain, gap });

export const SOUNDS: Record<SoundKey, SoundDef> = {
  // 合成の電子音（ピッ・ポッ）はおもちゃの世界に合わないので、木の音とぜんまいの音に替えた（ADR-239）
  // 撃つ音は武器の弾の形で分ける（cues.ts の FIRE_FAMILY）。小さな弾ほど軽く、置き砲台はさらに小さく
  fire: se(['se/fire-1.ogg', 'se/fire-2.ogg'], 0.45, 0.06),
  fireRocket: se(['se/fire-rocket-1.ogg', 'se/fire-rocket-2.ogg'], 0.5, 0.1),
  fireCannon: se(['se/fire-cannon.ogg'], 0.6, 0.12),
  throw: se(['se/throw-1.ogg', 'se/throw-2.ogg'], 0.45, 0.1),
  zap: { ...se(['se/zap.ogg'], 0.4, 0.15), offset: 0.107 },
  beam: se(['se/beam.ogg'], 0.5, 0.15),
  // 命中は姿勢と同じ軽・中・大・ガード。中・大の打音は素材の約 23・21 ms にあるので、頭を 4 ms 残して鳴らす
  hit: se(['se/hit-1.ogg', 'se/hit-2.ogg', 'se/hit-3.ogg'], 0.6, 0.04),
  hitBig: { ...se(['se/hit-big.ogg'], 0.74, 0.08), offset: 0.019, tail: 0.34 },
  hitHuge: { ...se(['se/hit-huge.ogg'], 0.9, 0.12), offset: 0.017, tail: 0.55 },
  // 命中に重ねる音: クリティカル（装甲を抜いた）・横と背後・壁ばさみ・はね返し
  crit: se(['se/crit.ogg'], 0.55, 0.1),
  flank: se(['se/flank.ogg'], 0.5, 0.12),
  pin: se(['se/pin.ogg'], 0.8, 0.15),
  ricochet: se(['se/ricochet.ogg'], 0.45, 0.08),
  // 盾は厚みのある音、装置で消した弾は短い金属音。壁や小物は軽い木の音、車体同士は低い木の音。
  guard: { ...se(['se/guard.ogg'], 0.48, 0.15), offset: 0.032, tail: 0.22 },
  intercept: { ...se(['se/ricochet.ogg'], 0.36, 0.15), tail: 0.105 },
  tap: { ...se(['se/swap.ogg'], 0.45, 0.13), offset: 0.005, tail: 0.1 },
  bump: { ...se(['se/pin.ogg'], 0.36, 0.24), tail: 0.13 },
  boom: { ...se(['se/boom.ogg'], 0.6, 0.1), tail: 0.42 },
  boomBig: { ...se(['se/boom-big.ogg'], 0.85, 0.2), tail: 0.95 },
  boing: se(['se/boing.ogg'], 0.5, 0.2),
  read: se(['se/read.ogg'], 0.8, 0.3),
  counter: se(['se/counter.ogg'], 0.55, 0.2),
  launch: se(['se/launch.ogg'], 0.7, 0.2),
  finish: se(['se/finish.ogg'], 0.85, 0.3),
  quirk: { ...se(['se/quirk.ogg'], 0.6, 0.15), offset: 0.107 },
  swap: se(['se/swap.ogg'], 0.6, 0.15),
  hack: se(['se/hack.ogg'], 0.55, 0.15),
  // 特殊チップの効き始め: 演出の種類（special-looks.ts の SpecialFx）ごとの音。効き終わりは鳴らさない（ADR-239）
  chipFlame: se(['se/chip-flame.ogg'], 0.55, 0.3),
  chipSpark: { ...se(['se/chip-spark.ogg'], 0.5, 0.3), offset: 0.1 },
  chipShield: se(['se/chip-shield.ogg'], 0.55, 0.3),
  chipWind: { ...se(['se/chip-wind.ogg'], 0.55, 0.3), offset: 0.035 },
  chipHeal: { ...se(['se/chip-heal.ogg'], 0.5, 0.3), offset: 0.133 },
  bounce: se(['se/bounce.ogg'], 0.35, 0.06),
  // チーム戦の途中は一続き。決着では同じ素材を木の着地音の手前で分け、机に触れたときに後半を鳴らす。
  fall: { ...se(['se/fall.ogg'], 0.8, 1), offset: 0.085 },
  fallStart: { ...se(['se/fall.ogg'], 0.8, 0.4), offset: 0.085, tail: 0.37 },
  land: { ...se(['se/fall.ogg'], 0.68, 0.45), offset: 0.463, tail: 0.43 },
  charge: se(['se/charge.ogg'], 0.35, 0.25),
  dash: { ...se(['se/dash.ogg'], 0.5, 0.15), offset: 0.03 },
  dodge: se(['se/dodge.ogg'], 0.35, 0.12),
  sputter: se(['se/sputter.ogg'], 0.4, 1),
  // 車輪はぜんまいの小さな歯が噛む所、履帯は金具の二拍、ホバーは風を短く抜き出す。
  wheels: { ...se(['se/charge.ogg'], 0.24, 0.23), offset: 0.128, tail: 0.09 },
  tracks: { ...se(['se/sputter.ogg'], 0.1, 0.23), offset: 0.082, tail: 0.21 },
  hover: { ...se(['se/dash.ogg'], 0.052, 0.23), offset: 0.026, tail: 0.14 },
  // 障害物の破壊直後も歯車は鳴るように、同じ素材の再生間隔を分ける。
  ko: { ...se(['se/ko.ogg'], 0.9, 1), tail: 0.8 },
  koParts: { ...se(['se/scatter.ogg'], 0.55, 0.45), offset: 0.022, tail: 0.42 },
  scatter: se(['se/scatter.ogg'], 0.6, 1),
  cheer: se(['se/cheer.ogg'], 0.35, 2.5),
  applause: { ...se(['se/applause.ogg'], 0.4, 1.5), offset: 0.13, tail: 1.45 },
  intro: se(['se/intro.ogg'], 0.8, 1),
  go: se(['se/go.ogg'], 0.9, 1),
  win: se(['jingle/win.ogg'], 0.9, 1),
  // 勝利のスタンプ。命中・壁の音と素材を共用し、着地の一拍だけを別の音量と間隔で鳴らす。
  stamp: { ...se(['se/hit-big.ogg'], 0.33, 0.4), offset: 0.019, tail: 0.17 },
  stampWood: { ...se(['se/swap.ogg'], 0.24, 0.4), offset: 0.005, tail: 0.07 },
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
