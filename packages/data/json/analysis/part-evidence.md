# パーツの根拠（自動対戦、エンジン 0.32.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 33% | -5 | 377 | 368 | 79% | frame.S +27<br>evasive +11<br>ranged +6 | treads -24<br>frame.L -24<br>armor -23 | 要件にない frame.S +27<br>要件にない melee -19 |
| ばらまきショット（main.scatter） | 38% | +4 | 366 | 359 | 60% | melee +51<br>armor +9<br>stage.blocks +9 | ranged -17<br>stage.desk -11<br>guard -10 | **違反** 苦手 armor が +9 |
| ロングライフル（main.rifle） | 48% | +21 | 392 | 417 | 77% | frame.L +28<br>treads +28<br>armor +21 | frame.S -21<br>evasive -16 | 要件にない frame.S -21 |
| ドカンキャノン（main.cannon） | 29% | +6 | 323 | 464 | 67% | frame.L +27<br>treads +27<br>armor +21 | frame.S -15 | **違反** 得意 frame.S が -15<br>**違反** 苦手 melee が +9 |
| はねかえり弾（main.bounce） | 48% | +22 | 383 | 420 | 80% | frame.S +10<br>ranged +9<br>evasive +5 | melee -28<br>armor -9<br>treads -8 | 要件にない melee -28 |
| 照準レーザー（main.laser） | 27% | +3 | 334 | 465 | 70% | frame.L +21<br>treads +21<br>armor +7 | melee -21<br>frame.S -11<br>stage.open -8 |  |
| うちあげアーム（main.upper） | 32% | +6 | 307 | 430 | 64% | melee +25<br>stage.desk +22<br>frame.M +16 | frame.S -19<br>treads -18<br>frame.L -18 | 要件にない stage.desk +22<br>要件にない frame.M +16<br>要件にない stage.factory -12<br>要件にない frame.S -19 |
| ぶんぶんハンマー（main.hammer） | 23% | -1 | 307 | 473 | 86% | melee +16<br>evasive +5 | ranged -6<br>stage.factory -5 | **違反** 得意 ranged が -6<br>**違反** 苦手 evasive が +5<br>要件にない melee +16 |
| ツインガトリング（main.gatling） | 24% | -2 | 339 | 453 | 73% | frame.S +21 | treads -15<br>frame.L -15<br>melee -12 | **違反** 得意 melee が -12<br>要件にない frame.S +21 |
| ぐりぐりドリル（main.drill） | 9% | -17 | 287 | 469 | 88% | guard +6 | frame.S -6<br>stage.open -5 |  |
| ねらい撃ちボウ（main.bow） | 14% | -19 | 319 | 386 | 75% | frame.M +6<br>stage.blocks +6<br>armor +5 | frame.S -17<br>stage.desk -10 |  |
| カーブショット（main.curve） | 54% | +27 | 395 | 416 | 73% | frame.S +32<br>evasive +22<br>ranged +6 | melee -20<br>armor -12<br>treads -10 | **違反** 得意 stage.blocks が -5 |
| ころころボム（sub.bomb） | 65% | +41 | 435 | 408 | 78% | guard +8<br>evasive +6<br>frame.S +6 | melee -15<br>armor -12<br>treads -8 | **違反** 苦手 frame.S が +6<br>要件にない armor -12<br>要件にない melee -15 |
| とりもちネット（sub.net） | 21% | -12 | 345 | 375 | 81% | frame.S +5 | treads -12<br>frame.L -12<br>armor -7 |  |
| ちびミサイル（sub.missile）※ | 26% | -9 | 347 | 455 | 79% | frame.S +6 | evasive -9<br>melee -5 |  |
| クラスター弾（sub.cluster） | 31% | +4 | 368 | 449 | 92% | frame.S +5<br>stage.desk +5 | evasive -9<br>stage.blocks -5 | **違反** 得意 evasive が -9 |
| 引き寄せワイヤー（sub.wire） | 13% | -11 | 297 | 487 | 74% | frame.L +9<br>stage.factory +9<br>treads +9 | stage.corridor -10<br>frame.S -9<br>melee -6 | **違反** 得意 frame.S が -9<br>**違反** 苦手 frame.L が +9 |
| 対空バルカン（sub.aa） | 27% | +1 | 347 | 454 | 81% | frame.S +9 | melee -12<br>stage.blocks -5<br>evasive -5 | 要件にない melee -12 |
| しめのバズーカ（sub.shime） | 62% | +38 | 419 | 412 | 73% | melee +29<br>armor +16<br>frame.L +16 | frame.S -21<br>stage.factory -11<br>ranged -9 |  |
| 空から落下弾（sub.sky） | 38% | +5 | 373 | 365 | 76% | frame.L +17<br>treads +17<br>armor +14 | frame.S -21<br>melee -17<br>evasive -11 | 要件にない armor +14<br>要件にない melee -17 |
| ばらまきロケット（sub.rockets） | 44% | +20 | 382 | 447 | 68% | stage.blocks +8<br>evasive +5<br>guard +5 | stage.desk -7<br>armor -7 | **違反** 苦手 guard が +5 |
| ねばねばボム（sub.sticky） | 70% | +36 | 440 | 320 | 81% | stage.blocks +11<br>evasive +8 | stage.desk -13<br>frame.S -6<br>device -5 | **違反** 得意 frame.S が -6<br>要件にない stage.desk -13 |
| ふたまたネット（sub.net2） | 11% | -15 | 301 | 470 | 77% | frame.L +11<br>treads +11<br>armor +10 | evasive -13<br>guard -7<br>frame.M -6 | **違反** 得意 evasive が -13 |
| 低空ミサイル（sub.lowmissile） | 43% | +20 | 391 | 441 | 77% | evasive +14<br>frame.S +14<br>guard +6 | treads -17<br>frame.L -17<br>armor -17 | **違反** 苦手 frame.S が +14<br>**違反** 苦手 stage.blocks が +5<br>要件にない melee -13<br>要件にない armor -17<br>要件にない frame.L -17<br>要件にない treads -17 |
| スーパーボール（sub.superball） | 49% | +16 | 405 | 342 | 80% | evasive +12<br>stage.open +6<br>frame.M +5 | treads -10<br>frame.L -10<br>armor -9 | 要件にない evasive +12 |
| 入れ替えビーコン（sub.swap） | 22% | -11 | 344 | 376 | 78% | frame.S +7<br>stage.desk +7 | treads -8<br>frame.L -8<br>stage.factory -6 | **違反** 苦手 frame.S が +7 |
| ハッキング弾（sub.hack） | 20% | -6 | 330 | 456 | 79% | melee +29<br>armor +15 | guard -14<br>ranged -9<br>stage.blocks -6 | 要件にない armor +15<br>要件にない guard -14 |
| ぽこぽこ地雷（device.mine） | 48% | +22 | 397 | 422 | 80% | melee +31<br>frame.M +5 | frame.S -12<br>ranged -10 | 要件にない frame.S -12 |
| 磁石ブイ（device.magnet） | 66% | +39 | 391 | 279 | 76% | ranged +14<br>guard +7<br>stage.corridor +6 | melee -41<br>stage.blocks -12<br>armor -10 | **違反** 苦手 evasive が +5<br>要件にない stage.blocks -12 |
| チャフ（device.chaff） | 20% | -13 | 318 | 377 | 53% | frame.S +5 | treads -8<br>frame.L -8<br>armor -5 |  |
| ミニタレット（device.turret） | 35% | +12 | 365 | 461 | 72% | frame.S +7<br>stage.factory +7<br>stage.blocks +6 | stage.corridor -10<br>armor -5 |  |
| ロケット砲台（device.rocketpod） | 40% | +16 | 378 | 456 | 71% | stage.blocks +7<br>frame.L +5<br>treads +5 | stage.desk -7 |  |
| どっかん地雷（device.bigmine） | 46% | +23 | 378 | 418 | 74% | melee +31<br>armor +12<br>frame.L +9 | ranged -10<br>evasive -10<br>frame.S -5 | **違反** 得意 frame.S が -5 |
| おとり人形（device.decoy） | 61% | +27 | 411 | 312 | 78% | evasive +9<br>ranged +8<br>stage.corridor +7 | melee -23 |  |
| ばね床（device.spring） | 29% | +3 | 356 | 453 | 77% |  | evasive -5 |  |
| ダッシュレッグ（legs.dash）※ | 33% | -7 | 377 | 368 | 79% | evasive +9<br>frame.S +7<br>ranged +5 | melee -16<br>armor -10<br>treads -8 |  |
| のっしり履帯（legs.treads） | 29% | +5 | 342 | 466 | 73% | frame.L +7<br>treads +7<br>frame.S +5 | frame.M -5 |  |
| ホバー（legs.hover） | 28% | +2 | 344 | 447 | 79% | evasive +6<br>ranged +6<br>frame.S +5 | melee -18<br>armor -9<br>treads -5 | **違反** 得意 melee が -18 |
| ブースター（legs.booster） | 51% | +18 | 405 | 325 | 78% | melee +34<br>frame.M +9<br>armor +7 | frame.S -16<br>ranged -12<br>evasive -7 |  |
| テレポ装置（legs.blink） | 30% | +4 | 357 | 450 | 79% | frame.L +9<br>treads +9<br>armor +7 | evasive -7 |  |
| まるシールド（defense.shield）※ | 26% | +2 | 347 | 455 | 79% | melee +5 | frame.S -6 |  |
| はねかえし板（defense.reflector） | 28% | -6 | 344 | 373 | 82% |  | treads -7<br>frame.L -7<br>stage.desk -5 |  |
| 厚手アーマー（defense.armor） | 26% | +2 | 346 | 473 | 75% | frame.L +6<br>frame.S +6<br>stage.desk +6 | stage.corridor -5<br>frame.M -5 | **違反** 苦手 frame.L が +6 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、ewall>strafe、chain3>jump、always>jump、ejustatk>guard、ejustguard>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **55** | 43 | 25 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **62** | 48 | 23 | always>jump | 400 | 178 | 59.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **70** | 53 | 25 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **54** | 36 | 27 | always>jump | 500 | 67 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **60** | 55 | 12 | always>strafe | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **50** | 30 | 26 | always>jump | 500 | 67 | 20.5 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **45** | 33 | 18 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **71** | 30 | 53 | always>jump | 500 | 67 | 34 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **48** | 33 | 27 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **46** | 18 | 38 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **29** | 21 | 14 | always>strafe | 400 | 178 | 23.5 | 340 | 8 | 10 |
| カーブショット（main.curve） | **73** | 62 | 20 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **90** | 75 | 25 | always>jump | 500 | 67 | 30.4 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **47** | 28 | 27 | always>strafe | 400 | 178 | 26.7 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **46** | 40 | 18 | chain3>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **59** | 45 | 28 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **45** | 23 | 33 | always>jump | 500 | 67 | 22.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **48** | 38 | 23 | always>jump | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **87** | 72 | 27 | always>jump | 500 | 67 | 21.7 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **55** | 48 | 11 | always>strafe | 400 | 178 | 33.7 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **80** | 57 | 38 | always>jump | 500 | 67 | 32.9 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **81** | 73 | 14 | always>strafe | 400 | 178 | 34.2 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **32** | 21 | 19 | ejustatk>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **82** | 58 | 37 | always>jump | 500 | 67 | 30.6 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **70** | 61 | 15 | always>strafe | 400 | 178 | 34.3 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **45** | 30 | 20 | always>strafe | 400 | 178 | 26.8 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **43** | 32 | 23 | chain3>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **75** | 61 | 29 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **79** | 71 | 14 | chain3>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **44** | 27 | 25 | always>strafe | 400 | 178 | 32.5 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **73** | 49 | 39 | always>jump | 500 | 67 | 27.7 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **77** | 53 | 39 | always>jump | 500 | 67 | 27.7 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **83** | 54 | 43 | always>jump | 500 | 67 | 27.7 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **70** | 65 | 15 | always>strafe | 400 | 178 | 32.5 | 300 | 2 | 4 |
| ばね床（device.spring） | **47** | 39 | 21 | chain3>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **55** | 43 | 25 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **62** | 43 | 30 | always>jump | 500 | 58 | 27.7 | 260 | 38 | 8 |
| ホバー（legs.hover） | **53** | 39 | 26 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **70** | 61 | 17 | always>strafe | 400 | 183 | 32.5 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **53** | 41 | 22 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **46** | 40 | 18 | chain3>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **50** | 34 | 27 | always>strafe | 400 | 178 | 32.5 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **51** | 33 | 25 | always>jump | 500 | 67 | 27.7 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.76** | 1 | 0.67 | 0.66 | 0.69 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.73** | 1 | 0.5 | 0.7 | 0.7 |
