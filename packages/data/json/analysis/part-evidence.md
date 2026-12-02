# パーツの根拠（自動対戦、エンジン 0.33.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 38% | -5 | 365 | 359 | 78% | frame.S +23<br>evasive +9<br>ranged +5 | treads -18<br>frame.L -18<br>armor -18 | 要件にない frame.S +23<br>要件にない melee -13 |
| ばらまきショット（main.scatter） | 35% | -3 | 351 | 359 | 61% | melee +43<br>stage.factory +13<br>frame.M +7 | ranged -14<br>frame.S -9<br>treads -8 | 要件にない stage.factory +13 |
| ロングライフル（main.rifle） | 56% | +28 | 399 | 399 | 76% | frame.L +22<br>treads +22<br>armor +14 | evasive -12<br>frame.S -9<br>stage.desk -6 |  |
| ドカンキャノン（main.cannon） | 32% | +9 | 321 | 445 | 68% | frame.L +27<br>treads +27<br>armor +22 | frame.S -11<br>stage.blocks -6<br>frame.M -6 | **違反** 得意 frame.S が -11<br>**違反** 苦手 melee が +10 |
| はねかえり弾（main.bounce） | 51% | +23 | 378 | 405 | 78% | frame.S +12<br>evasive +10<br>ranged +8 | melee -22<br>armor -11<br>treads -9 | **違反** 苦手 stage.open が +6<br>要件にない melee -22 |
| 照準レーザー（main.laser） | 31% | +8 | 338 | 454 | 70% | frame.L +28<br>treads +28<br>armor +13 | melee -24<br>frame.S -13<br>evasive -10 | 要件にない frame.S -13 |
| うちあげアーム（main.upper） | 29% | +1 | 292 | 430 | 65% | stage.desk +23<br>melee +22<br>frame.M +17 | treads -22<br>frame.L -22<br>frame.S -19 | 要件にない stage.desk +23<br>要件にない frame.M +17<br>要件にない guard +13<br>要件にない frame.S -19 |
| ぶんぶんハンマー（main.hammer） | 19% | -4 | 280 | 474 | 85% | melee +19<br>stage.desk +5 | ranged -6<br>treads -5<br>stage.factory -5 | **違反** 得意 ranged が -6<br>要件にない melee +19 |
| ツインガトリング（main.gatling） | 26% | -2 | 342 | 443 | 74% | frame.S +23<br>ranged +5 | treads -12<br>melee -12<br>frame.L -12 | **違反** 得意 melee が -12<br>要件にない frame.S +23 |
| ぐりぐりドリル（main.drill） | 11% | -17 | 274 | 463 | 88% | frame.M +8<br>guard +7<br>evasive +5 | treads -10<br>frame.S -10<br>frame.L -10 | **違反** 苦手 evasive が +5 |
| ねらい撃ちボウ（main.bow） | 21% | -17 | 326 | 372 | 74% | stage.blocks +15<br>frame.L +12<br>treads +12 | frame.S -20<br>stage.open -12<br>stage.desk -9 | **違反** 得意 melee が -8<br>要件にない stage.blocks +15<br>要件にない frame.L +12<br>要件にない treads +12 |
| カーブショット（main.curve） | 56% | +28 | 378 | 387 | 69% | frame.S +28<br>evasive +21<br>stage.open +12 | melee -14<br>frame.M -11<br>armor -9 | 要件にない stage.open +12 |
| ころころボム（sub.bomb） | 71% | +48 | 436 | 380 | 78% | evasive +8<br>frame.S +6 | stage.factory -7 | **違反** 苦手 frame.S が +6 |
| とりもちネット（sub.net） | 25% | -13 | 341 | 368 | 81% | device +5<br>frame.S +5<br>stage.blocks +5 | treads -7<br>frame.L -7<br>guard -6 |  |
| ちびミサイル（sub.missile）※ | 28% | -8 | 342 | 446 | 79% | frame.S +7 | evasive -8<br>melee -6 |  |
| クラスター弾（sub.cluster） | 35% | +7 | 361 | 436 | 91% | stage.corridor +7<br>frame.L +5<br>stage.desk +5 | evasive -11<br>stage.blocks -10 | **違反** 得意 evasive が -11 |
| 引き寄せワイヤー（sub.wire） | 11% | -12 | 282 | 482 | 74% | frame.L +7<br>treads +7<br>stage.factory +5 | melee -8 | **違反** 苦手 frame.L が +7 |
| 対空バルカン（sub.aa） | 25% | -2 | 336 | 445 | 81% | frame.S +9<br>ranged +5<br>stage.desk +5 | melee -16<br>armor -7<br>treads -6 | 要件にない melee -16 |
| しめのバズーカ（sub.shime） | 59% | +35 | 393 | 408 | 72% | melee +28<br>armor +13<br>frame.L +13 | frame.S -17<br>ranged -9<br>stage.factory -7 |  |
| 空から落下弾（sub.sky） | 35% | -3 | 365 | 359 | 76% | frame.L +17<br>treads +17<br>armor +15 | melee -22<br>frame.S -20<br>stage.open -9 | 要件にない armor +15<br>要件にない stage.factory +14<br>要件にない melee -22 |
| ばらまきロケット（sub.rockets） | 42% | +18 | 363 | 440 | 66% | guard +10<br>stage.factory +5 | armor -6<br>stage.corridor -5 | **違反** 苦手 guard が +10 |
| ねばねばボム（sub.sticky） | 70% | +32 | 427 | 312 | 81% | evasive +16<br>stage.blocks +7<br>frame.M +6 | treads -14<br>frame.L -14<br>armor -9 | 要件にない evasive +16 |
| ふたまたネット（sub.net2） | 12% | -16 | 294 | 463 | 77% | frame.L +8<br>treads +8<br>armor +6 | evasive -15<br>guard -7<br>frame.M -6 | **違反** 得意 evasive が -15 |
| 低空ミサイル（sub.lowmissile） | 45% | +21 | 378 | 433 | 76% | frame.S +9<br>guard +9<br>evasive +8 | melee -15<br>armor -13<br>treads -12 | **違反** 苦手 frame.S が +9<br>要件にない frame.L -12<br>要件にない treads -12<br>要件にない armor -13<br>要件にない melee -15 |
| スーパーボール（sub.superball） | 48% | +9 | 391 | 336 | 78% | evasive +10 | treads -5<br>frame.L -5<br>armor -5 |  |
| 入れ替えビーコン（sub.swap） | 30% | -9 | 337 | 355 | 75% | melee +8 | guard -6<br>stage.factory -5 |  |
| ハッキング弾（sub.hack） | 26% | -2 | 328 | 435 | 80% | melee +32<br>armor +12 | guard -15<br>ranged -11<br>evasive -6 | **違反** 得意 evasive が -6<br>要件にない armor +12<br>要件にない guard -15 |
| ぽこぽこ地雷（device.mine） | 54% | +26 | 397 | 399 | 80% | melee +36<br>frame.M +6<br>stage.corridor +6 | ranged -12<br>frame.S -10<br>stage.factory -7 | 要件にない ranged -12 |
| 磁石ブイ（device.magnet） | 65% | +37 | 392 | 280 | 76% | ranged +13<br>guard +7<br>stage.corridor +5 | melee -39<br>armor -11<br>treads -7 |  |
| チャフ（device.chaff） | 28% | -10 | 319 | 362 | 52% | frame.S +13<br>stage.blocks +8<br>ranged +7 | melee -20<br>treads -13<br>frame.L -13 | 要件にない frame.S +13 |
| ミニタレット（device.turret） | 35% | +12 | 355 | 453 | 72% | stage.factory +6 | stage.corridor -5 |  |
| ロケット砲台（device.rocketpod） | 39% | +15 | 371 | 451 | 70% | frame.L +6<br>treads +6<br>armor +5 | evasive -5 | **違反** 得意 evasive が -5 |
| どっかん地雷（device.bigmine） | 49% | +25 | 374 | 408 | 73% | melee +37<br>armor +10<br>stage.open +9 | ranged -12<br>frame.S -9 | **違反** 得意 frame.S が -9<br>要件にない ranged -12 |
| おとり人形（device.decoy） | 65% | +27 | 411 | 299 | 77% | frame.L +11<br>treads +11<br>ranged +9 | melee -27<br>stage.open -8 | **違反** 苦手 frame.L が +11 |
| ばね床（device.spring） | 34% | +7 | 357 | 435 | 77% | melee +9<br>stage.corridor +6 | evasive -8<br>stage.factory -7 |  |
| ダッシュレッグ（legs.dash）※ | 38% | -8 | 365 | 359 | 78% | evasive +5<br>frame.S +5<br>ranged +5 | melee -16<br>armor -7<br>treads -5 |  |
| のっしり履帯（legs.treads） | 30% | +7 | 328 | 457 | 73% | frame.L +14<br>treads +14<br>armor +9 | frame.M -7<br>evasive -6 | 要件にない frame.L +14<br>要件にない treads +14 |
| ホバー（legs.hover） | 32% | +5 | 340 | 431 | 79% | frame.S +5<br>stage.open +5 | melee -11<br>armor -7 | **違反** 得意 melee が -11 |
| ブースター（legs.booster） | 56% | +18 | 399 | 304 | 78% | melee +28<br>frame.M +9<br>stage.factory +7 | frame.S -12<br>ranged -10<br>treads -7 |  |
| テレポ装置（legs.blink） | 29% | +2 | 340 | 446 | 78% |  |  |  |
| まるシールド（defense.shield）※ | 28% | +2 | 342 | 446 | 79% | melee +9 |  |  |
| はねかえし板（defense.reflector） | 33% | -5 | 338 | 363 | 82% | stage.blocks +7<br>stage.factory +5 | melee -10<br>stage.open -9<br>treads -8 |  |
| 厚手アーマー（defense.armor） | 25% | +2 | 331 | 468 | 74% | frame.L +9<br>treads +9 | stage.blocks -6<br>stage.factory -5 | **違反** 苦手 frame.L が +9 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、always>retreat、wall>jump、always>jump、ejustatk>guard、ejustdodge>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **59** | 45 | 25 | always>strafe | 400 | 178 | 30.9 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **56** | 43 | 22 | always>jump | 400 | 178 | 56.5 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **76** | 63 | 21 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **55** | 39 | 23 | always>jump | 500 | 67 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **70** | 59 | 21 | always>strafe | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **56** | 38 | 26 | always>jump | 500 | 67 | 20.5 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **45** | 31 | 26 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **55** | 25 | 38 | always>jump | 500 | 67 | 34 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **48** | 37 | 25 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **43** | 17 | 35 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **35** | 29 | 14 | always>strafe | 400 | 178 | 22.4 | 340 | 8 | 10 |
| カーブショット（main.curve） | **71** | 63 | 14 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **91** | 79 | 20 | always>jump | 500 | 67 | 30.4 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **52** | 32 | 29 | always>strafe | 400 | 178 | 25.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **50** | 41 | 20 | wall>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **57** | 47 | 21 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **40** | 19 | 30 | always>jump | 500 | 67 | 22.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **44** | 36 | 20 | always>jump | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **80** | 63 | 30 | always>jump | 500 | 67 | 21.7 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **60** | 48 | 21 | always>strafe | 400 | 178 | 32 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **74** | 51 | 36 | always>jump | 500 | 67 | 32.9 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **86** | 75 | 23 | wall>jump | 400 | 178 | 32.4 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **28** | 20 | 17 | always>jump | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **79** | 55 | 36 | always>jump | 500 | 67 | 30.6 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **71** | 61 | 16 | always>strafe | 400 | 178 | 32.6 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **53** | 38 | 24 | always>strafe | 400 | 178 | 25.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **45** | 34 | 21 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **77** | 62 | 27 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **82** | 73 | 14 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **48** | 35 | 20 | always>strafe | 400 | 178 | 30.9 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **70** | 45 | 35 | always>jump | 500 | 67 | 27.7 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **77** | 50 | 38 | always>jump | 500 | 67 | 27.7 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **74** | 53 | 34 | always>jump | 500 | 67 | 27.7 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **74** | 67 | 11 | always>jump | 400 | 178 | 30.9 | 300 | 2 | 4 |
| ばね床（device.spring） | **55** | 44 | 22 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **59** | 45 | 25 | always>strafe | 400 | 178 | 30.9 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **57** | 37 | 30 | always>jump | 500 | 58 | 27.7 | 260 | 38 | 8 |
| ホバー（legs.hover） | **54** | 42 | 25 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **76** | 65 | 21 | always>strafe | 400 | 183 | 30.9 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **50** | 38 | 23 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **50** | 41 | 20 | wall>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **55** | 36 | 26 | always>strafe | 400 | 178 | 30.9 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **50** | 31 | 25 | always>jump | 500 | 67 | 27.7 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.78** | 1 | 0.5 | 0.7 | 0.92 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.78** | 1 | 0.67 | 0.66 | 0.8 |
