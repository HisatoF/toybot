# パーツの根拠（自動対戦、エンジン 0.31.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 26% | -2 | 326 | 370 | 78% | frame.S +31<br>evasive +16<br>ranged +5 | treads -22<br>frame.L -22<br>armor -21 | 要件にない frame.S +31<br>要件にない melee -15 |
| ばらまきショット（main.scatter） | 23% | -2 | 318 | 381 | 62% | melee +29<br>evasive +10<br>frame.M +6 | treads -11<br>frame.L -11<br>ranged -10 | **違反** 苦手 evasive が +10 |
| ロングライフル（main.rifle） | 60% | +27 | 406 | 388 | 76% | frame.L +24<br>treads +24<br>armor +16 | evasive -18<br>frame.S -7<br>frame.M -6 | **違反** 得意 melee が -5 |
| ドカンキャノン（main.cannon） | 36% | 0 | 344 | 444 | 65% | frame.L +33<br>treads +33<br>armor +31 | frame.S -17<br>evasive -9<br>guard -7 | **違反** 得意 frame.S が -17<br>**違反** 得意 ranged が -6<br>**違反** 苦手 melee が +19 |
| はねかえり弾（main.bounce） | 53% | +20 | 386 | 398 | 77% | evasive +12<br>frame.S +9<br>ranged +8 | melee -24<br>stage.desk -10<br>armor -10 | **違反** 苦手 stage.open が +7<br>要件にない evasive +12<br>要件にない melee -24 |
| 照準レーザー（main.laser） | 41% | +5 | 371 | 441 | 69% | frame.L +40<br>treads +40<br>armor +23 | evasive -24<br>frame.S -18<br>melee -16 | 要件にない frame.S -18 |
| うちあげアーム（main.upper） | 33% | 0 | 309 | 420 | 65% | stage.desk +26<br>melee +22<br>frame.M +17 | frame.S -22<br>treads -20<br>frame.L -20 | 要件にない stage.desk +26<br>要件にない frame.M +17<br>要件にない guard +15<br>要件にない stage.blocks -13<br>要件にない frame.S -22 |
| ぶんぶんハンマー（main.hammer） | 27% | -9 | 308 | 457 | 85% | melee +24<br>armor +7<br>frame.S +5 | evasive -12<br>ranged -8 | **違反** 得意 ranged が -8<br>要件にない melee +24 |
| ツインガトリング（main.gatling） | 29% | -4 | 346 | 434 | 72% | frame.S +21 | treads -21<br>frame.L -21<br>armor -16 | **違反** 得意 melee が -11<br>要件にない frame.S +21 |
| ぐりぐりドリル（main.drill） | 12% | -21 | 287 | 459 | 88% | guard +8<br>frame.M +5 | armor -10<br>treads -9<br>frame.L -9 |  |
| ねらい撃ちボウ（main.bow） | 12% | -14 | 284 | 382 | 73% | evasive +13<br>stage.blocks +9<br>stage.corridor +8 | frame.S -14<br>stage.open -12<br>stage.desk -6 | 要件にない evasive +13 |
| カーブショット（main.curve） | 57% | +24 | 390 | 387 | 74% | evasive +24<br>frame.S +24<br>stage.open +8 | melee -15<br>frame.M -9<br>armor -8 | **違反** 得意 stage.blocks が -7 |
| ころころボム（sub.bomb） | 75% | +39 | 440 | 363 | 77% | evasive +6<br>stage.blocks +6 | stage.factory -5 |  |
| とりもちネット（sub.net） | 19% | -7 | 299 | 376 | 80% |  | treads -5<br>frame.L -5 |  |
| ちびミサイル（sub.missile）※ | 33% | -8 | 347 | 434 | 77% | frame.S +9 | melee -9 |  |
| クラスター弾（sub.cluster） | 36% | +2 | 363 | 425 | 90% | frame.S +7 | evasive -8<br>stage.blocks -6<br>melee -6 | **違反** 得意 melee が -6<br>**違反** 得意 evasive が -8 |
| 引き寄せワイヤー（sub.wire） | 27% | -9 | 317 | 465 | 72% | frame.L +5<br>treads +5 | melee -6 | **違反** 苦手 frame.L が +5 |
| 対空バルカン（sub.aa） | 31% | -2 | 342 | 429 | 80% | frame.S +7<br>stage.desk +7<br>ranged +5 | melee -16<br>stage.blocks -11<br>armor -6 | 要件にない melee -16 |
| しめのバズーカ（sub.shime） | 67% | +31 | 407 | 384 | 70% | melee +28<br>armor +16<br>frame.L +16 | frame.S -26<br>ranged -9<br>stage.corridor -7 |  |
| 空から落下弾（sub.sky） | 26% | 0 | 323 | 374 | 75% | frame.L +10<br>treads +10<br>armor +7 | melee -16<br>frame.S -15<br>stage.open -8 | 要件にない melee -16 |
| ばらまきロケット（sub.rockets） | 56% | +21 | 389 | 413 | 66% | melee +14 | ranged -5<br>frame.S -5 |  |
| ねばねばボム（sub.sticky） | 49% | +24 | 389 | 337 | 81% | evasive +18<br>frame.S +7<br>stage.corridor +5 | armor -13<br>melee -11<br>treads -9 | 要件にない evasive +18 |
| ふたまたネット（sub.net2） | 18% | -15 | 303 | 450 | 76% | frame.S +11<br>device +6<br>frame.L +6 | evasive -18<br>melee -10<br>frame.M -8 | **違反** 得意 melee が -10<br>**違反** 得意 evasive が -18 |
| 低空ミサイル（sub.lowmissile） | 56% | +21 | 397 | 400 | 75% | evasive +16<br>frame.S +12<br>stage.open +7 | armor -13<br>treads -12<br>frame.L -12 | **違反** 苦手 frame.S が +12<br>要件にない frame.L -12<br>要件にない treads -12<br>要件にない armor -13 |
| スーパーボール（sub.superball） | 34% | +9 | 353 | 351 | 80% | evasive +9<br>frame.S +7<br>stage.blocks +5 | stage.corridor -5<br>armor -5 |  |
| 入れ替えビーコン（sub.swap） | 23% | -2 | 300 | 363 | 76% |  |  |  |
| ハッキング弾（sub.hack） | 28% | -5 | 334 | 426 | 78% | melee +32<br>armor +13 | evasive -13<br>ranged -11<br>frame.S -11 | **違反** 得意 evasive が -13<br>要件にない armor +13 |
| ぽこぽこ地雷（device.mine） | 55% | +22 | 399 | 398 | 78% | melee +25<br>stage.factory +5 | ranged -8<br>frame.S -7<br>stage.blocks -6 |  |
| 磁石ブイ（device.magnet） | 66% | +33 | 392 | 272 | 75% | ranged +14<br>guard +12<br>frame.M +7 | melee -40<br>frame.S -10<br>armor -10 | **違反** 得意 frame.S が -10<br>要件にない guard +12 |
| チャフ（device.chaff） | 18% | -8 | 274 | 369 | 51% | frame.S +6 | melee -10<br>treads -9<br>frame.L -9 |  |
| ミニタレット（device.turret） | 44% | +9 | 374 | 431 | 70% | stage.blocks +7<br>frame.S +5 |  |  |
| ロケット砲台（device.rocketpod） | 51% | +15 | 387 | 421 | 69% | melee +10<br>armor +8<br>frame.L +6 | stage.corridor -6<br>evasive -5 | **違反** 得意 evasive が -5 |
| どっかん地雷（device.bigmine） | 60% | +24 | 394 | 380 | 72% | melee +34<br>evasive +9<br>armor +7 | ranged -12<br>guard -8 | 要件にない ranged -12 |
| おとり人形（device.decoy） | 49% | +23 | 368 | 323 | 76% | evasive +14<br>ranged +10 | melee -27<br>device -8 | 要件にない evasive +14 |
| ばね床（device.spring） | 38% | +5 | 362 | 428 | 75% | melee +8<br>stage.open +6 | evasive -12<br>stage.factory -5 | 要件にない evasive -12 |
| ダッシュレッグ（legs.dash）※ | 26% | -8 | 326 | 370 | 78% | frame.S +9<br>evasive +8<br>ranged +6 | melee -18<br>armor -10<br>treads -9 |  |
| のっしり履帯（legs.treads） | 41% | +6 | 358 | 431 | 71% | frame.L +16<br>treads +16<br>armor +10 | frame.M -8<br>guard -6<br>evasive -5 | 要件にない frame.L +16<br>要件にない treads +16 |
| ホバー（legs.hover） | 35% | +2 | 344 | 423 | 78% | evasive +6<br>ranged +6<br>stage.factory +5 | melee -17<br>armor -8<br>stage.blocks -5 | **違反** 得意 melee が -17 |
| ブースター（legs.booster） | 46% | +20 | 373 | 323 | 79% | melee +30<br>armor +8<br>frame.M +8 | frame.S -16<br>ranged -10<br>stage.factory -7 |  |
| テレポ装置（legs.blink） | 36% | +3 | 351 | 429 | 77% | stage.factory +5 | evasive -5 |  |
| まるシールド（defense.shield）※ | 33% | +1 | 347 | 434 | 77% |  |  |  |
| はねかえし板（defense.reflector） | 23% | -3 | 296 | 372 | 81% |  | treads -7<br>frame.L -7<br>stage.open -6 |  |
| 厚手アーマー（defense.armor） | 37% | +1 | 363 | 445 | 74% | frame.L +10<br>treads +10<br>armor +6 | stage.factory -6<br>guard -5<br>frame.M -5 | **違反** 苦手 frame.L が +10<br>**違反** 苦手 armor が +6 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、ewall>strafe、chain3>strafe、ewind>jump、chain3>jump、ejustatk>guard、ejustguard>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **40** | 29 | 17 | chain3>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **34** | 29 | 9 | ewind>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **65** | 62 | 5 | ewind>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **47** | 39 | 12 | ewind>jump | 500 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **67** | 61 | 13 | ewind>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **49** | 41 | 11 | ewind>jump | 500 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **39** | 33 | 11 | ewind>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **49** | 30 | 26 | ewind>jump | 500 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **45** | 37 | 17 | chain3>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **28** | 17 | 19 | chain3>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **17** | 14 | 4 | chain3>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **68** | 64 | 11 | ejustguard>guard | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **89** | 81 | 14 | chain3>jump | 500 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **33** | 22 | 15 | chain3>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **50** | 43 | 15 | ewind>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **53** | 46 | 17 | chain3>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **48** | 33 | 23 | chain3>jump | 500 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **48** | 39 | 20 | ejustatk>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **81** | 73 | 15 | ewind>jump | 500 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **41** | 30 | 17 | chain3>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **74** | 64 | 17 | chain3>jump | 500 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **66** | 55 | 16 | chain3>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **38** | 27 | 18 | ejustatk>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **80** | 65 | 23 | chain3>jump | 500 | 67 | 33.2 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **56** | 44 | 19 | chain3>strafe | 400 | 178 | 27.5 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **33** | 24 | 11 | chain3>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **54** | 39 | 24 | ejustatk>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **70** | 62 | 18 | chain3>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **80** | 72 | 12 | chain3>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **29** | 22 | 10 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **70** | 54 | 26 | chain3>jump | 500 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **77** | 61 | 26 | chain3>jump | 500 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **71** | 61 | 20 | chain3>jump | 500 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **59** | 52 | 14 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **56** | 46 | 20 | ewind>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **40** | 29 | 17 | chain3>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **62** | 49 | 22 | chain3>jump | 500 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **51** | 43 | 16 | chain3>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **55** | 49 | 11 | chain3>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **52** | 42 | 17 | ejustatk>guard | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **50** | 43 | 15 | ewind>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **39** | 26 | 19 | chain3>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **55** | 44 | 17 | chain3>jump | 500 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.75** | 1 | 0.5 | 0.7 | 0.81 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.75** | 1 | 0.67 | 0.66 | 0.67 |
