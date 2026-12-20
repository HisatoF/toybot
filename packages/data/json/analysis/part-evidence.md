# パーツの根拠（自動対戦、エンジン 0.80.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 60 体 × ステージ 6 × シード 6。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> ＊印の物差しは、標準の構成がその相手にほぼ全敗（全勝）で勝率が底（天井）に張り付くので、勝率の代わりに傷の取り分（与 ÷（与 + 被））の差で比べたもの。
> 「〜と組んで測る」は、見立ての measureWith のパーツを一緒に積んだ構成どうしで比べたもの（組まないと意味が出ないパーツ）。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 33% | -10 | 334 | 379 | 69% |  |  |  |
| ばらまきショット（main.scatter） | 39% | +6 | 382 | 368 | 50% | stage.factory +16<br>melee＊ +6<br>armor +5 | stage.town -7<br>stage.open -6<br>stage.desk -6 | **違反** 苦手 armor が +5<br>要件にない stage.factory +16 |
| ロングライフル（main.rifle） | 14% | +6 | 222 | 474 | 64% | frame.L＊ +8<br>treads＊ +8<br>armor＊ +7 | guard＊ -8<br>frame.M＊ -5 |  |
| ドカンキャノン（main.cannon） | 3% | +2 | 134 | 507 | 59% |  | melee＊ -5 |  |
| はねかえり弾（main.bounce） | 16% | +8 | 278 | 470 | 72% | stage.open +5 |  | **違反** 苦手 stage.open が +5 |
| 照準レーザー（main.laser） | 7% | +5 | 136 | 501 | 66% | frame.L＊ +8<br>treads＊ +8<br>armor＊ +5 | melee＊ -7<br>guard＊ -6<br>frame.M＊ -6 |  |
| うちあげアーム（main.upper） | 9% | +2 | 229 | 470 | 69% |  | stage.open -5 |  |
| ぶんぶんハンマー（main.hammer） | 23% | +21 | 319 | 471 | 80% |  |  |  |
| ツインガトリング（main.gatling） | 5% | -3 | 207 | 483 | 63% |  |  |  |
| ぐりぐりドリル（main.drill） | 17% | +9 | 294 | 466 | 82% | guard＊ +5 | frame.S -7 |  |
| ねらい撃ちボウ（main.bow） | 16% | -18 | 225 | 396 | 70% | stage.factory +9<br>armor +5<br>stage.corridor +5 | stage.town -5<br>stage.open -5 |  |
| カーブショット（main.curve） | 21% | +13 | 302 | 465 | 66% |  |  |  |
| まめつぶマシンガン（main.peagun） | 27% | -6 | 304 | 382 | 75% | frame.S +9 | melee＊ -5 |  |
| くいうちバンカー（main.pile） | 39% | +32 | 374 | 426 | 79% | guard＊ +7<br>frame.M＊ +6 | frame.S -15<br>stage.open -6<br>armor＊ -6 | **違反** 得意 armor＊ が -6 |
| ぽんぽん迫撃砲（main.mortar） | 12% | +11 | 264 | 491 | 51% | frame.L＊ +8<br>treads＊ +8<br>armor＊ +7 | frame.S＊ -8<br>evasive＊ -5 |  |
| ひのたまランチャー（main.fireball） | 18% | +10 | 301 | 469 | 63% | melee＊ +5 |  |  |
| もくもくスプレー（main.mist） | 55% | +48 | 416 | 398 | 48% | frame.S +13 | treads＊ -6<br>frame.L＊ -6<br>armor＊ -5 |  |
| あなうめランチャー（main.underdog） | 21% | +13 | 359 | 477 | 67% |  |  |  |
| いっきうちランス（main.lance） | 34% | +27 | 336 | 417 | 79% |  | melee＊ -8 |  |
| ふたごニードル（main.twin） | 46% | +13 | 371 | 360 | 75% | frame.S +13 | armor -9<br>treads -8<br>frame.L -8 |  |
| ころころボム（sub.bomb） | 29% | +27 | 345 | 479 | 67% |  |  |  |
| とりもちネット（sub.net） | 29% | -4 | 323 | 383 | 71% | stage.open +7 | treads -9<br>frame.L -9<br>armor -8 |  |
| ちびミサイル（sub.missile）※ | 8% | -5 | 240 | 478 | 68% | armor＊ +7<br>frame.L＊ +7<br>treads＊ +7 | guard＊ -5 |  |
| はじけ弾（sub.cluster） | 12% | +5 | 295 | 476 | 86% |  |  |  |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | 18% | -4 | 290 | 480 | 79% | armor +5 | frame.S -6 | **違反** 得意 frame.S が -6<br>**違反** 苦手 armor が +5 |
| 対空バルカン（sub.aa） | 8% | 0 | 251 | 478 | 71% |  |  |  |
| しめのバズーカ（sub.shime） | 5% | +4 | 233 | 504 | 68% |  |  |  |
| 空から落下弾（sub.sky） | 36% | +2 | 351 | 373 | 65% | frame.L +15<br>treads +15<br>armor +12 | evasive -15<br>frame.S -9 | 要件にない armor +12 |
| ばらまきロケット（sub.rockets） | 10% | +8 | 279 | 502 | 61% |  |  |  |
| ねばねばボム（sub.sticky） | 55% | +21 | 404 | 351 | 71% | frame.S +10<br>evasive +8<br>stage.factory +6 | treads -12<br>frame.L -12<br>armor -11 |  |
| ふたまたネット（sub.net2） | 2% | -5 | 205 | 480 | 66% |  |  |  |
| 低空ミサイル（sub.lowmissile） | 8% | +7 | 263 | 502 | 68% |  |  |  |
| スーパーボール（sub.superball） | 49% | +15 | 375 | 358 | 69% | frame.S +10 | treads -7<br>frame.L -7<br>armor -7 |  |
| 入れ替えビーコン（sub.swap） | 32% | -2 | 333 | 376 | 66% | frame.M +7<br>guard +7<br>stage.open +5 | treads -11<br>frame.L -11<br>armor -9 |  |
| ハッキング弾（sub.hack） | 5% | -3 | 225 | 477 | 72% |  |  |  |
| めらめらボム（sub.firebomb） | 10% | +2 | 278 | 476 | 64% | frame.L＊ +9<br>treads＊ +9<br>armor＊ +8 | frame.S -10 |  |
| クラスター爆弾（sub.clusterbomb） | 5% | +3 | 243 | 504 | 77% | armor＊ +7<br>frame.L＊ +7<br>treads＊ +7 |  |  |
| にらみ札（sub.glare） | 31% | -2 | 324 | 380 | 71% | guard +8<br>frame.M +6 | treads -10<br>frame.L -10<br>armor -9 |  |
| ぽこぽこ地雷（device.mine） | 23% | +16 | 342 | 465 | 74% | frame.S +6<br>melee＊ +6 |  |  |
| 磁石ブイ（device.magnet） | 38% | +31 | 308 | 395 | 67% | frame.S +13 | melee＊ -10 |  |
| チャフ（device.chaff） | 23% | -10 | 287 | 380 | 44% |  |  |  |
| ミニタレット（device.turret） | 4% | +3 | 222 | 507 | 65% |  | frame.S＊ -5 |  |
| ロケット砲台（device.rocketpod） | 4% | +3 | 244 | 508 | 64% |  | frame.S＊ -6 |  |
| どっかん地雷（device.bigmine） | 15% | +14 | 282 | 493 | 70% | melee＊ +8 |  |  |
| おとり人形（device.decoy） | 53% | +20 | 382 | 341 | 69% | frame.S +5<br>ranged +5 | treads -6<br>frame.L -6<br>armor -6 |  |
| ばね床（device.spring） | 7% | 0 | 248 | 480 | 69% |  |  |  |
| ぬかるみパッド（device.mud） | 1% | 0 | 170 | 508 | 67% |  |  |  |
| ダッシュレッグ（legs.dash）※ | 33% | -6 | 334 | 379 | 69% |  |  |  |
| のっしり履帯（legs.treads） | 1% | 0 | 170 | 509 | 67% |  |  |  |
| ホバー（legs.hover） | 7% | 0 | 224 | 470 | 67% |  |  |  |
| ブースター（legs.booster） | 55% | +22 | 395 | 346 | 69% | melee＊ +9<br>armor +7 | frame.S -9<br>stage.factory -8<br>ranged -8 |  |
| テレポ装置（legs.blink） | 7% | -1 | 227 | 483 | 67% |  | melee＊ -9 | **違反** 得意 melee＊ が -9 |
| ロケットローラー（legs.roller） | 34% | +1 | 338 | 379 | 71% | frame.S +8 | armor -5 |  |
| どっしりアンカー（legs.anchor） | 5% | +4 | 215 | 495 | 67% |  |  |  |
| ギャロップホイール（legs.gallop）<br>main.lance と組んで測る | 36% | +2 | 331 | 403 | 77% |  | melee＊ -5 |  |
| ほうきぼしロケット（legs.comet） | 51% | +18 | 393 | 355 | 68% | melee＊ +6 | stage.desk -5 |  |
| まるシールド（defense.shield）※ | 8% | -1 | 240 | 478 | 68% |  |  |  |
| はねかえし板（defense.reflector） | 30% | -4 | 310 | 383 | 74% |  |  |  |
| 厚手アーマー（defense.armor） | 3% | +2 | 196 | 511 | 67% |  |  |  |
| ぶあつい鉄板（defense.plate） | 5% | +3 | 206 | 507 | 66% |  |  |  |
| スポンジ装甲（defense.sponge） | 11% | +4 | 238 | 472 | 70% | frame.L＊ +6<br>treads＊ +6 | frame.S -10 |  |
| もんしょうシールド（defense.crest）<br>main.lance と組んで測る | 43% | +9 | 369 | 395 | 79% | frame.S +9<br>frame.L +5<br>treads +5 | guard -8<br>frame.M -6<br>stage.corridor -5 |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、always>hold、always>jump、chain3>jump、ewind>guard、always>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **57** | 32 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **58** | 48 | 24 | always>jump | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **28** | 18 | 16 | always>hold | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **23** | 8 | 22 | always>hold | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **34** | 26 | 17 | always>hold | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **19** | 8 | 18 | always>hold | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **17** | 9 | 14 | always>jump | 480 | 132 | 22.9 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **64** | 27 | 59 | always>jump | 500 | 67 | 40.6 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **18** | 9 | 16 | always>hold | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **35** | 16 | 31 | always>jump | 480 | 132 | 68.7 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **28** | 17 | 23 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **38** | 30 | 20 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **52** | 27 | 49 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **65** | 42 | 43 | always>jump | 480 | 132 | 26.8 | 50 | 11 | 12 |
| ぽんぽん迫撃砲（main.mortar） | **26** | 19 | 13 | ewind>guard | 500 | 64 | 19.4 | 380 | 36 | -2 |
| ひのたまランチャー（main.fireball） | **41** | 30 | 23 | always>jump | 480 | 132 | 14.4 | 300 | 15 | 8 |
| もくもくスプレー（main.mist） | **68** | 53 | 35 | always>jump | 480 | 132 | 85 | 160 | 18 | 12 |
| あなうめランチャー（main.underdog） | **43** | 30 | 22 | always>jump | 480 | 132 | 30.7 | 250 | 14 | 10 |
| いっきうちランス（main.lance） | **53** | 36 | 38 | always>jump | 480 | 132 | 29.3 | 62 | 11 | 10 |
| ふたごニードル（main.twin） | **65** | 44 | 41 | always>retreat | 400 | 178 | 40.3 | 300 | 6 | 8 |
| ころころボム（sub.bomb） | **60** | 39 | 32 | always>hold | 500 | 67 | 31.5 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **61** | 29 | 54 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **21** | 16 | 15 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はじけ弾（sub.cluster） | **37** | 29 | 22 | always>hold | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | **60** | 25 | 56 | always>jump | 500 | 67 | 35.3 | 74.25 | 34 | 6 |
| 対空バルカン（sub.aa） | **32** | 20 | 23 | always>hold | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **51** | 18 | 48 | always>hold | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **62** | 38 | 46 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **48** | 24 | 40 | always>hold | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **74** | 54 | 36 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **22** | 11 | 19 | always>hold | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **46** | 21 | 40 | always>hold | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **73** | 49 | 44 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **56** | 33 | 45 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **29** | 16 | 24 | always>hold | 480 | 132 | 22.7 | 260 | 19 | 10 |
| めらめらボム（sub.firebomb） | **34** | 21 | 26 | always>hold | 480 | 132 | 24.2 | 260 | 19 | 14 |
| クラスター爆弾（sub.clusterbomb） | **37** | 15 | 33 | always>hold | 500 | 67 | 36.7 | 260 | 40 | 2 |
| にらみ札（sub.glare） | **56** | 31 | 48 | always>retreat | 400 | 178 | 27 | 300 | 12 | 18 |
| ぽこぽこ地雷（device.mine） | **42** | 34 | 18 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **51** | 42 | 15 | always>hold | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **50** | 25 | 42 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **25** | 12 | 22 | always>hold | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **29** | 15 | 25 | always>hold | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **49** | 25 | 35 | always>hold | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **72** | 54 | 39 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **21** | 17 | 12 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ぬかるみパッド（device.mud） | **20** | 7 | 20 | always>hold | 500 | 65 | 28.3 | 260 | 36 | -1 |
| ダッシュレッグ（legs.dash）※ | **57** | 32 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **24** | 7 | 24 | always>hold | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **26** | 16 | 24 | always>retreat | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **78** | 53 | 60 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **20** | 15 | 13 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **50** | 35 | 36 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| どっしりアンカー（legs.anchor） | **50** | 20 | 45 | always>hold | 500 | 49 | 29 | 260 | 40 | 8 |
| ギャロップホイール（legs.gallop）<br>main.lance と組んで測る | **51** | 34 | 33 | always>jump | 480 | 121 | 29.3 | 62 | 9 | 6 |
| ほうきぼしロケット（legs.comet） | **75** | 52 | 49 | always>retreat | 400 | 178 | 34.1 | 300 | 6 | 4 |
| まるシールド（defense.shield）※ | **21** | 16 | 15 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **51** | 29 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **16** | 8 | 13 | always>hold | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **20** | 11 | 14 | always>hold | 500 | 60 | 29 | 260 | 24 | 6 |
| スポンジ装甲（defense.sponge） | **24** | 16 | 12 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 16 |
| もんしょうシールド（defense.crest）<br>main.lance と組んで測る | **63** | 42 | 49 | always>jump | 480 | 132 | 29.3 | 62 | 13 | 12 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| めらめらボム（sub.firebomb） | クラスター爆弾（sub.clusterbomb） | **0.8** | 0.71 | 0.6 | 0.91 | 0.97 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.74** | 1 | 0.67 | 0.66 | 0.62 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.72** | 0.5 | 1 | 0.69 | 0.68 |
| ダッシュレッグ（legs.dash） | ロケットローラー（legs.roller） | **0.71** | 0.67 | 1 | 0.43 | 0.74 |
