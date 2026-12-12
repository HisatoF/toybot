# パーツの根拠（自動対戦、エンジン 0.65.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 60 体 × ステージ 6 × シード 6。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> ＊印の物差しは、標準の構成がその相手にほぼ全敗（全勝）で勝率が底（天井）に張り付くので、勝率の代わりに傷の取り分（与 ÷（与 + 被））の差で比べたもの。
> 「〜と組んで測る」は、見立ての measureWith のパーツを一緒に積んだ構成どうしで比べたもの（組まないと意味が出ないパーツ）。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 41% | -13 | 355 | 365 | 69% |  |  |  |
| ばらまきショット（main.scatter） | 49% | +8 | 395 | 352 | 47% | evasive +13<br>stage.factory +12<br>melee＊ +5 | ranged -6 | **違反** 苦手 evasive が +13<br>要件にない stage.factory +12 |
| ロングライフル（main.rifle） | 16% | +6 | 268 | 464 | 65% | frame.L +13<br>treads +13<br>armor +12 |  |  |
| ドカンキャノン（main.cannon） | 5% | +3 | 169 | 495 | 62% |  |  |  |
| はねかえり弾（main.bounce） | 19% | +9 | 296 | 460 | 70% |  |  |  |
| 照準レーザー（main.laser） | 9% | +7 | 203 | 488 | 67% | stage.town＊ +5 | evasive＊ -9<br>melee＊ -8<br>stage.factory＊ -5 |  |
| うちあげアーム（main.upper） | 26% | +16 | 296 | 434 | 64% | guard＊ +6<br>frame.M＊ +5 | treads -14<br>frame.L -14<br>armor -13 |  |
| ぶんぶんハンマー（main.hammer） | 32% | +29 | 348 | 458 | 78% | melee＊ +5 | frame.S＊ -5 | **違反** 得意 frame.S＊ が -5 |
| ツインガトリング（main.gatling） | 7% | -4 | 228 | 474 | 64% |  |  |  |
| ぐりぐりドリル（main.drill） | 27% | +16 | 315 | 442 | 81% |  | armor -8<br>treads -6<br>frame.S -6 |  |
| ねらい撃ちボウ（main.bow） | 19% | -22 | 272 | 385 | 69% | armor +8<br>frame.L +8<br>stage.factory +8 |  |  |
| カーブショット（main.curve） | 24% | +13 | 316 | 459 | 65% | frame.S +7 |  |  |
| まめつぶマシンガン（main.peagun） | 40% | -1 | 340 | 365 | 75% | frame.S +11<br>stage.desk +6 | stage.factory -5 |  |
| くいうちバンカー（main.pile） | 46% | +35 | 385 | 409 | 79% |  | frame.S -10<br>treads -5<br>stage.open -5 |  |
| ぽんぽん迫撃砲（main.mortar） | 17% | +15 | 284 | 480 | 51% | frame.L＊ +8<br>treads＊ +8<br>armor＊ +6 | frame.S＊ -5 |  |
| ひのたまランチャー（main.fireball） | 19% | +9 | 299 | 460 | 63% | armor +11<br>frame.L +6<br>treads +6 |  |  |
| もくもくスプレー（main.mist） | 67% | +57 | 432 | 365 | 48% | frame.S +13 | treads -10<br>frame.L -10<br>armor -7 |  |
| あなうめランチャー（main.underdog） | 27% | +17 | 364 | 463 | 67% | armor +5 |  |  |
| ころころボム（sub.bomb） | 35% | +33 | 357 | 460 | 66% |  |  |  |
| とりもちネット（sub.net） | 40% | -1 | 351 | 363 | 70% | frame.S +5<br>stage.open +5 | treads -14<br>frame.L -14<br>armor -12 | 要件にない armor -12 |
| ちびミサイル（sub.missile）※ | 11% | -7 | 262 | 467 | 69% | frame.L +9<br>treads +9<br>armor +8 |  |  |
| はじけ弾（sub.cluster） | 23% | +12 | 330 | 460 | 86% |  |  |  |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | 32% | 0 | 332 | 451 | 80% | frame.L +11<br>treads +11<br>armor +9 | frame.S -10 | **違反** 得意 frame.S が -10<br>**違反** 苦手 armor が +9<br>**違反** 苦手 frame.L が +11 |
| 対空バルカン（sub.aa） | 14% | +3 | 281 | 464 | 71% |  |  |  |
| しめのバズーカ（sub.shime） | 11% | +9 | 257 | 488 | 68% |  |  |  |
| 空から落下弾（sub.sky） | 34% | -7 | 345 | 367 | 63% | frame.L +14<br>treads +14<br>armor +13 | frame.S -14<br>evasive -8 | 要件にない armor +13 |
| ばらまきロケット（sub.rockets） | 14% | +12 | 298 | 487 | 60% | frame.L＊ +5<br>treads＊ +5 |  |  |
| ねばねばボム（sub.sticky） | 64% | +23 | 422 | 323 | 70% | frame.S +10<br>evasive +8<br>stage.factory +8 | treads -12<br>frame.L -12<br>armor -10 |  |
| ふたまたネット（sub.net2） | 4% | -7 | 231 | 468 | 66% |  |  |  |
| 低空ミサイル（sub.lowmissile） | 11% | +9 | 280 | 490 | 68% |  |  |  |
| スーパーボール（sub.superball） | 60% | +19 | 395 | 332 | 68% | frame.S +11<br>stage.desk +5 | treads -10<br>frame.L -10<br>armor -10 |  |
| 入れ替えビーコン（sub.swap） | 41% | 0 | 356 | 357 | 64% | evasive +7<br>frame.M +6<br>guard +5 | treads -16<br>frame.L -16<br>armor -14 | 要件にない armor -14<br>要件にない frame.L -16<br>要件にない treads -16 |
| ハッキング弾（sub.hack） | 6% | -4 | 251 | 467 | 71% |  |  |  |
| めらめらボム（sub.firebomb） | 14% | +3 | 293 | 464 | 64% | frame.L +14<br>treads +14<br>armor +12 | frame.S -6<br>stage.open -5 | 要件にない armor +12 |
| クラスター爆弾（sub.clusterbomb） | 7% | +5 | 259 | 495 | 77% | frame.L＊ +8<br>treads＊ +8<br>armor＊ +6 | frame.S＊ -6 |  |
| にらみ札（sub.glare） | 42% | +1 | 352 | 356 | 70% | frame.M +5<br>guard +5 | treads -10<br>frame.L -10<br>armor -9 |  |
| ぽこぽこ地雷（device.mine） | 30% | +19 | 345 | 455 | 72% | frame.S +5<br>melee＊ +5 |  |  |
| 磁石ブイ（device.magnet） | 46% | +35 | 327 | 372 | 67% | frame.S +12<br>ranged +9 | armor -17<br>treads -15<br>frame.L -15 |  |
| チャフ（device.chaff） | 31% | -10 | 311 | 366 | 45% | stage.desk +5 | frame.S -7<br>evasive -5 |  |
| ミニタレット（device.turret） | 5% | +3 | 228 | 500 | 65% |  |  |  |
| ロケット砲台（device.rocketpod） | 7% | +5 | 246 | 499 | 64% | frame.L＊ +5<br>treads＊ +5 | frame.S＊ -5 |  |
| どっかん地雷（device.bigmine） | 16% | +14 | 275 | 486 | 69% | melee＊ +9 |  |  |
| おとり人形（device.decoy） | 63% | +22 | 398 | 320 | 69% | frame.S +7<br>stage.factory +6 | treads -6<br>frame.L -6<br>stage.blocks -5 |  |
| ばね床（device.spring） | 11% | 0 | 265 | 468 | 68% | armor +5<br>frame.L +5<br>treads +5 |  | **違反** 苦手 frame.L が +5 |
| ぬかるみパッド（device.mud） | 2% | 0 | 189 | 500 | 68% | frame.L＊ +7<br>treads＊ +7<br>armor＊ +5 |  |  |
| ダッシュレッグ（legs.dash）※ | 41% | -4 | 355 | 365 | 69% |  |  |  |
| のっしり履帯（legs.treads） | 1% | -1 | 179 | 504 | 66% |  |  |  |
| ホバー（legs.hover） | 11% | 0 | 247 | 455 | 69% |  |  |  |
| ブースター（legs.booster） | 61% | +20 | 405 | 333 | 70% | melee＊ +11<br>evasive +10<br>armor +6 | ranged -11<br>frame.S -9<br>stage.factory -7 |  |
| テレポ装置（legs.blink） | 11% | +1 | 250 | 469 | 68% |  | melee＊ -7 | **違反** 得意 melee＊ が -7 |
| ロケットローラー（legs.roller） | 41% | 0 | 356 | 367 | 70% | frame.S +7 | armor -7<br>treads -6<br>frame.L -6 |  |
| どっしりアンカー（legs.anchor） | 7% | +5 | 224 | 487 | 67% |  |  |  |
| まるシールド（defense.shield）※ | 11% | -1 | 262 | 467 | 69% |  |  |  |
| はねかえし板（defense.reflector） | 36% | -5 | 335 | 372 | 72% |  | treads -7<br>frame.L -7<br>armor -5 |  |
| 厚手アーマー（defense.armor） | 3% | +1 | 192 | 505 | 67% |  |  |  |
| ぶあつい鉄板（defense.plate） | 5% | +3 | 204 | 498 | 67% |  |  |  |
| スポンジ装甲（defense.sponge） | 14% | +4 | 251 | 461 | 70% | frame.L +16<br>treads +16<br>armor +13 | frame.S -10 | 要件にない frame.L +16<br>要件にない treads +16<br>要件にない armor +13 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、always>approach、always>jump、always>sub、ewind>guard、always>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **66** | 42 | 47 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **73** | 60 | 27 | always>retreat | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **33** | 23 | 16 | always>approach | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **30** | 11 | 29 | always>approach | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **40** | 31 | 21 | always>retreat | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **28** | 13 | 26 | always>approach | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **32** | 27 | 11 | always>approach | 480 | 132 | 22.9 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **66** | 38 | 60 | always>jump | 500 | 67 | 40.6 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **26** | 14 | 23 | always>retreat | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **39** | 30 | 18 | always>jump | 480 | 132 | 68.7 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **37** | 20 | 30 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **43** | 35 | 18 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **61** | 38 | 49 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **72** | 53 | 39 | always>jump | 480 | 132 | 26.8 | 50 | 11 | 12 |
| ぽんぽん迫撃砲（main.mortar） | **34** | 26 | 16 | ewind>guard | 500 | 64 | 19.4 | 380 | 36 | -2 |
| ひのたまランチャー（main.fireball） | **38** | 31 | 19 | always>guard | 480 | 132 | 14.4 | 300 | 15 | 8 |
| もくもくスプレー（main.mist） | **73** | 65 | 28 | always>sub | 480 | 132 | 85 | 160 | 18 | 12 |
| あなうめランチャー（main.underdog） | **43** | 36 | 18 | always>jump | 480 | 132 | 30.7 | 250 | 14 | 10 |
| ころころボム（sub.bomb） | **71** | 46 | 39 | always>approach | 500 | 67 | 31.5 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **63** | 38 | 44 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **31** | 23 | 19 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はじけ弾（sub.cluster） | **46** | 37 | 23 | always>retreat | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | **63** | 37 | 55 | always>jump | 500 | 67 | 35.3 | 74.25 | 34 | 6 |
| 対空バルカン（sub.aa） | **36** | 26 | 22 | always>retreat | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **66** | 22 | 62 | always>approach | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **62** | 36 | 42 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **66** | 31 | 53 | always>approach | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **82** | 64 | 33 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **21** | 13 | 17 | always>retreat | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **61** | 27 | 49 | always>approach | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **78** | 59 | 36 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **63** | 39 | 48 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **28** | 19 | 21 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| めらめらボム（sub.firebomb） | **34** | 25 | 21 | always>approach | 480 | 132 | 24.2 | 260 | 19 | 14 |
| クラスター爆弾（sub.clusterbomb） | **48** | 19 | 41 | always>approach | 500 | 67 | 36.7 | 260 | 40 | 2 |
| にらみ札（sub.glare） | **62** | 37 | 44 | always>retreat | 400 | 178 | 27 | 300 | 12 | 18 |
| ぽこぽこ地雷（device.mine） | **45** | 40 | 15 | always>retreat | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **52** | 47 | 12 | always>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **59** | 34 | 48 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **39** | 16 | 36 | always>approach | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **41** | 19 | 33 | always>approach | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **46** | 25 | 31 | always>approach | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **76** | 61 | 34 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **33** | 22 | 23 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ぬかるみパッド（device.mud） | **40** | 12 | 39 | always>approach | 500 | 65 | 28.3 | 260 | 36 | -1 |
| ダッシュレッグ（legs.dash）※ | **66** | 42 | 47 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **38** | 12 | 38 | always>approach | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **39** | 23 | 37 | always>approach | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **85** | 63 | 47 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **24** | 20 | 12 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **59** | 42 | 37 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| どっしりアンカー（legs.anchor） | **57** | 22 | 52 | always>approach | 500 | 49 | 29 | 260 | 40 | 8 |
| まるシールド（defense.shield）※ | **31** | 23 | 19 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **58** | 35 | 50 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **30** | 10 | 28 | always>approach | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **38** | 14 | 32 | always>approach | 500 | 60 | 29 | 260 | 24 | 6 |
| スポンジ装甲（defense.sponge） | **36** | 21 | 21 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 16 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| めらめらボム（sub.firebomb） | クラスター爆弾（sub.clusterbomb） | **0.77** | 0.71 | 0.5 | 0.9 | 0.97 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.76** | 0.5 | 1 | 0.69 | 0.86 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.73** | 1 | 0.33 | 0.62 | 0.96 |
| ダッシュレッグ（legs.dash） | ロケットローラー（legs.roller） | **0.7** | 0.67 | 1 | 0.43 | 0.7 |
