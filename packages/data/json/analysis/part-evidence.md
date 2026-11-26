# パーツの根拠（自動対戦、エンジン 0.21.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 4 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 29% | +8 | 449 | 367 | 78% | frame.S +22<br>evasive +6 | frame.M -8<br>treads -7<br>frame.L -7 | **違反** 得意 frame.L が -7<br>要件にない frame.S +22 |
| ばらまきショット（main.scatter） | 31% | +2 | 434 | 378 | 62% | melee +50<br>armor +10<br>stage.corridor +5 | ranged -16<br>frame.S -12<br>guard -7 | 要件にない frame.S -12 |
| ロングライフル（main.rifle） | 54% | +17 | 518 | 508 | 79% | ranged +8<br>stage.blocks +6 | melee -21<br>evasive -14 | **違反** 得意 melee が -21 |
| ドカンキャノン（main.cannon） | 26% | -20 | 447 | 673 | 70% | armor +17<br>frame.L +16<br>treads +16 | evasive -10<br>frame.S -7 | **違反** 得意 frame.S が -7<br>**違反** 苦手 melee が +5<br>要件にない armor +17<br>要件にない frame.L +16<br>要件にない treads +16 |
| はねかえり弾（main.bounce） | 51% | +15 | 510 | 527 | 80% | evasive +16<br>frame.S +16<br>ranged +9 | melee -26<br>armor -15<br>treads -10 | 要件にない evasive +16<br>要件にない melee -26 |
| 照準レーザー（main.laser） | 27% | -19 | 455 | 670 | 70% | frame.L +22<br>treads +22<br>armor +14 | melee -29<br>frame.S -17<br>evasive -9 | **違反** 得意 stage.blocks が -8<br>**違反** 苦手 armor が +14<br>要件にない frame.L +22<br>要件にない treads +22<br>要件にない frame.S -17 |
| うちあげアーム（main.upper） | 16% | -20 | 350 | 588 | 66% | melee +16<br>guard +14<br>frame.M +12 | frame.S -18<br>evasive -10<br>armor -9 | 要件にない guard +14<br>要件にない frame.M +12<br>要件にない frame.S -18 |
| ぶんぶんハンマー（main.hammer） | 17% | -29 | 382 | 692 | 87% | melee +14<br>armor +12<br>frame.L +8 | guard -6<br>evasive -6 | **違反** 苦手 treads が +8<br>要件にない melee +14<br>要件にない armor +12 |
| ツインガトリング（main.gatling） | 43% | +6 | 499 | 538 | 74% | frame.S +13 | treads -13<br>frame.L -13<br>armor -11 | **違反** 得意 melee が -5<br>要件にない frame.S +13<br>要件にない frame.L -13<br>要件にない treads -13 |
| ぐりぐりドリル（main.drill） | 8% | -29 | 358 | 604 | 89% | guard +9<br>frame.M +7<br>melee +7 | frame.S -14<br>armor -6 | 要件にない frame.S -14 |
| ねらい撃ちボウ（main.bow） | 8% | -21 | 348 | 386 | 74% | evasive +10<br>frame.M +7<br>armor +5 | frame.S -16<br>stage.factory -5 |  |
| カーブショット（main.curve） | 51% | +14 | 487 | 509 | 75% | frame.S +32<br>evasive +22<br>stage.open +6 | treads -12<br>frame.L -12<br>armor -12 |  |
| ころころボム（sub.bomb） | 77% | +31 | 585 | 551 | 79% | evasive +8 | armor -7<br>treads -5<br>melee -5 |  |
| とりもちネット（sub.net） | 29% | 0 | 440 | 364 | 81% | melee +10 |  |  |
| ちびミサイル（sub.missile）※ | 37% | -5 | 482 | 551 | 79% | frame.S +10 | melee -8<br>evasive -8 |  |
| クラスター弾（sub.cluster） | 39% | +3 | 495 | 545 | 92% | frame.S +8<br>stage.factory +5 | stage.corridor -7<br>melee -7<br>evasive -5 | **違反** 得意 melee が -7<br>**違反** 得意 evasive が -5 |
| 引き寄せワイヤー（sub.wire） | 25% | -21 | 442 | 702 | 75% | armor +5<br>stage.open +5 | evasive -7<br>melee -5 | **違反** 得意 evasive が -7<br>**違反** 苦手 armor が +5 |
| 対空バルカン（sub.aa） | 35% | -2 | 472 | 549 | 81% | frame.S +6<br>guard +6<br>ranged +6 | melee -16<br>armor -10<br>treads -7 | 要件にない melee -16 |
| しめのバズーカ（sub.shime） | 66% | +20 | 546 | 580 | 74% | melee +21<br>armor +13<br>frame.L +12 | frame.S -22<br>ranged -7<br>evasive -5 |  |
| 空から落下弾（sub.sky） | 31% | +1 | 442 | 366 | 75% | stage.corridor +8<br>evasive +7<br>armor +5 | melee -11<br>frame.S -5 | **違反** 苦手 evasive が +7 |
| ばらまきロケット（sub.rockets） | 60% | +14 | 527 | 604 | 67% | melee +9 | frame.S -5 |  |
| ねばねばボム（sub.sticky） | 47% | +18 | 500 | 343 | 81% | evasive +21<br>frame.S +11<br>ranged +5 | melee -13<br>treads -9<br>frame.L -9 | 要件にない evasive +21<br>要件にない melee -13 |
| ふたまたネット（sub.net2） | 18% | -19 | 431 | 577 | 79% | device +7<br>frame.S +6 | evasive -13<br>melee -5 | **違反** 得意 melee が -5<br>**違反** 得意 evasive が -13 |
| 低空ミサイル（sub.lowmissile） | 64% | +18 | 538 | 587 | 78% | frame.S +7<br>guard +5 | melee -10<br>armor -7<br>treads -5 | **違反** 苦手 frame.S が +7 |
| 入れ替えビーコン（sub.swap） | 28% | -1 | 415 | 359 | 75% | evasive +10<br>armor +5<br>frame.L +5 | guard -5 |  |
| ハッキング弾（sub.hack） | 33% | -3 | 463 | 524 | 79% | melee +40<br>armor +12<br>device +6 | ranged -13<br>frame.S -13<br>evasive -12 | **違反** 得意 evasive が -12<br>要件にない armor +12<br>要件にない frame.S -13 |
| ぽこぽこ地雷（device.mine） | 59% | +22 | 542 | 504 | 81% | melee +18<br>evasive +5 | ranged -6<br>stage.factory -5 |  |
| 磁石ブイ（device.magnet） | 74% | +37 | 543 | 340 | 77% | ranged +12<br>guard +10 | melee -36<br>armor -10<br>treads -5 | **違反** 得意 frame.S が -5 |
| チャフ（device.chaff） | 21% | -8 | 373 | 360 | 53% | frame.S +8<br>evasive +5 | melee -5 |  |
| ミニタレット（device.turret） | 56% | +10 | 535 | 614 | 73% |  | evasive -8 | **違反** 得意 evasive が -8 |
| ロケット砲台（device.rocketpod） | 60% | +14 | 541 | 609 | 71% | melee +6<br>armor +5 | evasive -7 | **違反** 得意 evasive が -7 |
| どっかん地雷（device.bigmine） | 63% | +17 | 530 | 566 | 74% | melee +27<br>evasive +9 | ranged -9<br>guard -6 |  |
| おとり人形（device.decoy） | 55% | +25 | 499 | 312 | 78% | frame.L +11<br>treads +11<br>evasive +8 | melee -20<br>device -6<br>frame.S -5 | **違反** 苦手 frame.L が +11 |
| ばね床（device.spring） | 39% | +2 | 503 | 545 | 78% | melee +10<br>frame.S +7 | evasive -9<br>stage.corridor -6 |  |
| ダッシュレッグ（legs.dash）※ | 29% | -6 | 449 | 367 | 78% | frame.S +6<br>ranged +6<br>evasive +5 | melee -19<br>armor -5 |  |
| のっしり履帯（legs.treads） | 49% | +3 | 500 | 619 | 75% | frame.L +16<br>treads +16<br>armor +10 | frame.M -8<br>melee -5<br>guard -5 | **違反** 得意 melee が -5<br>要件にない frame.L +16<br>要件にない treads +16 |
| ホバー（legs.hover） | 39% | +3 | 484 | 546 | 80% |  | melee -6 | **違反** 得意 melee が -6 |
| ブースター（legs.booster） | 51% | +21 | 506 | 311 | 79% | melee +36<br>frame.M +12 | frame.S -21<br>ranged -12<br>treads -7 |  |
| テレポ装置（legs.blink） | 36% | -1 | 490 | 552 | 78% | frame.S +7 | armor -8<br>melee -7<br>treads -6 | **違反** 得意 melee が -7 |
| まるシールド（defense.shield）※ | 37% | -4 | 482 | 551 | 79% |  | evasive -5 |  |
| はねかえし板（defense.reflector） | 26% | -3 | 407 | 371 | 82% | frame.S +5 | treads -7<br>frame.L -7<br>melee -6 |  |
| 厚手アーマー（defense.armor） | 58% | +12 | 535 | 686 | 76% | frame.L +8<br>treads +8<br>armor +5 | frame.S -5 | **違反** 苦手 frame.L が +8<br>**違反** 苦手 armor が +5 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、chain5>strafe、always>jump、chain3>jump、ejustatk>guard、nolos>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **49** | 36 | 19 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **37** | 31 | 10 | chain3>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **73** | 60 | 18 | always>jump | 620 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **51** | 30 | 27 | always>jump | 740 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **67** | 58 | 16 | always>strafe | 620 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **48** | 32 | 21 | always>jump | 740 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **21** | 16 | 8 | always>jump | 620 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **64** | 26 | 47 | always>jump | 740 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **60** | 50 | 21 | always>jump | 620 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **34** | 13 | 27 | always>jump | 620 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **24** | 12 | 16 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **64** | 57 | 13 | always>strafe | 620 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **89** | 82 | 12 | always>jump | 740 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **41** | 31 | 16 | always>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **56** | 49 | 21 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **61** | 51 | 21 | chain5>strafe | 620 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **56** | 34 | 34 | chain3>jump | 740 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **55** | 48 | 17 | chain3>jump | 620 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **79** | 71 | 13 | always>jump | 740 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **53** | 36 | 26 | always>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **77** | 67 | 17 | always>jump | 740 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **69** | 57 | 21 | always>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **37** | 28 | 19 | always>strafe | 620 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **83** | 71 | 19 | always>jump | 740 | 67 | 33.2 | 260 | 42 | 2 |
| 入れ替えビーコン（sub.swap） | **46** | 34 | 19 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **50** | 43 | 16 | always>strafe | 620 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **72** | 63 | 21 | chain3>jump | 620 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **81** | 77 | 9 | chain3>jump | 620 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **43** | 27 | 21 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **81** | 65 | 25 | always>jump | 740 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **85** | 69 | 26 | always>jump | 740 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **74** | 66 | 15 | always>jump | 740 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **65** | 58 | 11 | always>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **58** | 51 | 19 | always>strafe | 620 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **49** | 36 | 19 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **73** | 56 | 27 | always>jump | 740 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **64** | 52 | 23 | always>jump | 620 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **70** | 59 | 17 | always>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **56** | 48 | 18 | chain5>strafe | 620 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **56** | 49 | 21 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **49** | 32 | 28 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **82** | 65 | 26 | always>jump | 840 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.78** | 1 | 0.5 | 0.7 | 0.93 |
