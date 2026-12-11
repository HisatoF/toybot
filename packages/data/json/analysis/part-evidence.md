# パーツの根拠（自動対戦、エンジン 0.63.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 60 体 × ステージ 6 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 39% | -13 | 351 | 374 | 69% | frame.S +5 |  |  |
| ばらまきショット（main.scatter） | 44% | +5 | 386 | 360 | 48% | melee +21<br>stage.factory +18<br>armor +5 | stage.town -7<br>ranged -7<br>stage.corridor -5 | **違反** 苦手 armor が +5<br>要件にない stage.factory +18 |
| ロングライフル（main.rifle） | 17% | +6 | 269 | 464 | 66% | armor +10<br>frame.L +10<br>treads +10 | guard -7<br>evasive -7<br>frame.M -6 |  |
| ドカンキャノン（main.cannon） | 5% | +2 | 174 | 496 | 62% | stage.open +8<br>frame.L +6<br>treads +6 | stage.factory -5<br>frame.M -5 |  |
| はねかえり弾（main.bounce） | 18% | +7 | 293 | 463 | 71% | evasive +9<br>stage.open +5 |  | **違反** 苦手 stage.open が +5 |
| 照準レーザー（main.laser） | 10% | +7 | 212 | 490 | 68% | frame.L +10<br>treads +10<br>armor +6 | stage.factory -8<br>evasive -7<br>frame.M -6 |  |
| うちあげアーム（main.upper） | 43% | +32 | 347 | 400 | 58% | frame.M +18<br>evasive +17<br>guard +17 | treads -31<br>frame.L -31<br>armor -25 | **違反** 苦手 evasive が +17<br>要件にない frame.M +18<br>要件にない guard +17<br>要件にない stage.desk +13 |
| ぶんぶんハンマー（main.hammer） | 34% | +30 | 353 | 455 | 78% | guard +9<br>stage.factory +5 | frame.S -7<br>evasive -6<br>device -6 | **違反** 得意 frame.S が -7 |
| ツインガトリング（main.gatling） | 6% | -5 | 231 | 474 | 64% | melee +8<br>device +6 |  |  |
| ぐりぐりドリル（main.drill） | 27% | +15 | 312 | 440 | 81% | guard +11<br>frame.M +7 | melee -13<br>frame.S -10<br>armor -7 | **違反** 得意 melee が -13 |
| ねらい撃ちボウ（main.bow） | 19% | -20 | 267 | 386 | 70% | melee +17<br>stage.factory +12<br>armor +9 | evasive -8<br>stage.open -6<br>ranged -6 | 要件にない stage.factory +12 |
| カーブショット（main.curve） | 26% | +14 | 319 | 454 | 65% | frame.S +10<br>evasive +9<br>stage.corridor +5 | melee -7<br>treads -5<br>frame.L -5 |  |
| まめつぶマシンガン（main.peagun） | 37% | -2 | 336 | 372 | 75% | frame.S +13<br>device +5<br>stage.town +5 | stage.desk -7<br>guard -5<br>frame.M -5 |  |
| くいうちバンカー（main.pile） | 46% | +34 | 385 | 410 | 80% | guard +10<br>frame.M +5<br>stage.factory +5 | evasive -12<br>frame.S -8<br>melee -7 |  |
| ぽんぽん迫撃砲（main.mortar） | 22% | +18 | 314 | 478 | 63% | frame.L +12<br>treads +12<br>armor +8 | melee -15<br>stage.desk -6<br>frame.M -5 | 要件にない melee -15 |
| ひのたまランチャー（main.fireball） | 16% | +4 | 295 | 461 | 63% | evasive +7<br>melee +7<br>armor +5 |  | **違反** 苦手 evasive が +7 |
| もくもくスプレー（main.mist） | 66% | +55 | 429 | 372 | 47% | frame.S +10<br>stage.town +6<br>evasive +5 | treads -7<br>frame.L -7<br>melee -6 |  |
| あなうめランチャー（main.underdog） | 26% | +14 | 364 | 465 | 66% | stage.desk +6 | stage.factory -8 |  |
| ころころボム（sub.bomb） | 42% | +38 | 374 | 451 | 71% | frame.S +12<br>evasive +10<br>ranged +8 | melee -24<br>treads -16<br>frame.L -16 | **違反** 苦手 frame.S が +12<br>要件にない armor -16<br>要件にない frame.L -16<br>要件にない treads -16<br>要件にない melee -24 |
| とりもちネット（sub.net） | 39% | 0 | 349 | 371 | 70% | melee +5 | treads -8<br>frame.L -8<br>armor -8 |  |
| ちびミサイル（sub.missile）※ | 12% | -8 | 256 | 467 | 68% | frame.L +13<br>treads +13<br>armor +11 | guard -6<br>frame.M -5 | 要件にない frame.L +13<br>要件にない treads +13 |
| はじけ弾（sub.cluster） | 23% | +11 | 327 | 461 | 86% |  | stage.factory -8<br>frame.S -5 |  |
| 引き寄せワイヤー（sub.wire） | 0% | -3 | 175 | 498 | 67% | frame.L +12<br>treads +12<br>armor +10 | guard -6<br>frame.M -5 | **違反** 苦手 armor が +10<br>**違反** 苦手 frame.L が +12 |
| 対空バルカン（sub.aa） | 13% | +1 | 281 | 465 | 72% | evasive +6<br>stage.desk +5 |  |  |
| しめのバズーカ（sub.shime） | 11% | +8 | 260 | 487 | 67% | armor +9<br>frame.L +7<br>stage.open +7 | stage.town -6 |  |
| 空から落下弾（sub.sky） | 44% | +5 | 368 | 359 | 66% | frame.L +9<br>stage.factory +9<br>treads +9 | frame.S -13<br>stage.desk -10<br>stage.open -7 |  |
| ばらまきロケット（sub.rockets） | 14% | +10 | 303 | 488 | 60% | frame.L +6<br>treads +6<br>armor +5 | frame.M -5 |  |
| ねばねばボム（sub.sticky） | 62% | +23 | 415 | 335 | 69% | frame.S +5 | melee -8<br>stage.desk -5<br>armor -5 |  |
| ふたまたネット（sub.net2） | 4% | -8 | 230 | 468 | 66% | melee +12<br>stage.desk +5 |  |  |
| 低空ミサイル（sub.lowmissile） | 16% | +12 | 285 | 488 | 68% |  | stage.town -6 |  |
| スーパーボール（sub.superball） | 59% | +20 | 393 | 343 | 68% | frame.S +5 | melee -10<br>stage.corridor -5<br>armor -5 | **違反** 得意 melee が -10 |
| 入れ替えビーコン（sub.swap） | 38% | -1 | 349 | 366 | 63% | frame.M +8<br>evasive +6<br>guard +6 | treads -18<br>frame.L -18<br>armor -16 | 要件にない armor -16<br>要件にない frame.L -18<br>要件にない treads -18 |
| ハッキング弾（sub.hack） | 8% | -4 | 247 | 467 | 71% | melee +9 |  |  |
| めらめらボム（sub.firebomb） | 20% | +9 | 314 | 465 | 66% | frame.L +6<br>treads +6<br>stage.town +5 | stage.open -6<br>frame.S -6 |  |
| クラスター爆弾（sub.clusterbomb） | 14% | +11 | 284 | 492 | 86% | stage.town +5 |  |  |
| にらみ札（sub.glare） | 41% | +2 | 347 | 361 | 70% |  | frame.S -5 |  |
| ぽこぽこ地雷（device.mine） | 27% | +15 | 339 | 458 | 72% | frame.S +5 | stage.corridor -6 |  |
| 磁石ブイ（device.magnet） | 45% | +34 | 325 | 369 | 68% | frame.S +11<br>ranged +9<br>guard +8 | melee -28<br>armor -18<br>treads -15 |  |
| チャフ（device.chaff） | 29% | -10 | 308 | 368 | 45% | melee +8 | frame.S -6<br>evasive -5 | **違反** 苦手 melee が +8 |
| ミニタレット（device.turret） | 4% | 0 | 231 | 501 | 65% | frame.L +6<br>treads +6 |  |  |
| ロケット砲台（device.rocketpod） | 7% | +3 | 254 | 501 | 65% | armor +9<br>frame.L +9<br>treads +9 | frame.S -7 |  |
| どっかん地雷（device.bigmine） | 15% | +11 | 281 | 491 | 69% | frame.S +5<br>melee +5<br>stage.open +5 |  |  |
| おとり人形（device.decoy） | 58% | +19 | 393 | 334 | 69% | stage.factory +7<br>frame.S +6 | melee -11<br>treads -6<br>frame.L -6 |  |
| ばね床（device.spring） | 10% | -1 | 259 | 470 | 69% | melee +6 | frame.S -5 |  |
| ぬかるみパッド（device.mud） | 3% | -1 | 190 | 498 | 69% | frame.L +7<br>treads +7 |  |  |
| ダッシュレッグ（legs.dash）※ | 39% | -4 | 351 | 374 | 69% |  | melee -5<br>evasive -5 |  |
| のっしり履帯（legs.treads） | 2% | -1 | 178 | 504 | 66% |  |  |  |
| ホバー（legs.hover） | 11% | -1 | 244 | 457 | 68% | stage.blocks +5 |  |  |
| ブースター（legs.booster） | 58% | +19 | 402 | 341 | 70% | melee +36<br>evasive +11<br>armor +9 | ranged -11<br>frame.S -11 |  |
| テレポ装置（legs.blink） | 11% | -1 | 246 | 473 | 68% |  | stage.factory -5 |  |
| ロケットローラー（legs.roller） | 40% | +1 | 348 | 370 | 70% | stage.factory +10<br>frame.S +5 | melee -9<br>stage.open -7<br>stage.desk -5 |  |
| どっしりアンカー（legs.anchor） | 9% | +6 | 231 | 483 | 67% | evasive +6<br>stage.open +6 | melee -11 | **違反** 得意 melee が -11<br>**違反** 苦手 evasive が +6 |
| まるシールド（defense.shield）※ | 12% | 0 | 256 | 467 | 68% |  |  |  |
| はねかえし板（defense.reflector） | 35% | -4 | 331 | 378 | 72% |  | stage.desk -5 |  |
| 厚手アーマー（defense.armor） | 4% | +1 | 191 | 504 | 67% | frame.S +5 | treads -5<br>frame.L -5<br>armor -5 |  |
| ぶあつい鉄板（defense.plate） | 6% | +2 | 205 | 498 | 67% | frame.S +5 | treads -6<br>frame.L -6<br>armor -6 |  |
| スポンジ装甲（defense.sponge） | 15% | +3 | 250 | 464 | 70% | frame.L +16<br>treads +16<br>armor +14 | frame.S -12 | 要件にない frame.L +16<br>要件にない treads +16<br>要件にない armor +14<br>要件にない frame.S -12 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、always>approach、always>jump、always>sub、ewind>guard、always>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **65** | 40 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **73** | 58 | 32 | always>retreat | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **31** | 22 | 15 | always>approach | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **32** | 12 | 30 | always>approach | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **40** | 29 | 21 | always>retreat | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **31** | 15 | 29 | always>approach | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **53** | 44 | 27 | always>jump | 480 | 132 | 25 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **65** | 38 | 57 | always>jump | 500 | 67 | 40.6 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **27** | 14 | 24 | always>retreat | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **38** | 29 | 17 | always>jump | 480 | 132 | 68.7 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **36** | 20 | 29 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **43** | 35 | 17 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **62** | 37 | 49 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **73** | 51 | 45 | always>jump | 480 | 132 | 26.8 | 50 | 11 | 12 |
| ぽんぽん迫撃砲（main.mortar） | **39** | 31 | 18 | ewind>guard | 500 | 64 | 19.4 | 380 | 36 | -2 |
| ひのたまランチャー（main.fireball） | **36** | 30 | 20 | always>guard | 480 | 132 | 14.4 | 300 | 15 | 8 |
| もくもくスプレー（main.mist） | **73** | 64 | 28 | always>jump | 480 | 132 | 85 | 160 | 18 | 12 |
| あなうめランチャー（main.underdog） | **40** | 35 | 15 | always>jump | 480 | 132 | 30.7 | 250 | 14 | 10 |
| ころころボム（sub.bomb） | **70** | 51 | 30 | always>approach | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **63** | 37 | 44 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **32** | 22 | 22 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はじけ弾（sub.cluster） | **46** | 35 | 25 | always>retreat | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **29** | 6 | 29 | always>approach | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **39** | 26 | 25 | always>retreat | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **66** | 23 | 60 | always>approach | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **67** | 44 | 41 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **67** | 31 | 54 | always>approach | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **81** | 60 | 37 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **21** | 12 | 18 | always>retreat | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **62** | 27 | 51 | always>approach | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **80** | 58 | 42 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **63** | 37 | 50 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **28** | 19 | 22 | always>retreat | 480 | 132 | 22.7 | 260 | 19 | 10 |
| めらめらボム（sub.firebomb） | **36** | 30 | 18 | ewind>guard | 480 | 132 | 24.2 | 260 | 19 | 14 |
| クラスター爆弾（sub.clusterbomb） | **52** | 25 | 39 | always>approach | 500 | 67 | 36.7 | 260 | 40 | 2 |
| にらみ札（sub.glare） | **60** | 35 | 44 | always>retreat | 400 | 178 | 27 | 300 | 12 | 18 |
| ぽこぽこ地雷（device.mine） | **46** | 39 | 17 | always>retreat | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **51** | 47 | 11 | always>sub | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **58** | 32 | 47 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **38** | 16 | 34 | always>approach | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **41** | 19 | 33 | always>approach | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **43** | 25 | 27 | always>approach | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **75** | 57 | 39 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **34** | 21 | 25 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ぬかるみパッド（device.mud） | **41** | 12 | 40 | always>approach | 500 | 65 | 28.3 | 260 | 36 | -1 |
| ダッシュレッグ（legs.dash）※ | **65** | 40 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **38** | 12 | 37 | always>approach | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **40** | 21 | 38 | always>approach | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **85** | 60 | 50 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **25** | 20 | 14 | always>retreat | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **58** | 41 | 35 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| どっしりアンカー（legs.anchor） | **58** | 22 | 53 | always>approach | 500 | 49 | 29 | 260 | 40 | 8 |
| まるシールド（defense.shield）※ | **32** | 22 | 22 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **60** | 34 | 51 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **31** | 10 | 29 | always>approach | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **38** | 15 | 31 | always>approach | 500 | 60 | 29 | 260 | 24 | 6 |
| スポンジ装甲（defense.sponge） | **33** | 20 | 18 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 16 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.75** | 1 | 0.5 | 0.7 | 0.81 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.74** | 1 | 0.67 | 0.66 | 0.62 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.73** | 0.5 | 1 | 0.69 | 0.73 |
| めらめらボム（sub.firebomb） | クラスター爆弾（sub.clusterbomb） | **0.71** | 0.71 | 0.5 | 0.9 | 0.71 |
