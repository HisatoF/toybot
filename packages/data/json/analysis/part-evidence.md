# パーツの根拠（自動対戦、エンジン 0.33.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 41% | -6 | 378 | 354 | 78% | frame.S +20<br>evasive +11<br>ranged +5 | treads -17<br>frame.L -17<br>armor -17 | 要件にない frame.S +20<br>要件にない melee -13 |
| ばらまきショット（main.scatter） | 40% | -2 | 362 | 350 | 62% | melee +48<br>frame.M +7<br>stage.blocks +5 | ranged -15<br>treads -10<br>frame.L -10 |  |
| ロングライフル（main.rifle） | 53% | +28 | 396 | 403 | 76% | frame.L +23<br>treads +23<br>armor +15 | evasive -16<br>frame.S -11<br>stage.desk -9 |  |
| ドカンキャノン（main.cannon） | 32% | +10 | 317 | 445 | 69% | frame.L +28<br>treads +28<br>armor +22 | frame.S -12<br>frame.M -6 | **違反** 得意 frame.S が -12<br>**違反** 苦手 melee が +10 |
| はねかえり弾（main.bounce） | 48% | +23 | 374 | 410 | 78% | frame.S +10<br>ranged +8<br>evasive +6 | melee -22<br>armor -10<br>treads -8 | **違反** 苦手 stage.open が +5<br>要件にない melee -22 |
| 照準レーザー（main.laser） | 31% | +9 | 335 | 455 | 70% | frame.L +29<br>treads +29<br>armor +13 | melee -25<br>frame.S -14<br>evasive -7 | 要件にない frame.S -14 |
| うちあげアーム（main.upper） | 28% | +3 | 289 | 431 | 65% | stage.desk +21<br>melee +20<br>frame.M +17 | treads -23<br>frame.L -23<br>frame.S -18 | 要件にない stage.desk +21<br>要件にない frame.M +17<br>要件にない frame.S -18 |
| ぶんぶんハンマー（main.hammer） | 18% | -4 | 276 | 474 | 86% | melee +19<br>stage.desk +5 | ranged -6<br>treads -5<br>frame.L -5 | **違反** 得意 ranged が -6<br>要件にない melee +19 |
| ツインガトリング（main.gatling） | 24% | -1 | 339 | 445 | 74% | frame.S +25<br>ranged +5 | melee -14<br>treads -12<br>frame.L -12 | **違反** 得意 melee が -14<br>要件にない frame.S +25 |
| ぐりぐりドリル（main.drill） | 10% | -15 | 270 | 465 | 88% | frame.M +7<br>guard +7 | treads -11<br>frame.L -11<br>armor -10 |  |
| ねらい撃ちボウ（main.bow） | 23% | -18 | 338 | 368 | 74% | frame.L +17<br>treads +17<br>armor +14 | frame.S -21<br>stage.open -8<br>evasive -8 | 要件にない frame.L +17<br>要件にない treads +17<br>要件にない armor +14 |
| カーブショット（main.curve） | 55% | +30 | 379 | 392 | 70% | frame.S +30<br>evasive +18<br>stage.open +9 | melee -16<br>frame.M -12<br>armor -9 | **違反** 得意 stage.blocks が -5<br>要件にない frame.M -12 |
| ころころボム（sub.bomb） | 70% | +48 | 435 | 385 | 78% | evasive +10<br>frame.S +7 | stage.factory -5<br>melee -5<br>armor -5 | **違反** 苦手 frame.S が +7 |
| とりもちネット（sub.net） | 31% | -10 | 353 | 363 | 81% | melee +11<br>stage.blocks +8<br>device +5 | treads -11<br>frame.L -11<br>stage.factory -8 |  |
| ちびミサイル（sub.missile）※ | 25% | -9 | 339 | 450 | 79% | frame.S +6 | melee -8<br>evasive -6 |  |
| クラスター弾（sub.cluster） | 34% | +9 | 360 | 439 | 91% | frame.S +10<br>stage.corridor +8 | stage.blocks -11<br>evasive -10<br>frame.M -6 | **違反** 得意 evasive が -10 |
| 引き寄せワイヤー（sub.wire） | 10% | -12 | 278 | 486 | 74% | evasive +7<br>frame.L +7<br>treads +7 | melee -10<br>stage.blocks -5 | **違反** 苦手 frame.L が +7 |
| 対空バルカン（sub.aa） | 24% | -1 | 334 | 448 | 81% | frame.S +13<br>ranged +7<br>stage.factory +5 | melee -19<br>armor -10<br>treads -7 | 要件にない frame.S +13<br>要件にない melee -19 |
| しめのバズーカ（sub.shime） | 56% | +34 | 389 | 412 | 72% | melee +27<br>frame.L +14<br>treads +14 | frame.S -21<br>ranged -9 |  |
| 空から落下弾（sub.sky） | 42% | +1 | 371 | 352 | 75% | frame.L +16<br>treads +16<br>armor +13 | melee -25<br>frame.S -18<br>stage.open -7 | 要件にない armor +13<br>要件にない melee -25 |
| ばらまきロケット（sub.rockets） | 40% | +19 | 361 | 445 | 67% | guard +9<br>stage.factory +5 | armor -8<br>treads -5<br>frame.L -5 | **違反** 苦手 guard が +9 |
| ねばねばボム（sub.sticky） | 72% | +31 | 435 | 307 | 81% | stage.factory +8<br>melee +7<br>evasive +6 | treads -11<br>frame.L -11<br>armor -6 |  |
| ふたまたネット（sub.net2） | 10% | -15 | 290 | 467 | 77% | frame.L +7<br>frame.S +7<br>treads +7 | evasive -15<br>frame.M -7<br>melee -6 | **違反** 得意 melee が -6<br>**違反** 得意 evasive が -15 |
| 低空ミサイル（sub.lowmissile） | 44% | +22 | 376 | 436 | 76% | frame.S +10<br>evasive +9<br>guard +9 | melee -17<br>armor -15<br>treads -12 | **違反** 苦手 frame.S が +10<br>要件にない frame.L -12<br>要件にない treads -12<br>要件にない armor -15<br>要件にない melee -17 |
| スーパーボール（sub.superball） | 55% | +14 | 398 | 326 | 79% | evasive +10 |  |  |
| 入れ替えビーコン（sub.swap） | 33% | -9 | 349 | 352 | 75% | melee +11<br>stage.open +6 | stage.factory -9 |  |
| ハッキング弾（sub.hack） | 23% | -2 | 324 | 437 | 80% | melee +30<br>armor +12 | guard -13<br>ranged -10<br>evasive -8 | **違反** 得意 evasive が -8<br>要件にない armor +12<br>要件にない guard -13 |
| ぽこぽこ地雷（device.mine） | 53% | +28 | 395 | 403 | 80% | melee +34<br>stage.corridor +6<br>frame.M +5 | ranged -11<br>frame.S -8<br>treads -5 |  |
| 磁石ブイ（device.magnet） | 65% | +40 | 391 | 280 | 76% | ranged +14<br>frame.S +10<br>guard +6 | melee -42<br>armor -13<br>treads -9 |  |
| チャフ（device.chaff） | 30% | -11 | 331 | 359 | 52% | frame.S +11<br>ranged +6 | melee -16<br>treads -11<br>frame.L -11 |  |
| ミニタレット（device.turret） | 33% | +12 | 354 | 456 | 72% | stage.factory +8 | stage.corridor -5 |  |
| ロケット砲台（device.rocketpod） | 38% | +16 | 368 | 454 | 70% | frame.L +6<br>treads +6<br>armor +5 |  |  |
| どっかん地雷（device.bigmine） | 48% | +26 | 369 | 409 | 73% | melee +37<br>armor +10<br>frame.L +7 | ranged -12<br>frame.S -10 | **違反** 得意 frame.S が -10<br>要件にない ranged -12 |
| おとり人形（device.decoy） | 68% | +27 | 417 | 288 | 77% | frame.L +13<br>treads +13<br>ranged +7 | melee -21<br>stage.corridor -6<br>frame.S -5 | **違反** 苦手 frame.L が +13 |
| ばね床（device.spring） | 33% | +8 | 354 | 441 | 77% | melee +8<br>stage.corridor +8 | evasive -9<br>treads -5<br>stage.open -5 |  |
| ダッシュレッグ（legs.dash）※ | 41% | -8 | 378 | 354 | 78% | evasive +7<br>frame.S +6<br>ranged +5 | melee -16<br>armor -6<br>treads -5 |  |
| のっしり履帯（legs.treads） | 28% | +6 | 327 | 461 | 73% | frame.L +15<br>treads +15<br>armor +10 | frame.M -7<br>guard -5 | 要件にない frame.L +15<br>要件にない treads +15 |
| ホバー（legs.hover） | 30% | +5 | 338 | 435 | 80% | frame.S +8 | melee -12<br>armor -7<br>stage.desk -6 | **違反** 得意 melee が -12 |
| ブースター（legs.booster） | 60% | +19 | 407 | 298 | 78% | melee +30<br>frame.M +11<br>armor +5 | frame.S -18<br>ranged -10<br>treads -7 |  |
| テレポ装置（legs.blink） | 27% | +2 | 338 | 449 | 78% |  |  |  |
| まるシールド（defense.shield）※ | 25% | +2 | 339 | 450 | 79% | melee +8 |  |  |
| はねかえし板（defense.reflector） | 35% | -6 | 350 | 361 | 81% | stage.blocks +6 | melee -9<br>treads -8<br>frame.L -8 |  |
| 厚手アーマー（defense.armor） | 25% | +3 | 327 | 470 | 74% | frame.L +9<br>treads +9<br>stage.desk +5 | stage.blocks -5 | **違反** 苦手 frame.L が +9 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、always>retreat、always>jump、wall>jump、ejustatk>guard、chain3>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **61** | 50 | 28 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **60** | 47 | 23 | always>jump | 400 | 178 | 59.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **76** | 62 | 20 | wall>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **53** | 37 | 23 | always>jump | 500 | 67 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **67** | 57 | 21 | always>strafe | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **55** | 38 | 25 | always>jump | 500 | 67 | 20.5 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **45** | 31 | 26 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **56** | 24 | 40 | always>jump | 500 | 67 | 34 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **48** | 37 | 25 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **40** | 16 | 32 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **42** | 32 | 21 | wall>jump | 400 | 178 | 23.5 | 340 | 8 | 10 |
| カーブショット（main.curve） | **70** | 62 | 18 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **90** | 79 | 19 | always>jump | 500 | 67 | 30.4 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **57** | 35 | 44 | always>strafe | 400 | 178 | 26.7 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **48** | 40 | 21 | wall>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **55** | 46 | 20 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **40** | 19 | 32 | always>jump | 500 | 67 | 22.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **43** | 35 | 19 | always>jump | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **80** | 62 | 31 | always>jump | 500 | 67 | 21.7 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **63** | 51 | 30 | always>strafe | 400 | 178 | 33.7 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **73** | 51 | 34 | always>jump | 500 | 67 | 32.9 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **88** | 77 | 22 | always>strafe | 400 | 178 | 34.2 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **27** | 19 | 18 | always>jump | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **77** | 54 | 35 | always>jump | 500 | 67 | 30.6 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **71** | 63 | 23 | always>strafe | 400 | 178 | 34.3 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **58** | 41 | 33 | always>strafe | 400 | 178 | 26.8 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **43** | 33 | 23 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **77** | 62 | 26 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **82** | 71 | 20 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **53** | 37 | 35 | always>strafe | 400 | 178 | 32.5 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **70** | 45 | 36 | always>jump | 500 | 67 | 27.7 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **77** | 49 | 39 | always>jump | 500 | 67 | 27.7 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **75** | 53 | 35 | always>jump | 500 | 67 | 27.7 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **78** | 69 | 22 | always>jump | 400 | 178 | 32.5 | 300 | 2 | 4 |
| ばね床（device.spring） | **54** | 43 | 23 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **61** | 50 | 28 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **56** | 36 | 30 | always>jump | 500 | 58 | 27.7 | 260 | 38 | 8 |
| ホバー（legs.hover） | **53** | 41 | 25 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **76** | 66 | 22 | always>strafe | 400 | 183 | 32.5 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **49** | 38 | 22 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **48** | 40 | 21 | wall>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **57** | 37 | 47 | always>strafe | 400 | 178 | 32.5 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **49** | 29 | 26 | always>jump | 500 | 67 | 27.7 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.77** | 1 | 0.5 | 0.7 | 0.89 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.77** | 1 | 0.67 | 0.66 | 0.76 |
