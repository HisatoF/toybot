/**
 * 音の素材の記録（ADR-116）。1ファイル（または1つの素材集）に1件。
 * 表として読むものは public/sounds/LICENSES.md、ここは設定の窓の「クレジット」に出すための同じ中身。
 * credit が true（CC-BY など表記が必要）のものは必ず画面に出す。CC0 も感謝として並べる。
 */
export interface SoundCredit {
  /** 素材名（配布元での名前） */
  title: string;
  /** 作者 */
  author: string;
  /** 配布元の URL */
  url: string;
  /** ライセンス（例: CC0 1.0、CC BY 4.0） */
  license: string;
  /** 取得日（YYYY-MM-DD） */
  got: string;
  /** 使っているファイル（public/sounds/ から） */
  files: string[];
  /** クレジット表記がライセンスの条件か */
  credit: boolean;
}

export const SOUND_CREDITS: SoundCredit[] = [
  {
    title: 'Sci-Fi Sounds',
    author: 'Kenney',
    url: 'https://kenney.nl/assets/sci-fi-sounds',
    license: 'CC0 1.0',
    got: '2026-11-25',
    files: [
      'se/fire-1.ogg',
      'se/fire-2.ogg',
      'se/beam.ogg',
      'se/guard.ogg',
      'se/boom.ogg',
      'se/boom-big.ogg',
      'se/ko.ogg',
    ],
    credit: false,
  },
  {
    title: 'Impact Sounds',
    author: 'Kenney',
    url: 'https://kenney.nl/assets/impact-sounds',
    license: 'CC0 1.0',
    got: '2026-11-25',
    files: ['se/hit-1.ogg', 'se/hit-2.ogg', 'se/hit-3.ogg', 'se/hit-big.ogg', 'se/finish.ogg'],
    credit: false,
  },
  {
    title: 'Digital Audio',
    author: 'Kenney',
    url: 'https://kenney.nl/assets/digital-audio',
    license: 'CC0 1.0',
    got: '2026-11-25',
    files: ['se/read.ogg', 'se/launch.ogg', 'se/quirk.ogg', 'se/intro.ogg', 'se/go.ogg'],
    credit: false,
  },
  {
    title: 'Interface Sounds',
    author: 'Kenney',
    url: 'https://kenney.nl/assets/interface-sounds',
    license: 'CC0 1.0',
    got: '2026-11-25',
    files: ['se/bounce.ogg', 'ui/click.ogg', 'ui/buy.ogg'],
    credit: false,
  },
  {
    title: 'Music Jingles',
    author: 'Kenney',
    url: 'https://kenney.nl/assets/music-jingles',
    license: 'CC0 1.0',
    got: '2026-11-25',
    files: ['jingle/win.ogg', 'jingle/lose.ogg', 'jingle/end.ogg'],
    credit: false,
  },
  {
    title: 'Flowerbed Fields [Loop]',
    author: 'Zane Little Music',
    url: 'https://opengameart.org/content/flowerbed-fields-loop',
    license: 'CC0 1.0',
    got: '2026-11-25',
    files: ['bgm/menu.ogg'],
    credit: false,
  },
  {
    title: 'Sideways City',
    author: 'Zane Little Music',
    url: 'https://opengameart.org/content/sideways-city',
    license: 'CC0 1.0',
    got: '2026-11-25',
    files: ['bgm/battle.ogg'],
    credit: false,
  },
  {
    title: 'Toy Soldiers',
    author: 'Zane Little Music',
    url: 'https://opengameart.org/content/toy-soldiers',
    license: 'CC0 1.0',
    got: '2026-12-02',
    files: ['bgm/title.ogg'],
    credit: false,
  },
  {
    title: 'Insect Factory',
    author: 'Zane Little Music',
    url: 'https://opengameart.org/content/insect-factory-wii-style-music',
    license: 'CC0 1.0',
    got: '2026-12-02',
    files: ['bgm/garage.ogg'],
    credit: false,
  },
  {
    title: 'It Takes A Hero',
    author: 'Zane Little Music',
    url: 'https://opengameart.org/content/it-takes-a-hero',
    license: 'CC0 1.0',
    got: '2026-12-02',
    files: ['bgm/kai.ogg'],
    credit: false,
  },
  {
    title: 'Achilles',
    author: 'Zane Little Music',
    url: 'https://opengameart.org/content/achilles',
    license: 'CC0 1.0',
    got: '2026-12-02',
    files: ['bgm/final.ogg'],
    credit: false,
  },
];
