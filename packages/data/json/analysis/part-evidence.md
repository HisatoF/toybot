# パーツの根拠（自動対戦、エンジン 0.42.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 56 体 × ステージ 6 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 30% | -5 | 333 | 369 | 70% | frame.S +12 | armor -15<br>treads -14<br>frame.L -14 | 要件にない frame.S +12 |
| ばらまきショット（main.scatter） | 28% | -1 | 312 | 370 | 54% | melee +32<br>stage.factory +10<br>armor +5 | ranged -11<br>guard -8<br>frame.S -7 | **違反** 苦手 armor が +5 |
| ロングライフル（main.rifle） | 28% | +11 | 300 | 439 | 69% | armor +34<br>frame.L +32<br>treads +32 | frame.S -15<br>guard -10<br>stage.factory -7 | 要件にない frame.S -15 |
| ドカンキャノン（main.cannon） | 21% | +4 | 273 | 458 | 65% | frame.L +26<br>treads +26<br>armor +19 | frame.M -9<br>evasive -9<br>guard -8 | **違反** 得意 frame.S が -5<br>**違反** 苦手 melee が +7 |
| はねかえり弾（main.bounce） | 32% | +15 | 325 | 433 | 71% | evasive +7<br>stage.town +7<br>frame.S +5 | stage.factory -8<br>stage.desk -7<br>melee -5 |  |
| 照準レーザー（main.laser） | 19% | +2 | 282 | 469 | 65% | frame.L +23<br>treads +23<br>armor +11 | evasive -14<br>melee -9<br>frame.S -7 |  |
| うちあげアーム（main.upper） | 19% | +2 | 269 | 440 | 59% | stage.desk +28<br>evasive +25<br>frame.M +15 | treads -25<br>frame.L -25<br>armor -17 | **違反** 苦手 evasive が +25<br>要件にない stage.desk +28<br>要件にない frame.M +15 |
| ぶんぶんハンマー（main.hammer） | 12% | -5 | 279 | 486 | 80% | stage.desk +6<br>guard +5 | treads -14<br>frame.L -14<br>armor -11 | **違反** 得意 armor が -11 |
| ツインガトリング（main.gatling） | 18% | +1 | 292 | 459 | 65% | frame.S +9<br>stage.open +5 | treads -13<br>frame.L -13<br>armor -9 | **違反** 得意 melee が -5 |
| ぐりぐりドリル（main.drill） | 13% | -4 | 274 | 463 | 86% | evasive +12<br>guard +9<br>frame.M +7 | frame.S -10<br>melee -6<br>device -6 | **違反** 得意 melee が -6<br>**違反** 得意 device が -6<br>**違反** 苦手 evasive が +12 |
| ねらい撃ちボウ（main.bow） | 13% | -17 | 248 | 379 | 67% | stage.factory +6<br>frame.M +5 | frame.S -10<br>melee -7<br>evasive -6 | **違反** 得意 melee が -7 |
| カーブショット（main.curve） | 37% | +20 | 323 | 419 | 62% | frame.S +18<br>evasive +8<br>stage.open +7 | melee -11<br>frame.M -10<br>guard -7 |  |
| まめつぶマシンガン（main.peagun） | 36% | +6 | 345 | 362 | 78% | frame.S +31<br>stage.factory +10 | armor -16<br>treads -13<br>frame.M -13 | **違反** 得意 evasive が -6 |
| くいうちバンカー（main.pile） | 43% | +26 | 391 | 422 | 83% | guard +14<br>frame.M +10<br>armor +7 | frame.S -20<br>stage.open -8<br>device -8 |  |
| ころころボム（sub.bomb） | 74% | +57 | 439 | 380 | 72% | frame.S +10<br>evasive +6<br>stage.town +5 | armor -10<br>treads -8<br>frame.L -8 | **違反** 苦手 frame.S が +10 |
| とりもちネット（sub.net） | 24% | -6 | 335 | 371 | 74% | frame.S +8<br>evasive +6 | treads -15<br>frame.L -15<br>armor -13 | **違反** 得意 melee が -7<br>要件にない armor -13 |
| ちびミサイル（sub.missile）※ | 17% | -16 | 289 | 458 | 69% | armor +8<br>frame.L +7<br>treads +7 | guard -5<br>evasive -5 |  |
| クラスター弾（sub.cluster） | 30% | +14 | 357 | 444 | 84% | armor +8<br>frame.L +7<br>treads +7 |  | **違反** 苦手 armor が +8 |
| 引き寄せワイヤー（sub.wire） | 12% | -5 | 306 | 480 | 71% | evasive +9<br>stage.desk +8 | frame.S -8<br>device -5 | **違反** 得意 frame.S が -8 |
| 対空バルカン（sub.aa） | 23% | +6 | 328 | 452 | 74% | frame.S +8<br>evasive +7<br>stage.town +6 | melee -6 |  |
| しめのバズーカ（sub.shime） | 61% | +43 | 407 | 414 | 65% | melee +24<br>frame.L +11<br>treads +11 | frame.S -14<br>ranged -8 |  |
| 空から落下弾（sub.sky） | 36% | +6 | 362 | 359 | 69% | frame.L +12<br>treads +12<br>armor +10 | melee -18<br>frame.S -10<br>evasive -7 | 要件にない melee -18 |
| ばらまきロケット（sub.rockets） | 50% | +32 | 385 | 433 | 63% | melee +18<br>frame.L +9<br>treads +9 | stage.desk -10<br>frame.S -10<br>evasive -8 | **違反** 得意 evasive が -8 |
| ねばねばボム（sub.sticky） | 65% | +35 | 419 | 329 | 72% | guard +7<br>stage.factory +7<br>ranged +6 | melee -19<br>stage.desk -9<br>armor -9 | 要件にない melee -19 |
| ふたまたネット（sub.net2） | 8% | -9 | 276 | 463 | 71% | armor +6 | stage.factory -6 |  |
| 低空ミサイル（sub.lowmissile） | 52% | +34 | 394 | 441 | 70% | guard +9<br>frame.S +7<br>stage.open +5 | armor -14<br>treads -12<br>frame.L -12 | **違反** 苦手 frame.S が +7<br>要件にない frame.L -12<br>要件にない treads -12<br>要件にない armor -14 |
| スーパーボール（sub.superball） | 47% | +17 | 392 | 348 | 71% | device +5<br>stage.open +5 | melee -8<br>evasive -7<br>stage.town -5 | **違反** 得意 melee が -8 |
| 入れ替えビーコン（sub.swap） | 27% | -3 | 336 | 364 | 67% | stage.desk +6 | treads -8<br>frame.L -8<br>armor -8 |  |
| ハッキング弾（sub.hack） | 14% | -2 | 291 | 454 | 74% | melee +19<br>evasive +13<br>armor +11 | guard -8<br>ranged -7<br>frame.S -7 |  |
| ぽこぽこ地雷（device.mine） | 39% | +22 | 355 | 431 | 72% | melee +25<br>armor +11<br>evasive +6 | ranged -8<br>guard -8<br>stage.desk -6 | **違反** 苦手 frame.L が +5 |
| 磁石ブイ（device.magnet） | 61% | +44 | 378 | 324 | 69% | guard +12<br>ranged +11<br>frame.M +5 | melee -34<br>treads -9<br>frame.L -9 | 要件にない guard +12 |
| チャフ（device.chaff） | 18% | -12 | 285 | 373 | 43% | frame.M +6<br>guard +6 | armor -10<br>treads -9<br>frame.L -9 |  |
| ミニタレット（device.turret） | 16% | -2 | 295 | 479 | 66% |  | evasive -6 | **違反** 得意 evasive が -6 |
| ロケット砲台（device.rocketpod） | 19% | +1 | 311 | 477 | 64% |  |  |  |
| どっかん地雷（device.bigmine） | 38% | +21 | 340 | 437 | 66% | melee +28<br>armor +10<br>frame.L +8 | ranged -9<br>guard -7 |  |
| おとり人形（device.decoy） | 51% | +22 | 379 | 333 | 69% | frame.S +8<br>frame.L +7<br>ranged +7 | melee -20<br>frame.M -7 | **違反** 苦手 frame.L が +7 |
| ばね床（device.spring） | 18% | +1 | 300 | 458 | 68% | melee +8 |  |  |
| ダッシュレッグ（legs.dash）※ | 30% | -6 | 333 | 369 | 70% |  | melee -12<br>armor -9<br>treads -8 |  |
| のっしり履帯（legs.treads） | 22% | +5 | 306 | 474 | 67% | frame.L +12<br>treads +12<br>armor +9 |  | 要件にない frame.L +12<br>要件にない treads +12 |
| ホバー（legs.hover） | 21% | +4 | 293 | 445 | 71% | frame.S +6 | melee -5<br>armor -5 | **違反** 得意 melee が -5 |
| ブースター（legs.booster） | 49% | +19 | 366 | 323 | 70% | melee +21<br>evasive +11<br>frame.M +6 | ranged -7<br>treads -6<br>stage.desk -6 |  |
| テレポ装置（legs.blink） | 20% | +3 | 290 | 457 | 69% | armor +7<br>frame.L +5<br>treads +5 | evasive -5 |  |
| ロケットローラー（legs.roller） | 27% | -3 | 326 | 374 | 71% | stage.factory +5 | melee -10<br>evasive -6 |  |
| まるシールド（defense.shield）※ | 17% | +3 | 289 | 458 | 69% | melee +11 | evasive -6 |  |
| はねかえし板（defense.reflector） | 24% | -6 | 314 | 377 | 74% |  | melee -5 |  |
| 厚手アーマー（defense.armor） | 15% | -2 | 283 | 487 | 67% | evasive +6 |  |  |
| ぶあつい鉄板（defense.plate） | 17% | -1 | 286 | 484 | 67% |  |  |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、chain3>retreat、always>retreat、always>jump、chain3>jump、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **44** | 36 | 18 | chain3>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **44** | 37 | 14 | always>jump | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **38** | 31 | 13 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **39** | 27 | 19 | always>jump | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **45** | 39 | 14 | always>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **32** | 23 | 15 | ewind>guard | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **24** | 18 | 12 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **39** | 16 | 29 | always>jump | 500 | 67 | 35.5 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **39** | 31 | 21 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **25** | 14 | 20 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **21** | 15 | 10 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **47** | 44 | 8 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **46** | 41 | 10 | ewind>guard | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **70** | 45 | 52 | always>jump | 480 | 132 | 31.2 | 50 | 11 | 12 |
| ころころボム（sub.bomb） | **89** | 78 | 18 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **38** | 29 | 14 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **34** | 30 | 15 | ewind>guard | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **51** | 43 | 22 | ewind>guard | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **29** | 21 | 16 | ewind>guard | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **38** | 32 | 18 | ewind>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **79** | 65 | 26 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **44** | 40 | 11 | chain3>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **76** | 60 | 31 | ewind>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **72** | 65 | 13 | chain3>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **20** | 16 | 13 | chain3>jump | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **69** | 59 | 18 | ejustatk>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **64** | 54 | 17 | chain3>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **47** | 34 | 21 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **33** | 25 | 20 | ewind>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **54** | 48 | 13 | ewind>guard | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **67** | 61 | 9 | chain3>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **36** | 24 | 20 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **42** | 28 | 25 | chain3>jump | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **44** | 31 | 26 | chain3>jump | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **56** | 45 | 20 | ewind>guard | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **63** | 57 | 10 | chain3>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **33** | 28 | 16 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **44** | 36 | 18 | chain3>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **45** | 33 | 24 | ewind>guard | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **43** | 35 | 20 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **61** | 55 | 13 | chain3>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **38** | 31 | 19 | chain3>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **42** | 34 | 18 | chain3>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| まるシールド（defense.shield）※ | **34** | 30 | 15 | ewind>guard | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **36** | 28 | 15 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **32** | 19 | 19 | chain3>jump | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **30** | 21 | 13 | chain3>jump | 500 | 60 | 29 | 260 | 24 | 6 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.79** | 1 | 0.67 | 0.66 | 0.83 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.77** | 0.5 | 1 | 0.69 | 0.9 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.75** | 1 | 0.5 | 0.72 | 0.8 |
