# パーツの根拠（自動対戦、エンジン 0.33.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 41% | -5 | 378 | 354 | 78% | frame.S +19<br>evasive +11 | treads -17<br>frame.L -17<br>armor -16 | 要件にない frame.S +19<br>要件にない melee -12 |
| ばらまきショット（main.scatter） | 40% | -2 | 362 | 350 | 62% | melee +49<br>frame.M +8<br>stage.blocks +6 | ranged -16<br>treads -10<br>frame.L -10 | **違反** 苦手 armor が +5 |
| ロングライフル（main.rifle） | 53% | +28 | 396 | 403 | 76% | frame.L +21<br>treads +21<br>armor +14 | evasive -16<br>frame.S -11<br>stage.desk -8 |  |
| ドカンキャノン（main.cannon） | 33% | +11 | 319 | 446 | 70% | frame.L +27<br>treads +27<br>armor +19 | frame.M -8<br>stage.blocks -6<br>guard -6 | **違反** 苦手 melee が +5 |
| はねかえり弾（main.bounce） | 48% | +23 | 374 | 410 | 78% | frame.S +9<br>ranged +7<br>evasive +6 | melee -22<br>armor -11<br>treads -10 | **違反** 苦手 stage.open が +5<br>要件にない melee -22 |
| 照準レーザー（main.laser） | 31% | +9 | 340 | 455 | 71% | frame.L +28<br>treads +28<br>armor +13 | melee -27<br>frame.S -10<br>evasive -9 | **違反** 苦手 stage.open が +7 |
| うちあげアーム（main.upper） | 28% | +3 | 290 | 430 | 65% | stage.desk +21<br>melee +20<br>frame.M +18 | treads -23<br>frame.L -23<br>frame.S -19 | 要件にない stage.desk +21<br>要件にない frame.M +18<br>要件にない frame.S -19 |
| ぶんぶんハンマー（main.hammer） | 14% | -7 | 246 | 478 | 85% | melee +15<br>evasive +7<br>stage.desk +5 | ranged -5 | **違反** 得意 ranged が -5<br>**違反** 苦手 evasive が +7<br>要件にない melee +15 |
| ツインガトリング（main.gatling） | 24% | -1 | 339 | 445 | 74% | frame.S +25<br>ranged +5 | treads -14<br>melee -14<br>frame.L -14 | **違反** 得意 melee が -14<br>要件にない frame.S +25 |
| ぐりぐりドリル（main.drill） | 11% | -15 | 271 | 464 | 88% | frame.M +8<br>guard +7 | treads -11<br>frame.L -11<br>armor -9 |  |
| ねらい撃ちボウ（main.bow） | 23% | -18 | 338 | 368 | 74% | frame.L +17<br>treads +17<br>armor +15 | frame.S -22<br>stage.open -9<br>evasive -8 | 要件にない frame.L +17<br>要件にない treads +17<br>要件にない armor +15 |
| カーブショット（main.curve） | 55% | +29 | 379 | 392 | 70% | frame.S +30<br>evasive +18<br>stage.open +8 | melee -16<br>frame.M -11<br>armor -10 |  |
| ころころボム（sub.bomb） | 69% | +48 | 431 | 386 | 79% | evasive +9<br>frame.S +8<br>stage.desk +7 | stage.factory -6<br>melee -6 | **違反** 苦手 frame.S が +8 |
| とりもちネット（sub.net） | 31% | -10 | 353 | 363 | 81% | melee +13<br>stage.blocks +8<br>device +5 | treads -10<br>frame.L -10<br>stage.factory -9 |  |
| ちびミサイル（sub.missile）※ | 25% | -9 | 339 | 450 | 79% | frame.S +5 | melee -7<br>evasive -7 |  |
| クラスター弾（sub.cluster） | 34% | +9 | 360 | 439 | 91% | frame.S +9<br>stage.corridor +8 | evasive -11<br>stage.blocks -10 | **違反** 得意 evasive が -11 |
| 引き寄せワイヤー（sub.wire） | 8% | -14 | 270 | 486 | 75% | frame.L +9<br>treads +9<br>evasive +7 | melee -11<br>stage.corridor -6 | **違反** 苦手 frame.L が +9 |
| 対空バルカン（sub.aa） | 24% | -1 | 334 | 448 | 81% | frame.S +12<br>ranged +6<br>stage.factory +5 | melee -20<br>armor -11<br>treads -9 | 要件にない frame.S +12<br>要件にない melee -20 |
| しめのバズーカ（sub.shime） | 56% | +35 | 383 | 412 | 73% | melee +28<br>armor +13<br>frame.L +13 | frame.S -20<br>ranged -10<br>stage.factory -6 |  |
| 空から落下弾（sub.sky） | 42% | +1 | 371 | 352 | 75% | frame.L +16<br>treads +16<br>armor +12 | melee -25<br>frame.S -18<br>stage.open -9 | 要件にない armor +12<br>要件にない melee -25 |
| ばらまきロケット（sub.rockets） | 40% | +18 | 357 | 446 | 68% | guard +8 | armor -6 | **違反** 苦手 guard が +8 |
| ねばねばボム（sub.sticky） | 72% | +31 | 435 | 307 | 81% | melee +8<br>stage.factory +8<br>frame.M +7 | treads -11<br>frame.L -11<br>stage.open -6 | **違反** 得意 frame.S が -5 |
| ふたまたネット（sub.net2） | 10% | -16 | 290 | 467 | 77% | frame.S +7<br>frame.L +6<br>treads +6 | evasive -15<br>melee -6<br>guard -6 | **違反** 得意 melee が -6<br>**違反** 得意 evasive が -15 |
| 低空ミサイル（sub.lowmissile） | 43% | +21 | 373 | 439 | 77% | frame.S +14<br>evasive +12<br>ranged +7 | melee -21<br>armor -13<br>treads -11 | **違反** 苦手 frame.S が +14<br>要件にない armor -13<br>要件にない melee -21 |
| スーパーボール（sub.superball） | 55% | +14 | 398 | 327 | 79% | evasive +9 |  |  |
| 入れ替えビーコン（sub.swap） | 33% | -8 | 350 | 350 | 75% | melee +14<br>stage.open +5 | stage.factory -8<br>ranged -5 |  |
| ハッキング弾（sub.hack） | 23% | -3 | 324 | 437 | 80% | melee +30<br>armor +10 | guard -12<br>ranged -10<br>evasive -8 | **違反** 得意 evasive が -8<br>要件にない guard -12 |
| ぽこぽこ地雷（device.mine） | 53% | +27 | 395 | 403 | 80% | melee +34<br>frame.M +6<br>stage.corridor +5 | ranged -12<br>frame.S -8<br>treads -6 | 要件にない ranged -12 |
| 磁石ブイ（device.magnet） | 65% | +40 | 391 | 280 | 76% | ranged +14<br>frame.S +9<br>guard +7 | melee -43<br>armor -16<br>treads -11 |  |
| チャフ（device.chaff） | 31% | -10 | 332 | 359 | 52% | frame.S +9<br>ranged +5 | melee -15<br>treads -9<br>frame.L -9 |  |
| ミニタレット（device.turret） | 31% | +9 | 347 | 460 | 73% | frame.L +7<br>treads +7<br>armor +5 |  | **違反** 苦手 armor が +5 |
| ロケット砲台（device.rocketpod） | 35% | +13 | 359 | 458 | 70% | frame.L +10<br>treads +10<br>armor +8 | stage.corridor -5 |  |
| どっかん地雷（device.bigmine） | 48% | +26 | 364 | 411 | 74% | melee +35<br>armor +10<br>frame.L +7 | ranged -12<br>guard -7<br>frame.S -5 | **違反** 得意 frame.S が -5<br>要件にない ranged -12 |
| おとり人形（device.decoy） | 68% | +27 | 417 | 288 | 77% | frame.L +11<br>treads +11<br>ranged +6 | melee -19<br>frame.S -5 | **違反** 苦手 frame.L が +11 |
| ばね床（device.spring） | 34% | +8 | 354 | 441 | 77% | melee +7<br>stage.corridor +7 | evasive -9<br>treads -6<br>stage.open -6 |  |
| ダッシュレッグ（legs.dash）※ | 41% | -7 | 378 | 354 | 78% | evasive +6<br>frame.S +6<br>ranged +5 | melee -15<br>armor -6<br>treads -5 |  |
| のっしり履帯（legs.treads） | 26% | +4 | 320 | 468 | 74% | frame.L +17<br>treads +17<br>armor +12 | frame.M -7<br>stage.blocks -6 | 要件にない frame.L +17<br>要件にない treads +17<br>要件にない armor +12 |
| ホバー（legs.hover） | 30% | +5 | 337 | 435 | 80% | frame.S +8 | melee -12<br>armor -8<br>stage.desk -6 | **違反** 得意 melee が -12 |
| ブースター（legs.booster） | 60% | +18 | 407 | 298 | 78% | melee +31<br>frame.M +11<br>armor +5 | frame.S -18<br>ranged -10<br>treads -7 |  |
| テレポ装置（legs.blink） | 27% | +1 | 336 | 449 | 78% |  | melee -6 | **違反** 得意 melee が -6 |
| まるシールド（defense.shield）※ | 25% | +3 | 339 | 450 | 79% | melee +8 |  |  |
| はねかえし板（defense.reflector） | 36% | -6 | 349 | 361 | 81% | stage.blocks +7 | treads -9<br>frame.L -9<br>melee -8 |  |
| 厚手アーマー（defense.armor） | 21% | -1 | 320 | 474 | 74% | frame.L +11<br>treads +11<br>stage.desk +5 | stage.blocks -6 | **違反** 苦手 frame.L が +11 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、always>retreat、always>jump、wall>jump、ejustatk>guard、chain3>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **63** | 50 | 29 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **60** | 47 | 23 | always>jump | 400 | 178 | 59.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **75** | 62 | 19 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **51** | 38 | 23 | always>jump | 500 | 67 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **67** | 58 | 21 | always>strafe | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **53** | 38 | 22 | always>jump | 500 | 67 | 20.5 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **45** | 31 | 26 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **48** | 20 | 39 | always>jump | 500 | 67 | 34 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **49** | 37 | 26 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **43** | 16 | 35 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **41** | 33 | 19 | wall>jump | 400 | 178 | 23.5 | 340 | 8 | 10 |
| カーブショット（main.curve） | **72** | 62 | 20 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **86** | 76 | 20 | always>jump | 500 | 67 | 30.4 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **55** | 35 | 42 | always>strafe | 400 | 178 | 26.7 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **48** | 40 | 21 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **56** | 46 | 22 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **29** | 16 | 22 | always>jump | 500 | 67 | 22.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **42** | 35 | 18 | always>jump | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **73** | 60 | 24 | always>jump | 500 | 67 | 21.7 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **64** | 51 | 31 | always>strafe | 400 | 178 | 33.7 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **70** | 49 | 34 | always>jump | 500 | 67 | 32.9 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **89** | 78 | 23 | always>strafe | 400 | 178 | 34.2 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **27** | 19 | 18 | always>jump | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **76** | 53 | 35 | always>jump | 500 | 67 | 30.6 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **71** | 63 | 24 | always>strafe | 400 | 178 | 34.3 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **56** | 41 | 31 | always>strafe | 400 | 178 | 26.8 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **44** | 33 | 24 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **77** | 62 | 26 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **81** | 71 | 19 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **50** | 36 | 32 | always>strafe | 400 | 178 | 32.5 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **64** | 42 | 34 | always>jump | 500 | 67 | 27.7 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **73** | 47 | 38 | always>jump | 500 | 67 | 27.7 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **74** | 52 | 37 | always>jump | 500 | 67 | 27.7 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **78** | 69 | 22 | always>jump | 400 | 178 | 32.5 | 300 | 2 | 4 |
| ばね床（device.spring） | **55** | 43 | 24 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **63** | 50 | 29 | always>strafe | 400 | 178 | 32.5 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **50** | 32 | 27 | always>jump | 500 | 58 | 27.7 | 260 | 38 | 8 |
| ホバー（legs.hover） | **54** | 41 | 26 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **79** | 67 | 24 | always>strafe | 400 | 183 | 32.5 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **49** | 39 | 21 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **48** | 40 | 21 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **56** | 37 | 46 | always>strafe | 400 | 178 | 32.5 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **47** | 27 | 26 | always>jump | 500 | 67 | 27.7 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.78** | 1 | 0.5 | 0.7 | 0.91 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.77** | 1 | 0.67 | 0.66 | 0.74 |
