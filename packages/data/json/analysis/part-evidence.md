# パーツの根拠（自動対戦、エンジン 0.43.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 56 体 × ステージ 6 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 41% | -2 | 364 | 368 | 69% | frame.S +10 | armor -12<br>treads -10<br>frame.L -10 |  |
| ばらまきショット（main.scatter） | 38% | -3 | 351 | 365 | 53% | melee +34<br>stage.factory +19<br>evasive +8 | guard -12<br>ranged -11<br>stage.corridor -7 | **違反** 苦手 evasive が +8<br>要件にない stage.factory +19<br>要件にない guard -12 |
| ロングライフル（main.rifle） | 28% | +6 | 303 | 441 | 67% | armor +35<br>frame.L +33<br>treads +33 | frame.S -16<br>guard -10<br>evasive -6 | 要件にない frame.S -16 |
| ドカンキャノン（main.cannon） | 18% | -1 | 268 | 474 | 62% | frame.L +23<br>treads +23<br>armor +17 | evasive -13<br>guard -7<br>frame.S -7 | **違反** 得意 frame.S が -7<br>**違反** 苦手 melee が +12 |
| はねかえり弾（main.bounce） | 36% | +15 | 353 | 442 | 70% | stage.blocks +9<br>evasive +5<br>stage.corridor +5 | melee -12<br>stage.factory -11<br>stage.desk -8 | 要件にない melee -12 |
| 照準レーザー（main.laser） | 16% | -3 | 274 | 474 | 63% | frame.L +20<br>treads +20<br>device +11 | evasive -13<br>melee -10<br>frame.S -6 |  |
| うちあげアーム（main.upper） | 21% | 0 | 284 | 435 | 60% | evasive +20<br>stage.desk +18<br>frame.M +15 | treads -18<br>frame.L -18<br>frame.S -12 | **違反** 苦手 evasive が +20<br>要件にない stage.desk +18<br>要件にない frame.M +15<br>要件にない guard +13<br>要件にない frame.S -12 |
| ぶんぶんハンマー（main.hammer） | 12% | -7 | 275 | 495 | 79% | device +5<br>melee +5 | treads -11<br>frame.L -11<br>armor -7 | **違反** 得意 armor が -7 |
| ツインガトリング（main.gatling） | 22% | 0 | 311 | 462 | 66% | frame.S +8<br>stage.open +6<br>stage.town +5 | treads -14<br>frame.L -14<br>armor -10 | **違反** 得意 melee が -6 |
| ぐりぐりドリル（main.drill） | 16% | -5 | 288 | 462 | 84% | frame.L +9<br>treads +9<br>evasive +6 | frame.S -11<br>stage.factory -6<br>device -5 | **違反** 得意 device が -5<br>**違反** 苦手 evasive が +6<br>**違反** 苦手 frame.L が +9 |
| ねらい撃ちボウ（main.bow） | 15% | -25 | 267 | 380 | 66% | stage.factory +10<br>frame.M +6 | stage.open -8<br>treads -7<br>frame.L -7 |  |
| カーブショット（main.curve） | 42% | +21 | 356 | 430 | 67% | frame.S +17<br>evasive +10<br>stage.corridor +6 | melee -13<br>frame.M -7<br>treads -6 |  |
| まめつぶマシンガン（main.peagun） | 48% | +8 | 379 | 356 | 77% | frame.S +34 | armor -17<br>treads -14<br>frame.L -14 |  |
| くいうちバンカー（main.pile） | 44% | +23 | 395 | 427 | 80% | guard +12<br>frame.M +9<br>armor +5 | frame.S -16<br>device -7<br>stage.desk -5 |  |
| ころころボム（sub.bomb） | 74% | +55 | 445 | 389 | 70% | stage.town +7<br>stage.blocks +6<br>stage.factory +6 | stage.desk -11<br>stage.open -5 |  |
| とりもちネット（sub.net） | 41% | 0 | 373 | 363 | 73% | frame.S +7<br>stage.desk +7 | treads -17<br>frame.L -17<br>armor -14 | 要件にない armor -14 |
| ちびミサイル（sub.missile）※ | 21% | -16 | 313 | 457 | 69% | armor +12<br>frame.L +12<br>treads +12 | guard -8<br>frame.M -7<br>evasive -7 | 要件にない armor +12<br>要件にない frame.L +12<br>要件にない treads +12 |
| クラスター弾（sub.cluster） | 37% | +16 | 379 | 445 | 84% | frame.L +8<br>treads +8<br>armor +6 | stage.desk -6 | **違反** 苦手 armor が +6 |
| 引き寄せワイヤー（sub.wire） | 13% | -6 | 315 | 484 | 70% | evasive +9<br>stage.open +5 |  |  |
| 対空バルカン（sub.aa） | 29% | +7 | 351 | 452 | 72% | frame.S +5 | melee -9<br>treads -6<br>frame.L -6 |  |
| しめのバズーカ（sub.shime） | 58% | +40 | 408 | 415 | 65% | melee +24<br>frame.L +16<br>treads +16 | frame.S -18<br>ranged -8<br>stage.desk -6 |  |
| 空から落下弾（sub.sky） | 45% | +4 | 380 | 359 | 68% | stage.corridor +8<br>frame.L +5<br>stage.desk +5 | melee -12<br>frame.S -10<br>stage.blocks -8 | 要件にない melee -12 |
| ばらまきロケット（sub.rockets） | 53% | +34 | 401 | 435 | 63% | melee +17<br>frame.L +16<br>treads +16 | frame.S -9<br>evasive -8<br>stage.desk -6 | **違反** 得意 evasive が -8<br>要件にない frame.L +16<br>要件にない treads +16<br>要件にない armor +13 |
| ねばねばボム（sub.sticky） | 72% | +31 | 441 | 323 | 71% | stage.factory +11<br>guard +9<br>ranged +7 | melee -21<br>treads -14<br>frame.L -14 | 要件にない stage.open -13<br>要件にない melee -21 |
| ふたまたネット（sub.net2） | 13% | -8 | 302 | 463 | 69% | frame.S +7<br>stage.open +6 | stage.factory -6<br>melee -6<br>guard -6 | **違反** 得意 melee が -6 |
| 低空ミサイル（sub.lowmissile） | 50% | +31 | 401 | 444 | 69% | guard +6 | melee -8<br>stage.desk -5<br>armor -5 |  |
| スーパーボール（sub.superball） | 63% | +22 | 417 | 341 | 70% | frame.S +9<br>stage.desk +6 | armor -10<br>treads -9<br>frame.L -9 | **違反** 得意 melee が -6 |
| 入れ替えビーコン（sub.swap） | 34% | -7 | 359 | 367 | 66% | frame.S +9<br>stage.desk +7<br>melee +6 | treads -19<br>frame.L -19<br>armor -14 | **違反** 苦手 frame.S が +9<br>要件にない armor -14<br>要件にない frame.L -19<br>要件にない treads -19 |
| ハッキング弾（sub.hack） | 19% | -2 | 316 | 456 | 72% | melee +17<br>evasive +10<br>armor +8 | stage.factory -11<br>guard -7<br>frame.S -7 |  |
| ぽこぽこ地雷（device.mine） | 44% | +22 | 378 | 430 | 71% | melee +20<br>armor +13<br>frame.L +8 | ranged -7<br>stage.desk -6<br>guard -6 | **違反** 苦手 frame.L が +8<br>要件にない armor +13 |
| 磁石ブイ（device.magnet） | 61% | +40 | 386 | 319 | 69% | ranged +13<br>guard +12 | melee -40<br>armor -9<br>treads -7 | 要件にない guard +12 |
| チャフ（device.chaff） | 30% | -11 | 322 | 370 | 48% | stage.desk +7 | treads -11<br>frame.L -11<br>armor -10 |  |
| ミニタレット（device.turret） | 15% | -4 | 296 | 482 | 64% |  | evasive -6<br>stage.open -5 | **違反** 得意 evasive が -6<br>**違反** 得意 stage.open が -5 |
| ロケット砲台（device.rocketpod） | 18% | -1 | 312 | 482 | 63% |  |  |  |
| どっかん地雷（device.bigmine） | 35% | +16 | 342 | 449 | 65% | melee +29<br>armor +11<br>frame.L +10 | ranged -10<br>guard -7<br>frame.S -5 | **違反** 得意 frame.S が -5 |
| おとり人形（device.decoy） | 59% | +19 | 398 | 329 | 69% | frame.S +10 | melee -14<br>armor -9<br>treads -6 |  |
| ばね床（device.spring） | 23% | +2 | 324 | 457 | 68% | armor +5<br>frame.L +5<br>treads +5 | stage.factory -5<br>frame.S -5 | **違反** 苦手 frame.L が +5 |
| ダッシュレッグ（legs.dash）※ | 41% | -7 | 364 | 368 | 69% |  | melee -9<br>armor -7<br>treads -6 |  |
| のっしり履帯（legs.treads） | 22% | +4 | 310 | 476 | 65% | frame.L +14<br>treads +14<br>melee +10 | evasive -6<br>frame.S -5 | 要件にない frame.L +14<br>要件にない treads +14 |
| ホバー（legs.hover） | 28% | +7 | 315 | 437 | 71% | stage.open +5 | melee -10 | **違反** 得意 melee が -10 |
| ブースター（legs.booster） | 62% | +21 | 395 | 306 | 69% | melee +19<br>evasive +13<br>frame.M +9 | treads -17<br>frame.L -17<br>armor -7 | **違反** 得意 armor が -7<br>要件にない evasive +13<br>要件にない frame.L -17<br>要件にない treads -17 |
| テレポ装置（legs.blink） | 23% | +2 | 312 | 458 | 68% | armor +10<br>frame.L +8<br>treads +8 |  |  |
| ロケットローラー（legs.roller） | 41% | 0 | 366 | 363 | 71% | frame.S +6 | melee -9 |  |
| まるシールド（defense.shield）※ | 21% | +4 | 313 | 457 | 69% | melee +9<br>armor +6<br>frame.L +5 | evasive -7 |  |
| はねかえし板（defense.reflector） | 34% | -7 | 344 | 375 | 73% | stage.corridor +7 |  |  |
| 厚手アーマー（defense.armor） | 14% | -4 | 288 | 491 | 65% | evasive +6 | melee -5 |  |
| ぶあつい鉄板（defense.plate） | 16% | -2 | 292 | 488 | 65% |  |  |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、hp50>retreat、chain3>jump、always>jump、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **64** | 44 | 29 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **65** | 45 | 30 | always>retreat | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **39** | 33 | 14 | always>retreat | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **35** | 26 | 15 | always>jump | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **57** | 45 | 18 | always>retreat | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **31** | 23 | 14 | ewind>guard | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **29** | 22 | 10 | always>retreat | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **40** | 16 | 30 | always>jump | 500 | 67 | 35.5 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **41** | 34 | 19 | always>retreat | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **26** | 21 | 10 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **34** | 21 | 18 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **62** | 49 | 20 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **68** | 51 | 26 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **70** | 48 | 32 | always>jump | 480 | 132 | 31.2 | 50 | 11 | 12 |
| ころころボム（sub.bomb） | **90** | 79 | 16 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **68** | 42 | 37 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **48** | 34 | 24 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **61** | 51 | 22 | always>retreat | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **28** | 22 | 13 | ewind>guard | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **47** | 37 | 19 | always>retreat | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **79** | 68 | 19 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **62** | 47 | 28 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **76** | 61 | 24 | ewind>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **86** | 75 | 24 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **34** | 22 | 20 | always>retreat | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **66** | 57 | 16 | ewind>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **85** | 65 | 32 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **57** | 38 | 29 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **36** | 30 | 17 | ewind>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **61** | 54 | 15 | always>retreat | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **66** | 64 | 6 | always>retreat | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **57** | 34 | 31 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **40** | 26 | 26 | chain3>jump | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **41** | 29 | 25 | chain3>jump | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **57** | 44 | 26 | ewind>guard | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **80** | 62 | 27 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **47** | 35 | 25 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **64** | 44 | 29 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **45** | 34 | 22 | chain3>jump | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **50** | 39 | 24 | always>retreat | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **83** | 68 | 23 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **38** | 32 | 16 | always>retreat | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **72** | 47 | 35 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| まるシールド（defense.shield）※ | **48** | 34 | 24 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **55** | 37 | 25 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **29** | 19 | 14 | chain3>jump | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **30** | 21 | 13 | chain3>jump | 500 | 60 | 29 | 260 | 24 | 6 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.78** | 1 | 0.67 | 0.66 | 0.8 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.77** | 0.5 | 1 | 0.69 | 0.9 |
| ダッシュレッグ（legs.dash） | ロケットローラー（legs.roller） | **0.71** | 0.67 | 1 | 0.41 | 0.77 |
