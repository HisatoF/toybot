# パーツの根拠（自動対戦、エンジン 0.37.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 5 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 34% | -4 | 342 | 368 | 77% | frame.S +14<br>evasive +5 | treads -16<br>frame.L -16<br>armor -15 | 要件にない frame.S +14 |
| ばらまきショット（main.scatter） | 29% | -5 | 324 | 364 | 58% | melee +35<br>frame.M +7<br>stage.factory +7 | treads -12<br>ranged -12<br>frame.L -12 |  |
| ロングライフル（main.rifle） | 33% | +15 | 322 | 437 | 76% | frame.L +32<br>treads +32<br>armor +27 | evasive -14<br>stage.desk -12<br>guard -12 | 要件にない guard -12<br>要件にない stage.desk -12 |
| ドカンキャノン（main.cannon） | 23% | +2 | 282 | 466 | 66% | frame.L +28<br>treads +28<br>armor +25 | guard -14<br>frame.M -8<br>stage.desk -6 | **違反** 得意 frame.S が -5<br>**違反** 得意 ranged が -5<br>**違反** 苦手 melee が +14<br>要件にない guard -14 |
| はねかえり弾（main.bounce） | 37% | +20 | 336 | 431 | 76% | evasive +12<br>frame.L +5<br>frame.S +5 | melee -8<br>stage.factory -5<br>stage.desk -5 | **違反** 苦手 frame.L が +5<br>要件にない evasive +12 |
| 照準レーザー（main.laser） | 22% | +1 | 299 | 466 | 68% | frame.L +26<br>treads +26<br>armor +13 | melee -22<br>evasive -13<br>frame.S -11 |  |
| うちあげアーム（main.upper） | 28% | +11 | 289 | 425 | 60% | stage.desk +23<br>guard +18<br>frame.M +17 | treads -33<br>frame.L -33<br>armor -25 | **違反** 苦手 evasive が +8<br>要件にない stage.desk +23<br>要件にない guard +18<br>要件にない frame.M +17 |
| ぶんぶんハンマー（main.hammer） | 15% | -6 | 272 | 473 | 81% | frame.S +5 | treads -8<br>frame.L -8 |  |
| ツインガトリング（main.gatling） | 22% | +4 | 303 | 458 | 73% | frame.S +15 | treads -11<br>frame.L -11<br>armor -7 | **違反** 得意 melee が -6<br>要件にない frame.S +15 |
| ぐりぐりドリル（main.drill） | 16% | -1 | 291 | 457 | 87% | guard +10<br>evasive +9<br>frame.M +5 | frame.S -10<br>melee -7<br>stage.open -6 | **違反** 得意 melee が -7<br>**違反** 得意 device が -6<br>**違反** 苦手 evasive が +9 |
| ねらい撃ちボウ（main.bow） | 13% | -22 | 267 | 388 | 73% | frame.M +9<br>stage.blocks +7<br>guard +6 | treads -12<br>frame.L -12<br>frame.S -9 | 要件にない frame.L -12<br>要件にない treads -12 |
| カーブショット（main.curve） | 40% | +23 | 334 | 417 | 67% | frame.S +17<br>evasive +14<br>stage.open +7 | frame.M -9<br>melee -7<br>device -7 |  |
| ころころボム（sub.bomb） | 73% | +51 | 438 | 376 | 77% | frame.S +9<br>evasive +5 | melee -8<br>armor -5 | **違反** 苦手 frame.S が +9 |
| とりもちネット（sub.net） | 24% | -10 | 334 | 365 | 81% | frame.S +7 | treads -18<br>frame.L -18<br>armor -12 | 要件にない armor -12 |
| ちびミサイル（sub.missile）※ | 18% | -13 | 297 | 461 | 77% | armor +6<br>frame.L +6<br>treads +6 | evasive -5 |  |
| クラスター弾（sub.cluster） | 30% | +13 | 347 | 438 | 91% | frame.S +8<br>melee +8<br>frame.L +7 | frame.M -7<br>evasive -5 | **違反** 得意 evasive が -5 |
| 引き寄せワイヤー（sub.wire） | 14% | -8 | 306 | 479 | 75% | evasive +10<br>frame.L +7<br>treads +7 | melee -8<br>frame.S -5 | **違反** 得意 frame.S が -5<br>**違反** 苦手 frame.L が +7 |
| 対空バルカン（sub.aa） | 18% | +1 | 321 | 450 | 81% | frame.S +9<br>stage.blocks +6 | melee -9<br>stage.corridor -5<br>frame.M -5 |  |
| しめのバズーカ（sub.shime） | 60% | +39 | 396 | 402 | 72% | melee +19<br>frame.L +14<br>treads +14 | frame.S -16<br>evasive -11<br>stage.blocks -6 |  |
| 空から落下弾（sub.sky） | 40% | +6 | 364 | 351 | 75% | frame.M +9<br>guard +7<br>ranged +7 | frame.S -23<br>melee -21<br>evasive -11 | 要件にない melee -21 |
| ばらまきロケット（sub.rockets） | 45% | +24 | 372 | 431 | 65% | melee +19<br>frame.L +13<br>treads +13 | ranged -6<br>frame.S -6<br>evasive -6 | **違反** 得意 evasive が -6<br>要件にない frame.L +13<br>要件にない treads +13 |
| ねばねばボム（sub.sticky） | 69% | +35 | 423 | 316 | 80% | guard +10<br>stage.factory +8<br>frame.M +5 | treads -14<br>frame.L -14<br>armor -12 |  |
| ふたまたネット（sub.net2） | 8% | -10 | 274 | 466 | 77% | armor +10<br>frame.L +10<br>treads +10 | guard -7<br>frame.M -7<br>stage.factory -5 | **違反** 得意 melee が -5 |
| 低空ミサイル（sub.lowmissile） | 49% | +28 | 386 | 427 | 76% | frame.S +12<br>guard +6<br>evasive +5 | melee -15<br>armor -12<br>treads -10 | **違反** 苦手 frame.S が +12<br>要件にない armor -12<br>要件にない melee -15 |
| スーパーボール（sub.superball） | 51% | +17 | 386 | 335 | 79% | guard +7<br>frame.S +5 | treads -14<br>frame.L -14<br>armor -12 | **違反** 得意 melee が -11 |
| 入れ替えビーコン（sub.swap） | 28% | -6 | 334 | 360 | 74% | frame.M +7<br>stage.open +5 | treads -14<br>frame.L -14<br>stage.factory -10 | 要件にない frame.L -14<br>要件にない treads -14 |
| ハッキング弾（sub.hack） | 22% | +5 | 315 | 446 | 81% | melee +35<br>armor +17<br>evasive +8 | frame.S -12<br>ranged -11<br>guard -10 | 要件にない armor +17<br>要件にない frame.S -12 |
| ぽこぽこ地雷（device.mine） | 38% | +21 | 357 | 432 | 80% | melee +26<br>armor +9<br>frame.L +8 | ranged -8<br>guard -6 | **違反** 苦手 frame.L が +8 |
| 磁石ブイ（device.magnet） | 61% | +43 | 371 | 279 | 76% | ranged +15<br>guard +11 | melee -45<br>armor -11<br>treads -9 |  |
| チャフ（device.chaff） | 22% | -12 | 299 | 371 | 48% | frame.M +8<br>guard +5 | treads -18<br>frame.L -18<br>armor -13 | 要件にない armor -13 |
| ミニタレット（device.turret） | 35% | +14 | 339 | 464 | 71% | melee +7 | stage.corridor -5 |  |
| ロケット砲台（device.rocketpod） | 40% | +19 | 353 | 453 | 70% | frame.L +11<br>treads +11<br>armor +9 |  |  |
| どっかん地雷（device.bigmine） | 43% | +22 | 356 | 418 | 73% | melee +32<br>armor +13<br>frame.L +10 | ranged -10<br>guard -8<br>stage.blocks -6 | **違反** 得意 frame.S が -6 |
| おとり人形（device.decoy） | 52% | +18 | 376 | 315 | 76% | ranged +8<br>guard +7<br>frame.S +6 | melee -22<br>armor -13<br>treads -12 | 要件にない armor -13 |
| ばね床（device.spring） | 18% | 0 | 303 | 460 | 76% | melee +6<br>device +5<br>frame.L +5 | evasive -11<br>stage.factory -6 | **違反** 苦手 frame.L が +5 |
| ダッシュレッグ（legs.dash）※ | 34% | -6 | 342 | 368 | 77% | guard +6<br>ranged +6<br>evasive +5 | melee -18<br>armor -12<br>treads -11 | 要件にない armor -12 |
| のっしり履帯（legs.treads） | 26% | +5 | 311 | 468 | 72% | frame.L +16<br>treads +16<br>armor +9 | stage.corridor -8<br>frame.M -5 | 要件にない frame.L +16<br>要件にない treads +16 |
| ホバー（legs.hover） | 23% | +5 | 296 | 443 | 78% | frame.S +6<br>device +5 | melee -8<br>frame.M -5<br>evasive -5 | **違反** 得意 melee が -8 |
| ブースター（legs.booster） | 48% | +14 | 371 | 322 | 77% | melee +27<br>frame.M +11<br>stage.corridor +6 | treads -17<br>frame.L -17<br>frame.S -11 | 要件にない frame.L -17<br>要件にない treads -17 |
| テレポ装置（legs.blink） | 20% | +2 | 297 | 458 | 76% | armor +7<br>frame.L +6<br>treads +6 | stage.factory -6 |  |
| まるシールド（defense.shield）※ | 18% | +6 | 297 | 461 | 77% | melee +12<br>armor +5<br>frame.L +5 | evasive -5 |  |
| はねかえし板（defense.reflector） | 25% | -9 | 322 | 378 | 80% |  | treads -9<br>frame.L -9<br>evasive -5 |  |
| 厚手アーマー（defense.armor） | 19% | -2 | 291 | 484 | 72% | evasive +9 | melee -11 |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>strafe、always>retreat、always>jump、chain3>jump、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **56** | 40 | 28 | always>strafe | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **48** | 40 | 20 | ewind>guard | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **43** | 38 | 12 | always>jump | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **41** | 30 | 18 | always>jump | 500 | 67 | 26.9 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **53** | 45 | 16 | ewind>guard | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **42** | 31 | 19 | ewind>guard | 500 | 67 | 21.4 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **30** | 24 | 14 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **45** | 19 | 32 | always>jump | 500 | 67 | 35.5 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **44** | 35 | 23 | ewind>guard | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **30** | 19 | 21 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **28** | 22 | 14 | always>strafe | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **54** | 49 | 13 | always>strafe | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **88** | 78 | 23 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **54** | 35 | 30 | always>strafe | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **38** | 33 | 19 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **57** | 47 | 27 | ewind>guard | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **33** | 23 | 17 | ewind>guard | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **43** | 36 | 21 | always>strafe | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **79** | 66 | 27 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **58** | 47 | 20 | always>strafe | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **69** | 56 | 25 | ejustatk>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **82** | 71 | 23 | always>strafe | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **24** | 20 | 17 | always>strafe | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **70** | 59 | 21 | ewind>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **71** | 57 | 22 | always>strafe | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **60** | 42 | 30 | always>strafe | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **42** | 34 | 20 | ewind>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **54** | 48 | 15 | always>jump | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **70** | 65 | 9 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **48** | 31 | 25 | always>strafe | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **53** | 44 | 20 | always>jump | 500 | 67 | 29 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **57** | 50 | 19 | always>jump | 500 | 67 | 29 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **60** | 49 | 20 | ejustatk>guard | 500 | 67 | 29 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **69** | 59 | 15 | always>strafe | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **38** | 31 | 24 | always>jump | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **56** | 40 | 28 | always>strafe | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **47** | 37 | 21 | chain3>jump | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **41** | 34 | 21 | ewind>guard | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **73** | 56 | 31 | always>strafe | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **38** | 33 | 19 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **38** | 33 | 19 | always>jump | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **53** | 33 | 30 | always>strafe | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **34** | 25 | 13 | chain3>jump | 500 | 67 | 29 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.75** | 1 | 0.67 | 0.66 | 0.68 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.73** | 1 | 0.5 | 0.7 | 0.72 |
