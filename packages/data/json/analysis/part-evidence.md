# パーツの根拠（自動対戦、エンジン 0.18.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 4 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸び。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）は、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 32% | +9 | 464 | 356 | 77% | frame.S +28 | frame.M -12<br>guard -8 | 要件にない frame.S +28<br>要件にない frame.M -12 |
| ばらまきショット（main.scatter） | 30% | -2 | 427 | 374 | 59% | melee +51<br>frame.M +16<br>armor +14 | frame.S -34<br>ranged -17<br>evasive -9 | 要件にない frame.M +16<br>要件にない frame.S -34 |
| ロングライフル（main.rifle） | 57% | +16 | 525 | 495 | 76% | frame.L +16<br>treads +16<br>armor +13 | frame.S -33<br>evasive -11<br>melee -7 | **違反** 得意 melee が -7<br>要件にない frame.L +16<br>要件にない treads +16<br>要件にない frame.S -33 |
| ドカンキャノン（main.cannon） | 30% | -16 | 452 | 665 | 69% | frame.L +20<br>treads +20<br>armor +19 | frame.S -33<br>evasive -7 | **違反** 得意 frame.S が -33<br>要件にない frame.L +20<br>要件にない treads +20<br>要件にない armor +19 |
| はねかえり弾（main.bounce） | 57% | +16 | 514 | 508 | 79% | evasive +12<br>guard +9<br>frame.M +7 | melee -17<br>frame.S -10<br>armor -7 | **違反** 得意 frame.S が -10<br>要件にない evasive +12<br>要件にない melee -17 |
| 照準レーザー（main.laser） | 35% | -12 | 479 | 656 | 71% | frame.L +14<br>guard +14<br>treads +14 | frame.S -40<br>melee -35<br>evasive -12 | **違反** 苦手 armor が +6<br>要件にない frame.L +14<br>要件にない guard +14<br>要件にない treads +14<br>要件にない frame.M +13<br>要件にない frame.S -40 |
| うちあげアーム（main.upper） | 13% | -29 | 348 | 587 | 65% | frame.M +24<br>guard +19<br>device +13 | frame.S -41<br>treads -13<br>frame.L -13 | 要件にない frame.M +24<br>要件にない guard +19<br>要件にない frame.S -41 |
| ぶんぶんハンマー（main.hammer） | 15% | -31 | 382 | 695 | 86% | frame.M +14<br>guard +7<br>stage.corridor +7 | frame.S -30<br>stage.blocks -6 | **違反** 得意 frame.S が -30<br>要件にない frame.M +14 |
| ツインガトリング（main.gatling） | 46% | +4 | 503 | 519 | 73% | frame.M +6<br>melee +6<br>guard +5 | frame.S -14<br>evasive -7<br>stage.blocks -5 | **違反** 苦手 guard が +5<br>要件にない frame.S -14 |
| ぐりぐりドリル（main.drill） | 8% | -34 | 365 | 598 | 89% | frame.M +21<br>guard +15<br>device +6 | frame.S -40<br>treads -8<br>frame.L -8 | 要件にない frame.M +21<br>要件にない guard +15<br>要件にない frame.S -40 |
| ねらい撃ちボウ（main.bow） | 10% | -22 | 368 | 380 | 73% | frame.M +15<br>armor +10<br>guard +10 | frame.S -38 | 要件にない frame.M +15 |
| カーブショット（main.curve） | 55% | +13 | 491 | 491 | 75% | evasive +23<br>frame.S +9<br>stage.open +6 | treads -11<br>frame.L -11<br>melee -10 |  |
| ころころボム（sub.bomb） | 78% | +31 | 580 | 530 | 79% | evasive +31<br>frame.M +10<br>guard +8 | armor -21<br>treads -19<br>frame.L -19 | 要件にない frame.L -19<br>要件にない treads -19<br>要件にない armor -21 |
| とりもちネット（sub.net） | 30% | -2 | 452 | 355 | 80% | melee +13<br>device +9<br>frame.M +8 | treads -14<br>frame.L -14<br>stage.blocks -11 |  |
| ちびミサイル（sub.missile）※ | 42% | -4 | 487 | 536 | 79% | frame.L +9<br>treads +9<br>frame.S +8 | evasive -15<br>frame.M -7 |  |
| クラスター弾（sub.cluster） | 33% | -8 | 471 | 552 | 87% | stage.open +10<br>device +6 | stage.blocks -7<br>guard -5 |  |
| 引き寄せワイヤー（sub.wire） | 28% | -18 | 444 | 687 | 76% | evasive +10<br>frame.M +9<br>guard +5 | treads -17<br>frame.L -17<br>melee -11 | **違反** 得意 frame.S が -7 |
| 対空バルカン（sub.aa） | 41% | -1 | 481 | 537 | 81% | evasive +8<br>stage.open +5 | melee -12<br>armor -7 | 要件にない melee -12 |
| しめのバズーカ（sub.shime） | 63% | +17 | 536 | 567 | 74% | evasive +23<br>frame.M +16<br>melee +14 | frame.S -30<br>treads -6<br>frame.L -6 | **違反** 得意 frame.L が -6<br>要件にない evasive +23<br>要件にない frame.M +16 |
| 空から落下弾（sub.sky） | 30% | -2 | 458 | 361 | 75% | evasive +18<br>stage.corridor +9<br>frame.M +8 | treads -9<br>frame.S -9<br>frame.L -9 | **違反** 得意 treads が -9<br>**違反** 苦手 evasive が +18 |
| ばらまきロケット（sub.rockets） | 63% | +16 | 522 | 591 | 68% | evasive +24<br>frame.M +9<br>melee +6 | treads -14<br>frame.L -14<br>armor -11 | **違反** 苦手 guard が +5<br>要件にない frame.L -14<br>要件にない treads -14 |
| ねばねばボム（sub.sticky） | 51% | +19 | 512 | 330 | 81% | evasive +29<br>frame.M +10<br>stage.corridor +7 | treads -24<br>frame.L -24<br>armor -20 | 要件にない evasive +29 |
| ふたまたネット（sub.net2） | 25% | -17 | 436 | 567 | 78% | device +10<br>frame.L +9<br>treads +9 | guard -9 |  |
| 低空ミサイル（sub.lowmissile） | 69% | +22 | 535 | 564 | 79% | evasive +30<br>stage.open +7<br>frame.M +6 | armor -19<br>treads -18<br>frame.L -18 | 要件にない frame.L -18<br>要件にない treads -18<br>要件にない armor -19 |
| 入れ替えビーコン（sub.swap） | 35% | +3 | 438 | 341 | 75% | evasive +18<br>melee +12<br>frame.M +9 | frame.S -17<br>stage.blocks -7 | 要件にない evasive +18 |
| ハッキング弾（sub.hack） | 37% | -4 | 463 | 511 | 79% | melee +38<br>armor +10<br>device +9 | frame.S -18<br>ranged -13<br>guard -12 | 要件にない guard -12<br>要件にない frame.S -18 |
| ぽこぽこ地雷（device.mine） | 59% | +17 | 538 | 498 | 81% | evasive +19<br>melee +8<br>frame.M +7 | treads -12<br>frame.L -12<br>armor -11 | 要件にない evasive +19 |
| 磁石ブイ（device.magnet） | 78% | +37 | 544 | 319 | 76% | guard +12<br>frame.M +10<br>ranged +10 | melee -31<br>frame.S -16<br>armor -8 | **違反** 得意 frame.S が -16<br>要件にない guard +12 |
| チャフ（device.chaff） | 24% | -8 | 388 | 355 | 52% | evasive +8<br>frame.S +8<br>ranged +7 | treads -20<br>melee -20<br>frame.L -20 | 要件にない armor -15 |
| ミニタレット（device.turret） | 58% | +12 | 530 | 604 | 73% | evasive +11<br>frame.M +8<br>guard +8 | treads -11<br>frame.L -11<br>frame.S -9 |  |
| ロケット砲台（device.rocketpod） | 61% | +15 | 541 | 598 | 70% | guard +10<br>frame.M +9 | frame.S -17 | 要件にない frame.S -17 |
| どっかん地雷（device.bigmine） | 59% | +13 | 528 | 555 | 74% | melee +19<br>evasive +17<br>frame.M +9 | treads -12<br>frame.L -12<br>frame.S -8 | **違反** 得意 frame.S が -8<br>要件にない evasive +17<br>要件にない frame.L -12<br>要件にない treads -12 |
| おとり人形（device.decoy） | 58% | +26 | 509 | 305 | 77% | evasive +18<br>ranged +9<br>guard +5 | melee -26<br>frame.S -8<br>stage.blocks -7 | 要件にない evasive +18 |
| ばね床（device.spring） | 46% | +5 | 509 | 532 | 77% | melee +10<br>stage.open +9<br>evasive +6 | treads -9<br>frame.L -9 |  |
| ダッシュレッグ（legs.dash）※ | 32% | -4 | 464 | 356 | 77% | frame.L +8<br>treads +8<br>frame.S +6 | melee -11<br>frame.M -6 |  |
| のっしり履帯（legs.treads） | 36% | -11 | 477 | 651 | 73% | ranged +8<br>frame.M +6<br>guard +6 | melee -23<br>treads -19<br>frame.L -19 | **違反** 得意 melee が -23<br>**違反** 苦手 ranged が +8<br>要件にない armor -14<br>要件にない frame.L -19<br>要件にない treads -19 |
| ホバー（legs.hover） | 47% | +5 | 494 | 516 | 80% | melee +10 | treads -5<br>frame.L -5<br>armor -5 |  |
| ブースター（legs.booster） | 54% | +21 | 510 | 292 | 79% | melee +45<br>frame.M +12<br>armor +6 | frame.S -19<br>ranged -15<br>treads -8 |  |
| テレポ装置（legs.blink） | 42% | 0 | 490 | 530 | 78% | melee +11 | evasive -5 |  |
| まるシールド（defense.shield）※ | 42% | -2 | 487 | 536 | 79% | melee +24<br>frame.L +19<br>treads +19 | evasive -13<br>ranged -8<br>frame.S -6 | 要件にない frame.L +19<br>要件にない treads +19<br>要件にない evasive -13 |
| はねかえし板（defense.reflector） | 30% | -2 | 432 | 364 | 79% | ranged +6<br>stage.factory +6<br>frame.S +5 | melee -17<br>treads -6<br>frame.L -6 |  |
| 厚手アーマー（defense.armor） | 51% | +5 | 514 | 705 | 76% | evasive +25<br>guard +10<br>ranged +10 | treads -31<br>frame.L -31<br>melee -30 | **違反** 得意 device が -5<br>要件にない evasive +25 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、chain3>strafe、always>jump、chain3>jump、ejustatk>guard、nolos>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **52** | 42 | 16 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **41** | 33 | 14 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **72** | 62 | 13 | always>jump | 620 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **51** | 37 | 22 | always>jump | 740 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **71** | 61 | 17 | always>strafe | 620 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **57** | 39 | 29 | always>jump | 740 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **17** | 12 | 7 | always>jump | 620 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **57** | 22 | 44 | always>jump | 740 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **60** | 54 | 13 | chain3>strafe | 620 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **30** | 13 | 25 | always>jump | 620 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **25** | 13 | 18 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **65** | 60 | 9 | always>strafe | 620 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **86** | 82 | 7 | always>jump | 740 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **49** | 34 | 21 | chain3>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **60** | 50 | 21 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **49** | 42 | 14 | always>strafe | 620 | 132 | 34.1 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **55** | 36 | 32 | always>jump | 740 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **59** | 51 | 19 | always>strafe | 620 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **76** | 71 | 10 | chain3>strafe | 740 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **53** | 41 | 19 | always>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **72** | 66 | 12 | ejustatk>guard | 740 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **70** | 59 | 18 | always>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **39** | 28 | 20 | always>strafe | 620 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **81** | 73 | 13 | always>jump | 740 | 67 | 33.2 | 260 | 42 | 2 |
| 入れ替えビーコン（sub.swap） | **48** | 38 | 20 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **54** | 45 | 18 | chain3>strafe | 620 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **70** | 64 | 12 | chain3>strafe | 620 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **87** | 82 | 10 | chain3>jump | 620 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **44** | 30 | 20 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **74** | 63 | 19 | always>jump | 740 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **77** | 67 | 17 | always>jump | 740 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **72** | 65 | 12 | ejustatk>guard | 740 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **65** | 60 | 10 | always>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **59** | 53 | 13 | always>strafe | 620 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **52** | 42 | 16 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **60** | 47 | 23 | always>jump | 740 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **61** | 53 | 14 | always>strafe | 620 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **71** | 60 | 19 | always>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **56** | 48 | 16 | chain3>strafe | 620 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **60** | 50 | 21 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **49** | 35 | 23 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **66** | 55 | 17 | always>jump | 840 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.8** | 1 | 0.5 | 0.7 | 0.98 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.75** | 0.75 | 0.67 | 0.66 | 0.9 |
