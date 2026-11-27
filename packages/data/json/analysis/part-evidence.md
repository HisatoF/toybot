# パーツの根拠（自動対戦、エンジン 0.25.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 26% | -4 | 331 | 367 | 79% | frame.S +29<br>evasive +14<br>ranged +5 | treads -20<br>frame.L -20<br>armor -19 | 要件にない frame.S +29<br>要件にない melee -14 |
| ばらまきショット（main.scatter） | 25% | -2 | 320 | 383 | 62% | melee +28<br>evasive +9<br>frame.M +6 | treads -13<br>frame.L -13<br>armor -10 | **違反** 苦手 evasive が +9 |
| ロングライフル（main.rifle） | 65% | +32 | 411 | 368 | 76% | frame.L +21<br>treads +21<br>armor +14 | evasive -15<br>frame.S -10<br>melee -9 | **違反** 得意 melee が -9 |
| ドカンキャノン（main.cannon） | 38% | +1 | 353 | 436 | 66% | frame.L +34<br>treads +34<br>armor +33 | frame.S -20<br>evasive -19<br>ranged -7 | **違反** 得意 frame.S が -20<br>**違反** 得意 ranged が -7<br>**違反** 苦手 melee が +21 |
| はねかえり弾（main.bounce） | 58% | +25 | 392 | 391 | 78% | evasive +14<br>frame.S +12<br>ranged +9 | melee -25<br>treads -11<br>frame.L -11 | 要件にない evasive +14<br>要件にない melee -25 |
| 照準レーザー（main.laser） | 44% | +6 | 379 | 433 | 70% | frame.L +46<br>treads +46<br>armor +28 | evasive -27<br>frame.S -22<br>melee -19 | 要件にない frame.S -22 |
| うちあげアーム（main.upper） | 29% | -5 | 304 | 437 | 66% | melee +30<br>frame.M +16<br>guard +12 | treads -22<br>frame.L -22<br>frame.S -18 | 要件にない frame.M +16<br>要件にない guard +12<br>要件にない stage.desk +12<br>要件にない frame.S -18 |
| ぶんぶんハンマー（main.hammer） | 27% | -11 | 307 | 457 | 85% | melee +27<br>armor +10 | evasive -15<br>ranged -9 | **違反** 得意 ranged が -9<br>要件にない melee +27 |
| ツインガトリング（main.gatling） | 32% | -1 | 352 | 422 | 73% | frame.S +22<br>ranged +6<br>evasive +5 | treads -24<br>frame.L -24<br>armor -17 | **違反** 得意 melee が -16<br>**違反** 苦手 evasive が +5<br>要件にない frame.S +22 |
| ぐりぐりドリル（main.drill） | 12% | -22 | 288 | 461 | 88% | guard +8<br>frame.M +6<br>stage.desk +6 | treads -14<br>frame.L -14<br>armor -13 | **違反** 苦手 evasive が +5 |
| ねらい撃ちボウ（main.bow） | 16% | -11 | 296 | 378 | 74% | evasive +11<br>frame.M +7 | frame.S -20<br>stage.open -6 |  |
| カーブショット（main.curve） | 61% | +27 | 392 | 373 | 75% | evasive +23<br>frame.S +23<br>stage.open +7 | melee -14<br>frame.M -9<br>stage.corridor -6 |  |
| ころころボム（sub.bomb） | 73% | +35 | 437 | 365 | 77% |  | frame.S -5 |  |
| とりもちネット（sub.net） | 20% | -7 | 302 | 373 | 81% |  |  |  |
| ちびミサイル（sub.missile）※ | 33% | -6 | 348 | 430 | 78% | frame.S +7 | melee -10 |  |
| クラスター弾（sub.cluster） | 31% | -2 | 357 | 428 | 91% | frame.S +9 | evasive -9<br>melee -6 | **違反** 得意 melee が -6<br>**違反** 得意 evasive が -9 |
| 引き寄せワイヤー（sub.wire） | 20% | -17 | 309 | 472 | 73% | frame.L +14<br>treads +14<br>armor +10 | evasive -9<br>melee -6<br>frame.M -5 | **違反** 得意 evasive が -9<br>**違反** 苦手 armor が +10<br>**違反** 苦手 frame.L が +14 |
| 対空バルカン（sub.aa） | 30% | -4 | 332 | 429 | 80% | frame.S +8<br>stage.desk +6<br>ranged +5 | melee -16<br>armor -8<br>treads -5 | 要件にない melee -16 |
| しめのバズーカ（sub.shime） | 64% | +26 | 402 | 386 | 71% | melee +31<br>frame.L +18<br>treads +18 | frame.S -30<br>ranged -11<br>evasive -10 |  |
| 空から落下弾（sub.sky） | 30% | +3 | 332 | 366 | 75% | stage.corridor +9<br>frame.L +6<br>ranged +6 | melee -18<br>frame.S -6 | 要件にない melee -18 |
| ばらまきロケット（sub.rockets） | 54% | +16 | 381 | 414 | 66% | melee +17<br>armor +5<br>stage.corridor +5 | frame.S -7<br>ranged -6 |  |
| ねばねばボム（sub.sticky） | 49% | +22 | 387 | 337 | 82% | evasive +27<br>stage.corridor +7<br>frame.S +6 | armor -14<br>melee -11<br>treads -10 | 要件にない evasive +27 |
| ふたまたネット（sub.net2） | 18% | -16 | 299 | 451 | 77% | frame.S +11<br>device +7 | evasive -18<br>melee -10<br>frame.M -6 | **違反** 得意 melee が -10<br>**違反** 得意 evasive が -18 |
| 低空ミサイル（sub.lowmissile） | 56% | +18 | 394 | 401 | 76% | evasive +11<br>frame.S +10 | treads -10<br>frame.L -10<br>armor -10 | **違反** 苦手 frame.S が +10 |
| はじき弾（sub.repel） | 37% | +11 | 352 | 346 | 81% | evasive +25<br>frame.S +11 | armor -14<br>treads -12<br>frame.L -12 | 要件にない evasive +25 |
| 入れ替えビーコン（sub.swap） | 27% | +1 | 303 | 360 | 76% | evasive +8<br>melee +6 | frame.S -6 |  |
| ハッキング弾（sub.hack） | 29% | -5 | 330 | 420 | 78% | melee +36<br>armor +12<br>frame.M +6 | evasive -13<br>ranged -12<br>frame.S -12 | **違反** 得意 evasive が -13<br>要件にない armor +12<br>要件にない frame.S -12 |
| ぽこぽこ地雷（device.mine） | 58% | +25 | 403 | 392 | 79% | melee +23<br>stage.factory +6 | frame.S -9<br>ranged -8<br>stage.blocks -5 |  |
| 磁石ブイ（device.magnet） | 67% | +34 | 395 | 268 | 76% | ranged +14<br>guard +9 | melee -43<br>armor -12<br>treads -6 |  |
| チャフ（device.chaff） | 19% | -7 | 280 | 365 | 52% | frame.S +10 | treads -11<br>frame.L -11<br>armor -10 |  |
| ミニタレット（device.turret） | 48% | +10 | 383 | 422 | 71% |  | evasive -5 | **違反** 得意 evasive が -5 |
| ロケット砲台（device.rocketpod） | 53% | +16 | 393 | 415 | 69% | armor +10<br>melee +10<br>frame.L +8 | evasive -8 | **違反** 得意 evasive が -8 |
| どっかん地雷（device.bigmine） | 60% | +22 | 395 | 372 | 72% | melee +37<br>armor +11<br>frame.L +11 | ranged -12<br>guard -10<br>frame.S -6 | **違反** 得意 frame.S が -6<br>要件にない ranged -12 |
| おとり人形（device.decoy） | 52% | +25 | 369 | 316 | 77% | evasive +19<br>ranged +10<br>stage.corridor +5 | melee -28<br>device -7<br>armor -6 | 要件にない evasive +19 |
| ばね床（device.spring） | 39% | +5 | 370 | 421 | 77% | frame.S +9<br>melee +7 | evasive -8 |  |
| ダッシュレッグ（legs.dash）※ | 26% | -8 | 331 | 367 | 79% | frame.S +7<br>evasive +6<br>ranged +6 | melee -18<br>armor -6 |  |
| のっしり履帯（legs.treads） | 46% | +8 | 366 | 422 | 73% | frame.L +21<br>treads +21<br>armor +13 | frame.M -7<br>evasive -5 | 要件にない frame.L +21<br>要件にない treads +21<br>要件にない armor +13 |
| ホバー（legs.hover） | 34% | +1 | 346 | 414 | 78% | evasive +9<br>frame.S +6<br>ranged +6 | melee -18<br>armor -7 | **違反** 得意 melee が -18 |
| ブースター（legs.booster） | 50% | +23 | 380 | 316 | 79% | melee +34<br>frame.M +11 | frame.S -16<br>ranged -11<br>treads -10 |  |
| テレポ装置（legs.blink） | 34% | 0 | 353 | 428 | 78% | frame.S +5 | evasive -8 |  |
| まるシールド（defense.shield）※ | 33% | -2 | 348 | 430 | 78% |  |  |  |
| はねかえし板（defense.reflector） | 24% | -2 | 303 | 371 | 81% |  | treads -10<br>frame.L -10<br>armor -7 |  |
| 厚手アーマー（defense.armor） | 43% | +5 | 369 | 435 | 74% | frame.L +11<br>treads +11<br>armor +7 |  | **違反** 苦手 frame.L が +11<br>**違反** 苦手 armor が +7 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、chain3>strafe、ejustatk>jump、always>jump、ejustatk>guard、ejustdodge>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **44** | 32 | 20 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **36** | 29 | 10 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **85** | 73 | 16 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **64** | 45 | 27 | always>jump | 500 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **72** | 67 | 11 | always>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **67** | 48 | 26 | always>jump | 500 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **46** | 32 | 18 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **70** | 36 | 47 | always>jump | 500 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **58** | 45 | 25 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **47** | 20 | 36 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **31** | 20 | 16 | always>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **76** | 67 | 16 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **94** | 80 | 22 | always>jump | 500 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **37** | 24 | 19 | always>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **51** | 44 | 18 | ejustatk>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **56** | 46 | 23 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **49** | 29 | 27 | always>jump | 500 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **47** | 38 | 21 | always>jump | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **82** | 70 | 19 | always>jump | 500 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **48** | 34 | 21 | always>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **76** | 62 | 21 | always>jump | 500 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **70** | 56 | 22 | always>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **30** | 25 | 11 | always>strafe | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **81** | 63 | 24 | always>jump | 500 | 67 | 33.2 | 260 | 42 | 2 |
| はじき弾（sub.repel） | **55** | 42 | 20 | chain3>strafe | 400 | 178 | 26.8 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **40** | 27 | 21 | always>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **46** | 40 | 14 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **76** | 65 | 21 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **77** | 72 | 8 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **39** | 26 | 19 | always>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **79** | 56 | 32 | always>jump | 500 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **86** | 61 | 33 | always>jump | 500 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **86** | 63 | 33 | always>jump | 500 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **63** | 57 | 10 | always>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **58** | 50 | 20 | ejustatk>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **44** | 32 | 20 | always>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **72** | 52 | 29 | always>jump | 500 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **55** | 46 | 19 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **65** | 55 | 17 | always>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **48** | 43 | 13 | always>strafe | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **51** | 44 | 18 | ejustatk>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **44** | 28 | 23 | always>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **71** | 49 | 30 | always>jump | 500 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.75** | 1 | 0.5 | 0.7 | 0.79 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.73** | 1 | 0.67 | 0.66 | 0.6 |
