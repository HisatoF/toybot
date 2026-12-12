# パーツの根拠（自動対戦、エンジン 0.64.0）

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
| ポップブラスター（main.blaster）※ | 42% | -12 | 357 | 362 | 69% |  |  |  |
| ばらまきショット（main.scatter） | 50% | +8 | 396 | 351 | 47% | evasive +14<br>stage.factory +11<br>melee＊ +5 | ranged -6<br>treads -5<br>frame.L -5 | **違反** 苦手 evasive が +14 |
| ロングライフル（main.rifle） | 17% | +5 | 270 | 462 | 65% | frame.L +13<br>treads +13<br>armor +11 |  |  |
| ドカンキャノン（main.cannon） | 5% | +3 | 171 | 494 | 62% |  |  |  |
| はねかえり弾（main.bounce） | 21% | +10 | 299 | 457 | 71% |  |  |  |
| 照準レーザー（main.laser） | 10% | +7 | 205 | 488 | 68% |  | evasive＊ -9<br>melee＊ -8<br>stage.factory＊ -5 |  |
| うちあげアーム（main.upper） | 26% | +15 | 297 | 434 | 64% | frame.M＊ +5<br>guard＊ +5 | treads -17<br>frame.L -17<br>armor -16 |  |
| ぶんぶんハンマー（main.hammer） | 32% | +29 | 349 | 458 | 78% | melee＊ +5 | frame.S＊ -5 | **違反** 得意 frame.S＊ が -5 |
| ツインガトリング（main.gatling） | 8% | -4 | 231 | 473 | 64% |  |  |  |
| ぐりぐりドリル（main.drill） | 27% | +16 | 316 | 441 | 81% |  | armor -9<br>treads -7<br>frame.L -7 |  |
| ねらい撃ちボウ（main.bow） | 20% | -22 | 274 | 383 | 69% | stage.factory +9<br>armor +8<br>frame.L +8 | ranged -5<br>guard -5 |  |
| カーブショット（main.curve） | 26% | +14 | 318 | 456 | 65% | frame.S +7 |  |  |
| まめつぶマシンガン（main.peagun） | 41% | -2 | 341 | 363 | 75% | frame.S +11<br>stage.desk +6 | stage.factory -5 |  |
| くいうちバンカー（main.pile） | 46% | +34 | 386 | 409 | 79% |  | frame.S -9<br>treads -8<br>frame.L -8 | **違反** 得意 armor が -6 |
| ぽんぽん迫撃砲（main.mortar） | 17% | +14 | 284 | 481 | 52% | frame.L＊ +7<br>treads＊ +7<br>armor＊ +6 | frame.S＊ -5 |  |
| ひのたまランチャー（main.fireball） | 21% | +9 | 301 | 459 | 63% | armor +12<br>frame.L +8<br>treads +8 | frame.S -5 |  |
| もくもくスプレー（main.mist） | 68% | +56 | 432 | 365 | 48% | frame.S +14 | treads -12<br>frame.L -12<br>armor -8 |  |
| あなうめランチャー（main.underdog） | 28% | +17 | 366 | 462 | 67% | armor +6 |  |  |
| ころころボム（sub.bomb） | 36% | +33 | 359 | 460 | 66% |  |  |  |
| とりもちネット（sub.net） | 42% | 0 | 354 | 360 | 70% | frame.S +5 | treads -11<br>frame.L -11<br>armor -10 |  |
| ちびミサイル（sub.missile）※ | 12% | -7 | 265 | 466 | 69% | frame.L +10<br>treads +10<br>armor +9 |  |  |
| はじけ弾（sub.cluster） | 24% | +12 | 333 | 459 | 86% |  |  |  |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | 32% | 0 | 333 | 450 | 80% | frame.L +10<br>treads +10<br>armor +8 | frame.S -10 | **違反** 得意 frame.S が -10<br>**違反** 苦手 armor が +8<br>**違反** 苦手 frame.L が +10 |
| 対空バルカン（sub.aa） | 14% | +2 | 284 | 462 | 71% |  |  |  |
| しめのバズーカ（sub.shime） | 11% | +9 | 259 | 487 | 68% | frame.L＊ +5<br>treads＊ +5 |  |  |
| 空から落下弾（sub.sky） | 35% | -7 | 347 | 363 | 63% | frame.L +16<br>treads +16<br>armor +14 | frame.S -14<br>evasive -8 | 要件にない armor +14 |
| ばらまきロケット（sub.rockets） | 15% | +12 | 300 | 487 | 60% | frame.L＊ +6<br>treads＊ +6<br>armor＊ +5 |  |  |
| ねばねばボム（sub.sticky） | 65% | +23 | 423 | 321 | 70% | frame.S +9<br>evasive +8<br>stage.factory +6 | treads -11<br>frame.L -11<br>armor -10 |  |
| ふたまたネット（sub.net2） | 4% | -7 | 233 | 467 | 66% |  |  |  |
| 低空ミサイル（sub.lowmissile） | 12% | +10 | 283 | 490 | 68% |  |  |  |
| スーパーボール（sub.superball） | 61% | +19 | 397 | 329 | 68% | frame.S +11 | treads -9<br>frame.L -9<br>armor -9 |  |
| 入れ替えビーコン（sub.swap） | 41% | -1 | 357 | 357 | 64% | evasive +8<br>frame.M +7<br>guard +7 | treads -20<br>frame.L -20<br>armor -17 | 要件にない armor -17<br>要件にない frame.L -20<br>要件にない treads -20 |
| ハッキング弾（sub.hack） | 6% | -5 | 253 | 465 | 71% |  |  |  |
| めらめらボム（sub.firebomb） | 15% | +3 | 295 | 463 | 64% | frame.L +15<br>treads +15<br>armor +13 | frame.S -6<br>stage.open -5 | 要件にない armor +13 |
| クラスター爆弾（sub.clusterbomb） | 8% | +6 | 261 | 495 | 77% | frame.L＊ +8<br>treads＊ +8<br>armor＊ +7 | frame.S＊ -6 |  |
| にらみ札（sub.glare） | 43% | +1 | 354 | 354 | 70% | evasive +5<br>frame.M +5<br>guard +5 | treads -9<br>frame.L -9<br>armor -8 |  |
| ぽこぽこ地雷（device.mine） | 31% | +19 | 348 | 454 | 73% | armor +5<br>frame.S +5<br>melee＊ +5 |  |  |
| 磁石ブイ（device.magnet） | 47% | +35 | 328 | 370 | 67% | frame.S +12<br>ranged +9 | armor -17<br>treads -16<br>frame.L -16 |  |
| チャフ（device.chaff） | 32% | -10 | 311 | 364 | 45% |  | frame.S -7<br>evasive -5 |  |
| ミニタレット（device.turret） | 5% | +3 | 229 | 500 | 65% |  |  |  |
| ロケット砲台（device.rocketpod） | 7% | +5 | 249 | 499 | 64% | frame.L＊ +5<br>treads＊ +5 | frame.S＊ -5 |  |
| どっかん地雷（device.bigmine） | 16% | +14 | 278 | 486 | 69% | melee＊ +9 |  |  |
| おとり人形（device.decoy） | 63% | +21 | 398 | 318 | 69% | frame.S +7<br>stage.factory +6 | treads -10<br>frame.L -10<br>armor -7 |  |
| ばね床（device.spring） | 12% | +1 | 268 | 467 | 69% | armor +7<br>frame.L +7<br>treads +7 |  | **違反** 苦手 frame.L が +7 |
| ぬかるみパッド（device.mud） | 2% | 0 | 192 | 499 | 69% | frame.L＊ +7<br>treads＊ +7<br>armor＊ +5 |  |  |
| ダッシュレッグ（legs.dash）※ | 42% | -4 | 357 | 362 | 69% |  |  |  |
| のっしり履帯（legs.treads） | 2% | -1 | 181 | 503 | 66% |  |  |  |
| ホバー（legs.hover） | 12% | 0 | 248 | 454 | 69% |  |  |  |
| ブースター（legs.booster） | 61% | +19 | 406 | 330 | 70% | melee＊ +11<br>evasive +10<br>frame.M +6 | ranged -11<br>frame.S -9<br>stage.factory -6 |  |
| テレポ装置（legs.blink） | 12% | +1 | 253 | 468 | 68% | frame.L +5<br>treads +5 | melee＊ -7 | **違反** 得意 melee＊ が -7 |
| ロケットローラー（legs.roller） | 41% | -1 | 357 | 365 | 70% | frame.S +7<br>stage.factory +5 | armor -8<br>treads -7<br>frame.L -7 |  |
| どっしりアンカー（legs.anchor） | 8% | +5 | 227 | 487 | 67% |  |  |  |
| まるシールド（defense.shield）※ | 12% | -1 | 265 | 466 | 69% |  |  |  |
| はねかえし板（defense.reflector） | 37% | -5 | 336 | 369 | 72% |  | treads -7<br>frame.L -7<br>armor -5 |  |
| 厚手アーマー（defense.armor） | 4% | +1 | 194 | 505 | 67% |  |  |  |
| ぶあつい鉄板（defense.plate） | 5% | +3 | 205 | 498 | 67% |  |  |  |
| スポンジ装甲（defense.sponge） | 15% | +4 | 252 | 460 | 70% | frame.L +18<br>treads +18<br>armor +15 | frame.S -11 | 要件にない frame.L +18<br>要件にない treads +18<br>要件にない armor +15 |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、always>approach、always>jump、always>sub、ewind>guard、always>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **68** | 43 | 48 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **73** | 60 | 27 | always>retreat | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **33** | 23 | 17 | always>approach | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **30** | 12 | 28 | always>approach | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **41** | 31 | 20 | always>retreat | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **29** | 14 | 27 | always>approach | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **33** | 28 | 10 | always>jump | 480 | 132 | 22.9 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **65** | 38 | 58 | always>jump | 500 | 67 | 40.6 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **27** | 15 | 24 | always>retreat | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **39** | 30 | 17 | always>jump | 480 | 132 | 68.7 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **38** | 21 | 30 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **44** | 36 | 17 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **62** | 38 | 48 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **73** | 53 | 38 | always>jump | 480 | 132 | 26.8 | 50 | 11 | 12 |
| ぽんぽん迫撃砲（main.mortar） | **34** | 26 | 16 | ewind>guard | 500 | 64 | 19.4 | 380 | 36 | -2 |
| ひのたまランチャー（main.fireball） | **38** | 32 | 19 | always>guard | 480 | 132 | 14.4 | 300 | 15 | 8 |
| もくもくスプレー（main.mist） | **73** | 65 | 27 | always>sub | 480 | 132 | 85 | 160 | 18 | 12 |
| あなうめランチャー（main.underdog） | **43** | 37 | 16 | always>jump | 480 | 132 | 30.7 | 250 | 14 | 10 |
| ころころボム（sub.bomb） | **70** | 46 | 38 | always>approach | 500 | 67 | 31.5 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **65** | 39 | 45 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **32** | 24 | 19 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はじけ弾（sub.cluster） | **48** | 37 | 25 | always>retreat | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | **63** | 37 | 55 | always>jump | 500 | 67 | 35.3 | 74.25 | 34 | 6 |
| 対空バルカン（sub.aa） | **37** | 27 | 22 | always>retreat | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **66** | 22 | 61 | always>approach | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **63** | 37 | 41 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **66** | 31 | 53 | always>approach | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **82** | 64 | 34 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **21** | 13 | 17 | always>retreat | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **61** | 27 | 50 | always>approach | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **78** | 59 | 36 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **63** | 39 | 47 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **27** | 20 | 19 | always>jump | 480 | 132 | 22.7 | 260 | 19 | 10 |
| めらめらボム（sub.firebomb） | **33** | 25 | 20 | always>approach | 480 | 132 | 24.2 | 260 | 19 | 14 |
| クラスター爆弾（sub.clusterbomb） | **48** | 19 | 41 | always>approach | 500 | 67 | 36.7 | 260 | 40 | 2 |
| にらみ札（sub.glare） | **62** | 37 | 45 | always>retreat | 400 | 178 | 27 | 300 | 12 | 18 |
| ぽこぽこ地雷（device.mine） | **45** | 40 | 13 | always>retreat | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **53** | 48 | 13 | always>sub | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **60** | 34 | 48 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **38** | 16 | 35 | always>approach | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **41** | 19 | 33 | always>approach | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **44** | 25 | 29 | always>approach | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **77** | 61 | 35 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **33** | 22 | 22 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ぬかるみパッド（device.mud） | **40** | 13 | 39 | always>approach | 500 | 65 | 28.3 | 260 | 36 | -1 |
| ダッシュレッグ（legs.dash）※ | **68** | 43 | 48 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **38** | 12 | 38 | always>approach | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **39** | 23 | 37 | always>approach | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **85** | 63 | 45 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **25** | 21 | 13 | always>retreat | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **59** | 43 | 35 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| どっしりアンカー（legs.anchor） | **57** | 23 | 51 | always>approach | 500 | 49 | 29 | 260 | 40 | 8 |
| まるシールド（defense.shield）※ | **32** | 24 | 19 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **59** | 36 | 50 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **30** | 10 | 28 | always>approach | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **37** | 14 | 30 | always>approach | 500 | 60 | 29 | 260 | 24 | 6 |
| スポンジ装甲（defense.sponge） | **37** | 22 | 21 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 16 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| めらめらボム（sub.firebomb） | クラスター爆弾（sub.clusterbomb） | **0.77** | 0.71 | 0.5 | 0.9 | 0.97 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.76** | 0.5 | 1 | 0.69 | 0.85 |
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.73** | 1 | 0.33 | 0.62 | 0.96 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.71** | 1 | 0.67 | 0.66 | 0.53 |
