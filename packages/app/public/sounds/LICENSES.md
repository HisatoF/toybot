# 音素材のライセンス表

ADR-116（商用可のフリー素材・CC0 優先・クレジットが必要なものはクレジット画面へ・出どころとライセンスと取得日を記録）に従う。

- ここにある音は、se/go.ogg を除いてすべて CC0 1.0（パブリックドメイン相当、https://creativecommons.org/publicdomain/zero/1.0/ ）。商用利用・改変・再配布が可能で、クレジットの義務はない。
- 義務はないが、作者への感謝としてクレジット画面に Kenney と各曲の作者名を載せる。
- Kenney の音は配布元の .ogg をそのまま使っている（名前だけ変更）。BGM の battle.ogg は配布元の .wav（ループ版）を Vorbis q5 に変換した。title・garage・kai・final.ogg は配布元の .wav（ループ版ではない）を 44.1kHz・Vorbis q4 に変換した（ADR-173、hisato の選曲）。menu.ogg は配布元の .ogg をそのまま使っている。
- ADR-180 で足した効果音（se/ の 29 個）と環境音（amb/ の 6 個）は、配布元のファイルを切り出し・重ね・つなぎ・ループ化して Vorbis に変換した（効果音は 44.1kHz モノラル q4、環境音はステレオ q1。時計の音だけモノラル）。どれも CC0 なので改変してよい。作り方の手順は ADR-180。
- ADR-237 で、合成の電子音だった9音のうち8音を木の音とぜんまいの音に替え（音の大きさは前の音にそろえた。44.1kHz モノラル Vorbis q4）、特殊チップの効き終わりの音（chip-end.ogg）はなくした。
- se/go.ogg（試合開始のホイッスル）だけは Springin' Sound Stock（株式会社しくみデザイン）の素材で、CC0 ではない。規約（https://www.springin.org/sound-stock/guideline/ 、2026-12-12 に確認）: 商用のゲームに使える・加工できる・クレジットは任意。著作権は譲られない。素材として（加工した物も）再配布・販売しない、効果音集のような使い方をしない、個々の音のファイルへ直リンクしない。ゲームの配布物ではファイルを目立ちにくく置く。このため toybot のリポジトリは非公開にする（ADR-237。非公開にするのは後回し）。
- 素材を差し替えたら、この表と packages/app/src/audio/credits.ts の両方を直すこと。

