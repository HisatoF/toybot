# パーツの根拠（自動対戦、エンジン 0.24.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 4 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 27% | -4 | 332 | 368 | 78% | frame.S +29<br>evasive +7<br>ranged +5 | armor -21<br>treads -20<br>frame.L -20 | **違反** 得意 frame.L が -20<br>要件にない frame.S +29<br>要件にない melee -15<br>要件にない armor -21 |
| ばらまきショット（main.scatter） | 26% | -1 | 320 | 385 | 62% | melee +26<br>frame.M +9<br>evasive +6 | treads -17<br>frame.L -17<br>armor -14 | **違反** 得意 armor が -14<br>**違反** 苦手 evasive が +6<br>要件にない frame.L -17<br>要件にない treads -17 |
| ロングライフル（main.rifle） | 69% | +35 | 419 | 369 | 76% | frame.L +20<br>treads +20<br>armor +16 | frame.S -11<br>evasive -9<br>melee -7 | **違反** 得意 melee が -7<br>要件にない frame.L +20<br>要件にない treads +20 |
| ドカンキャノン（main.cannon） | 42% | +4 | 364 | 431 | 67% | frame.L +36<br>treads +36<br>armor +32 | evasive -21<br>guard -10<br>frame.M -10 | **違反** 得意 frame.S が -9<br>**違反** 得意 ranged が -7<br>**違反** 苦手 melee が +21<br>要件にない frame.L +36<br>要件にない treads +36<br>要件にない armor +32 |
| はねかえり弾（main.bounce） | 58% | +24 | 396 | 393 | 77% | evasive +17<br>frame.S +8<br>ranged +7 | melee -21<br>device -7<br>stage.corridor -5 | 要件にない evasive +17<br>要件にない melee -21 |
| 照準レーザー（main.laser） | 41% | +2 | 375 | 437 | 69% | frame.L +48<br>treads +48<br>armor +27 | melee -24<br>evasive -23<br>frame.M -13 | **違反** 得意 stage.blocks が -5<br>**違反** 苦手 armor が +27<br>要件にない frame.L +48<br>要件にない treads +48<br>要件にない device +12<br>要件にない frame.S -12<br>要件にない frame.M -13 |
| うちあげアーム（main.upper） | 27% | -6 | 307 | 448 | 66% | melee +34<br>frame.M +18<br>guard +11 | frame.S -23<br>treads -21<br>frame.L -21 | 要件にない frame.M +18<br>要件にない frame.S -23 |
| ぶんぶんハンマー（main.hammer） | 27% | -11 | 308 | 459 | 85% | melee +23<br>frame.S +8<br>armor +7 | evasive -21<br>ranged -8<br>guard -6 | **違反** 得意 ranged が -8<br>要件にない melee +23 |
| ツインガトリング（main.gatling） | 34% | 0 | 357 | 425 | 74% | frame.S +21<br>evasive +10<br>ranged +6 | treads -29<br>frame.L -29<br>armor -20 | **違反** 得意 melee が -19<br>**違反** 苦手 evasive が +10<br>要件にない frame.S +21<br>要件にない frame.L -29<br>要件にない treads -29 |
| ぐりぐりドリル（main.drill） | 12% | -22 | 288 | 464 | 88% | guard +9<br>evasive +8<br>frame.M +7 | treads -15<br>frame.L -15<br>armor -13 | **違反** 苦手 evasive が +8 |
| ねらい撃ちボウ（main.bow） | 15% | -12 | 296 | 380 | 73% | frame.M +11<br>guard +8<br>evasive +7 | frame.S -23<br>stage.open -5<br>melee -5 | **違反** 得意 melee が -5 |
| カーブショット（main.curve） | 62% | +29 | 393 | 375 | 74% | evasive +25<br>frame.S +19<br>stage.open +5 | melee -12<br>frame.M -8<br>guard -7 |  |
| ころころボム（sub.bomb） | 73% | +35 | 440 | 369 | 78% | melee +9 |  |  |
| とりもちネット（sub.net） | 18% | -9 | 305 | 378 | 81% |  | treads -8<br>frame.L -8<br>armor -6 |  |
| ちびミサイル（sub.missile）※ | 34% | -5 | 353 | 430 | 79% | frame.S +8 | melee -10<br>evasive -8 |  |
| クラスター弾（sub.cluster） | 33% | -1 | 358 | 432 | 91% | frame.S +6<br>stage.blocks +6 | treads -7<br>frame.L -7<br>melee -6 | **違反** 得意 melee が -6<br>**違反** 得意 evasive が -6 |
| 引き寄せワイヤー（sub.wire） | 21% | -17 | 314 | 476 | 74% | frame.L +13<br>treads +13<br>frame.S +9 | evasive -10<br>frame.M -9<br>melee -7 | **違反** 得意 evasive が -10<br>**違反** 苦手 armor が +7<br>**違反** 苦手 frame.L が +13 |
| 対空バルカン（sub.aa） | 29% | -5 | 337 | 432 | 80% | frame.S +8<br>ranged +7<br>guard +6 | melee -21<br>treads -12<br>frame.L -12 | 要件にない frame.L -12<br>要件にない treads -12<br>要件にない melee -21 |
| しめのバズーカ（sub.shime） | 68% | +30 | 412 | 382 | 71% | melee +29<br>frame.L +23<br>treads +23 | frame.S -24<br>ranged -10<br>evasive -8 |  |
| 空から落下弾（sub.sky） | 27% | -1 | 330 | 369 | 75% | stage.corridor +10<br>frame.L +5<br>ranged +5 | melee -17<br>frame.S -10<br>stage.open -6 | 要件にない melee -17 |
| ばらまきロケット（sub.rockets） | 55% | +17 | 387 | 417 | 66% | melee +17 | stage.blocks -6<br>ranged -6 |  |
| ねばねばボム（sub.sticky） | 48% | +21 | 391 | 343 | 81% | evasive +29<br>guard +8<br>frame.M +5 | armor -19<br>treads -16<br>frame.L -16 | 要件にない evasive +29<br>要件にない melee -13 |
| ふたまたネット（sub.net2） | 18% | -16 | 300 | 452 | 77% | frame.S +7<br>device +5 | evasive -12<br>melee -9 | **違反** 得意 melee が -9<br>**違反** 得意 evasive が -12 |
| 低空ミサイル（sub.lowmissile） | 58% | +19 | 400 | 399 | 76% | frame.S +13<br>device +5 | armor -6<br>frame.M -5 | **違反** 苦手 frame.S が +13 |
| 入れ替えビーコン（sub.swap） | 25% | -3 | 307 | 362 | 76% | evasive +6<br>frame.M +5 | frame.S -8<br>stage.corridor -5 |  |
| ハッキング弾（sub.hack） | 29% | -4 | 328 | 416 | 78% | melee +37<br>armor +16<br>frame.M +7 | frame.S -16<br>ranged -13<br>guard -9 | **違反** 得意 evasive が -7<br>要件にない armor +16<br>要件にない frame.S -16 |
| ぽこぽこ地雷（device.mine） | 57% | +23 | 410 | 391 | 79% | melee +24<br>armor +7<br>stage.blocks +7 | frame.S -14<br>ranged -8<br>stage.open -5 | **違反** 苦手 armor が +7<br>**違反** 苦手 frame.L が +5<br>要件にない frame.S -14 |
| 磁石ブイ（device.magnet） | 67% | +33 | 397 | 271 | 76% | ranged +12<br>guard +9<br>frame.M +6 | melee -37<br>frame.S -9<br>armor -7 | **違反** 得意 frame.S が -9 |
| チャフ（device.chaff） | 22% | -5 | 286 | 366 | 53% | frame.S +11<br>ranged +5 | melee -16<br>treads -15<br>frame.L -15 | 要件にない armor -15 |
| ミニタレット（device.turret） | 49% | +10 | 383 | 422 | 71% | melee +12<br>frame.S +7<br>stage.factory +5 | evasive -9 | **違反** 得意 evasive が -9<br>要件にない melee +12 |
| ロケット砲台（device.rocketpod） | 55% | +17 | 394 | 418 | 68% | frame.L +10<br>melee +10<br>treads +10 | guard -5<br>frame.M -5 |  |
| どっかん地雷（device.bigmine） | 59% | +21 | 389 | 372 | 72% | melee +38<br>frame.L +13<br>treads +13 | ranged -13<br>guard -12 | 要件にない frame.L +13<br>要件にない treads +13<br>要件にない armor +12<br>要件にない ranged -13 |
| おとり人形（device.decoy） | 51% | +23 | 368 | 320 | 77% | evasive +13<br>ranged +9<br>stage.open +6 | melee -28<br>armor -8<br>device -6 | 要件にない evasive +13 |
| ばね床（device.spring） | 38% | +4 | 371 | 426 | 77% |  | treads -6<br>frame.L -6 |  |
| ダッシュレッグ（legs.dash）※ | 27% | -8 | 332 | 368 | 78% | frame.S +7<br>ranged +6<br>stage.corridor +5 | melee -19<br>armor -9<br>treads -6 |  |
| のっしり履帯（legs.treads） | 48% | +9 | 365 | 424 | 73% | frame.L +21<br>treads +21<br>armor +12 | frame.M -12<br>guard -9<br>stage.blocks -5 | 要件にない frame.L +21<br>要件にない treads +21<br>要件にない armor +12<br>要件にない frame.M -12 |
| ホバー（legs.hover） | 34% | 0 | 355 | 428 | 79% | evasive +6<br>frame.S +5<br>stage.blocks +5 | melee -13 | **違反** 得意 melee が -13 |
| ブースター（legs.booster） | 50% | +22 | 381 | 310 | 80% | melee +33<br>frame.M +12<br>guard +5 | frame.S -18<br>ranged -11<br>treads -9 |  |
| テレポ装置（legs.blink） | 35% | +1 | 358 | 432 | 77% |  | evasive -7<br>treads -6<br>frame.L -6 |  |
| まるシールド（defense.shield）※ | 34% | -1 | 353 | 430 | 79% |  | evasive -5 |  |
| はねかえし板（defense.reflector） | 24% | -3 | 307 | 374 | 81% | frame.M +5 | treads -12<br>frame.L -12<br>armor -7 | 要件にない frame.L -12<br>要件にない treads -12 |
| 厚手アーマー（defense.armor） | 42% | +4 | 374 | 434 | 75% | frame.L +14<br>treads +14<br>armor +7 | frame.M -5 | **違反** 苦手 frame.L が +14<br>**違反** 苦手 armor が +7 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、chain3>strafe、chain5>strafe、always>jump、ejustatk>jump、ejustatk>guard、far>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **48** | 33 | 24 | chain3>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **33** | 28 | 9 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **86** | 71 | 22 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **65** | 50 | 26 | always>jump | 500 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **73** | 67 | 16 | chain3>strafe | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **66** | 49 | 24 | always>jump | 500 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **40** | 29 | 14 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **69** | 39 | 39 | always>jump | 500 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **59** | 44 | 29 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **44** | 18 | 35 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **24** | 16 | 13 | chain3>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **76** | 68 | 13 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **93** | 80 | 18 | always>jump | 500 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **36** | 24 | 19 | chain3>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **55** | 45 | 23 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **57** | 46 | 24 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **47** | 30 | 25 | always>jump | 500 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **47** | 39 | 20 | chain3>strafe | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **81** | 71 | 18 | always>jump | 500 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **50** | 38 | 22 | chain3>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **72** | 61 | 22 | always>jump | 500 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **71** | 57 | 22 | chain3>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **30** | 24 | 13 | chain3>strafe | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **80** | 65 | 22 | always>jump | 500 | 67 | 33.2 | 260 | 42 | 2 |
| 入れ替えビーコン（sub.swap） | **40** | 29 | 16 | chain3>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **46** | 38 | 16 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **77** | 66 | 23 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **82** | 73 | 15 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **32** | 24 | 14 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **76** | 57 | 30 | always>jump | 500 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **82** | 62 | 30 | always>jump | 500 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **83** | 66 | 28 | always>jump | 500 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **63** | 55 | 13 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **55** | 46 | 24 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **48** | 33 | 24 | chain3>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **72** | 52 | 31 | always>jump | 500 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **56** | 46 | 20 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **68** | 56 | 21 | chain3>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **48** | 43 | 14 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **55** | 45 | 23 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **46** | 28 | 26 | chain3>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **73** | 48 | 34 | always>jump | 500 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.74** | 1 | 0.5 | 0.7 | 0.74 |
