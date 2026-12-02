# パーツの根拠（自動対戦、エンジン 0.33.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 30% | -6 | 372 | 371 | 79% | frame.S +21<br>evasive +10<br>ranged +5 | treads -20<br>frame.L -20<br>armor -19 | 要件にない frame.S +21<br>要件にない melee -16 |
| ばらまきショット（main.scatter） | 37% | +7 | 364 | 359 | 60% | melee +53<br>stage.blocks +12<br>armor +8 | ranged -18<br>frame.S -13<br>stage.desk -12 | **違反** 苦手 armor が +8<br>要件にない stage.blocks +12<br>要件にない stage.desk -12<br>要件にない frame.S -13 |
| ロングライフル（main.rifle） | 48% | +25 | 391 | 419 | 77% | frame.L +23<br>treads +23<br>armor +17 | evasive -19<br>frame.S -17<br>stage.corridor -7 | 要件にない frame.S -17 |
| ドカンキャノン（main.cannon） | 33% | +10 | 325 | 451 | 69% | frame.L +27<br>treads +27<br>armor +18 | stage.blocks -10<br>frame.M -9<br>guard -6 |  |
| はねかえり弾（main.bounce） | 46% | +24 | 374 | 418 | 79% | frame.S +9<br>ranged +9<br>evasive +6 | melee -27<br>treads -11<br>frame.L -11 | 要件にない melee -27 |
| 照準レーザー（main.laser） | 28% | +5 | 340 | 466 | 71% | frame.L +22<br>treads +22<br>armor +8 | melee -21<br>evasive -9<br>stage.open -8 |  |
| うちあげアーム（main.upper） | 29% | +6 | 296 | 436 | 63% | melee +24<br>stage.desk +19<br>frame.M +15 | frame.S -19<br>treads -17<br>frame.L -17 | 要件にない stage.desk +19<br>要件にない frame.M +15<br>要件にない frame.S -19 |
| ぶんぶんハンマー（main.hammer） | 17% | -5 | 266 | 482 | 85% | melee +13<br>stage.corridor +6<br>evasive +5 | stage.blocks -8<br>ranged -5 | **違反** 得意 ranged が -5<br>**違反** 苦手 evasive が +5<br>要件にない melee +13 |
| ツインガトリング（main.gatling） | 22% | 0 | 337 | 453 | 73% | frame.S +23 | treads -16<br>frame.L -16<br>evasive -12 | **違反** 得意 melee が -11<br>要件にない frame.S +23 |
| ぐりぐりドリル（main.drill） | 10% | -13 | 276 | 469 | 88% | frame.M +7<br>guard +6<br>melee +6 | frame.S -11 | **違反** 苦手 evasive が +5 |
| ねらい撃ちボウ（main.bow） | 12% | -18 | 321 | 387 | 75% | stage.blocks +11<br>frame.M +7<br>armor +5 | frame.S -19<br>stage.desk -5 |  |
| カーブショット（main.curve） | 51% | +28 | 382 | 408 | 69% | frame.S +31<br>evasive +17<br>ranged +7 | melee -21<br>frame.M -11<br>treads -10 | **違反** 得意 stage.blocks が -6 |
| ころころボム（sub.bomb） | 71% | +49 | 438 | 388 | 79% | stage.desk +7<br>evasive +5 | stage.factory -5 |  |
| とりもちネット（sub.net） | 19% | -11 | 335 | 379 | 80% | frame.S +5 | treads -7<br>frame.L -7<br>stage.factory -5 |  |
| ちびミサイル（sub.missile）※ | 23% | -12 | 338 | 454 | 79% |  | evasive -10 |  |
| クラスター弾（sub.cluster） | 35% | +12 | 367 | 444 | 92% | frame.S +9 | evasive -9<br>treads -7<br>frame.L -7 | **違反** 得意 evasive が -9 |
| 引き寄せワイヤー（sub.wire） | 10% | -12 | 274 | 482 | 75% | frame.L +11<br>treads +11<br>armor +5 | melee -6<br>stage.corridor -5<br>frame.S -5 | **違反** 得意 frame.S が -5<br>**違反** 苦手 armor が +5<br>**違反** 苦手 frame.L が +11 |
| 対空バルカン（sub.aa） | 26% | +3 | 339 | 454 | 81% | frame.S +13<br>ranged +5 | melee -17<br>armor -8<br>treads -7 | 要件にない frame.S +13<br>要件にない melee -17 |
| しめのバズーカ（sub.shime） | 59% | +37 | 395 | 411 | 73% | melee +28<br>armor +12<br>frame.L +12 | frame.S -18<br>ranged -10<br>stage.factory -7 |  |
| 空から落下弾（sub.sky） | 41% | +11 | 373 | 362 | 76% | frame.L +20<br>treads +20<br>armor +15 | frame.S -25<br>melee -22<br>stage.desk -7 | 要件にない armor +15<br>要件にない melee -22 |
| ばらまきロケット（sub.rockets） | 43% | +21 | 369 | 445 | 69% | guard +8 | armor -7<br>treads -6<br>frame.L -6 | **違反** 苦手 guard が +8 |
| ねばねばボム（sub.sticky） | 71% | +41 | 445 | 319 | 81% | stage.blocks +14<br>melee +9<br>guard +7 | stage.desk -12<br>armor -8<br>treads -7 | **違反** 得意 frame.S が -6<br>要件にない stage.blocks +14<br>要件にない stage.desk -12 |
| ふたまたネット（sub.net2） | 10% | -13 | 290 | 468 | 76% | frame.L +8<br>treads +8<br>armor +7 | evasive -12<br>frame.M -7<br>guard -6 | **違反** 得意 evasive が -12 |
| 低空ミサイル（sub.lowmissile） | 42% | +19 | 377 | 442 | 77% | frame.S +16<br>evasive +13<br>guard +5 | treads -14<br>frame.L -14<br>armor -14 | **違反** 苦手 frame.S が +16<br>要件にない melee -13<br>要件にない armor -14<br>要件にない frame.L -14<br>要件にない treads -14 |
| スーパーボール（sub.superball） | 46% | +16 | 398 | 347 | 79% | evasive +13<br>stage.open +8 | treads -10<br>frame.L -10<br>armor -9 | 要件にない evasive +13 |
| 入れ替えビーコン（sub.swap） | 24% | -6 | 345 | 373 | 76% | melee +13<br>armor +7<br>frame.L +7 | stage.factory -8<br>guard -7<br>ranged -5 |  |
| ハッキング弾（sub.hack） | 19% | -3 | 325 | 456 | 80% | melee +26<br>armor +12 | guard -12<br>ranged -9<br>evasive -6 | **違反** 得意 evasive が -6<br>要件にない armor +12<br>要件にない guard -12 |
| ぽこぽこ地雷（device.mine） | 49% | +27 | 394 | 419 | 81% | melee +33<br>frame.M +8<br>evasive +7 | ranged -11<br>frame.S -11<br>treads -8 |  |
| 磁石ブイ（device.magnet） | 63% | +40 | 388 | 283 | 77% | ranged +15<br>frame.S +8<br>guard +8 | melee -45<br>armor -15<br>treads -12 |  |
| チャフ（device.chaff） | 21% | -9 | 318 | 376 | 53% |  | treads -6<br>melee -6<br>frame.L -6 |  |
| ミニタレット（device.turret） | 32% | +10 | 354 | 463 | 73% | frame.S +8 | stage.corridor -6 |  |
| ロケット砲台（device.rocketpod） | 40% | +18 | 369 | 459 | 71% | frame.L +12<br>treads +12<br>armor +7 | frame.M -5 |  |
| どっかん地雷（device.bigmine） | 47% | +24 | 370 | 416 | 74% | melee +41<br>armor +12<br>frame.L +10 | ranged -13<br>guard -8<br>frame.S -5 | **違反** 得意 frame.S が -5<br>要件にない ranged -13 |
| おとり人形（device.decoy） | 61% | +31 | 417 | 308 | 78% | frame.L +9<br>treads +9<br>ranged +8 | melee -22<br>stage.factory -7 | **違反** 苦手 frame.L が +9 |
| ばね床（device.spring） | 28% | +5 | 353 | 455 | 77% |  | evasive -8 |  |
| ダッシュレッグ（legs.dash）※ | 30% | -8 | 372 | 371 | 79% | evasive +6<br>frame.S +6<br>ranged +5 | melee -15<br>armor -8<br>treads -6 |  |
| のっしり履帯（legs.treads） | 26% | +3 | 326 | 472 | 74% | frame.L +9<br>treads +9<br>stage.desk +6 | stage.blocks -5 |  |
| ホバー（legs.hover） | 25% | +3 | 337 | 447 | 80% | frame.S +10<br>stage.factory +7<br>ranged +6 | melee -18<br>armor -11<br>treads -9 | **違反** 得意 melee が -18 |
| ブースター（legs.booster） | 51% | +21 | 404 | 325 | 78% | melee +37<br>armor +11<br>stage.open +9 | frame.S -17<br>ranged -12<br>evasive -7 |  |
| テレポ装置（legs.blink） | 27% | +4 | 341 | 456 | 79% | armor +5<br>frame.L +5<br>treads +5 |  |  |
| まるシールド（defense.shield）※ | 23% | +2 | 338 | 454 | 79% | melee +5 |  |  |
| はねかえし板（defense.reflector） | 29% | -1 | 343 | 374 | 82% | evasive +5 | treads -8<br>frame.L -8<br>stage.desk -7 |  |
| 厚手アーマー（defense.armor） | 20% | -2 | 325 | 477 | 75% | frame.L +9<br>treads +9<br>stage.desk +7 |  | **違反** 苦手 frame.L が +9 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、chain3>strafe、always>jump、wall>jump、ejustatk>guard、chain3>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **55** | 42 | 31 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **61** | 49 | 21 | always>jump | 400 | 178 | 59.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **73** | 57 | 24 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **55** | 40 | 25 | always>jump | 500 | 67 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **65** | 55 | 24 | always>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **48** | 34 | 22 | always>jump | 500 | 67 | 20.5 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **45** | 34 | 19 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **56** | 23 | 45 | always>jump | 500 | 67 | 34 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **49** | 35 | 26 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **43** | 16 | 36 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **30** | 21 | 18 | always>strafe | 400 | 178 | 23.5 | 340 | 8 | 10 |
| カーブショット（main.curve） | **71** | 59 | 23 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **87** | 77 | 16 | always>jump | 500 | 67 | 30.4 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **46** | 29 | 38 | always>strafe | 400 | 178 | 26.7 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **45** | 37 | 22 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **58** | 46 | 26 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **34** | 19 | 26 | always>jump | 500 | 67 | 22.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **44** | 37 | 22 | ejustatk>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **77** | 66 | 22 | always>jump | 500 | 67 | 21.7 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **61** | 49 | 28 | always>strafe | 400 | 178 | 33.7 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **75** | 53 | 37 | always>jump | 500 | 67 | 32.9 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **87** | 78 | 23 | always>strafe | 400 | 178 | 34.2 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **26** | 18 | 17 | ejustatk>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **78** | 55 | 35 | always>jump | 500 | 67 | 30.6 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **68** | 58 | 34 | chain3>strafe | 400 | 178 | 34.3 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **49** | 31 | 36 | always>strafe | 400 | 178 | 26.8 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **43** | 30 | 27 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **77** | 61 | 29 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **77** | 69 | 17 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **42** | 27 | 31 | always>strafe | 400 | 178 | 32.5 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **71** | 46 | 40 | always>jump | 500 | 67 | 27.7 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **75** | 50 | 38 | always>jump | 500 | 67 | 27.7 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **78** | 53 | 42 | always>jump | 500 | 67 | 27.7 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **75** | 66 | 25 | always>jump | 400 | 178 | 32.5 | 300 | 2 | 4 |
| ばね床（device.spring） | **53** | 39 | 28 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **55** | 42 | 31 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **55** | 35 | 30 | always>jump | 500 | 58 | 27.7 | 260 | 38 | 8 |
| ホバー（legs.hover） | **51** | 38 | 27 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **73** | 61 | 32 | always>strafe | 400 | 183 | 32.5 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **48** | 38 | 21 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **45** | 37 | 22 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **49** | 32 | 41 | always>strafe | 400 | 178 | 32.5 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **45** | 27 | 24 | always>jump | 500 | 67 | 27.7 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.76** | 1 | 0.5 | 0.7 | 0.85 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.7** | 1 | 0.67 | 0.66 | 0.47 |