| ファイル | 素材名（元のファイル名） | 作者 | 配布元URL | ライセンス | 取得日 | クレジット要否 |
|---|---|---|---|---|---|---|
| se/fire-1.ogg | 100 CC0 metal and wood SFX / wood_hit_05.ogg | rubberduck | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/fire-2.ogg | 100 CC0 metal and wood SFX / wood_hit_07.ogg | rubberduck | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/beam.ogg | Sci-Fi Sounds / laserLarge_000.ogg | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/hit-1.ogg | Impact Sounds / impactGeneric_light_000.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/hit-2.ogg | Impact Sounds / impactGeneric_light_001.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/hit-3.ogg | Impact Sounds / impactGeneric_light_002.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/hit-big.ogg | Impact Sounds / impactPunch_heavy_000.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/guard.ogg | Sci-Fi Sounds / forceField_000.ogg | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/boom.ogg | Sci-Fi Sounds / explosionCrunch_000.ogg | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/boom-big.ogg | Sci-Fi Sounds / lowFrequency_explosion_000.ogg | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/read.ogg | 100 CC0 metal and wood SFX / wood_hit_03.ogg（1.35 倍の高さで2打つないだ。拍子木） | rubberduck | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/launch.ogg | 25 CC0 bang / firework SFX / fw_01.ogg（終わりをフェード） | rubberduck | https://opengameart.org/content/25-cc0-bang-firework-sfx | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/finish.ogg | Impact Sounds / impactMetal_heavy_001.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/quirk.ogg | Digital Audio / phaseJump1.ogg | Kenney | https://kenney.nl/assets/digital-audio | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/bounce.ogg | Interface Sounds / pluck_002.ogg | Kenney | https://kenney.nl/assets/interface-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/ko.ogg | Sci-Fi Sounds / explosionCrunch_003.ogg | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| se/intro.ogg | Mechanical Sounds / mechanical1.wav（2回つないだ） | Brian MacIntosh (BMacZero) | https://opengameart.org/content/mechanical-sounds | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/go.ogg | Springin' Sound Stock / 笛1.mp3（モノラル） | 株式会社しくみデザイン | https://www.springin.org/sound-stock/subcategory/whistle/ | Springin' Sound Stock 利用規約（CC0 ではない） | 2026-12-12 | 不要（任意。載せるなら「効果音：Springin' Sound Stock」） |
| jingle/win.ogg | Music Jingles / jingles_STEEL02.ogg | Kenney | https://kenney.nl/assets/music-jingles | CC0 1.0 | 2026-11-25 | 不要（任意） |
| jingle/lose.ogg | Music Jingles / jingles_STEEL01.ogg | Kenney | https://kenney.nl/assets/music-jingles | CC0 1.0 | 2026-11-25 | 不要（任意） |
| jingle/end.ogg | Music Jingles / jingles_STEEL03.ogg | Kenney | https://kenney.nl/assets/music-jingles | CC0 1.0 | 2026-11-25 | 不要（任意） |
| ui/click.ogg | Interface Sounds / click_001.ogg | Kenney | https://kenney.nl/assets/interface-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| ui/buy.ogg | Interface Sounds / confirmation_002.ogg | Kenney | https://kenney.nl/assets/interface-sounds | CC0 1.0 | 2026-11-25 | 不要（任意） |
| bgm/menu.ogg | Flowerbed Fields [Loop] (flowerbed_fields.ogg) | Zane Little Music | https://opengameart.org/content/flowerbed-fields-loop | CC0 1.0 | 2026-11-25 | 不要（任意） |
| bgm/battle.ogg | Sideways City (sideways_city_loop.wav) | Zane Little Music | https://opengameart.org/content/sideways-city | CC0 1.0 | 2026-11-25 | 不要（任意） |
| bgm/title.ogg | Toy Soldiers (toy_soldiers.wav) | Zane Little Music | https://opengameart.org/content/toy-soldiers | CC0 1.0 | 2026-12-02 | 不要（任意） |
| bgm/garage.ogg | Insect Factory (insect_factory.wav) | Zane Little Music | https://opengameart.org/content/insect-factory-wii-style-music | CC0 1.0 | 2026-12-02 | 不要（任意） |
| bgm/kai.ogg | It Takes A Hero (it_takes_a_hero.wav) | Zane Little Music | https://opengameart.org/content/it-takes-a-hero | CC0 1.0 | 2026-12-02 | 不要（任意） |
| bgm/final.ogg | Achilles (achilles.wav) | Zane Little Music | https://opengameart.org/content/achilles | CC0 1.0 | 2026-12-02 | 不要（任意） |
| se/fire-rocket-1.ogg | Sci-Fi Sounds / thrusterFire_001.ogg（頭 0.5 秒を切り出し・フェード） | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/fire-rocket-2.ogg | Sci-Fi Sounds / thrusterFire_003.ogg（1.0〜1.5 秒を切り出し・フェード） | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/fire-cannon.ogg | Impact Sounds / impactSoft_heavy_000.ogg ＋ impactWood_heavy_000.ogg（重ねた） | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/throw-1.ogg | Swishes Sound Pack / swish-3.wav | artisticdude | https://opengameart.org/content/swishes-sound-pack | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/throw-2.ogg | Swishes Sound Pack / swish-7.wav | artisticdude | https://opengameart.org/content/swishes-sound-pack | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/zap.ogg | Digital Audio / zap1.ogg（頭 0.45 秒） | Kenney | https://kenney.nl/assets/digital-audio | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/hit-huge.ogg | Impact Sounds / impactPunch_heavy_002.ogg ＋ 75 CC0 breaking/falling/hit sfx / bfh1_metal_falling_02.ogg（重ねた） | Kenney ＋ rubberduck | https://kenney.nl/assets/impact-sounds ・ https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/crit.ogg | Impact Sounds / impactPlate_heavy_001.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/flank.ogg | Impact Sounds / impactBell_heavy_004.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/pin.ogg | Impact Sounds / impactWood_heavy_002.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/ricochet.ogg | Impact Sounds / impactMetal_light_000.ogg | Kenney | https://kenney.nl/assets/impact-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/counter.ogg | 100 CC0 metal and wood SFX / wood_hit_03.ogg（1.35 倍の高さ。拍子木の1打） | rubberduck | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/fall.ogg | Digital Audio / phaserDown3.ogg ＋ 100 CC0 metal and wood SFX / wood_falling_01.ogg（つないだ） | Kenney ＋ rubberduck | https://kenney.nl/assets/digital-audio ・ https://opengameart.org/content/100-cc0-metal-and-wood-sfx | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/chip-flame.ogg | Digital Audio / powerUp12.ogg ＋ Sci-Fi Sounds / thrusterFire_000.ogg（重ねた） | Kenney | https://kenney.nl/assets/digital-audio | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/chip-spark.ogg | Digital Audio / powerUp7.ogg | Kenney | https://kenney.nl/assets/digital-audio | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/chip-shield.ogg | Sci-Fi Sounds / forceField_002.ogg | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/chip-wind.ogg | Digital Audio / phaserUp6.ogg ＋ Swishes Sound Pack / swish-9.wav（重ねた） | Kenney ＋ artisticdude | https://kenney.nl/assets/digital-audio ・ https://opengameart.org/content/swishes-sound-pack | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/chip-heal.ogg | Digital Audio / powerUp3.ogg | Kenney | https://kenney.nl/assets/digital-audio | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/swap.ogg | 100 CC0 metal and wood SFX / wood_misc_08.ogg | rubberduck | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/hack.ogg | Interface Sounds / glitch_001.ogg | Kenney | https://kenney.nl/assets/interface-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/boing.ogg | BOING! / boing.flac（頭 0.9 秒） | Aeva | https://opengameart.org/content/boing | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/charge.ogg | Mechanical Sounds / mechanical1.wav（0.08〜0.42 秒を切り出し・フェード） | Brian MacIntosh (BMacZero) | https://opengameart.org/content/mechanical-sounds | CC0 1.0 | 2026-12-12 | 不要（任意） |
| se/dash.ogg | Swishes Sound Pack / swish-4.wav（0.8 倍の速さで低く） | artisticdude | https://opengameart.org/content/swishes-sound-pack | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/dodge.ogg | Swishes Sound Pack / swish-11.wav | artisticdude | https://opengameart.org/content/swishes-sound-pack | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/sputter.ogg | Mechanical Sounds / clank1.wav | Brian MacIntosh (BMacZero) | https://opengameart.org/content/mechanical-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/scatter.ogg | 100 CC0 metal and wood SFX / keys_03.ogg ＋ metal_spring_02.ogg（重ねた） | rubberduck | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/cheer.ogg | Applause in a large hall or church（0.3〜2.8 秒・フェード） | eXpl0it3r | https://opengameart.org/content/applause-in-a-large-hall-or-church | CC0 1.0 | 2026-12-03 | 不要（任意） |
| se/applause.ogg | Applause in a large hall or church（0.3〜5.3 秒・フェード） | eXpl0it3r | https://opengameart.org/content/applause-in-a-large-hall-or-church | CC0 1.0 | 2026-12-03 | 不要（任意） |
| amb/clock.ogg | Ticking clock. / ticking_clock.wav（6 秒のループ） | bart | https://opengameart.org/content/ticking-clock | CC0 1.0 | 2026-12-03 | 不要（任意） |
| amb/birds.ogg | AMB Morning Sounds (Perfect Loop) / amb_morning.wav（24 秒のループ・5kHz 以下） | Kresiek The Furry | https://opengameart.org/content/amb-morning-sounds-perfect-loop | CC0 1.0 | 2026-12-03 | 不要（任意） |
| amb/garden.ogg | Park ambiences / park_ambience_birds.wav（24 秒のループ） | Thimras | https://opengameart.org/content/park-ambiences | CC0 1.0 | 2026-12-03 | 不要（任意） |
| amb/wind.ogg | Park ambiences / park_ambience_wind.wav（24 秒のループ・2.5kHz 以下） | Thimras | https://opengameart.org/content/park-ambiences | CC0 1.0 | 2026-12-03 | 不要（任意） |
| amb/crickets.ogg | Crickets Ambient Noise - loopable / crickets_1.mp3 | Wolfgang_ | https://opengameart.org/content/crickets-ambient-noise-loopable | CC0 1.0 | 2026-12-03 | 不要（任意） |
| amb/factory.ogg | 30 CC0 SFX loops / machine_08.ogg ＋ rolling.ogg ＋ Mechanical Sounds / clank1.wav（重ねた 18 秒のループ） | rubberduck ＋ Brian MacIntosh (BMacZero) | https://opengameart.org/content/30-cc0-sfx-loops ・ https://opengameart.org/content/mechanical-sounds | CC0 1.0 | 2026-12-03 | 不要（任意） |

## 配布元に書かれているライセンス

- Kenney の各パック付属 License.txt: 「License: (Creative Commons Zero, CC0) … This content is free to use in personal, educational and commercial projects. Support us by crediting Kenney or www.kenney.nl (this is not mandatory)」
- OpenGameArt の各ページ: License 欄が CC0 のみ（2026-11-25 に確認。ADR-173 で足した4曲は 2026-12-02 に確認。ADR-180 で足した素材は 2026-12-03 に確認。ADR-237 で使った素材（25 CC0 bang / firework SFX ほか）は 2026-12-12 に確認。Crickets と Mechanical Sounds は「クレジットは任意」と書かれている）。
