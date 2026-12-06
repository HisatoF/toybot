# パーツの根拠（自動対戦、エンジン 0.49.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 56 体 × ステージ 6 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 40% | -3 | 364 | 364 | 69% | frame.S +13<br>stage.blocks +5 | armor -16<br>treads -14<br>frame.L -14 | 要件にない frame.S +13 |
| ばらまきショット（main.scatter） | 37% | -3 | 349 | 366 | 53% | melee +35<br>stage.factory +19<br>armor +5 | guard -13<br>ranged -11<br>stage.open -6 | **違反** 苦手 evasive が +5<br>**違反** 苦手 armor が +5<br>要件にない stage.factory +19<br>要件にない guard -13 |
| ロングライフル（main.rifle） | 26% | +4 | 303 | 441 | 67% | armor +28<br>frame.L +26<br>treads +26 | frame.S -16<br>guard -7<br>evasive -7 | 要件にない frame.S -16 |
| ドカンキャノン（main.cannon） | 19% | 0 | 272 | 473 | 62% | frame.L +23<br>treads +23<br>armor +16 | evasive -10<br>guard -8<br>frame.M -7 | **違反** 得意 frame.S が -6<br>**違反** 苦手 melee が +12 |
| はねかえり弾（main.bounce） | 36% | +13 | 350 | 441 | 70% | evasive +9<br>stage.open +7<br>guard +5 | melee -11<br>stage.desk -7<br>stage.factory -6 | **違反** 苦手 stage.open が +7 |
| 照準レーザー（main.laser） | 17% | -1 | 276 | 472 | 64% | frame.L +23<br>treads +23<br>armor +10 | evasive -15<br>melee -8<br>frame.M -7 |  |
| うちあげアーム（main.upper） | 22% | -1 | 284 | 436 | 60% | stage.desk +27<br>evasive +24<br>frame.M +18 | treads -27<br>frame.L -27<br>armor -20 | **違反** 苦手 evasive が +24<br>要件にない stage.desk +27<br>要件にない frame.M +18<br>要件にない guard +15<br>要件にない frame.S -12 |
| ぶんぶんハンマー（main.hammer） | 13% | -6 | 277 | 492 | 79% | melee +8<br>device +5<br>stage.factory +5 | treads -11<br>frame.L -11<br>armor -8 | **違反** 得意 armor が -8 |
| ツインガトリング（main.gatling） | 23% | 0 | 308 | 460 | 65% | frame.S +9<br>stage.open +6 | treads -18<br>frame.L -18<br>armor -14 |  |
| ぐりぐりドリル（main.drill） | 15% | -8 | 287 | 464 | 84% | evasive +10<br>guard +8<br>frame.M +5 | frame.S -10<br>device -6 | **違反** 得意 device が -6<br>**違反** 苦手 evasive が +10 |
| ねらい撃ちボウ（main.bow） | 19% | -22 | 269 | 377 | 66% | stage.factory +9 | stage.open -10<br>frame.S -5 |  |
| カーブショット（main.curve） | 43% | +21 | 358 | 432 | 68% | frame.S +17<br>evasive +13<br>ranged +6 | melee -16<br>treads -8<br>frame.L -8 |  |
| まめつぶマシンガン（main.peagun） | 46% | +6 | 376 | 357 | 77% | frame.S +36<br>stage.factory +6 | armor -17<br>treads -16<br>frame.L -16 |  |
| くいうちバンカー（main.pile） | 45% | +22 | 395 | 427 | 80% | guard +12<br>frame.M +9<br>stage.town +6 | frame.S -16<br>stage.corridor -9<br>device -7 |  |
| ぽんぽん迫撃砲（main.mortar） | 39% | +20 | 363 | 446 | 68% | frame.L +26<br>treads +26<br>armor +15 | frame.M -12<br>melee -11<br>evasive -11 | 要件にない armor +15<br>要件にない frame.M -12 |
| ひのたまランチャー（main.fireball） | 23% | +1 | 311 | 451 | 61% | melee +11<br>armor +9<br>stage.open +6 | frame.S -7<br>stage.factory -6 |  |
| ころころボム（sub.bomb） | 75% | +57 | 449 | 389 | 70% | frame.S +8<br>stage.factory +7 | stage.desk -9<br>frame.M -5 | **違反** 苦手 frame.S が +8 |
| とりもちネット（sub.net） | 38% | -2 | 371 | 364 | 72% | evasive +5<br>frame.S +5<br>stage.desk +5 | treads -17<br>frame.L -17<br>armor -13 | 要件にない armor -13 |
| ちびミサイル（sub.missile）※ | 23% | -15 | 312 | 457 | 69% | armor +9<br>frame.L +9<br>treads +9 | guard -7<br>frame.M -7 |  |
| はじけ弾（sub.cluster） | 38% | +15 | 380 | 446 | 84% | stage.blocks +5 |  |  |
| 引き寄せワイヤー（sub.wire） | 15% | -4 | 318 | 483 | 71% | evasive +9<br>stage.open +8 | stage.town -5 |  |
| 対空バルカン（sub.aa） | 29% | +6 | 353 | 451 | 73% | frame.S +8<br>stage.desk +6 | melee -13<br>treads -11<br>frame.L -11 | 要件にない melee -13 |
| しめのバズーカ（sub.shime） | 59% | +40 | 408 | 417 | 66% | melee +22<br>frame.L +21<br>treads +21 | frame.S -15<br>stage.town -10<br>ranged -8 |  |
| 空から落下弾（sub.sky） | 42% | +2 | 374 | 360 | 67% | frame.L +10<br>treads +10<br>armor +9 | melee -11<br>stage.open -10<br>frame.S -10 |  |
| ばらまきロケット（sub.rockets） | 53% | +34 | 402 | 437 | 63% | melee +19<br>frame.L +15<br>treads +15 | evasive -12<br>stage.open -7<br>ranged -7 | **違反** 得意 evasive が -12<br>要件にない frame.L +15<br>要件にない treads +15<br>要件にない armor +12 |
| ねばねばボム（sub.sticky） | 72% | +31 | 438 | 327 | 71% | guard +8<br>stage.factory +8<br>ranged +6 | melee -19<br>stage.open -14<br>treads -13 | 要件にない stage.open -14<br>要件にない melee -19 |
| ふたまたネット（sub.net2） | 13% | -10 | 301 | 460 | 69% | frame.S +9<br>evasive +7<br>stage.desk +6 | treads -7<br>melee -7<br>frame.L -7 | **違反** 得意 melee が -7 |
| 低空ミサイル（sub.lowmissile） | 49% | +31 | 399 | 445 | 69% | guard +6<br>stage.corridor +5 | stage.town -5<br>melee -5 |  |
| スーパーボール（sub.superball） | 62% | +22 | 415 | 341 | 69% | stage.open +6<br>stage.town +5 | stage.corridor -8<br>treads -7<br>frame.L -7 | **違反** 得意 melee が -5 |
| 入れ替えビーコン（sub.swap） | 33% | -7 | 359 | 367 | 66% | frame.S +11<br>melee +8<br>stage.desk +8 | treads -17<br>frame.L -17<br>armor -13 | **違反** 苦手 frame.S が +11<br>要件にない armor -13<br>要件にない frame.L -17<br>要件にない treads -17 |
| ハッキング弾（sub.hack） | 20% | -3 | 317 | 456 | 73% | melee +14<br>evasive +10<br>stage.open +6 | stage.factory -10<br>treads -6<br>frame.L -6 |  |
| めらめらボム（sub.firebomb） | 31% | +8 | 362 | 455 | 68% | frame.L +12<br>treads +12<br>armor +10 | frame.S -12<br>melee -10<br>stage.factory -9 |  |
| クラスター爆弾（sub.clusterbomb） | 37% | +19 | 381 | 465 | 78% | stage.factory +8<br>stage.corridor +7<br>frame.L +5 | stage.desk -8<br>evasive -7 |  |
| ぽこぽこ地雷（device.mine） | 44% | +22 | 382 | 433 | 72% | melee +16<br>armor +11<br>evasive +7 | stage.factory -6<br>guard -6<br>ranged -5 | **違反** 苦手 frame.L が +7 |
| 磁石ブイ（device.magnet） | 61% | +38 | 385 | 320 | 69% | ranged +14<br>guard +13<br>frame.M +7 | melee -43<br>treads -13<br>frame.L -13 | 要件にない guard +13 |
| チャフ（device.chaff） | 29% | -11 | 326 | 372 | 49% | stage.desk +5 | treads -9<br>frame.L -9<br>armor -8 |  |
| ミニタレット（device.turret） | 15% | -3 | 299 | 481 | 64% | stage.factory +7 | evasive -6 | **違反** 得意 evasive が -6 |
| ロケット砲台（device.rocketpod） | 19% | 0 | 317 | 482 | 63% | frame.L +7<br>treads +7 | evasive -6 | **違反** 得意 evasive が -6 |
| どっかん地雷（device.bigmine） | 35% | +16 | 340 | 445 | 65% | melee +31<br>frame.L +15<br>treads +15 | ranged -11<br>stage.desk -8<br>guard -8 | **違反** 得意 frame.S が -6<br>要件にない frame.L +15<br>要件にない treads +15 |
| おとり人形（device.decoy） | 58% | +18 | 399 | 331 | 69% | frame.S +10<br>ranged +5<br>stage.factory +5 | melee -13<br>armor -7<br>stage.open -6 |  |
| ばね床（device.spring） | 24% | +2 | 322 | 458 | 68% | melee +6 |  |  |
| ダッシュレッグ（legs.dash）※ | 40% | -6 | 364 | 364 | 69% |  | melee -12<br>armor -8<br>treads -6 |  |
| のっしり履帯（legs.treads） | 22% | +3 | 310 | 475 | 66% | frame.L +18<br>treads +18<br>armor +12 | frame.S -6<br>frame.M -5<br>evasive -5 | 要件にない frame.L +18<br>要件にない treads +18<br>要件にない armor +12 |
| ホバー（legs.hover） | 27% | +4 | 313 | 439 | 71% | stage.open +8 | melee -10<br>stage.desk -5 | **違反** 得意 melee が -10 |
| ブースター（legs.booster） | 60% | +20 | 399 | 307 | 69% | melee +21<br>evasive +10<br>frame.M +9 | treads -12<br>frame.L -12<br>ranged -7 | 要件にない frame.L -12<br>要件にない treads -12 |
| テレポ装置（legs.blink） | 24% | +1 | 310 | 457 | 68% |  | stage.blocks -5<br>evasive -5 |  |
| ロケットローラー（legs.roller） | 43% | +3 | 367 | 362 | 71% | frame.S +5 | melee -8 |  |
| まるシールド（defense.shield）※ | 23% | +3 | 312 | 457 | 69% | melee +7 |  |  |
| はねかえし板（defense.reflector） | 35% | -5 | 347 | 376 | 73% | stage.town +5 |  |  |
| 厚手アーマー（defense.armor） | 16% | -3 | 290 | 491 | 66% |  | melee -5 |  |
| ぶあつい鉄板（defense.plate） | 19% | 0 | 292 | 487 | 65% | evasive +5 |  | **違反** 苦手 evasive が +5 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、wall>retreat、chain3>jump、always>sub、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **63** | 47 | 24 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **66** | 45 | 30 | always>retreat | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **40** | 33 | 13 | always>retreat | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **34** | 24 | 16 | ewind>guard | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **58** | 46 | 19 | always>retreat | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **31** | 23 | 14 | ewind>guard | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **30** | 24 | 15 | always>retreat | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **31** | 15 | 21 | always>sub | 500 | 67 | 35.5 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **40** | 33 | 19 | always>retreat | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **26** | 19 | 12 | chain3>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **33** | 21 | 20 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **61** | 51 | 14 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **65** | 51 | 21 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **68** | 48 | 34 | always>sub | 480 | 132 | 31.2 | 50 | 11 | 12 |
| ぽんぽん迫撃砲（main.mortar） | **56** | 48 | 15 | ewind>guard | 500 | 64 | 19.4 | 380 | 36 | -2 |
| ひのたまランチャー（main.fireball） | **42** | 33 | 16 | always>retreat | 480 | 132 | 14.4 | 300 | 15 | 8 |
| ころころボム（sub.bomb） | **88** | 80 | 13 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **67** | 45 | 38 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **49** | 35 | 26 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はじけ弾（sub.cluster） | **60** | 48 | 25 | always>retreat | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **27** | 21 | 13 | chain3>jump | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **52** | 38 | 24 | always>retreat | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **77** | 66 | 19 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **61** | 47 | 18 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **74** | 62 | 20 | ewind>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **85** | 76 | 18 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **36** | 22 | 22 | always>retreat | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **65** | 57 | 18 | ewind>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **82** | 65 | 27 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **63** | 40 | 32 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **36** | 28 | 16 | ewind>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| めらめらボム（sub.firebomb） | **52** | 39 | 24 | always>retreat | 480 | 132 | 24.2 | 260 | 19 | 14 |
| クラスター爆弾（sub.clusterbomb） | **58** | 46 | 22 | ejustatk>guard | 500 | 67 | 36.7 | 260 | 40 | 2 |
| ぽこぽこ地雷（device.mine） | **62** | 53 | 15 | always>retreat | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **69** | 65 | 9 | always>sub | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **60** | 36 | 36 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **37** | 26 | 21 | chain3>jump | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **37** | 28 | 21 | chain3>jump | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **52** | 42 | 17 | ewind>guard | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **76** | 64 | 18 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **46** | 34 | 25 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **63** | 47 | 24 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **42** | 31 | 20 | chain3>jump | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **52** | 40 | 22 | always>retreat | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **84** | 68 | 23 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **41** | 33 | 20 | always>retreat | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **67** | 48 | 29 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| まるシールド（defense.shield）※ | **49** | 35 | 26 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **56** | 39 | 25 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **26** | 17 | 13 | chain3>jump | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **32** | 20 | 15 | chain3>jump | 500 | 60 | 29 | 260 | 24 | 6 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.78** | 0.5 | 1 | 0.69 | 0.91 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.75** | 1 | 0.5 | 0.72 | 0.76 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.72** | 1 | 0.67 | 0.66 | 0.56 |
| ダッシュレッグ（legs.dash） | ロケットローラー（legs.roller） | **0.7** | 0.67 | 1 | 0.41 | 0.72 |
