# パーツの根拠（自動対戦、エンジン 0.22.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 4 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 29% | +8 | 448 | 367 | 78% | frame.S +22<br>evasive +6 | frame.M -8<br>treads -7<br>frame.L -7 | **違反** 得意 frame.L が -7<br>要件にない frame.S +22 |
| ばらまきショット（main.scatter） | 31% | +2 | 434 | 379 | 62% | melee +49<br>armor +10<br>frame.M +5 | ranged -16<br>frame.S -13<br>guard -6 | 要件にない frame.S -13 |
| ロングライフル（main.rifle） | 54% | +17 | 516 | 508 | 79% | ranged +8<br>stage.blocks +6 | melee -21<br>evasive -14 | **違反** 得意 melee が -21 |
| ドカンキャノン（main.cannon） | 25% | -20 | 444 | 674 | 69% | armor +17<br>frame.L +17<br>treads +17 | evasive -12<br>frame.S -9 | **違反** 得意 frame.S が -9<br>**違反** 苦手 melee が +6<br>要件にない armor +17<br>要件にない frame.L +17<br>要件にない treads +17 |
| はねかえり弾（main.bounce） | 51% | +14 | 510 | 527 | 80% | frame.S +15<br>evasive +14<br>ranged +9 | melee -25<br>armor -14<br>treads -9 | 要件にない evasive +14<br>要件にない melee -25 |
| 照準レーザー（main.laser） | 27% | -19 | 455 | 670 | 70% | frame.L +22<br>treads +22<br>armor +14 | melee -29<br>frame.S -15<br>stage.blocks -8 | **違反** 得意 stage.blocks が -8<br>**違反** 苦手 armor が +14<br>要件にない frame.L +22<br>要件にない treads +22<br>要件にない frame.S -15 |
| うちあげアーム（main.upper） | 16% | -20 | 350 | 588 | 66% | melee +16<br>guard +14<br>frame.M +11 | frame.S -18<br>evasive -10<br>armor -9 | 要件にない guard +14<br>要件にない frame.S -18 |
| ぶんぶんハンマー（main.hammer） | 17% | -29 | 382 | 692 | 87% | melee +14<br>armor +12<br>frame.L +8 | guard -6<br>evasive -6 | **違反** 苦手 treads が +8<br>要件にない melee +14<br>要件にない armor +12 |
| ツインガトリング（main.gatling） | 42% | +6 | 498 | 538 | 74% | frame.S +12 | treads -13<br>frame.L -13<br>armor -11 | **違反** 得意 melee が -5<br>要件にない frame.S +12<br>要件にない frame.L -13<br>要件にない treads -13 |
| ぐりぐりドリル（main.drill） | 8% | -29 | 358 | 604 | 89% | guard +9<br>frame.M +7<br>melee +7 | frame.S -14<br>armor -6 | 要件にない frame.S -14 |
| ねらい撃ちボウ（main.bow） | 8% | -21 | 346 | 386 | 74% | evasive +10<br>frame.M +7<br>stage.corridor +5 | frame.S -17 |  |
| カーブショット（main.curve） | 51% | +14 | 487 | 509 | 75% | frame.S +32<br>evasive +22<br>stage.open +6 | treads -13<br>frame.L -13<br>armor -12 |  |
| ころころボム（sub.bomb） | 77% | +31 | 585 | 551 | 79% | evasive +8 | armor -7<br>treads -5<br>melee -5 |  |
| とりもちネット（sub.net） | 29% | +1 | 440 | 364 | 81% | melee +9 |  |  |
| ちびミサイル（sub.missile）※ | 37% | -5 | 481 | 551 | 79% | frame.S +10 | melee -8<br>evasive -8 |  |
| クラスター弾（sub.cluster） | 39% | +3 | 495 | 545 | 92% | frame.S +8 | melee -7<br>stage.corridor -6<br>evasive -5 | **違反** 得意 melee が -7<br>**違反** 得意 evasive が -5 |
| 引き寄せワイヤー（sub.wire） | 25% | -21 | 442 | 703 | 75% | armor +5<br>stage.open +5 | evasive -7<br>melee -5 | **違反** 得意 evasive が -7<br>**違反** 苦手 armor が +5 |
| 対空バルカン（sub.aa） | 35% | -2 | 472 | 549 | 81% | frame.S +6<br>guard +6<br>ranged +6 | melee -16<br>armor -10<br>treads -7 | 要件にない melee -16 |
| しめのバズーカ（sub.shime） | 66% | +21 | 548 | 580 | 74% | melee +20<br>armor +14<br>frame.L +12 | frame.S -22<br>ranged -6<br>evasive -5 |  |
| 空から落下弾（sub.sky） | 31% | +2 | 442 | 366 | 75% | stage.corridor +8<br>evasive +7<br>frame.L +5 | melee -12<br>frame.S -5 | **違反** 苦手 evasive が +7<br>要件にない melee -12 |
| ばらまきロケット（sub.rockets） | 60% | +15 | 527 | 604 | 67% | melee +9 | frame.S -6 |  |
| ねばねばボム（sub.sticky） | 47% | +18 | 500 | 343 | 81% | evasive +21<br>frame.S +11<br>ranged +5 | melee -13<br>treads -9<br>frame.L -9 | 要件にない evasive +21<br>要件にない melee -13 |
| ふたまたネット（sub.net2） | 18% | -19 | 430 | 577 | 78% | device +7<br>frame.S +6 | evasive -13<br>melee -5 | **違反** 得意 melee が -5<br>**違反** 得意 evasive が -13 |
| 低空ミサイル（sub.lowmissile） | 64% | +18 | 538 | 587 | 78% | frame.S +7<br>guard +5 | melee -10<br>armor -6<br>treads -5 | **違反** 苦手 frame.S が +7 |
| 入れ替えビーコン（sub.swap） | 28% | -1 | 415 | 358 | 75% | evasive +10 |  |  |
| ハッキング弾（sub.hack） | 33% | -3 | 463 | 524 | 79% | melee +40<br>armor +12<br>device +6 | ranged -13<br>frame.S -13<br>evasive -12 | **違反** 得意 evasive が -12<br>要件にない armor +12<br>要件にない frame.S -13 |
| ぽこぽこ地雷（device.mine） | 57% | +20 | 541 | 506 | 81% | melee +19<br>frame.L +5<br>treads +5 | ranged -7 | **違反** 苦手 frame.L が +5 |
| 磁石ブイ（device.magnet） | 73% | +37 | 542 | 342 | 76% | ranged +12<br>guard +9 | melee -37<br>armor -10<br>frame.S -6 | **違反** 得意 frame.S が -6 |
| チャフ（device.chaff） | 21% | -8 | 371 | 360 | 52% | frame.S +7<br>evasive +5 | melee -6 |  |
| ミニタレット（device.turret） | 56% | +10 | 534 | 614 | 73% |  | evasive -6 | **違反** 得意 evasive が -6 |
| ロケット砲台（device.rocketpod） | 59% | +13 | 541 | 609 | 71% | armor +6<br>melee +6<br>stage.open +5 | evasive -9 | **違反** 得意 evasive が -9 |
| どっかん地雷（device.bigmine） | 63% | +17 | 530 | 566 | 74% | melee +25<br>evasive +11 | ranged -9<br>guard -7 |  |
| おとり人形（device.decoy） | 55% | +27 | 499 | 312 | 77% | evasive +11<br>frame.L +9<br>treads +9 | melee -22<br>device -7 | **違反** 苦手 frame.L が +9 |
| ばね床（device.spring） | 38% | +1 | 503 | 546 | 78% | melee +10<br>frame.S +6 | evasive -10<br>stage.corridor -5 |  |
| ダッシュレッグ（legs.dash）※ | 29% | -6 | 448 | 367 | 78% | frame.S +7<br>evasive +6<br>ranged +6 | melee -19<br>armor -5 |  |
| のっしり履帯（legs.treads） | 48% | +2 | 499 | 619 | 75% | frame.L +15<br>treads +15<br>armor +11 | frame.M -8<br>melee -5<br>guard -5 | **違反** 得意 melee が -5<br>要件にない frame.L +15<br>要件にない treads +15 |
| ホバー（legs.hover） | 39% | +2 | 484 | 546 | 79% | frame.S +5 | melee -6 | **違反** 得意 melee が -6 |
| ブースター（legs.booster） | 51% | +22 | 507 | 311 | 79% | melee +37<br>frame.M +12<br>armor +5 | frame.S -21<br>ranged -13<br>treads -7 |  |
| テレポ装置（legs.blink） | 36% | -1 | 489 | 552 | 78% | frame.S +7 | treads -7<br>frame.L -7<br>armor -7 | **違反** 得意 melee が -6 |
| まるシールド（defense.shield）※ | 37% | -4 | 481 | 551 | 79% |  |  |  |
| はねかえし板（defense.reflector） | 25% | -3 | 407 | 370 | 82% | frame.S +6 | treads -8<br>frame.L -8<br>melee -7 |  |
| 厚手アーマー（defense.armor） | 57% | +12 | 534 | 687 | 76% | frame.L +8<br>treads +8<br>armor +5 | frame.S -8 | **違反** 苦手 frame.L が +8<br>**違反** 苦手 armor が +5 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、chain5>strafe、always>jump、ehp50>jump、ejustatk>guard、nolos>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **48** | 36 | 18 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **37** | 31 | 10 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **72** | 60 | 17 | always>jump | 620 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **53** | 32 | 30 | always>jump | 740 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **67** | 60 | 16 | always>strafe | 620 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **52** | 34 | 25 | always>jump | 740 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **22** | 17 | 9 | always>jump | 620 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **63** | 27 | 46 | always>jump | 740 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **69** | 51 | 31 | always>jump | 620 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **36** | 13 | 30 | always>jump | 620 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **24** | 13 | 17 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **67** | 58 | 16 | always>jump | 620 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **92** | 83 | 15 | always>jump | 740 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **41** | 31 | 16 | always>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **59** | 49 | 24 | always>jump | 620 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **61** | 52 | 20 | chain5>strafe | 620 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **59** | 32 | 37 | always>jump | 740 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **58** | 48 | 21 | always>jump | 620 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **83** | 72 | 17 | always>jump | 740 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **53** | 37 | 26 | always>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **81** | 67 | 21 | always>jump | 740 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **69** | 57 | 22 | always>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **39** | 28 | 21 | always>jump | 620 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **84** | 71 | 20 | always>jump | 740 | 67 | 33.2 | 260 | 42 | 2 |
| 入れ替えビーコン（sub.swap） | **46** | 34 | 19 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **54** | 44 | 20 | always>jump | 620 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **82** | 63 | 31 | always>jump | 620 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **81** | 77 | 9 | always>jump | 620 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **43** | 27 | 22 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **84** | 64 | 28 | always>jump | 740 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **87** | 68 | 28 | always>jump | 740 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **88** | 68 | 28 | always>jump | 740 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **66** | 59 | 12 | always>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **58** | 50 | 20 | always>jump | 620 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **48** | 36 | 18 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **76** | 55 | 30 | always>jump | 740 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **66** | 51 | 26 | always>jump | 620 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **70** | 61 | 16 | always>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **57** | 48 | 20 | chain5>strafe | 620 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **59** | 49 | 24 | always>jump | 620 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **49** | 32 | 28 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **84** | 63 | 29 | always>jump | 840 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.78** | 1 | 0.5 | 0.7 | 0.94 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.7** | 0.75 | 0.67 | 0.66 | 0.7 |
