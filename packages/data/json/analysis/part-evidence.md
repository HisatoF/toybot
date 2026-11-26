# パーツの根拠（自動対戦、エンジン 0.19.1）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 4 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 33% | +8 | 464 | 356 | 78% | frame.S +25 | frame.M -11<br>guard -9 | 要件にない frame.S +25 |
| ばらまきショット（main.scatter） | 30% | -2 | 426 | 375 | 60% | melee +52<br>armor +12<br>frame.M +6 | ranged -17<br>frame.S -12<br>guard -9 | 要件にない frame.S -12 |
| ロングライフル（main.rifle） | 57% | +17 | 524 | 496 | 76% | frame.L +13<br>treads +13<br>armor +9 | evasive -11<br>melee -7<br>frame.S -7 | **違反** 得意 melee が -7<br>要件にない frame.L +13<br>要件にない treads +13 |
| ドカンキャノン（main.cannon） | 31% | -15 | 453 | 665 | 69% | frame.L +17<br>treads +17<br>armor +16 | frame.S -8<br>evasive -7 | **違反** 得意 frame.S が -8<br>要件にない frame.L +17<br>要件にない treads +17<br>要件にない armor +16 |
| はねかえり弾（main.bounce） | 57% | +17 | 513 | 509 | 79% | frame.S +16<br>evasive +12<br>ranged +6 | melee -17<br>armor -10<br>treads -8 | 要件にない evasive +12<br>要件にない melee -17 |
| 照準レーザー（main.laser） | 35% | -11 | 478 | 658 | 71% | frame.L +13<br>treads +13<br>ranged +12 | melee -34<br>frame.S -17<br>evasive -11 | 要件にない frame.L +13<br>要件にない treads +13<br>要件にない frame.S -17 |
| うちあげアーム（main.upper） | 14% | -26 | 352 | 586 | 65% | frame.M +12<br>device +11<br>guard +11 | treads -16<br>frame.L -16<br>armor -15 | 要件にない frame.M +12<br>要件にない frame.S -13 |
| ぶんぶんハンマー（main.hammer） | 17% | -29 | 386 | 691 | 86% | melee +5<br>stage.corridor +5 | stage.blocks -5 |  |
| ツインガトリング（main.gatling） | 45% | +5 | 502 | 520 | 73% | frame.S +12<br>melee +7 | evasive -6<br>frame.M -5 | 要件にない frame.S +12 |
| ぐりぐりドリル（main.drill） | 10% | -31 | 368 | 596 | 89% | frame.M +9<br>guard +9 | treads -12<br>frame.L -12<br>armor -12 |  |
| ねらい撃ちボウ（main.bow） | 10% | -22 | 367 | 381 | 73% | armor +8<br>evasive +6<br>frame.L +6 | frame.S -15 |  |
| カーブショット（main.curve） | 54% | +14 | 492 | 493 | 74% | frame.S +34<br>evasive +23 | treads -11<br>frame.M -11<br>frame.L -11 |  |
| ころころボム（sub.bomb） | 78% | +32 | 580 | 532 | 79% | evasive +16<br>guard +7 | melee -14<br>armor -14<br>treads -11 | 要件にない armor -14<br>要件にない melee -14 |
| とりもちネット（sub.net） | 30% | -2 | 452 | 356 | 80% | melee +10<br>device +6<br>stage.factory +5 | evasive -8<br>stage.blocks -7<br>treads -5 |  |
| ちびミサイル（sub.missile）※ | 40% | -5 | 488 | 537 | 79% | frame.S +10<br>frame.L +9<br>treads +9 | evasive -15<br>frame.M -8 |  |
| クラスター弾（sub.cluster） | 44% | +3 | 496 | 532 | 90% | frame.L +7<br>treads +7<br>armor +5 | evasive -13<br>frame.M -5 | **違反** 得意 evasive が -13<br>**違反** 苦手 armor が +5 |
| 引き寄せワイヤー（sub.wire） | 28% | -18 | 445 | 686 | 76% | frame.S +6<br>ranged +5 | melee -15<br>treads -8<br>frame.L -8 | **違反** 得意 evasive が -5<br>要件にない melee -15 |
| 対空バルカン（sub.aa） | 40% | -1 | 480 | 537 | 81% | frame.S +10<br>frame.L +7<br>treads +7 | melee -16<br>frame.M -7<br>evasive -7 | 要件にない melee -16 |
| しめのバズーカ（sub.shime） | 65% | +19 | 538 | 566 | 74% | melee +9<br>frame.M +8<br>evasive +6 | frame.S -17 |  |
| 空から落下弾（sub.sky） | 30% | -2 | 457 | 362 | 75% | stage.corridor +6 | melee -10 |  |
| ばらまきロケット（sub.rockets） | 61% | +15 | 522 | 592 | 68% | evasive +10<br>stage.blocks +5 |  |  |
| ねばねばボム（sub.sticky） | 51% | +18 | 513 | 331 | 81% | evasive +14<br>frame.S +5<br>stage.corridor +5 | treads -15<br>frame.L -15<br>armor -13 | 要件にない evasive +14 |
| ふたまたネット（sub.net2） | 25% | -16 | 446 | 560 | 79% | frame.L +7<br>treads +7<br>melee +5 | guard -9<br>evasive -7 | **違反** 得意 evasive が -7 |
| 低空ミサイル（sub.lowmissile） | 66% | +20 | 534 | 570 | 79% | guard +8<br>evasive +7 | melee -13<br>armor -10<br>treads -7 | 要件にない melee -13 |
| 入れ替えビーコン（sub.swap） | 35% | +3 | 437 | 342 | 75% | armor +8<br>melee +8<br>frame.L +7 | frame.S -9<br>stage.blocks -5 |  |
| ハッキング弾（sub.hack） | 36% | -4 | 463 | 512 | 79% | melee +34<br>armor +16<br>device +7 | guard -14<br>ranged -12<br>evasive -10 | **違反** 得意 evasive が -10<br>要件にない armor +16<br>要件にない guard -14 |
| ぽこぽこ地雷（device.mine） | 58% | +17 | 536 | 499 | 81% | melee +14<br>evasive +10<br>frame.S +5 | ranged -5<br>armor -5 |  |
| 磁石ブイ（device.magnet） | 78% | +38 | 545 | 320 | 76% | ranged +9<br>guard +7 | melee -26<br>frame.S -9<br>evasive -9 | **違反** 得意 frame.S が -9 |
| チャフ（device.chaff） | 23% | -10 | 386 | 356 | 52% | frame.S +13 | melee -12<br>treads -10<br>frame.L -10 | 要件にない frame.S +13 |
| ミニタレット（device.turret） | 58% | +12 | 531 | 604 | 73% | stage.factory +6<br>melee +5 | stage.open -5<br>stage.corridor -5 | **違反** 得意 stage.open が -5 |
| ロケット砲台（device.rocketpod） | 61% | +15 | 541 | 599 | 70% | frame.L +5<br>guard +5<br>treads +5 | frame.S -12<br>evasive -10 | **違反** 得意 evasive が -10<br>要件にない frame.S -12 |
| どっかん地雷（device.bigmine） | 58% | +12 | 529 | 554 | 74% | melee +25<br>evasive +8 | ranged -8<br>guard -7 |  |
| おとり人形（device.decoy） | 59% | +26 | 510 | 307 | 77% | frame.L +13<br>treads +13<br>evasive +8 | melee -20 | **違反** 苦手 frame.L が +13 |
| ばね床（device.spring） | 45% | +5 | 508 | 532 | 77% | melee +16<br>stage.open +6 | ranged -5 |  |
| ダッシュレッグ（legs.dash）※ | 33% | -3 | 464 | 356 | 78% | frame.L +6<br>treads +6<br>frame.S +5 | melee -9<br>frame.M -5 |  |
| のっしり履帯（legs.treads） | 36% | -10 | 477 | 650 | 74% | ranged +11<br>frame.S +7 | melee -32<br>treads -13<br>frame.L -13 | **違反** 得意 melee が -32<br>**違反** 苦手 ranged が +11<br>要件にない armor -12<br>要件にない frame.L -13<br>要件にない treads -13 |
| ホバー（legs.hover） | 45% | +4 | 493 | 519 | 80% |  |  |  |
| ブースター（legs.booster） | 53% | +20 | 510 | 293 | 79% | melee +37<br>armor +9<br>frame.M +7 | frame.S -15<br>ranged -12 |  |
| テレポ装置（legs.blink） | 38% | -2 | 489 | 531 | 78% | frame.L +7<br>treads +7<br>armor +5 |  |  |
| まるシールド（defense.shield）※ | 40% | -1 | 488 | 537 | 79% | melee +16<br>frame.L +12<br>treads +12 | evasive -9<br>ranged -5 | 要件にない frame.L +12<br>要件にない treads +12 |
| はねかえし板（defense.reflector） | 28% | -4 | 431 | 366 | 79% | frame.L +8<br>treads +8<br>armor +7 | evasive -5 |  |
| 厚手アーマー（defense.armor） | 52% | +6 | 514 | 705 | 76% | evasive +15<br>frame.M +7<br>guard +7 | treads -20<br>frame.L -20<br>armor -17 | 要件にない evasive +15 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、chain3>strafe、chain5>jump、chain3>jump、nolos>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **51** | 41 | 16 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **35** | 32 | 6 | chain3>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **64** | 61 | 5 | chain3>strafe | 620 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **42** | 34 | 12 | ejustatk>guard | 740 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **71** | 60 | 17 | always>strafe | 620 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **39** | 35 | 10 | ejustatk>guard | 740 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **15** | 13 | 3 | nolos>guard | 620 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **23** | 19 | 8 | chain3>jump | 740 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **59** | 53 | 12 | chain3>strafe | 620 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **22** | 12 | 16 | chain3>jump | 620 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **26** | 12 | 20 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **65** | 60 | 10 | always>strafe | 620 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **85** | 82 | 7 | chain5>jump | 740 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **48** | 33 | 22 | chain3>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **60** | 49 | 23 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **63** | 54 | 17 | chain3>strafe | 620 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **55** | 34 | 30 | chain3>jump | 740 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **59** | 49 | 21 | always>strafe | 620 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **74** | 70 | 7 | chain3>strafe | 740 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **51** | 40 | 17 | always>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **71** | 65 | 11 | ejustatk>guard | 740 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **71** | 59 | 19 | chain3>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **42** | 33 | 17 | always>strafe | 620 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **75** | 70 | 8 | chain3>jump | 740 | 67 | 33.2 | 260 | 42 | 2 |
| 入れ替えビーコン（sub.swap） | **47** | 37 | 20 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **52** | 42 | 17 | chain3>strafe | 620 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **69** | 64 | 11 | chain5>jump | 620 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **87** | 81 | 10 | chain3>jump | 620 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **42** | 29 | 19 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **71** | 62 | 16 | chain5>jump | 740 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **74** | 67 | 14 | chain3>jump | 740 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **72** | 64 | 12 | ejustatk>guard | 740 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **66** | 61 | 11 | always>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **58** | 51 | 13 | always>strafe | 620 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **51** | 41 | 16 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **58** | 46 | 22 | chain3>jump | 740 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **61** | 52 | 15 | chain3>strafe | 620 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **71** | 59 | 19 | always>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **55** | 48 | 15 | chain3>strafe | 620 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **60** | 49 | 23 | always>strafe | 620 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **49** | 34 | 24 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **66** | 54 | 19 | chain5>jump | 840 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.79** | 1 | 0.5 | 0.7 | 0.96 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.72** | 0.75 | 0.67 | 0.66 | 0.79 |
