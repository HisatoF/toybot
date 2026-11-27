# パーツの根拠（自動対戦、エンジン 0.26.1）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 26% | -4 | 330 | 367 | 78% | frame.S +29<br>evasive +13<br>ranged +5 | treads -20<br>frame.L -20<br>armor -19 | 要件にない frame.S +29<br>要件にない melee -14 |
| ばらまきショット（main.scatter） | 25% | -1 | 319 | 382 | 62% | melee +30<br>evasive +7<br>frame.M +7 | treads -14<br>frame.L -14<br>ranged -10 | **違反** 苦手 evasive が +7 |
| ロングライフル（main.rifle） | 66% | +32 | 410 | 368 | 76% | frame.L +22<br>treads +22<br>armor +14 | evasive -15<br>frame.S -11<br>melee -10 | **違反** 得意 melee が -10 |
| ドカンキャノン（main.cannon） | 39% | +1 | 351 | 436 | 66% | frame.L +36<br>treads +36<br>armor +35 | evasive -21<br>frame.S -20<br>ranged -7 | **違反** 得意 frame.S が -20<br>**違反** 得意 ranged が -7<br>**違反** 苦手 melee が +21 |
| はねかえり弾（main.bounce） | 58% | +24 | 391 | 390 | 78% | evasive +15<br>frame.S +12<br>ranged +9 | melee -26<br>armor -12<br>treads -10 | 要件にない evasive +15<br>要件にない melee -26 |
| 照準レーザー（main.laser） | 44% | +6 | 379 | 433 | 70% | frame.L +44<br>treads +44<br>armor +27 | evasive -26<br>frame.S -21<br>melee -19 | 要件にない frame.S -21 |
| うちあげアーム（main.upper） | 33% | -1 | 300 | 425 | 66% | melee +28<br>stage.desk +28<br>frame.M +15 | treads -21<br>frame.L -21<br>frame.S -17 | 要件にない stage.desk +28<br>要件にない frame.M +15<br>要件にない frame.S -17 |
| ぶんぶんハンマー（main.hammer） | 27% | -11 | 309 | 458 | 85% | melee +27<br>armor +10 | evasive -15<br>ranged -9 | **違反** 得意 ranged が -9<br>要件にない melee +27 |
| ツインガトリング（main.gatling） | 32% | -2 | 351 | 421 | 73% | frame.S +23<br>ranged +6<br>evasive +5 | treads -25<br>frame.L -25<br>armor -19 | **違反** 得意 melee が -17<br>**違反** 苦手 evasive が +5<br>要件にない frame.S +23 |
| ぐりぐりドリル（main.drill） | 12% | -22 | 286 | 461 | 88% | guard +8<br>frame.M +5 | treads -13<br>frame.L -13<br>armor -13 |  |
| ねらい撃ちボウ（main.bow） | 14% | -12 | 296 | 379 | 74% | evasive +11<br>frame.M +8<br>stage.corridor +6 | frame.S -19<br>stage.desk -7<br>stage.open -5 |  |
| カーブショット（main.curve） | 61% | +27 | 392 | 373 | 75% | frame.S +23<br>evasive +22<br>ranged +5 | melee -15<br>frame.M -9<br>armor -7 |  |
| ころころボム（sub.bomb） | 74% | +35 | 436 | 364 | 77% |  | frame.S -5 |  |
| とりもちネット（sub.net） | 20% | -7 | 302 | 373 | 81% |  | treads -5<br>frame.L -5 |  |
| ちびミサイル（sub.missile）※ | 33% | -5 | 347 | 429 | 77% | frame.S +7 | melee -10 |  |
| クラスター弾（sub.cluster） | 31% | -2 | 356 | 427 | 90% | frame.S +9 | melee -8<br>evasive -8 | **違反** 得意 melee が -8<br>**違反** 得意 evasive が -8 |
| 引き寄せワイヤー（sub.wire） | 20% | -18 | 310 | 473 | 73% | frame.L +13<br>treads +13<br>armor +9 | evasive -8<br>melee -6<br>frame.M -5 | **違反** 得意 evasive が -8<br>**違反** 苦手 armor が +9<br>**違反** 苦手 frame.L が +13 |
| 対空バルカン（sub.aa） | 30% | -4 | 334 | 429 | 80% | frame.S +8<br>ranged +6<br>stage.desk +6 | melee -18<br>armor -8<br>treads -5 | 要件にない melee -18 |
| しめのバズーカ（sub.shime） | 64% | +26 | 402 | 385 | 71% | melee +29<br>armor +18<br>frame.L +18 | frame.S -30<br>ranged -10<br>evasive -9 |  |
| 空から落下弾（sub.sky） | 29% | +3 | 330 | 365 | 75% | stage.corridor +10<br>ranged +5 | melee -17<br>frame.S -5 | 要件にない melee -17 |
| ばらまきロケット（sub.rockets） | 55% | +16 | 381 | 414 | 66% | melee +18<br>armor +7<br>stage.corridor +7 | frame.S -8<br>ranged -6 |  |
| ねばねばボム（sub.sticky） | 48% | +22 | 385 | 336 | 82% | evasive +28<br>frame.S +7<br>stage.corridor +5 | armor -16<br>treads -13<br>frame.L -13 | 要件にない evasive +28 |
| ふたまたネット（sub.net2） | 18% | -16 | 299 | 450 | 77% | frame.S +11<br>device +7 | evasive -17<br>melee -11<br>frame.M -7 | **違反** 得意 melee が -11<br>**違反** 得意 evasive が -17 |
| 低空ミサイル（sub.lowmissile） | 56% | +18 | 394 | 400 | 76% | evasive +11<br>frame.S +10 | armor -9<br>treads -8<br>melee -8 | **違反** 苦手 frame.S が +10 |
| スーパーボール（sub.superball） | 33% | +7 | 352 | 351 | 80% | evasive +13<br>frame.S +7 | armor -8<br>treads -6<br>frame.L -6 | 要件にない evasive +13 |
| 入れ替えビーコン（sub.swap） | 27% | +1 | 302 | 358 | 76% | evasive +9<br>melee +7 | frame.S -6 |  |
| ハッキング弾（sub.hack） | 29% | -5 | 330 | 421 | 78% | melee +34<br>armor +12<br>frame.M +5 | ranged -12<br>frame.S -12<br>evasive -12 | **違反** 得意 evasive が -12<br>要件にない armor +12<br>要件にない frame.S -12 |
| ぽこぽこ地雷（device.mine） | 57% | +24 | 402 | 392 | 79% | melee +22<br>stage.factory +5 | frame.S -8<br>ranged -7<br>stage.blocks -5 |  |
| 磁石ブイ（device.magnet） | 67% | +34 | 395 | 268 | 76% | ranged +14<br>guard +9 | melee -41<br>armor -10<br>treads -5 |  |
| チャフ（device.chaff） | 19% | -7 | 278 | 364 | 52% | frame.S +10 | treads -11<br>frame.L -11<br>armor -10 |  |
| ミニタレット（device.turret） | 49% | +11 | 382 | 421 | 71% | stage.blocks +5 | evasive -6 | **違反** 得意 evasive が -6 |
| ロケット砲台（device.rocketpod） | 54% | +15 | 393 | 415 | 69% | armor +10<br>frame.L +9<br>melee +9 | evasive -9 | **違反** 得意 evasive が -9 |
| どっかん地雷（device.bigmine） | 60% | +22 | 395 | 372 | 72% | melee +37<br>armor +10<br>frame.L +9 | ranged -12<br>guard -9<br>frame.S -5 | **違反** 得意 frame.S が -5<br>要件にない ranged -12 |
| おとり人形（device.decoy） | 52% | +25 | 368 | 315 | 77% | evasive +18<br>ranged +9 | melee -26<br>device -7<br>armor -6 | 要件にない evasive +18 |
| ばね床（device.spring） | 39% | +5 | 367 | 420 | 76% | melee +9<br>frame.S +8 | evasive -7 |  |
| ダッシュレッグ（legs.dash）※ | 26% | -8 | 330 | 367 | 78% | frame.S +7<br>evasive +6<br>ranged +6 | melee -18<br>armor -7<br>treads -6 |  |
| のっしり履帯（legs.treads） | 46% | +8 | 367 | 421 | 73% | frame.L +19<br>treads +19<br>armor +12 | frame.M -6<br>evasive -5 | 要件にない frame.L +19<br>要件にない treads +19<br>要件にない armor +12 |
| ホバー（legs.hover） | 35% | +2 | 348 | 416 | 78% | evasive +8<br>ranged +6<br>frame.S +5 | melee -17<br>armor -6 | **違反** 得意 melee が -17 |
| ブースター（legs.booster） | 50% | +23 | 378 | 316 | 79% | melee +36<br>frame.M +11 | frame.S -16<br>ranged -12<br>treads -10 |  |
| テレポ装置（legs.blink） | 34% | +1 | 352 | 428 | 78% |  | evasive -9 |  |
| まるシールド（defense.shield）※ | 33% | -2 | 347 | 429 | 77% |  |  |  |
| はねかえし板（defense.reflector） | 24% | -2 | 303 | 371 | 81% |  | treads -12<br>frame.L -12<br>armor -8 | 要件にない frame.L -12<br>要件にない treads -12 |
| 厚手アーマー（defense.armor） | 44% | +6 | 370 | 434 | 75% | frame.L +13<br>treads +13<br>armor +8 |  | **違反** 苦手 frame.L が +13<br>**違反** 苦手 armor が +8 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、chain3>strafe、chain5>strafe、always>jump、ewind>jump、ejustatk>guard、ejustdodge>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **43** | 33 | 19 | chain5>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **36** | 30 | 10 | always>jump | 400 | 178 | 47.6 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **83** | 72 | 14 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **64** | 46 | 26 | always>jump | 500 | 67 | 28 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **71** | 65 | 11 | always>jump | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **66** | 48 | 24 | always>jump | 500 | 67 | 22.3 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **49** | 33 | 20 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **68** | 36 | 43 | always>jump | 500 | 67 | 37 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **58** | 44 | 26 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **48** | 19 | 37 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **26** | 19 | 12 | always>jump | 400 | 178 | 18.8 | 340 | 8 | 10 |
| カーブショット（main.curve） | **77** | 67 | 18 | always>jump | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **94** | 81 | 20 | always>jump | 500 | 67 | 33 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **34** | 24 | 16 | chain3>strafe | 400 | 178 | 21.3 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **51** | 44 | 18 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **56** | 45 | 24 | always>jump | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **48** | 29 | 27 | always>jump | 500 | 67 | 24.6 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **47** | 38 | 20 | chain5>strafe | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **83** | 71 | 19 | always>jump | 500 | 67 | 23.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **49** | 35 | 21 | chain5>strafe | 400 | 178 | 26.9 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **78** | 63 | 23 | always>jump | 500 | 67 | 35.8 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **73** | 58 | 24 | chain5>strafe | 400 | 178 | 27.3 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **30** | 25 | 11 | chain3>strafe | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **80** | 64 | 23 | always>jump | 500 | 67 | 33.2 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **57** | 43 | 23 | chain3>strafe | 400 | 178 | 27.5 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **38** | 27 | 19 | chain3>strafe | 400 | 178 | 21.4 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **45** | 39 | 14 | chain3>strafe | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **77** | 66 | 21 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **78** | 73 | 8 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **36** | 25 | 16 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **80** | 57 | 32 | always>jump | 500 | 67 | 30.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **87** | 63 | 34 | always>jump | 500 | 67 | 30.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **85** | 63 | 30 | always>jump | 500 | 67 | 30.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **63** | 57 | 11 | chain3>strafe | 400 | 178 | 26 | 300 | 2 | 4 |
| ばね床（device.spring） | **60** | 51 | 22 | ewind>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **43** | 33 | 19 | chain5>strafe | 400 | 178 | 26 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **73** | 52 | 31 | always>jump | 500 | 58 | 30.2 | 260 | 38 | 8 |
| ホバー（legs.hover） | **56** | 46 | 20 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **65** | 55 | 16 | chain5>strafe | 400 | 183 | 26 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **47** | 42 | 13 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **51** | 44 | 18 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **42** | 28 | 21 | chain5>strafe | 400 | 178 | 26 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **71** | 49 | 30 | always>jump | 500 | 67 | 30.2 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.75** | 1 | 0.67 | 0.66 | 0.66 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.74** | 1 | 0.5 | 0.7 | 0.77 |
