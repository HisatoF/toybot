# パーツの根拠（自動対戦、エンジン 0.34.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 38% | -4 | 366 | 358 | 78% | frame.S +23<br>evasive +8 | treads -20<br>frame.L -20<br>armor -19 | 要件にない frame.S +23 |
| ばらまきショット（main.scatter） | 35% | -3 | 350 | 359 | 61% | melee +44<br>stage.factory +12<br>frame.M +7 | ranged -14<br>treads -9<br>frame.S -9 | 要件にない stage.factory +12 |
| ロングライフル（main.rifle） | 55% | +27 | 399 | 400 | 76% | frame.L +22<br>treads +22<br>armor +16 | evasive -14<br>frame.S -9<br>stage.desk -5 |  |
| ドカンキャノン（main.cannon） | 33% | +8 | 323 | 444 | 68% | frame.L +28<br>treads +28<br>armor +23 | frame.S -8<br>frame.M -7<br>stage.blocks -5 | **違反** 得意 frame.S が -8<br>**違反** 苦手 melee が +7 |
| はねかえり弾（main.bounce） | 49% | +22 | 375 | 408 | 77% | frame.S +14<br>evasive +10<br>ranged +8 | melee -24<br>treads -12<br>frame.L -12 | **違反** 苦手 stage.open が +5<br>要件にない melee -24 |
| 照準レーザー（main.laser） | 31% | +6 | 337 | 455 | 70% | frame.L +29<br>treads +29<br>armor +14 | melee -28<br>frame.S -14<br>evasive -9 | 要件にない frame.S -14 |
| うちあげアーム（main.upper） | 27% | -1 | 295 | 431 | 65% | melee +24<br>stage.desk +24<br>frame.M +17 | treads -20<br>frame.L -20<br>frame.S -19 | 要件にない stage.desk +24<br>要件にない frame.M +17<br>要件にない guard +13<br>要件にない frame.S -19 |
| ぶんぶんハンマー（main.hammer） | 19% | -6 | 279 | 473 | 85% | melee +16 | ranged -5 | **違反** 得意 ranged が -5<br>要件にない melee +16 |
| ツインガトリング（main.gatling） | 26% | -2 | 342 | 443 | 74% | frame.S +23 | treads -12<br>frame.L -12<br>evasive -11 | **違反** 得意 melee が -10<br>要件にない frame.S +23 |
| ぐりぐりドリル（main.drill） | 9% | -19 | 272 | 465 | 88% | frame.M +8<br>guard +6<br>evasive +5 | frame.S -11<br>treads -9<br>frame.L -9 | **違反** 苦手 evasive が +5 |
| ねらい撃ちボウ（main.bow） | 20% | -18 | 325 | 373 | 74% | stage.blocks +16<br>device +6<br>frame.L +6 | frame.S -17<br>stage.open -10<br>melee -10 | **違反** 得意 melee が -10<br>要件にない stage.blocks +16 |
| カーブショット（main.curve） | 54% | +27 | 377 | 391 | 69% | frame.S +28<br>evasive +20<br>stage.open +11 | melee -15<br>frame.M -11<br>armor -8 |  |
| ころころボム（sub.bomb） | 71% | +46 | 436 | 380 | 78% | evasive +10<br>frame.S +7 | stage.factory -7<br>melee -6 | **違反** 苦手 frame.S が +7 |
| とりもちネット（sub.net） | 26% | -12 | 342 | 367 | 81% | device +6<br>melee +6 | treads -8<br>frame.L -8<br>evasive -6 |  |
| ちびミサイル（sub.missile）※ | 28% | -7 | 341 | 447 | 79% | frame.S +6 | evasive -9<br>stage.factory -5 |  |
| クラスター弾（sub.cluster） | 33% | +5 | 358 | 437 | 91% | stage.corridor +8<br>stage.desk +5 | stage.blocks -11<br>evasive -10<br>treads -6 | **違反** 得意 evasive が -10 |
| 引き寄せワイヤー（sub.wire） | 10% | -15 | 282 | 482 | 74% | frame.L +12<br>treads +12<br>armor +6 | melee -7<br>frame.S -5 | **違反** 得意 frame.S が -5<br>**違反** 苦手 armor が +6<br>**違反** 苦手 frame.L が +12 |
| 対空バルカン（sub.aa） | 24% | -3 | 333 | 446 | 80% | frame.S +9<br>ranged +5 | melee -16<br>armor -11<br>treads -10 | 要件にない melee -16 |
| しめのバズーカ（sub.shime） | 57% | +33 | 392 | 408 | 72% | melee +23<br>armor +12<br>frame.L +11 | frame.S -17<br>ranged -8<br>stage.factory -7 |  |
| 空から落下弾（sub.sky） | 35% | -3 | 362 | 359 | 76% | frame.L +15<br>treads +15<br>stage.factory +14 | melee -23<br>frame.S -18<br>stage.open -11 | 要件にない stage.factory +14<br>要件にない armor +12<br>要件にない melee -23 |
| ばらまきロケット（sub.rockets） | 40% | +15 | 360 | 442 | 66% | guard +8<br>stage.factory +7<br>evasive +6 | stage.desk -5 | **違反** 苦手 guard が +8 |
| ねばねばボム（sub.sticky） | 69% | +30 | 425 | 313 | 81% | evasive +18<br>stage.factory +11<br>stage.blocks +6 | treads -12<br>frame.L -12<br>armor -12 | 要件にない evasive +18 |
| ふたまたネット（sub.net2） | 11% | -16 | 292 | 463 | 77% | frame.L +7<br>treads +7<br>device +6 | evasive -16<br>guard -6<br>frame.M -6 | **違反** 得意 evasive が -16 |
| 低空ミサイル（sub.lowmissile） | 44% | +19 | 376 | 433 | 76% | evasive +9<br>frame.S +9<br>guard +7 | melee -18<br>armor -11<br>treads -9 | **違反** 苦手 frame.S が +9<br>要件にない melee -18 |
| スーパーボール（sub.superball） | 47% | +9 | 388 | 336 | 78% | evasive +8 | armor -7<br>treads -5<br>frame.L -5 |  |
| 入れ替えビーコン（sub.swap） | 30% | -8 | 336 | 355 | 75% | melee +12<br>stage.blocks +5 | guard -5 |  |
| ハッキング弾（sub.hack） | 26% | -1 | 328 | 433 | 80% | melee +37<br>armor +15 | guard -16<br>ranged -13<br>evasive -8 | **違反** 得意 evasive が -8<br>要件にない armor +15<br>要件にない guard -16 |
| ぽこぽこ地雷（device.mine） | 53% | +26 | 397 | 401 | 80% | melee +38<br>stage.corridor +10<br>frame.M +6 | ranged -13<br>frame.S -10<br>stage.factory -9 | 要件にない ranged -13 |
| 磁石ブイ（device.magnet） | 64% | +37 | 392 | 280 | 76% | ranged +13<br>guard +8<br>stage.corridor +7 | melee -40<br>armor -14<br>treads -10 |  |
| チャフ（device.chaff） | 29% | -9 | 321 | 362 | 52% | frame.S +13<br>stage.blocks +7<br>ranged +5 | melee -15<br>treads -11<br>frame.L -11 | 要件にない frame.S +13 |
| ミニタレット（device.turret） | 35% | +11 | 354 | 452 | 72% | frame.L +7<br>stage.factory +7<br>treads +7 | stage.corridor -7<br>frame.M -5 | **違反** 苦手 armor が +5 |
| ロケット砲台（device.rocketpod） | 38% | +13 | 371 | 450 | 70% | frame.L +11<br>treads +11<br>armor +7 |  |  |
| どっかん地雷（device.bigmine） | 49% | +24 | 373 | 408 | 73% | melee +35<br>armor +10<br>stage.open +8 | ranged -12<br>frame.S -8<br>guard -5 | **違反** 得意 frame.S が -8<br>要件にない ranged -12 |
| おとり人形（device.decoy） | 65% | +27 | 410 | 298 | 77% | ranged +8<br>frame.L +7<br>stage.blocks +7 | melee -24<br>stage.corridor -6<br>stage.open -5 | **違反** 苦手 frame.L が +7 |
| ばね床（device.spring） | 34% | +6 | 358 | 438 | 76% | melee +11<br>stage.corridor +10 | evasive -9<br>stage.factory -7 |  |
| ダッシュレッグ（legs.dash）※ | 38% | -6 | 366 | 358 | 78% |  | melee -12<br>treads -6<br>frame.L -6 |  |
| のっしり履帯（legs.treads） | 29% | +5 | 329 | 457 | 73% | frame.L +18<br>treads +18<br>armor +13 | frame.M -8<br>evasive -6<br>guard -5 | 要件にない frame.L +18<br>要件にない treads +18<br>要件にない armor +13 |
| ホバー（legs.hover） | 30% | +3 | 339 | 433 | 80% | frame.S +6<br>evasive +5 | melee -13<br>armor -9<br>stage.factory -6 | **違反** 得意 melee が -13 |
| ブースター（legs.booster） | 56% | +18 | 398 | 304 | 78% | melee +32<br>frame.M +9<br>stage.factory +7 | frame.S -12<br>ranged -11<br>treads -8 |  |
| テレポ装置（legs.blink） | 27% | -1 | 335 | 448 | 78% |  | melee -8 | **違反** 得意 melee が -8 |
| まるシールド（defense.shield）※ | 28% | +3 | 341 | 447 | 79% | melee +10 |  |  |
| はねかえし板（defense.reflector） | 32% | -6 | 337 | 363 | 81% | stage.blocks +6<br>stage.factory +5 | treads -9<br>melee -9<br>frame.L -9 |  |
| 厚手アーマー（defense.armor） | 24% | 0 | 331 | 467 | 74% | frame.L +11<br>treads +11<br>armor +5 | stage.blocks -5 | **違反** 苦手 frame.L が +11<br>**違反** 苦手 armor が +5 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、always>retreat、wall>jump、always>jump、ejustatk>guard、ejustdodge>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **55** | 46 | 20 | always>strafe | 400 | 178 | 30.9 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **56** | 42 | 25 | always>jump | 400 | 178 | 56.5 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **75** | 62 | 21 | wall>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **53** | 39 | 22 | always>jump | 500 | 67 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **69** | 58 | 21 | always>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **57** | 38 | 27 | always>jump | 500 | 67 | 20.5 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **49** | 33 | 27 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **55** | 26 | 39 | always>jump | 500 | 67 | 34 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **50** | 38 | 27 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **42** | 16 | 35 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **34** | 28 | 13 | wall>jump | 400 | 178 | 22.4 | 340 | 8 | 10 |
| カーブショット（main.curve） | **73** | 62 | 17 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **90** | 79 | 21 | always>jump | 500 | 67 | 30.4 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **49** | 33 | 25 | always>strafe | 400 | 178 | 25.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **48** | 41 | 18 | wall>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **56** | 46 | 21 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **35** | 18 | 26 | always>jump | 500 | 67 | 22.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **43** | 35 | 19 | always>jump | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **79** | 62 | 30 | always>jump | 500 | 67 | 21.7 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **58** | 48 | 19 | always>strafe | 400 | 178 | 32 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **72** | 49 | 34 | always>jump | 500 | 67 | 32.9 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **84** | 72 | 23 | wall>jump | 400 | 178 | 32.4 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **27** | 20 | 17 | ejustatk>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **76** | 54 | 32 | always>jump | 500 | 67 | 30.6 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **67** | 59 | 14 | always>strafe | 400 | 178 | 32.6 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **51** | 37 | 22 | always>strafe | 400 | 178 | 25.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **45** | 34 | 19 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **75** | 61 | 26 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **81** | 72 | 13 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **47** | 35 | 19 | always>strafe | 400 | 178 | 30.9 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **70** | 45 | 36 | always>jump | 500 | 67 | 27.7 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **78** | 50 | 39 | always>jump | 500 | 67 | 27.7 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **74** | 53 | 34 | always>jump | 500 | 67 | 27.7 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **75** | 67 | 13 | always>jump | 400 | 178 | 30.9 | 300 | 2 | 4 |
| ばね床（device.spring） | **57** | 44 | 24 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **55** | 46 | 20 | always>strafe | 400 | 178 | 30.9 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **59** | 38 | 32 | always>jump | 500 | 58 | 27.7 | 260 | 38 | 8 |
| ホバー（legs.hover） | **56** | 41 | 27 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **74** | 65 | 19 | always>strafe | 400 | 183 | 30.9 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **49** | 37 | 24 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **48** | 41 | 18 | wall>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **54** | 36 | 24 | always>strafe | 400 | 178 | 30.9 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **49** | 31 | 24 | always>jump | 500 | 67 | 27.7 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.79** | 1 | 0.67 | 0.66 | 0.84 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.78** | 1 | 0.5 | 0.7 | 0.92 |
