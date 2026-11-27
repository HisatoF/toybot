# パーツの根拠（自動対戦、エンジン 0.27.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 28% | -3 | 330 | 367 | 78% | frame.S +29<br>evasive +14<br>ranged +5 | treads -21<br>frame.L -21<br>armor -20 | 要件にない frame.S +29<br>要件にない melee -15 |
| ばらまきショット（main.scatter） | 25% | -3 | 317 | 379 | 62% | melee +28<br>frame.M +8<br>evasive +7 | treads -14<br>frame.L -14<br>ranged -9 | **違反** 苦手 evasive が +7 |
| ロングライフル（main.rifle） | 61% | +28 | 404 | 382 | 76% | frame.L +25<br>treads +25<br>armor +17 | evasive -17<br>frame.M -7<br>melee -6 | **違反** 得意 melee が -6 |
| ドカンキャノン（main.cannon） | 36% | +2 | 343 | 442 | 66% | frame.L +34<br>treads +34<br>armor +32 | frame.S -20<br>evasive -12<br>ranged -7 | **違反** 得意 frame.S が -20<br>**違反** 得意 ranged が -7<br>**違反** 苦手 melee が +20 |
| はねかえり弾（main.bounce） | 54% | +21 | 387 | 397 | 77% | evasive +12<br>frame.S +11<br>ranged +7 | melee -20<br>stage.desk -11<br>armor -9 | **違反** 苦手 stage.open が +7<br>要件にない evasive +12<br>要件にない melee -20 |
| 照準レーザー（main.laser） | 41% | +7 | 370 | 440 | 70% | frame.L +42<br>treads +42<br>armor +24 | evasive -22<br>frame.S -20<br>melee -19 | 要件にない frame.S -20 |
| うちあげアーム（main.upper） | 33% | 0 | 305 | 423 | 66% | stage.desk +28<br>melee +22<br>frame.M +19 | treads -22<br>frame.L -22<br>frame.S -21 | 要件にない stage.desk +28<br>要件にない frame.M +19<br>要件にない guard +15<br>要件にない frame.S -21 |
| ぶんぶんハンマー（main.hammer） | 26% | -8 | 302 | 460 | 85% | melee +24<br>armor +7 | evasive -11<br>ranged -8 | **違反** 得意 ranged が -8<br>要件にない melee +24 |
| ツインガトリング（main.gatling） | 29% | -3 | 345 | 431 | 73% | frame.S +24<br>ranged +5 | treads -23<br>frame.L -23<br>armor -18 | **違反** 得意 melee が -14<br>要件にない frame.S +24 |
| ぐりぐりドリル（main.drill） | 11% | -22 | 284 | 462 | 88% | guard +8<br>frame.M +6<br>stage.desk +5 | treads -11<br>frame.L -11<br>armor -11 | **違反** 得意 melee が -5 |
| ねらい撃ちボウ（main.bow） | 14% | -14 | 293 | 382 | 74% | evasive +12<br>stage.corridor +9<br>frame.M +7 | frame.S -15<br>stage.open -10<br>stage.desk -5 | 要件にない evasive +12 |
| カーブショット（main.curve） | 59% | +26 | 388 | 381 | 75% | frame.S +26<br>evasive +23<br>stage.open +7 | melee -13<br>frame.M -10<br>guard -8 | **違反** 得意 stage.blocks が -5 |
| ころころボム（sub.bomb） | 74% | +40 | 436 | 363 | 77% | stage.blocks +5 | frame.S -5 |  |
| とりもちネット（sub.net） | 21% | -7 | 305 | 373 | 81% |  |  |  |
| ちびミサイル（sub.missile）※ | 33% | -7 | 344 | 432 | 78% | frame.S +7 | melee -9<br>evasive -6 |  |
| クラスター弾（sub.cluster） | 34% | +1 | 359 | 425 | 90% | frame.S +7 | evasive -11<br>stage.blocks -6 | **違反** 得意 evasive が -11 |
| 引き寄せワイヤー（sub.wire） | 26% | -8 | 315 | 468 | 73% | stage.factory +5 | melee -6 |  |
| 対空バルカン（sub.aa） | 30% | -3 | 337 | 429 | 80% | frame.S +9<br>stage.desk +8<br>ranged +6 | melee -18<br>stage.blocks -9<br>armor -7 | 要件にない melee -18 |
| しめのバズーカ（sub.shime） | 64% | +30 | 402 | 383 | 71% | melee +28<br>armor +15<br>frame.L +15 | frame.S -29<br>ranged -9<br>stage.corridor -6 |  |
| 空から落下弾（sub.sky） | 25% | -3 | 319 | 372 | 75% | frame.L +8<br>treads +8<br>stage.corridor +7 | melee -16<br>frame.S -12<br>stage.open -5 | 要件にない melee -16 |
| ばらまきロケット（sub.rockets） | 54% | +20 | 382 | 413 | 66% | melee +15 | frame.S -7<br>ranged -5 |  |
| ねばねばボム（sub.sticky） | 50% | +22 | 387 | 334 | 82% | evasive +23<br>frame.S +8<br>stage.corridor +6 | armor -15<br>treads -13<br>frame.L -13 | 要件にない evasive +23 |
| ふたまたネット（sub.net2） | 18% | -15 | 303 | 450 | 77% | frame.S +12<br>device +6<br>frame.L +5 | evasive -18<br>melee -11<br>frame.M -7 | **違反** 得意 melee が -11<br>**違反** 得意 evasive が -18<br>要件にない frame.S +12 |
| 低空ミサイル（sub.lowmissile） | 57% | +23 | 395 | 400 | 76% | evasive +14<br>frame.S +9<br>stage.blocks +6 | treads -12<br>frame.L -12<br>armor -12 | **違反** 苦手 frame.S が +9<br>**違反** 苦手 stage.blocks が +6<br>要件にない armor -12<br>要件にない frame.L -12<br>要件にない treads -12 |
| スーパーボール（sub.superball） | 35% | +7 | 355 | 348 | 80% | evasive +8<br>frame.S +8 | armor -5 |  |
| 入れ替えビーコン（sub.swap） | 28% | 0 | 306 | 358 | 76% | evasive +5 | guard -5 |  |
| ハッキング弾（sub.hack） | 28% | -5 | 333 | 421 | 78% | melee +32<br>armor +13<br>frame.M +5 | evasive -12<br>ranged -11<br>guard -11 | **違反** 得意 evasive が -12<br>要件にない armor +13 |
| ぽこぽこ地雷（device.mine） | 55% | +23 | 397 | 396 | 79% | melee +24<br>stage.factory +6 | ranged -8<br>stage.blocks -6 |  |
| 磁石ブイ（device.magnet） | 67% | +34 | 393 | 273 | 76% | ranged +13<br>guard +10<br>frame.M +6 | melee -40<br>armor -10<br>frame.S -7 | **違反** 得意 frame.S が -7 |
| チャフ（device.chaff） | 20% | -8 | 280 | 364 | 52% | frame.S +11 | treads -12<br>melee -12<br>frame.L -12 |  |
| ミニタレット（device.turret） | 43% | +9 | 371 | 431 | 71% | stage.blocks +9 |  |  |
| ロケット砲台（device.rocketpod） | 50% | +16 | 385 | 421 | 69% | melee +10<br>armor +9<br>frame.L +7 | evasive -7<br>stage.corridor -6 | **違反** 得意 evasive が -7 |
| どっかん地雷（device.bigmine） | 58% | +24 | 392 | 380 | 72% | melee +33<br>evasive +8<br>armor +7 | ranged -11<br>guard -6<br>stage.factory -5 |  |
| おとり人形（device.decoy） | 52% | +24 | 369 | 317 | 77% | evasive +15<br>ranged +9 | melee -29<br>device -8 | 要件にない evasive +15 |
| ばね床（device.spring） | 38% | +5 | 362 | 425 | 76% | melee +13<br>stage.open +6 | evasive -12<br>stage.blocks -6<br>ranged -5 | 要件にない evasive -12 |
| ダッシュレッグ（legs.dash）※ | 28% | -8 | 330 | 367 | 78% | evasive +8<br>frame.S +8<br>ranged +6 | melee -18<br>armor -9<br>treads -8 |  |
| のっしり履帯（legs.treads） | 42% | +8 | 357 | 430 | 72% | frame.L +17<br>treads +17<br>armor +11 | frame.M -7<br>guard -5 | 要件にない frame.L +17<br>要件にない treads +17 |
| ホバー（legs.hover） | 35% | +2 | 342 | 419 | 78% | evasive +8<br>frame.S +6<br>ranged +6 | melee -17<br>armor -8<br>treads -5 | **違反** 得意 melee が -17 |
| ブースター（legs.booster） | 49% | +21 | 375 | 316 | 79% | melee +30<br>frame.M +8<br>armor +7 | frame.S -14<br>ranged -10<br>evasive -6 |  |
| テレポ装置（legs.blink） | 35% | +2 | 348 | 426 | 77% |  | evasive -7 |  |
| まるシールド（defense.shield）※ | 33% | 0 | 344 | 432 | 78% |  |  |  |
| はねかえし板（defense.reflector） | 23% | -5 | 300 | 372 | 81% | stage.corridor +5 | treads -11<br>frame.L -11<br>armor -8 |  |
| 厚手アーマー（defense.armor） | 39% | +5 | 362 | 444 | 75% | frame.L +13<br>treads +13<br>armor +8 | frame.M -5 | **違反** 苦手 frame.L が +13<br>**違反** 苦手 armor が +8 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、chain3>strafe、always>strafe、always>jump、hp50>jump、ejustatk>guard、hp50>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **45** | 34 | 21 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **37** | 30 | 10 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **79** | 66 | 19 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **62** | 44 | 26 | always>jump | 500 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **70** | 63 | 18 | always>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **60** | 45 | 22 | always>jump | 500 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **48** | 35 | 20 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **64** | 34 | 44 | always>jump | 500 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **55** | 40 | 30 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **45** | 19 | 34 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **26** | 18 | 19 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **74** | 66 | 16 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **95** | 82 | 21 | always>jump | 500 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **38** | 25 | 24 | always>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **52** | 44 | 20 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **58** | 48 | 23 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **50** | 33 | 24 | always>jump | 500 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **48** | 40 | 20 | ejustatk>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **84** | 71 | 20 | always>jump | 500 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **48** | 33 | 30 | always>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **78** | 64 | 23 | always>jump | 500 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **72** | 58 | 28 | always>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **39** | 27 | 24 | ejustatk>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **82** | 66 | 24 | always>jump | 500 | 67 | 33.2 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **62** | 46 | 30 | always>strafe | 400 | 178 | 27.5 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **40** | 28 | 21 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **53** | 42 | 24 | ejustatk>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **73** | 65 | 18 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **80** | 73 | 14 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **40** | 26 | 24 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **75** | 54 | 31 | always>jump | 500 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **81** | 60 | 30 | always>jump | 500 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **81** | 61 | 31 | always>jump | 500 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **62** | 56 | 15 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **57** | 48 | 18 | chain3>strafe | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **45** | 34 | 21 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **65** | 49 | 26 | always>jump | 500 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **55** | 46 | 19 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **64** | 55 | 21 | always>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **52** | 44 | 19 | ejustatk>guard | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **52** | 44 | 20 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **44** | 28 | 29 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **61** | 46 | 22 | always>jump | 500 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.78** | 1 | 0.67 | 0.66 | 0.77 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.76** | 1 | 0.5 | 0.7 | 0.82 |
