# パーツの根拠（自動対戦、エンジン 0.31.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 19% | -2 | 315 | 382 | 79% | frame.S +33<br>evasive +17<br>ranged +6 | treads -24<br>frame.L -24<br>armor -23 | 要件にない frame.S +33<br>要件にない melee -17 |
| ばらまきショット（main.scatter） | 20% | +1 | 316 | 387 | 60% | melee +27<br>evasive +8<br>frame.M +7 | treads -10<br>frame.L -10<br>ranged -9 | **違反** 苦手 evasive が +8 |
| ロングライフル（main.rifle） | 55% | +24 | 402 | 407 | 76% | frame.L +27<br>treads +27<br>armor +20 | evasive -22<br>frame.S -9<br>stage.corridor -6 |  |
| ドカンキャノン（main.cannon） | 39% | +1 | 352 | 446 | 65% | frame.L +34<br>treads +34<br>armor +30 | frame.S -21<br>evasive -10<br>ranged -5 | **違反** 得意 frame.S が -21<br>**違反** 得意 ranged が -5<br>**違反** 苦手 melee が +15 |
| はねかえり弾（main.bounce） | 51% | +20 | 385 | 407 | 79% | evasive +15<br>frame.S +13<br>ranged +9 | melee -27<br>treads -11<br>frame.L -11 | **違反** 苦手 stage.open が +7<br>要件にない evasive +15<br>要件にない melee -27 |
| 照準レーザー（main.laser） | 35% | -3 | 367 | 450 | 69% | frame.L +32<br>treads +32<br>armor +18 | evasive -24<br>frame.S -19<br>melee -18 | 要件にない frame.S -19 |
| うちあげアーム（main.upper） | 36% | +4 | 318 | 423 | 64% | melee +29<br>stage.desk +22<br>frame.M +14 | frame.S -21<br>treads -11<br>frame.L -11 | 要件にない stage.desk +22<br>要件にない frame.M +14<br>要件にない frame.S -21 |
| ぶんぶんハンマー（main.hammer） | 31% | -7 | 331 | 456 | 84% | melee +18<br>stage.corridor +5 | treads -7<br>frame.L -7<br>evasive -7 | **違反** 得意 ranged が -6<br>要件にない melee +18 |
| ツインガトリング（main.gatling） | 28% | -3 | 346 | 442 | 72% | frame.S +24 | treads -16<br>frame.L -16<br>armor -11 | **違反** 得意 melee が -8<br>要件にない frame.S +24 |
| ぐりぐりドリル（main.drill） | 11% | -20 | 294 | 464 | 87% | guard +6 | frame.S -9 |  |
| ねらい撃ちボウ（main.bow） | 4% | -15 | 262 | 398 | 74% | evasive +16<br>frame.M +9<br>guard +5 | frame.S -12<br>treads -9<br>frame.L -9 | 要件にない evasive +16 |
| カーブショット（main.curve） | 54% | +23 | 391 | 397 | 73% | evasive +25<br>frame.S +25<br>stage.open +7 | melee -16<br>frame.M -9<br>armor -8 |  |
| ころころボム（sub.bomb） | 74% | +36 | 445 | 367 | 78% | guard +8<br>frame.M +7 | frame.S -13 |  |
| とりもちネット（sub.net） | 15% | -4 | 280 | 387 | 80% |  |  |  |
| ちびミサイル（sub.missile）※ | 31% | -8 | 349 | 442 | 77% | frame.S +9 | melee -6 |  |
| クラスター弾（sub.cluster） | 36% | +5 | 370 | 431 | 91% | frame.S +8 |  |  |
| 引き寄せワイヤー（sub.wire） | 30% | -8 | 326 | 464 | 73% | guard +6 | melee -6<br>frame.S -6<br>device -6 | **違反** 得意 frame.S が -6 |
| 対空バルカン（sub.aa） | 33% | +2 | 347 | 434 | 81% | frame.S +10 | melee -12<br>stage.blocks -6<br>frame.M -5 | 要件にない melee -12 |
| しめのバズーカ（sub.shime） | 71% | +33 | 426 | 382 | 71% | melee +27<br>armor +15<br>frame.L +15 | frame.S -27<br>ranged -9 |  |
| 空から落下弾（sub.sky） | 22% | +3 | 323 | 383 | 76% | frame.L +12<br>treads +12<br>armor +8 | frame.S -16<br>melee -9<br>stage.desk -7 |  |
| ばらまきロケット（sub.rockets） | 58% | +20 | 402 | 413 | 68% | melee +11<br>evasive +7<br>frame.M +5 | frame.S -7<br>treads -5<br>frame.L -5 | **違反** 苦手 guard が +5 |
| ねばねばボム（sub.sticky） | 41% | +22 | 392 | 356 | 82% | frame.S +13<br>stage.blocks +12<br>ranged +6 | melee -17<br>armor -13<br>stage.corridor -10 | 要件にない stage.blocks +12<br>要件にない melee -17 |
| ふたまたネット（sub.net2） | 19% | -12 | 306 | 453 | 76% | frame.S +14<br>frame.L +11<br>treads +11 | evasive -17<br>frame.M -11<br>guard -8 | **違反** 得意 evasive が -17<br>要件にない frame.S +14 |
| 低空ミサイル（sub.lowmissile） | 57% | +19 | 406 | 402 | 76% | evasive +15<br>guard +8<br>stage.open +7 | treads -17<br>frame.L -17<br>armor -16 | 要件にない armor -16<br>要件にない frame.L -17<br>要件にない treads -17 |
| スーパーボール（sub.superball） | 26% | +7 | 343 | 365 | 79% | frame.S +13<br>evasive +6 | armor -8<br>treads -7<br>melee -7 | **違反** 得意 melee が -7 |
| 入れ替えビーコン（sub.swap） | 14% | -5 | 282 | 385 | 77% |  | stage.blocks -7 |  |
| ハッキング弾（sub.hack） | 26% | -5 | 336 | 443 | 78% | melee +28<br>armor +15<br>frame.L +5 | guard -12<br>evasive -10<br>ranged -9 | **違反** 得意 evasive が -10<br>要件にない armor +15<br>要件にない guard -12 |
| ぽこぽこ地雷（device.mine） | 54% | +23 | 400 | 410 | 79% | melee +26 | stage.open -9<br>ranged -9<br>frame.S -9 |  |
| 磁石ブイ（device.magnet） | 65% | +34 | 389 | 270 | 76% | ranged +12<br>guard +10<br>frame.M +6 | melee -37<br>frame.S -9<br>stage.blocks -8 | **違反** 得意 frame.S が -9 |
| チャフ（device.chaff） | 14% | -5 | 260 | 382 | 52% |  |  |  |
| ミニタレット（device.turret） | 48% | +10 | 385 | 428 | 71% | stage.blocks +8 | stage.corridor -8 |  |
| ロケット砲台（device.rocketpod） | 56% | +17 | 400 | 421 | 70% | armor +8<br>melee +7<br>frame.L +5 |  |  |
| どっかん地雷（device.bigmine） | 59% | +20 | 399 | 384 | 73% | melee +38<br>armor +10<br>frame.L +8 | ranged -13<br>guard -8<br>frame.S -5 | **違反** 得意 frame.S が -5<br>要件にない ranged -13 |
| おとり人形（device.decoy） | 42% | +23 | 361 | 343 | 77% | frame.S +10<br>ranged +10<br>stage.open +6 | melee -29<br>armor -8<br>device -5 |  |
| ばね床（device.spring） | 34% | +2 | 361 | 439 | 76% | frame.S +7 | evasive -5 |  |
| ダッシュレッグ（legs.dash）※ | 19% | -6 | 315 | 382 | 79% | evasive +8<br>frame.S +8<br>ranged +5 | melee -14<br>armor -10<br>treads -9 |  |
| のっしり履帯（legs.treads） | 43% | +5 | 364 | 437 | 72% | frame.L +11<br>treads +11<br>armor +6 |  |  |
| ホバー（legs.hover） | 33% | +2 | 346 | 433 | 79% | frame.S +5<br>ranged +5 | melee -15<br>armor -9<br>treads -5 | **違反** 得意 melee が -15 |
| ブースター（legs.booster） | 34% | +15 | 357 | 356 | 78% | melee +29<br>frame.M +7<br>armor +6 | frame.S -14<br>ranged -9<br>evasive -6 |  |
| テレポ装置（legs.blink） | 34% | +3 | 358 | 437 | 77% | armor +5<br>frame.L +5<br>treads +5 | evasive -8<br>stage.open -7 |  |
| まるシールド（defense.shield）※ | 31% | +1 | 349 | 442 | 77% |  |  |  |
| はねかえし板（defense.reflector） | 18% | -1 | 287 | 382 | 82% |  |  |  |
| 厚手アーマー（defense.armor） | 38% | -1 | 369 | 449 | 75% | frame.L +6<br>treads +6 |  | **違反** 苦手 frame.L が +6 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、ewall>strafe、chain3>strafe、ewind>jump、chain3>jump、ejustatk>guard、ejustguard>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **34** | 24 | 16 | chain3>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **32** | 28 | 7 | ewind>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **59** | 54 | 9 | ewind>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **51** | 41 | 16 | ewind>jump | 500 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **63** | 58 | 12 | ewind>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **46** | 38 | 13 | ewind>jump | 500 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **42** | 35 | 11 | ewind>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **57** | 36 | 27 | ewind>jump | 500 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **43** | 36 | 15 | chain3>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **29** | 17 | 19 | chain3>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **7** | 5 | 4 | ewall>strafe | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **64** | 59 | 13 | ewind>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **93** | 82 | 17 | chain3>jump | 500 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **23** | 17 | 10 | chain3>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **49** | 43 | 16 | ewind>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **54** | 45 | 19 | ejustatk>guard | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **51** | 37 | 22 | chain3>jump | 500 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **50** | 41 | 20 | ejustatk>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **85** | 77 | 15 | ewind>jump | 500 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **41** | 31 | 16 | chain3>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **78** | 65 | 21 | chain3>jump | 500 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **63** | 50 | 21 | chain3>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **38** | 26 | 19 | ejustatk>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **82** | 66 | 25 | chain3>jump | 500 | 67 | 33.2 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **46** | 36 | 18 | chain3>strafe | 400 | 178 | 27.5 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **25** | 18 | 9 | chain3>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **49** | 37 | 22 | ejustatk>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **74** | 61 | 24 | chain3>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **77** | 69 | 12 | chain3>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **20** | 18 | 5 | ewall>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **76** | 59 | 29 | chain3>jump | 500 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **83** | 64 | 30 | chain3>jump | 500 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **73** | 62 | 18 | chain3>jump | 500 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **54** | 47 | 16 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **52** | 43 | 20 | chain3>strafe | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **34** | 24 | 16 | chain3>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **68** | 50 | 29 | chain3>jump | 500 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **49** | 41 | 18 | chain3>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **41** | 38 | 7 | chain3>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **49** | 42 | 16 | chain3>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **49** | 43 | 16 | ewind>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **31** | 22 | 14 | chain3>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **60** | 44 | 22 | chain3>jump | 500 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.75** | 1 | 0.5 | 0.7 | 0.8 |
