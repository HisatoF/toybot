# パーツの根拠（自動対戦、エンジン 0.28.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 35% | +2 | 375 | 423 | 77% | frame.S +28<br>evasive +12<br>ranged +5 | armor -17<br>treads -16<br>melee -16 | 要件にない frame.S +28<br>要件にない melee -16 |
| ばらまきショット（main.scatter） | 28% | -8 | 360 | 433 | 60% | melee +21<br>stage.desk +10<br>frame.M +6 | treads -11<br>frame.L -11<br>ranged -7 |  |
| ロングライフル（main.rifle） | 57% | +17 | 462 | 429 | 76% | armor +18<br>frame.L +16<br>treads +16 | evasive -21<br>stage.desk -11<br>guard -7 |  |
| ドカンキャノン（main.cannon） | 34% | -5 | 387 | 492 | 67% | frame.L +32<br>treads +32<br>armor +24 | frame.S -15<br>stage.open -10<br>frame.M -6 | **違反** 得意 frame.S が -15 |
| はねかえり弾（main.bounce） | 56% | +16 | 448 | 450 | 77% | frame.S +15<br>stage.blocks +9<br>evasive +8 | melee -16<br>stage.desk -9<br>frame.M -6 | 要件にない melee -16 |
| 照準レーザー（main.laser） | 32% | -7 | 412 | 489 | 69% | frame.L +25<br>treads +25<br>stage.factory +16 | melee -24<br>frame.S -19<br>stage.open -15 | **違反** 得意 stage.blocks が -6<br>要件にない stage.factory +16<br>要件にない frame.S -19 |
| うちあげアーム（main.upper） | 34% | -5 | 345 | 497 | 66% | frame.M +20<br>guard +17<br>melee +17 | treads -24<br>frame.L -24<br>frame.S -23 | 要件にない frame.M +20<br>要件にない guard +17<br>要件にない stage.desk +12<br>要件にない frame.S -23 |
| ぶんぶんハンマー（main.hammer） | 22% | -17 | 334 | 527 | 85% | melee +6<br>stage.desk +6 | stage.open -9 |  |
| ツインガトリング（main.gatling） | 41% | +1 | 400 | 499 | 73% | frame.S +21<br>stage.open +9 | treads -10<br>frame.L -10<br>melee -8 | **違反** 得意 melee が -8<br>要件にない frame.S +21 |
| ぐりぐりドリル（main.drill） | 18% | -22 | 321 | 540 | 88% | melee +18<br>frame.M +13<br>guard +8 | frame.S -18<br>treads -14<br>frame.L -14 | 要件にない frame.M +13<br>要件にない frame.S -18 |
| ねらい撃ちボウ（main.bow） | 24% | -11 | 332 | 433 | 74% | frame.L +11<br>treads +11<br>armor +8 | frame.S -13<br>stage.factory -8 |  |
| カーブショット（main.curve） | 57% | +17 | 448 | 436 | 74% | frame.S +26<br>evasive +15<br>stage.open +13 | guard -11<br>frame.M -11<br>stage.blocks -7 | **違反** 得意 stage.blocks が -7<br>要件にない stage.open +13 |
| ころころボム（sub.bomb） | 68% | +30 | 498 | 404 | 77% | evasive +14<br>stage.factory +7<br>guard +5 | stage.open -10<br>armor -9<br>melee -8 |  |
| とりもちネット（sub.net） | 25% | -10 | 348 | 432 | 79% | frame.S +11<br>device +7<br>stage.open +7 | evasive -8<br>treads -6<br>frame.L -6 |  |
| ちびミサイル（sub.missile）※ | 40% | -4 | 393 | 498 | 77% | frame.S +11 | frame.M -7<br>evasive -7<br>melee -5 |  |
| クラスター弾（sub.cluster） | 43% | +3 | 416 | 491 | 89% | stage.open +7 | evasive -15<br>stage.desk -5 | **違反** 得意 evasive が -15 |
| 引き寄せワイヤー（sub.wire） | 24% | -14 | 357 | 533 | 72% | stage.desk +7<br>ranged +6<br>stage.factory +6 | melee -16<br>stage.open -7<br>stage.blocks -5 | 要件にない melee -16 |
| 対空バルカン（sub.aa） | 36% | -4 | 387 | 501 | 80% | frame.S +10<br>guard +5<br>stage.blocks +5 | treads -15<br>frame.L -15<br>melee -11 | 要件にない frame.L -15<br>要件にない treads -15 |
| しめのバズーカ（sub.shime） | 61% | +23 | 460 | 423 | 70% | melee +15<br>frame.L +8<br>treads +8 | frame.S -16<br>stage.blocks -9<br>ranged -5 |  |
| 空から落下弾（sub.sky） | 28% | -8 | 364 | 431 | 75% | armor +8<br>frame.L +8<br>treads +8 | melee -13<br>stage.open -7<br>frame.S -7 | 要件にない melee -13 |
| ばらまきロケット（sub.rockets） | 48% | +9 | 438 | 468 | 66% | frame.S +7<br>frame.L +6<br>treads +6 | frame.M -6<br>stage.open -5 | **違反** 苦手 frame.S が +7 |
| ねばねばボム（sub.sticky） | 59% | +23 | 450 | 382 | 81% | evasive +14<br>stage.blocks +8 | stage.factory -5 | 要件にない evasive +14 |
| ふたまたネット（sub.net2） | 22% | -17 | 351 | 526 | 76% | stage.corridor +5 | evasive -19<br>frame.S -8 | **違反** 得意 evasive が -19 |
| 低空ミサイル（sub.lowmissile） | 55% | +17 | 450 | 447 | 75% | evasive +21<br>frame.S +9 | melee -12<br>armor -8<br>treads -5 | **違反** 苦手 frame.S が +9<br>要件にない melee -12 |
| スーパーボール（sub.superball） | 48% | +13 | 409 | 395 | 80% | evasive +14 | treads -7<br>frame.L -7<br>armor -7 | 要件にない evasive +14 |
| 入れ替えビーコン（sub.swap） | 30% | -5 | 344 | 421 | 75% | stage.open +9<br>frame.L +7<br>treads +7 | guard -6 |  |
| ハッキング弾（sub.hack） | 39% | -1 | 390 | 489 | 78% | melee +41<br>armor +10<br>frame.M +9 | frame.S -16<br>ranged -13<br>evasive -9 | **違反** 得意 evasive が -9<br>要件にない frame.S -16 |
| ぽこぽこ地雷（device.mine） | 55% | +16 | 455 | 453 | 79% | melee +21<br>stage.open +7 | stage.desk -9<br>ranged -7 |  |
| 磁石ブイ（device.magnet） | 70% | +31 | 467 | 309 | 76% | guard +9<br>ranged +8<br>frame.M +5 | melee -24<br>frame.S -9<br>stage.desk -6 | **違反** 得意 frame.S が -9 |
| チャフ（device.chaff） | 25% | -11 | 323 | 424 | 52% | frame.S +7 | treads -12<br>frame.L -12<br>melee -10 |  |
| ミニタレット（device.turret） | 44% | +6 | 424 | 479 | 71% | stage.desk +7 | melee -12<br>stage.open -9<br>evasive -6 | **違反** 得意 evasive が -6<br>**違反** 得意 stage.open が -9<br>要件にない melee -12 |
| ロケット砲台（device.rocketpod） | 47% | +9 | 436 | 473 | 68% | stage.desk +7 | melee -11 |  |
| どっかん地雷（device.bigmine） | 53% | +15 | 426 | 422 | 72% | melee +30<br>evasive +14<br>armor +10 | ranged -10<br>guard -8 | 要件にない evasive +14 |
| おとり人形（device.decoy） | 51% | +15 | 423 | 364 | 77% | frame.L +8<br>treads +8<br>frame.S +5 | melee -11<br>stage.blocks -6<br>frame.M -5 | **違反** 苦手 frame.L が +8 |
| ばね床（device.spring） | 46% | +6 | 415 | 486 | 75% | melee +15<br>stage.blocks +5<br>stage.open +5 | stage.desk -10<br>evasive -6<br>ranged -5 |  |
| ダッシュレッグ（legs.dash）※ | 35% | -5 | 375 | 423 | 77% | frame.S +6<br>ranged +5 | melee -15<br>armor -5 |  |
| のっしり履帯（legs.treads） | 39% | +1 | 402 | 486 | 72% | frame.L +11<br>treads +11<br>stage.desk +10 | melee -9<br>stage.factory -5 | **違反** 得意 melee が -9 |
| ホバー（legs.hover） | 40% | 0 | 395 | 484 | 78% | frame.S +7 | stage.desk -8 |  |
| ブースター（legs.booster） | 54% | +19 | 434 | 368 | 78% | melee +27<br>armor +8<br>frame.M +7 | frame.S -13<br>ranged -9 |  |
| テレポ装置（legs.blink） | 38% | -1 | 401 | 493 | 77% | frame.S +5<br>stage.open +5 | treads -8<br>frame.L -8<br>armor -8 |  |
| まるシールド（defense.shield）※ | 40% | +3 | 393 | 498 | 77% | melee +6 |  |  |
| はねかえし板（defense.reflector） | 29% | -7 | 340 | 424 | 80% |  | treads -10<br>frame.L -10<br>armor -6 |  |
| 厚手アーマー（defense.armor） | 39% | +1 | 406 | 497 | 74% | frame.L +14<br>treads +14<br>armor +7 | frame.M -6 | **違反** 苦手 frame.L が +14<br>**違反** 苦手 armor が +7 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、chain5>strafe、always>strafe、always>jump、hp50>jump、ejustatk>guard、far>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **51** | 41 | 19 | chain5>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **43** | 35 | 14 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **71** | 59 | 21 | hp50>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **58** | 39 | 28 | always>jump | 500 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **67** | 62 | 14 | always>strafe | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **49** | 37 | 19 | always>jump | 500 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **46** | 37 | 20 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **62** | 33 | 41 | always>jump | 500 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **63** | 50 | 25 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **42** | 24 | 27 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **30** | 24 | 11 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **73** | 65 | 17 | always>strafe | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **87** | 75 | 17 | always>jump | 500 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **42** | 33 | 14 | always>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **59** | 49 | 20 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **61** | 52 | 19 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **41** | 30 | 18 | always>jump | 500 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **56** | 47 | 21 | always>jump | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **79** | 68 | 19 | always>jump | 500 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **46** | 38 | 18 | chain5>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **72** | 58 | 23 | always>jump | 500 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **66** | 61 | 11 | hp50>jump | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **45** | 35 | 24 | always>strafe | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **76** | 62 | 22 | always>jump | 500 | 67 | 33.2 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **57** | 53 | 9 | always>strafe | 400 | 178 | 27.5 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **39** | 31 | 13 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **59** | 50 | 22 | chain5>strafe | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **74** | 65 | 15 | hp50>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **80** | 73 | 12 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **43** | 31 | 17 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **66** | 52 | 23 | always>jump | 500 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **68** | 58 | 19 | always>jump | 500 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **76** | 62 | 25 | always>jump | 500 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **68** | 58 | 15 | always>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **61** | 52 | 17 | hp50>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **51** | 41 | 19 | chain5>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **56** | 45 | 18 | ejustatk>guard | 500 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **59** | 49 | 19 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **69** | 60 | 16 | always>jump | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **52** | 45 | 15 | hp50>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **59** | 49 | 20 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **46** | 33 | 22 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **56** | 42 | 21 | always>jump | 500 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.82** | 1 | 0.67 | 0.66 | 0.96 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.78** | 1 | 0.5 | 0.7 | 0.92 |
