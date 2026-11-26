# パーツの根拠（自動対戦、エンジン 0.18.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 4 × シード 6。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸び。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）は、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 34% | +8 | 461 | 355 | 78% | frame.S +24<br>stage.open +5 | frame.M -9<br>guard -6 | 要件にない frame.S +24 |
| ばらまきショット（main.scatter） | 31% | -3 | 431 | 372 | 59% | melee +54<br>armor +21<br>frame.M +14 | frame.S -37<br>ranged -18<br>evasive -8 | 要件にない frame.M +14<br>要件にない frame.S -37 |
| ロングライフル（main.rifle） | 62% | +20 | 527 | 491 | 76% | frame.L +18<br>treads +18<br>armor +13 | frame.S -29<br>evasive -15<br>melee -12 | **違反** 得意 melee が -12<br>要件にない frame.L +18<br>要件にない treads +18<br>要件にない frame.S -29 |
| ドカンキャノン（main.cannon） | 31% | -15 | 452 | 661 | 69% | frame.L +19<br>treads +19<br>armor +18 | frame.S -29 | **違反** 得意 frame.S が -29<br>要件にない frame.L +19<br>要件にない treads +19<br>要件にない armor +18 |
| はねかえり弾（main.bounce） | 57% | +15 | 515 | 508 | 79% | ranged +9<br>evasive +8<br>guard +5 | melee -26<br>stage.open -7<br>armor -6 | 要件にない melee -26 |
| 照準レーザー（main.laser） | 34% | -12 | 478 | 656 | 72% | ranged +13<br>guard +12<br>frame.M +11 | melee -38<br>frame.S -32<br>stage.blocks -6 | **違反** 得意 stage.blocks が -6<br>要件にない guard +12<br>要件にない frame.S -32 |
| うちあげアーム（main.upper） | 15% | -26 | 353 | 585 | 65% | frame.M +22<br>guard +19<br>device +12 | frame.S -37<br>treads -13<br>frame.L -13 | 要件にない frame.M +22<br>要件にない guard +19<br>要件にない frame.S -37 |
| ぶんぶんハンマー（main.hammer） | 17% | -30 | 377 | 692 | 86% | frame.M +13<br>evasive +6<br>guard +6 | frame.S -25 | **違反** 得意 frame.S が -25<br>**違反** 苦手 evasive が +6<br>要件にない frame.M +13 |
| ツインガトリング（main.gatling） | 48% | +7 | 502 | 514 | 73% | frame.L +10<br>treads +10<br>armor +8 | frame.S -10<br>evasive -9<br>stage.open -7 | **違反** 苦手 armor が +8 |
| ぐりぐりドリル（main.drill） | 8% | -33 | 367 | 597 | 89% | frame.M +16<br>guard +12<br>device +6 | frame.S -32<br>stage.open -9<br>melee -7 | **違反** 得意 melee が -7<br>要件にない frame.M +16<br>要件にない guard +12<br>要件にない frame.S -32 |
| ねらい撃ちボウ（main.bow） | 11% | -23 | 370 | 381 | 73% | frame.M +15<br>armor +13<br>frame.L +11 | frame.S -41 | 要件にない frame.M +15<br>要件にない armor +13 |
| カーブショット（main.curve） | 56% | +15 | 497 | 494 | 75% | evasive +24<br>frame.S +15 | treads -13<br>melee -13<br>frame.L -13 |  |
| ころころボム（sub.bomb） | 79% | +33 | 580 | 529 | 79% | evasive +36<br>frame.M +8 | armor -20<br>treads -19<br>frame.L -19 | 要件にない frame.L -19<br>要件にない treads -19<br>要件にない armor -20 |
| とりもちネット（sub.net） | 31% | -3 | 451 | 354 | 80% | melee +19<br>evasive +11<br>frame.M +9 | treads -12<br>frame.L -12<br>frame.S -10 |  |
| ちびミサイル（sub.missile）※ | 41% | -4 | 486 | 539 | 78% | frame.L +7<br>treads +7<br>armor +5 | evasive -19<br>frame.M -5 |  |
| クラスター弾（sub.cluster） | 32% | -9 | 472 | 554 | 87% | device +7<br>frame.L +6<br>treads +6 | guard -6 |  |
| 引き寄せワイヤー（sub.wire） | 30% | -17 | 444 | 688 | 76% | evasive +17<br>frame.M +6 | treads -13<br>frame.L -13<br>melee -8 |  |
| 対空バルカン（sub.aa） | 42% | +1 | 484 | 533 | 80% | evasive +14<br>frame.S +5 | melee -10<br>armor -5 | 要件にない evasive +14 |
| しめのバズーカ（sub.shime） | 66% | +19 | 541 | 567 | 74% | evasive +25<br>frame.M +13<br>melee +13 | frame.S -21<br>treads -10<br>frame.L -10 | **違反** 得意 frame.L が -10<br>要件にない evasive +25<br>要件にない frame.M +13 |
| 空から落下弾（sub.sky） | 32% | -2 | 467 | 362 | 75% | evasive +21<br>frame.M +6 | frame.S -12<br>melee -7 | **違反** 苦手 evasive が +21 |
| ばらまきロケット（sub.rockets） | 60% | +14 | 522 | 589 | 67% | evasive +30<br>frame.M +8<br>melee +8 | treads -12<br>frame.L -12<br>armor -11 | 要件にない frame.L -12<br>要件にない treads -12 |
| ねばねばボム（sub.sticky） | 56% | +22 | 515 | 326 | 81% | evasive +34<br>frame.M +7<br>melee +5 | treads -15<br>frame.L -15<br>armor -12 | 要件にない evasive +34 |
| ふたまたネット（sub.net2） | 22% | -20 | 434 | 569 | 78% | device +12<br>frame.L +9<br>treads +9 | guard -9<br>stage.open -6<br>frame.M -5 | 要件にない device +12 |
| 低空ミサイル（sub.lowmissile） | 69% | +23 | 535 | 568 | 78% | evasive +36<br>frame.S +9<br>stage.open +7 | treads -22<br>frame.L -22<br>armor -22 | **違反** 苦手 frame.S が +9<br>要件にない melee -13<br>要件にない armor -22<br>要件にない frame.L -22<br>要件にない treads -22 |
| 入れ替えビーコン（sub.swap） | 36% | +2 | 440 | 341 | 76% | evasive +23<br>melee +15<br>frame.M +9 | frame.S -18<br>stage.corridor -7<br>guard -6 | 要件にない evasive +23 |
| ハッキング弾（sub.hack） | 36% | -5 | 468 | 513 | 78% | melee +37<br>device +11<br>armor +9 | guard -14<br>frame.S -14<br>ranged -13 | 要件にない frame.S -14<br>要件にない guard -14 |
| ぽこぽこ地雷（device.mine） | 57% | +15 | 537 | 497 | 80% | evasive +19<br>melee +8<br>frame.M +5 | treads -10<br>frame.L -10<br>armor -10 | 要件にない evasive +19 |
| 磁石ブイ（device.magnet） | 77% | +36 | 547 | 323 | 76% | ranged +13<br>guard +10<br>frame.M +7 | melee -38<br>armor -10<br>frame.S -9 | **違反** 得意 frame.S が -9 |
| チャフ（device.chaff） | 25% | -10 | 387 | 356 | 52% | frame.S +6<br>ranged +5 | melee -14<br>treads -9<br>frame.L -9 |  |
| ミニタレット（device.turret） | 58% | +12 | 527 | 603 | 72% | frame.M +7<br>guard +7<br>evasive +6 | treads -8<br>frame.S -8<br>frame.L -8 |  |
| ロケット砲台（device.rocketpod） | 59% | +13 | 534 | 599 | 70% | frame.M +6<br>guard +5<br>stage.open +5 | frame.S -10 |  |
| どっかん地雷（device.bigmine） | 61% | +15 | 525 | 552 | 73% | evasive +25<br>melee +16<br>frame.M +9 | treads -15<br>frame.L -15<br>frame.S -7 | **違反** 得意 frame.S が -7<br>要件にない evasive +25<br>要件にない frame.L -15<br>要件にない treads -15 |
| おとり人形（device.decoy） | 57% | +23 | 512 | 308 | 77% | evasive +20<br>ranged +9<br>frame.L +6 | melee -27<br>frame.S -8<br>device -6 | **違反** 苦手 frame.L が +6<br>要件にない evasive +20 |
| ばね床（device.spring） | 46% | +5 | 508 | 531 | 77% | melee +12<br>device +5 | treads -6<br>frame.L -6 |  |
| ダッシュレッグ（legs.dash）※ | 34% | -4 | 461 | 355 | 78% | frame.L +6<br>treads +6 | melee -10 |  |
| のっしり履帯（legs.treads） | 37% | -9 | 476 | 655 | 73% | frame.S +7<br>ranged +7 | melee -22<br>treads -20<br>frame.L -20 | **違反** 得意 melee が -22<br>**違反** 苦手 ranged が +7<br>要件にない armor -15<br>要件にない frame.L -20<br>要件にない treads -20 |
| ホバー（legs.hover） | 44% | +3 | 492 | 517 | 79% | melee +8<br>device +6 |  |  |
| ブースター（legs.booster） | 56% | +22 | 515 | 290 | 79% | melee +45<br>frame.M +11<br>armor +9 | frame.S -20<br>ranged -15 |  |
| テレポ装置（legs.blink） | 41% | 0 | 488 | 532 | 77% | melee +11<br>stage.blocks +6 | evasive -8<br>stage.open -5 |  |
| まるシールド（defense.shield）※ | 41% | +1 | 486 | 539 | 78% | melee +26<br>frame.L +22<br>treads +22 | evasive -16<br>ranged -8<br>guard -6 | 要件にない frame.L +22<br>要件にない treads +22<br>要件にない evasive -16 |
| はねかえし板（defense.reflector） | 29% | -5 | 426 | 361 | 79% | evasive +10<br>frame.S +6<br>ranged +6 | melee -19<br>treads -10<br>frame.L -10 |  |
| 厚手アーマー（defense.armor） | 50% | +4 | 513 | 712 | 74% | evasive +23<br>guard +12<br>frame.M +11 | treads -34<br>frame.L -34<br>melee -32 | 要件にない evasive +23<br>要件にない guard +12 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 2）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、chain5>strafe、chain3>strafe、chain3>jump、always>jump、ewind>jump、ejustatk>guard、far>guard、near>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **52** | 38 | 20 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **39** | 33 | 10 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **73** | 62 | 16 | always>jump | 620 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **50** | 34 | 23 | always>jump | 740 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **71** | 62 | 14 | always>strafe | 620 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **57** | 38 | 25 | always>jump | 740 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **19** | 14 | 7 | far>guard | 620 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **55** | 22 | 43 | always>jump | 740 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **63** | 54 | 17 | always>strafe | 620 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **29** | 11 | 24 | always>jump | 620 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **25** | 14 | 15 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **69** | 61 | 14 | always>strafe | 620 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **85** | 81 | 7 | always>jump | 740 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **48** | 35 | 20 | chain5>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **59** | 50 | 17 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **50** | 41 | 17 | always>strafe | 620 | 132 | 34.1 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **55** | 35 | 29 | chain3>jump | 740 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **59** | 50 | 18 | always>strafe | 620 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **74** | 69 | 11 | always>jump | 740 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **54** | 39 | 24 | always>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **70** | 66 | 8 | ejustatk>guard | 740 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **71** | 58 | 20 | chain5>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **38** | 30 | 16 | always>strafe | 620 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **78** | 72 | 10 | always>jump | 740 | 67 | 33.2 | 260 | 42 | 2 |
| 入れ替えビーコン（sub.swap） | **48** | 37 | 18 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **53** | 43 | 16 | chain3>strafe | 620 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **69** | 64 | 12 | always>jump | 620 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **85** | 81 | 7 | chain3>jump | 620 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **42** | 30 | 19 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **74** | 64 | 16 | always>jump | 740 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **75** | 67 | 14 | chain3>jump | 740 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **73** | 65 | 15 | always>jump | 740 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **68** | 62 | 11 | always>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **59** | 54 | 13 | chain5>strafe | 620 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **52** | 38 | 20 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **63** | 46 | 27 | always>jump | 740 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **63** | 54 | 16 | always>strafe | 620 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **72** | 59 | 26 | always>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **58** | 49 | 19 | always>strafe | 620 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **59** | 50 | 17 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **49** | 35 | 24 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **66** | 56 | 15 | always>jump | 840 | 67 | 30.2 | 260 | 34 | 4 |
