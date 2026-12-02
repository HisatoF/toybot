# パーツの根拠（自動対戦、エンジン 0.36.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 32% | -2 | 338 | 369 | 76% | frame.S +18 | treads -18<br>frame.L -18<br>armor -18 | 要件にない frame.S +18 |
| ばらまきショット（main.scatter） | 31% | -1 | 313 | 360 | 59% | melee +39<br>stage.factory +9<br>frame.M +5 | ranged -13<br>treads -8<br>frame.L -8 |  |
| ロングライフル（main.rifle） | 37% | +14 | 340 | 429 | 74% | frame.L +25<br>treads +25<br>armor +19 | frame.S -10<br>evasive -8<br>frame.M -5 |  |
| ドカンキャノン（main.cannon） | 25% | 0 | 283 | 460 | 65% | frame.L +37<br>treads +37<br>armor +30 | guard -13<br>evasive -12<br>frame.M -11 | **違反** 得意 frame.S が -7<br>**違反** 苦手 melee が +12<br>要件にない guard -13 |
| はねかえり弾（main.bounce） | 43% | +20 | 345 | 426 | 75% | evasive +16<br>frame.S +9<br>ranged +6 | melee -19<br>armor -9<br>treads -7 | 要件にない evasive +16<br>要件にない melee -19 |
| 照準レーザー（main.laser） | 27% | +2 | 310 | 462 | 67% | frame.L +40<br>treads +40<br>armor +24 | melee -17<br>frame.S -16<br>evasive -16 | 要件にない frame.S -16 |
| うちあげアーム（main.upper） | 24% | +2 | 273 | 437 | 61% | stage.desk +23<br>frame.M +18<br>guard +16 | treads -29<br>frame.L -29<br>armor -17 | **違反** 苦手 evasive が +7<br>要件にない stage.desk +23<br>要件にない frame.M +18<br>要件にない guard +16<br>要件にない frame.S -15 |
| ぶんぶんハンマー（main.hammer） | 19% | -6 | 263 | 476 | 83% | melee +15<br>frame.S +5 | treads -10<br>frame.L -10<br>stage.factory -8 | **違反** 得意 ranged が -5<br>要件にない melee +15 |
| ツインガトリング（main.gatling） | 25% | +2 | 313 | 453 | 72% | frame.S +22 | treads -20<br>frame.L -20<br>armor -16 | **違反** 得意 melee が -12<br>要件にない frame.S +22 |
| ぐりぐりドリル（main.drill） | 10% | -12 | 256 | 465 | 85% | guard +10<br>evasive +9<br>frame.M +9 | treads -10<br>frame.S -10<br>frame.L -10 | **違反** 苦手 evasive が +9 |
| ねらい撃ちボウ（main.bow） | 14% | -18 | 273 | 386 | 72% | device +9<br>stage.blocks +8<br>frame.M +6 | frame.S -15<br>stage.desk -11 |  |
| カーブショット（main.curve） | 46% | +24 | 348 | 409 | 68% | frame.S +25<br>evasive +18<br>stage.open +6 | melee -13<br>frame.M -9<br>armor -8 |  |
| ころころボム（sub.bomb） | 75% | +49 | 440 | 365 | 76% | evasive +10<br>stage.blocks +8 | stage.factory -6 |  |
| とりもちネット（sub.net） | 25% | -7 | 340 | 366 | 80% | frame.S +9<br>device +7<br>stage.open +5 | treads -16<br>frame.L -16<br>armor -9 |  |
| ちびミサイル（sub.missile）※ | 23% | -11 | 304 | 453 | 76% | armor +5<br>frame.L +5<br>treads +5 | evasive -8<br>stage.factory -5 |  |
| クラスター弾（sub.cluster） | 35% | +13 | 361 | 429 | 90% | melee +6<br>frame.S +5 | stage.blocks -9<br>evasive -7 | **違反** 得意 evasive が -7 |
| 引き寄せワイヤー（sub.wire） | 18% | -7 | 302 | 478 | 73% | frame.L +7<br>treads +7<br>guard +6 | frame.S -14<br>device -5 | **違反** 得意 frame.S が -14<br>**違反** 苦手 frame.L が +7 |
| 対空バルカン（sub.aa） | 24% | +2 | 334 | 443 | 79% | frame.S +12<br>stage.desk +8<br>ranged +5 | melee -15<br>armor -9<br>treads -7 | 要件にない frame.S +12<br>要件にない melee -15 |
| しめのバズーカ（sub.shime） | 57% | +32 | 393 | 405 | 69% | melee +25<br>armor +17<br>frame.L +15 | frame.S -20<br>evasive -11<br>ranged -9 |  |
| 空から落下弾（sub.sky） | 28% | -5 | 336 | 368 | 74% | frame.L +17<br>treads +17<br>armor +15 | melee -26<br>frame.S -19<br>stage.open -5 | 要件にない armor +15<br>要件にない stage.factory +12<br>要件にない melee -26 |
| ばらまきロケット（sub.rockets） | 47% | +21 | 375 | 427 | 64% | melee +16<br>armor +7<br>frame.L +6 | evasive -10<br>frame.S -9<br>ranged -6 | **違反** 得意 evasive が -10 |
| ねばねばボム（sub.sticky） | 68% | +35 | 423 | 312 | 79% | evasive +19<br>stage.factory +8<br>frame.S +5 | armor -10<br>treads -9<br>frame.L -9 | 要件にない evasive +19 |
| ふたまたネット（sub.net2） | 12% | -11 | 292 | 465 | 76% | frame.S +9 | melee -12<br>frame.M -5<br>evasive -5 | **違反** 得意 melee が -12<br>**違反** 得意 evasive が -5 |
| 低空ミサイル（sub.lowmissile） | 47% | +22 | 384 | 423 | 74% | frame.S +9<br>guard +7<br>evasive +6 | treads -12<br>melee -12<br>frame.L -12 | **違反** 苦手 frame.S が +9<br>要件にない armor -12<br>要件にない frame.L -12<br>要件にない melee -12<br>要件にない treads -12 |
| スーパーボール（sub.superball） | 46% | +14 | 388 | 338 | 77% | evasive +8<br>frame.S +8 | stage.blocks -7<br>armor -7<br>treads -6 | **違反** 得意 melee が -5 |
| 入れ替えビーコン（sub.swap） | 30% | -2 | 332 | 357 | 73% | melee +7 | guard -6 |  |
| ハッキング弾（sub.hack） | 27% | +5 | 326 | 428 | 78% | melee +31<br>armor +7 | ranged -11<br>guard -11<br>treads -7 |  |
| ぽこぽこ地雷（device.mine） | 45% | +22 | 363 | 415 | 79% | melee +22<br>evasive +14 | ranged -7<br>device -6<br>stage.open -5 | 要件にない evasive +14 |
| 磁石ブイ（device.magnet） | 62% | +39 | 371 | 292 | 74% | guard +16<br>ranged +14<br>frame.M +8 | melee -40<br>armor -22<br>treads -17 | 要件にない guard +16 |
| チャフ（device.chaff） | 22% | -10 | 291 | 367 | 50% | device +8<br>frame.S +7<br>ranged +5 | melee -15<br>treads -13<br>frame.L -13 |  |
| ミニタレット（device.turret） | 38% | +12 | 336 | 451 | 69% | melee +11<br>armor +7<br>frame.L +7 | evasive -5 | **違反** 得意 evasive が -5<br>**違反** 苦手 armor が +7 |
| ロケット砲台（device.rocketpod） | 40% | +15 | 351 | 449 | 68% | frame.L +13<br>treads +13<br>armor +10 | stage.desk -6 |  |
| どっかん地雷（device.bigmine） | 45% | +19 | 354 | 414 | 71% | melee +37<br>armor +11<br>frame.L +9 | ranged -12<br>frame.S -9<br>stage.desk -8 | **違反** 得意 frame.S が -9<br>要件にない ranged -12 |
| おとり人形（device.decoy） | 52% | +19 | 374 | 322 | 75% | frame.L +9<br>treads +9<br>ranged +8 | melee -24<br>frame.M -6 | **違反** 苦手 frame.L が +9 |
| ばね床（device.spring） | 27% | +4 | 323 | 449 | 74% | stage.corridor +5 | evasive -12<br>treads -7<br>frame.L -7 | 要件にない evasive -12 |
| ダッシュレッグ（legs.dash）※ | 32% | -5 | 338 | 369 | 76% | ranged +5 | melee -14<br>treads -9<br>frame.L -9 |  |
| のっしり履帯（legs.treads） | 29% | +4 | 312 | 463 | 70% | frame.L +21<br>treads +21<br>armor +16 | frame.M -6<br>guard -5 | 要件にない frame.L +21<br>要件にない treads +21<br>要件にない armor +16 |
| ホバー（legs.hover） | 24% | +2 | 304 | 438 | 76% | ranged +5 | melee -14<br>armor -9<br>treads -5 | **違反** 得意 melee が -14 |
| ブースター（legs.booster） | 47% | +15 | 370 | 323 | 77% | melee +30<br>frame.M +7 | ranged -10<br>treads -9<br>frame.L -9 |  |
| テレポ装置（legs.blink） | 22% | -1 | 299 | 456 | 75% | stage.desk +9 | melee -6 | **違反** 得意 melee が -6 |
| まるシールド（defense.shield）※ | 23% | +4 | 304 | 453 | 76% | melee +13 |  |  |
| はねかえし板（defense.reflector） | 26% | -6 | 317 | 377 | 80% | stage.factory +6 | melee -8 |  |
| 厚手アーマー（defense.armor） | 24% | -2 | 301 | 481 | 73% |  | stage.factory -5<br>melee -5 |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、always>strafe、ewind>jump、chain3>jump、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **50** | 40 | 15 | always>strafe | 400 | 178 | 30.9 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **45** | 38 | 18 | ewind>guard | 400 | 178 | 56.5 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **50** | 43 | 12 | ewind>guard | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **45** | 33 | 18 | ewind>guard | 500 | 67 | 26.9 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **56** | 49 | 18 | ewind>guard | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **43** | 32 | 17 | ewind>guard | 500 | 67 | 21.4 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **30** | 24 | 17 | ejustatk>guard | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **31** | 19 | 17 | ewind>jump | 500 | 67 | 35.5 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **44** | 37 | 20 | ewind>guard | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **19** | 14 | 10 | ewind>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **23** | 20 | 5 | always>retreat | 400 | 178 | 22.4 | 340 | 8 | 10 |
| カーブショット（main.curve） | **58** | 52 | 11 | ewind>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **90** | 81 | 18 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **49** | 35 | 24 | always>strafe | 400 | 178 | 25.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **43** | 36 | 18 | ewind>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **65** | 51 | 25 | ewind>guard | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **37** | 25 | 21 | ewind>guard | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **47** | 37 | 23 | ewind>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **79** | 64 | 33 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **48** | 38 | 18 | always>strafe | 400 | 178 | 32 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **70** | 55 | 26 | ewind>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **82** | 73 | 22 | always>strafe | 400 | 178 | 32.4 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **31** | 24 | 19 | ewind>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **66** | 56 | 19 | ejustatk>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **66** | 59 | 15 | always>strafe | 400 | 178 | 32.6 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **51** | 39 | 23 | always>strafe | 400 | 178 | 25.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **50** | 38 | 24 | ewind>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **59** | 52 | 15 | ewind>guard | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **68** | 65 | 8 | always>strafe | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **43** | 31 | 18 | always>strafe | 400 | 178 | 30.9 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **56** | 45 | 21 | ewind>guard | 500 | 67 | 29 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **60** | 50 | 21 | ewind>guard | 500 | 67 | 29 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **63** | 52 | 21 | ejustatk>guard | 500 | 67 | 29 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **64** | 58 | 14 | always>strafe | 400 | 178 | 30.9 | 300 | 2 | 4 |
| ばね床（device.spring） | **44** | 36 | 19 | ewind>guard | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **50** | 40 | 15 | always>strafe | 400 | 178 | 30.9 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **47** | 37 | 21 | chain3>jump | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **44** | 37 | 17 | ewind>guard | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **64** | 55 | 18 | always>strafe | 400 | 183 | 30.9 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **42** | 33 | 21 | ewind>guard | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **43** | 36 | 18 | ewind>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **47** | 29 | 27 | always>strafe | 400 | 178 | 30.9 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **39** | 28 | 17 | chain3>jump | 500 | 67 | 29 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.78** | 1 | 0.5 | 0.7 | 0.93 |
