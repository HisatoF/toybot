# パーツの根拠（自動対戦、エンジン 0.41.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 56 体 × ステージ 6 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 31% | -6 | 332 | 372 | 72% | frame.S +13 | armor -16<br>treads -15<br>frame.L -15 | 要件にない frame.S +13 |
| ばらまきショット（main.scatter） | 29% | -2 | 323 | 370 | 57% | melee +33<br>stage.factory +9 | ranged -11<br>guard -10<br>treads -8 |  |
| ロングライフル（main.rifle） | 29% | +11 | 314 | 445 | 71% | frame.L +38<br>treads +38<br>armor +33 | frame.S -12<br>guard -11<br>frame.M -9 | **違反** 苦手 stage.corridor が +6<br>要件にない frame.S -12 |
| ドカンキャノン（main.cannon） | 22% | +4 | 280 | 473 | 65% | frame.L +32<br>treads +32<br>armor +26 | guard -12<br>frame.M -11<br>evasive -10 | **違反** 得意 frame.S が -6<br>**違反** 苦手 melee が +8<br>要件にない guard -12 |
| はねかえり弾（main.bounce） | 33% | +15 | 327 | 440 | 72% | evasive +11<br>frame.L +8<br>treads +8 | stage.desk -8<br>melee -6 | **違反** 苦手 armor が +7<br>**違反** 苦手 frame.L が +8<br>**違反** 苦手 stage.open が +5 |
| 照準レーザー（main.laser） | 21% | +2 | 298 | 471 | 65% | frame.L +25<br>treads +25<br>armor +12 | melee -15<br>evasive -13<br>frame.S -12 | 要件にない frame.S -12 |
| うちあげアーム（main.upper） | 26% | +8 | 283 | 431 | 59% | stage.desk +28<br>frame.M +20<br>guard +18 | treads -31<br>frame.L -31<br>armor -23 | **違反** 苦手 evasive が +15<br>要件にない stage.desk +28<br>要件にない frame.M +20<br>要件にない guard +18<br>要件にない frame.S -12 |
| ぶんぶんハンマー（main.hammer） | 14% | -4 | 279 | 480 | 81% | frame.S +9<br>melee +7<br>stage.town +5 | treads -16<br>frame.L -16<br>armor -12 | **違反** 得意 armor が -12 |
| ツインガトリング（main.gatling） | 21% | +3 | 298 | 464 | 68% | frame.S +12<br>stage.corridor +5 | treads -10<br>frame.L -10<br>melee -9 | **違反** 得意 melee が -9<br>要件にない frame.S +12 |
| ぐりぐりドリル（main.drill） | 17% | -1 | 285 | 459 | 86% | guard +12<br>evasive +11<br>stage.corridor +7 | melee -9<br>frame.S -8<br>armor -7 | **違反** 得意 melee が -9<br>**違反** 得意 device が -6<br>**違反** 苦手 evasive が +11<br>要件にない guard +12 |
| ねらい撃ちボウ（main.bow） | 13% | -18 | 256 | 392 | 69% | device +6<br>frame.M +5 | evasive -10<br>frame.S -7 |  |
| カーブショット（main.curve） | 42% | +24 | 328 | 422 | 65% | evasive +20<br>frame.S +17 | melee -11<br>frame.M -9<br>guard -5 |  |
| まめつぶマシンガン（main.peagun） | 36% | +5 | 341 | 364 | 79% | frame.S +29<br>stage.factory +7 | armor -14<br>treads -13<br>frame.L -13 |  |
| くいうちバンカー（main.pile） | 45% | +27 | 387 | 419 | 83% | guard +14<br>frame.M +11<br>melee +7 | frame.S -20<br>device -10<br>stage.open -5 |  |
| ころころボム（sub.bomb） | 75% | +57 | 442 | 374 | 74% | frame.S +11<br>stage.factory +6<br>stage.town +6 | armor -11<br>stage.desk -10<br>treads -6 | **違反** 苦手 frame.S が +11 |
| とりもちネット（sub.net） | 24% | -6 | 332 | 370 | 74% | stage.desk +10<br>evasive +8<br>frame.S +7 | treads -16<br>frame.L -16<br>armor -12 | 要件にない armor -12 |
| ちびミサイル（sub.missile）※ | 18% | -16 | 292 | 465 | 71% | armor +7<br>frame.L +7<br>treads +7 | guard -5<br>frame.M -5 |  |
| クラスター弾（sub.cluster） | 30% | +12 | 349 | 445 | 86% | armor +9<br>frame.L +9<br>treads +9 | stage.open -6 | **違反** 苦手 armor が +9 |
| 引き寄せワイヤー（sub.wire） | 15% | -3 | 305 | 479 | 71% | evasive +7<br>guard +5<br>stage.open +5 | frame.S -7 | **違反** 得意 frame.S が -7 |
| 対空バルカン（sub.aa） | 20% | +2 | 320 | 452 | 75% | evasive +12<br>frame.S +6 | melee -9 | 要件にない evasive +12 |
| しめのバズーカ（sub.shime） | 60% | +42 | 403 | 406 | 66% | melee +25<br>armor +12<br>frame.L +12 | frame.S -16<br>evasive -14<br>ranged -8 | 要件にない evasive -14 |
| 空から落下弾（sub.sky） | 43% | +12 | 366 | 349 | 70% | ranged +7<br>armor +6<br>frame.L +6 | melee -22<br>frame.S -15<br>evasive -12 | 要件にない melee -22 |
| ばらまきロケット（sub.rockets） | 48% | +30 | 380 | 431 | 63% | melee +19<br>frame.L +10<br>treads +10 | stage.desk -9<br>frame.S -7<br>evasive -7 | **違反** 得意 evasive が -7 |
| ねばねばボム（sub.sticky） | 63% | +32 | 417 | 323 | 75% | guard +6<br>ranged +6<br>evasive +5 | melee -19<br>armor -10<br>treads -7 | 要件にない melee -19 |
| ふたまたネット（sub.net2） | 8% | -10 | 274 | 471 | 73% | armor +8<br>frame.L +7<br>treads +7 |  |  |
| 低空ミサイル（sub.lowmissile） | 53% | +35 | 392 | 431 | 70% | frame.S +12<br>guard +7<br>stage.town +5 | armor -16<br>treads -14<br>frame.L -14 | **違反** 苦手 frame.S が +12<br>要件にない frame.L -14<br>要件にない treads -14<br>要件にない armor -16 |
| スーパーボール（sub.superball） | 48% | +17 | 388 | 340 | 72% | stage.factory +8<br>stage.desk +6 | melee -9<br>stage.corridor -8<br>stage.blocks -6 | **違反** 得意 melee が -9 |
| 入れ替えビーコン（sub.swap） | 27% | -4 | 328 | 364 | 68% | stage.desk +8 | treads -9<br>stage.town -9<br>frame.L -9 |  |
| ハッキング弾（sub.hack） | 21% | +3 | 312 | 452 | 76% | melee +29<br>armor +14<br>stage.corridor +10 | ranged -10<br>guard -9<br>frame.S -8 | 要件にない armor +14 |
| ぽこぽこ地雷（device.mine） | 37% | +19 | 360 | 437 | 74% | melee +19<br>evasive +9<br>armor +6 | ranged -7 |  |
| 磁石ブイ（device.magnet） | 60% | +42 | 368 | 295 | 73% | guard +13<br>ranged +11<br>evasive +7 | melee -35<br>frame.S -9<br>treads -5 | **違反** 得意 frame.S が -9<br>**違反** 苦手 evasive が +7<br>要件にない guard +13 |
| チャフ（device.chaff） | 21% | -10 | 292 | 376 | 44% | stage.desk +9<br>frame.M +7<br>guard +5 | treads -18<br>frame.L -18<br>armor -14 | 要件にない armor -14 |
| ミニタレット（device.turret） | 37% | +19 | 348 | 462 | 68% | frame.L +7<br>stage.factory +7<br>treads +7 | evasive -7<br>stage.open -5<br>stage.corridor -5 | **違反** 得意 evasive が -7<br>**違反** 得意 stage.open が -5<br>**違反** 苦手 armor が +6 |
| ロケット砲台（device.rocketpod） | 37% | +19 | 358 | 461 | 67% | frame.L +7<br>treads +7<br>stage.factory +6 | evasive -6<br>frame.M -5 | **違反** 得意 evasive が -6 |
| どっかん地雷（device.bigmine） | 47% | +28 | 367 | 418 | 69% | melee +30<br>armor +7<br>stage.open +6 | ranged -10<br>guard -5<br>evasive -5 |  |
| おとり人形（device.decoy） | 52% | +22 | 368 | 322 | 71% | frame.S +8<br>ranged +6<br>stage.desk +6 | melee -20<br>stage.town -6 |  |
| ばね床（device.spring） | 19% | +1 | 302 | 465 | 71% |  |  |  |
| ダッシュレッグ（legs.dash）※ | 31% | -5 | 332 | 372 | 72% | evasive +5 | melee -13<br>armor -9<br>treads -7 |  |
| のっしり履帯（legs.treads） | 24% | +6 | 313 | 476 | 68% | frame.L +16<br>treads +16<br>armor +10 | frame.M -5 | 要件にない frame.L +16<br>要件にない treads +16 |
| ホバー（legs.hover） | 22% | +3 | 294 | 451 | 73% | frame.L +5<br>treads +5 | melee -9 | **違反** 得意 melee が -9 |
| ブースター（legs.booster） | 50% | +19 | 375 | 325 | 72% | melee +26<br>frame.M +7 | treads -10<br>frame.L -10<br>ranged -9 |  |
| テレポ装置（legs.blink） | 20% | +2 | 294 | 464 | 71% | armor +7<br>frame.L +5<br>treads +5 |  |  |
| ロケットローラー（legs.roller） | 28% | -3 | 328 | 377 | 73% |  | melee -8<br>armor -8<br>stage.town -7 |  |
| まるシールド（defense.shield）※ | 18% | +2 | 292 | 465 | 71% | melee +12 | evasive -6<br>frame.S -5 |  |
| はねかえし板（defense.reflector） | 26% | -5 | 316 | 381 | 75% |  | treads -5<br>frame.L -5 |  |
| 厚手アーマー（defense.armor） | 17% | -2 | 291 | 492 | 68% |  | melee -6 |  |
| ぶあつい鉄板（defense.plate） | 21% | +2 | 296 | 485 | 69% |  |  |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、chain3>retreat、always>jump、chain3>jump、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **43** | 37 | 15 | chain3>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **44** | 37 | 16 | always>jump | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **38** | 33 | 12 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **40** | 31 | 15 | always>jump | 500 | 67 | 26.9 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **47** | 40 | 14 | ewind>guard | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **43** | 31 | 19 | always>jump | 500 | 67 | 21.4 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **26** | 22 | 11 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **44** | 18 | 33 | always>jump | 500 | 67 | 35.5 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **41** | 33 | 20 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **26** | 15 | 19 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **24** | 17 | 11 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **50** | 46 | 10 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **50** | 41 | 14 | ewind>guard | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **72** | 45 | 53 | always>jump | 480 | 132 | 31.2 | 50 | 11 | 12 |
| ころころボム（sub.bomb） | **88** | 78 | 19 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **40** | 31 | 16 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **36** | 30 | 18 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **50** | 42 | 21 | ejustatk>guard | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **30** | 22 | 17 | ewind>guard | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **37** | 32 | 18 | ejustatk>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **76** | 65 | 22 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **48** | 45 | 7 | chain3>jump | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **72** | 58 | 25 | ewind>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **71** | 65 | 14 | chain3>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **22** | 17 | 14 | ewind>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **70** | 58 | 19 | ejustatk>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **63** | 54 | 17 | chain3>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **50** | 36 | 24 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **39** | 31 | 19 | chain3>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **55** | 47 | 17 | ewind>guard | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **64** | 61 | 6 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **40** | 28 | 22 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **52** | 44 | 18 | ejustatk>guard | 500 | 67 | 29 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **56** | 48 | 18 | ejustatk>guard | 500 | 67 | 29 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **66** | 54 | 21 | ewind>guard | 500 | 67 | 29 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **61** | 58 | 6 | chain3>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **35** | 29 | 18 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **43** | 37 | 15 | chain3>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **45** | 35 | 21 | ewind>guard | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **41** | 34 | 19 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **65** | 56 | 16 | chain3>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **38** | 31 | 19 | ewind>guard | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **43** | 37 | 15 | chain3>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| まるシールド（defense.shield）※ | **36** | 30 | 18 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **38** | 29 | 16 | chain3>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **32** | 21 | 17 | chain3>jump | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **30** | 23 | 11 | always>jump | 500 | 60 | 29 | 260 | 24 | 6 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.78** | 0.5 | 1 | 0.69 | 0.91 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.76** | 1 | 0.5 | 0.72 | 0.81 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.74** | 1 | 0.67 | 0.66 | 0.62 |
| ダッシュレッグ（legs.dash） | ロケットローラー（legs.roller） | **0.72** | 0.67 | 1 | 0.41 | 0.82 |
