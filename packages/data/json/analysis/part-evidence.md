# パーツの根拠（自動対戦、エンジン 0.58.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 60 体 × ステージ 6 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 36% | -7 | 363 | 373 | 70% | frame.S +12 | treads -13<br>frame.L -13<br>armor -13 | 要件にない frame.S +12 |
| ばらまきショット（main.scatter） | 35% | -2 | 349 | 370 | 53% | melee +32<br>stage.factory +15<br>armor +8 | ranged -10<br>guard -10<br>stage.town -9 | **違反** 苦手 armor が +8<br>要件にない stage.factory +15 |
| ロングライフル（main.rifle） | 22% | +8 | 283 | 457 | 69% | armor +18<br>frame.L +17<br>treads +17 | guard -10<br>evasive -10<br>frame.M -6 |  |
| ドカンキャノン（main.cannon） | 13% | +1 | 246 | 489 | 62% | device +10<br>frame.L +7<br>treads +7 | evasive -13<br>guard -7<br>frame.M -5 |  |
| はねかえり弾（main.bounce） | 28% | +15 | 329 | 456 | 70% | evasive +12<br>stage.town +8<br>frame.S +7 | melee -14<br>treads -10<br>frame.L -10 | 要件にない evasive +12<br>要件にない melee -14 |
| 照準レーザー（main.laser） | 19% | +7 | 299 | 477 | 69% | device +10<br>frame.L +8<br>treads +8 | evasive -21<br>stage.desk -9<br>melee -5 |  |
| うちあげアーム（main.upper） | 27% | +13 | 301 | 432 | 62% | evasive +19<br>stage.desk +16<br>frame.M +15 | frame.S -18<br>treads -11<br>frame.L -11 | **違反** 苦手 evasive が +19<br>要件にない stage.desk +16<br>要件にない frame.M +15<br>要件にない guard +12<br>要件にない frame.S -18 |
| ぶんぶんハンマー（main.hammer） | 10% | -2 | 249 | 496 | 78% | melee +6 | evasive -9<br>treads -8<br>frame.L -8 | **違反** 得意 armor が -7 |
| ツインガトリング（main.gatling） | 13% | 0 | 281 | 473 | 65% |  | treads -8<br>frame.L -8 |  |
| ぐりぐりドリル（main.drill） | 18% | +4 | 271 | 456 | 84% | evasive +19<br>frame.L +17<br>treads +17 | frame.S -19<br>device -5 | **違反** 得意 device が -5<br>**違反** 苦手 evasive が +19<br>**違反** 苦手 armor が +12<br>**違反** 苦手 frame.L が +17<br>要件にない frame.S -19 |
| ねらい撃ちボウ（main.bow） | 14% | -22 | 266 | 390 | 68% | stage.corridor +8<br>stage.factory +6 | stage.town -8<br>evasive -7<br>stage.blocks -6 |  |
| カーブショット（main.curve） | 31% | +18 | 328 | 449 | 64% | evasive +17<br>frame.S +16<br>stage.open +11 | melee -14<br>stage.factory -11<br>treads -10 |  |
| まめつぶマシンガン（main.peagun） | 39% | +2 | 373 | 369 | 78% | frame.S +29 | frame.M -12<br>armor -9<br>stage.blocks -8 |  |
| くいうちバンカー（main.pile） | 50% | +36 | 395 | 406 | 80% | guard +17<br>frame.M +16<br>stage.factory +11 | frame.S -31<br>stage.open -10<br>melee -5 | **違反** 苦手 evasive が +6 |
| ぽんぽん迫撃砲（main.mortar） | 31% | +20 | 340 | 462 | 68% | frame.L +12<br>treads +12<br>stage.corridor +8 | melee -16<br>stage.desk -15<br>frame.M -8 | **違反** 苦手 frame.S が +5<br>要件にない stage.desk -15<br>要件にない melee -16 |
| ひのたまランチャー（main.fireball） | 15% | +1 | 294 | 466 | 61% | armor +7<br>melee +5 | guard -5 | **違反** 得意 guard が -5 |
| もくもくスプレー（main.mist） | 15% | +1 | 275 | 468 | 31% | melee +18<br>stage.desk +5 | ranged -5<br>frame.S -5 | **違反** 得意 frame.S が -5<br>要件にない melee +18 |
| あなうめランチャー（main.underdog） | 34% | +20 | 382 | 465 | 68% | stage.open +8<br>armor +5<br>evasive +5 | stage.factory -10 | **違反** 苦手 evasive が +5 |
| ころころボム（sub.bomb） | 60% | +48 | 425 | 417 | 69% | frame.S +19<br>stage.blocks +7<br>stage.corridor +5 | stage.desk -11<br>melee -11<br>armor -11 | **違反** 苦手 frame.S が +19 |
| とりもちネット（sub.net） | 39% | +2 | 365 | 364 | 71% | melee +10<br>frame.M +8 | treads -11<br>frame.L -11<br>armor -9 |  |
| ちびミサイル（sub.missile）※ | 14% | -15 | 290 | 469 | 69% | armor +10<br>frame.L +9<br>treads +9 | guard -7<br>frame.M -5 | **違反** 苦手 melee が +7 |
| はじけ弾（sub.cluster） | 29% | +15 | 361 | 454 | 81% | stage.blocks +5<br>stage.town +5 | stage.open -5 |  |
| 引き寄せワイヤー（sub.wire） | 11% | 0 | 282 | 484 | 68% | evasive +9<br>frame.L +9<br>treads +9 |  | **違反** 苦手 armor が +5<br>**違反** 苦手 frame.L が +9 |
| 対空バルカン（sub.aa） | 22% | +8 | 330 | 454 | 71% | frame.S +7<br>evasive +6<br>stage.desk +6 | melee -9<br>stage.factory -5 |  |
| しめのバズーカ（sub.shime） | 42% | +31 | 378 | 444 | 65% | melee +15<br>frame.L +9<br>treads +9 | evasive -10<br>frame.S -9<br>stage.town -6 |  |
| 空から落下弾（sub.sky） | 43% | +7 | 376 | 357 | 67% | frame.L +18<br>treads +18<br>armor +14 | evasive -14<br>frame.S -11<br>melee -10 | 要件にない armor +14 |
| ばらまきロケット（sub.rockets） | 38% | +27 | 364 | 462 | 61% | stage.factory +9<br>melee +8 | stage.desk -12 | 要件にない stage.desk -12 |
| ねばねばボム（sub.sticky） | 71% | +35 | 436 | 329 | 71% | stage.factory +11<br>guard +8 | melee -10<br>armor -8<br>treads -7 |  |
| ふたまたネット（sub.net2） | 11% | -3 | 281 | 463 | 67% | frame.S +7<br>armor +5<br>evasive +5 | guard -8<br>frame.M -5 |  |
| 低空ミサイル（sub.lowmissile） | 34% | +22 | 359 | 466 | 67% | stage.open +6 | melee -9<br>treads -7<br>frame.L -7 |  |
| スーパーボール（sub.superball） | 57% | +21 | 405 | 348 | 68% | guard +6 | evasive -10<br>armor -6 |  |
| 入れ替えビーコン（sub.swap） | 34% | -2 | 353 | 359 | 64% | frame.M +10<br>stage.desk +9<br>guard +8 | treads -16<br>frame.L -16<br>armor -14 | 要件にない armor -14<br>要件にない frame.L -16<br>要件にない treads -16 |
| ハッキング弾（sub.hack） | 16% | +2 | 299 | 462 | 72% | melee +17<br>evasive +12<br>armor +6 | guard -9<br>stage.factory -6<br>ranged -5 |  |
| めらめらボム（sub.firebomb） | 28% | +14 | 352 | 457 | 67% | frame.L +12<br>treads +12<br>armor +10 | melee -13<br>frame.S -9<br>stage.open -8 | 要件にない melee -13 |
| クラスター爆弾（sub.clusterbomb） | 28% | +16 | 349 | 474 | 75% | stage.town +7<br>stage.factory +5 | stage.desk -6<br>stage.open -5 |  |
| にらみ札（sub.glare） | 41% | +4 | 366 | 361 | 71% | frame.M +5 | armor -6<br>treads -5<br>frame.L -5 |  |
| ぽこぽこ地雷（device.mine） | 37% | +24 | 369 | 450 | 72% | melee +12<br>evasive +8<br>armor +7 |  | **違反** 苦手 frame.L が +5 |
| 磁石ブイ（device.magnet） | 55% | +41 | 360 | 349 | 69% | ranged +11<br>guard +9<br>evasive +6 | melee -37<br>armor -14<br>treads -13 | **違反** 苦手 evasive が +6 |
| チャフ（device.chaff） | 25% | -11 | 323 | 373 | 48% | stage.desk +6 | stage.town -7<br>stage.blocks -5 |  |
| ミニタレット（device.turret） | 10% | -1 | 270 | 492 | 63% | melee +6<br>stage.factory +5 | evasive -8 | **違反** 得意 evasive が -8 |
| ロケット砲台（device.rocketpod） | 14% | +3 | 285 | 494 | 63% |  | evasive -6 | **違反** 得意 evasive が -6 |
| どっかん地雷（device.bigmine） | 25% | +13 | 324 | 470 | 66% | melee +23<br>frame.S +6 | stage.desk -7<br>ranged -7<br>guard -6 |  |
| おとり人形（device.decoy） | 66% | +29 | 412 | 324 | 70% | ranged +6 | melee -21<br>stage.open -7<br>evasive -5 |  |
| ばね床（device.spring） | 17% | +3 | 303 | 465 | 69% | melee +8<br>stage.open +7 |  |  |
| ぬかるみパッド（device.mud） | 11% | 0 | 260 | 493 | 68% | evasive +5<br>melee +5 | frame.S -5 | **違反** 得意 frame.S が -5 |
| ダッシュレッグ（legs.dash）※ | 36% | -8 | 363 | 373 | 70% | frame.S +5 | melee -9<br>treads -7<br>frame.L -7 |  |
| のっしり履帯（legs.treads） | 15% | +3 | 273 | 493 | 66% | melee +16<br>frame.L +14<br>treads +14 | evasive -9<br>frame.S -6<br>ranged -5 | 要件にない frame.L +14<br>要件にない treads +14<br>要件にない armor +12 |
| ホバー（legs.hover） | 20% | +6 | 293 | 455 | 71% | frame.S +6<br>stage.town +6 |  |  |
| ブースター（legs.booster） | 58% | +21 | 398 | 323 | 70% | melee +23<br>frame.M +8<br>stage.open +6 | treads -17<br>frame.L -17<br>armor -9 | **違反** 得意 armor が -9<br>要件にない frame.L -17<br>要件にない treads -17 |
| テレポ装置（legs.blink） | 6% | -7 | 247 | 470 | 70% | evasive +7<br>frame.M +6 | melee -10<br>frame.S -7<br>stage.open -5 | **違反** 得意 melee が -10 |
| ロケットローラー（legs.roller） | 40% | +4 | 366 | 365 | 71% | frame.L +10<br>treads +10<br>stage.open +6 | evasive -11 |  |
| どっしりアンカー（legs.anchor） | 30% | +19 | 319 | 468 | 68% | evasive +9<br>stage.factory +5 | melee -10<br>stage.open -6 | **違反** 得意 melee が -10<br>**違反** 苦手 evasive が +9 |
| まるシールド（defense.shield）※ | 14% | +2 | 290 | 469 | 69% | melee +5 | treads -8<br>frame.L -8 |  |
| はねかえし板（defense.reflector） | 29% | -7 | 342 | 378 | 75% | frame.S +6 | treads -10<br>frame.L -10<br>armor -8 |  |
| 厚手アーマー（defense.armor） | 10% | -1 | 257 | 502 | 66% |  |  |  |
| ぶあつい鉄板（defense.plate） | 11% | -1 | 262 | 497 | 65% |  | armor -5 |  |
| スポンジ装甲（defense.sponge） | 16% | +2 | 281 | 464 | 72% | frame.L +23<br>treads +23<br>armor +22 | frame.S -13<br>guard -7 | 要件にない frame.L +23<br>要件にない treads +23<br>要件にない armor +22<br>要件にない frame.S -13 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、late>retreat、ewind>jump、chain3>sub、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **65** | 45 | 29 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **67** | 42 | 35 | always>retreat | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **34** | 25 | 23 | always>retreat | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **29** | 18 | 22 | ewind>guard | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **47** | 34 | 23 | always>retreat | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **34** | 22 | 19 | ewind>guard | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **35** | 27 | 14 | ewind>jump | 480 | 132 | 25 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **21** | 11 | 17 | ewind>jump | 500 | 67 | 40.6 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **35** | 23 | 22 | always>retreat | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **25** | 19 | 14 | ewind>jump | 480 | 132 | 68.7 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **32** | 17 | 25 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **50** | 38 | 18 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **67** | 46 | 29 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **57** | 47 | 19 | ewind>jump | 480 | 132 | 35.6 | 50 | 11 | 12 |
| ぽんぽん迫撃砲（main.mortar） | **46** | 37 | 17 | ejustatk>guard | 500 | 64 | 19.4 | 380 | 36 | -2 |
| ひのたまランチャー（main.fireball） | **38** | 23 | 33 | always>retreat | 480 | 132 | 14.4 | 300 | 15 | 8 |
| もくもくスプレー（main.mist） | **31** | 22 | 16 | always>retreat | 480 | 132 | 85 | 160 | 18 | 12 |
| あなうめランチャー（main.underdog） | **48** | 40 | 16 | always>retreat | 480 | 132 | 30.7 | 250 | 14 | 10 |
| ころころボム（sub.bomb） | **73** | 66 | 12 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **65** | 46 | 26 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **37** | 25 | 20 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はじけ弾（sub.cluster） | **58** | 44 | 30 | always>retreat | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **24** | 15 | 13 | ewind>guard | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **46** | 31 | 23 | always>retreat | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **64** | 48 | 23 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **61** | 48 | 18 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **61** | 46 | 24 | ewind>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **84** | 73 | 16 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **30** | 17 | 20 | always>retreat | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **52** | 41 | 19 | ewind>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **81** | 65 | 24 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **60** | 45 | 23 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **33** | 24 | 17 | always>retreat | 480 | 132 | 22.7 | 260 | 19 | 10 |
| めらめらボム（sub.firebomb） | **50** | 37 | 25 | always>retreat | 480 | 132 | 24.2 | 260 | 19 | 14 |
| クラスター爆弾（sub.clusterbomb） | **46** | 35 | 19 | ewind>guard | 500 | 67 | 36.7 | 260 | 40 | 2 |
| にらみ札（sub.glare） | **65** | 44 | 33 | always>retreat | 400 | 178 | 27 | 300 | 12 | 18 |
| ぽこぽこ地雷（device.mine） | **50** | 45 | 15 | always>retreat | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **62** | 58 | 8 | always>retreat | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **59** | 35 | 36 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **26** | 18 | 17 | ejustatk>guard | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **30** | 21 | 17 | ewind>guard | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **42** | 33 | 15 | ewind>guard | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **80** | 70 | 17 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **40** | 25 | 24 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ぬかるみパッド（device.mud） | **26** | 16 | 16 | ewind>guard | 500 | 61 | 26.3 | 260 | 36 | -4 |
| ダッシュレッグ（legs.dash）※ | **65** | 45 | 29 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **32** | 20 | 20 | ewind>guard | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **45** | 30 | 25 | always>retreat | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **82** | 66 | 23 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **25** | 14 | 19 | always>retreat | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **70** | 48 | 31 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| どっしりアンカー（legs.anchor） | **45** | 34 | 23 | ewind>guard | 500 | 49 | 29 | 260 | 40 | 8 |
| まるシールド（defense.shield）※ | **37** | 25 | 20 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **59** | 37 | 31 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **16** | 12 | 7 | chain3>sub | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **17** | 13 | 7 | chain3>sub | 500 | 60 | 29 | 260 | 24 | 6 |
| スポンジ装甲（defense.sponge） | **35** | 21 | 19 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 16 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.76** | 1 | 0.67 | 0.66 | 0.71 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.75** | 0.5 | 1 | 0.69 | 0.8 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.71** | 1 | 0.5 | 0.71 | 0.61 |
