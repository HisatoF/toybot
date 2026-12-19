# パーツの根拠（自動対戦、エンジン 0.79.0）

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
| ポップブラスター（main.blaster）※ | 33% | -12 | 343 | 377 | 71% |  |  |  |
| ばらまきショット（main.scatter） | 45% | +12 | 393 | 359 | 50% | stage.factory +17<br>armor +9<br>frame.L +5 | stage.open -10<br>stage.desk -5<br>ranged -5 | **違反** 苦手 armor が +9<br>**違反** 苦手 frame.L が +5<br>要件にない stage.factory +17 |
| ロングライフル（main.rifle） | 14% | +5 | 264 | 473 | 65% | frame.L +9<br>treads +9 |  |  |
| ドカンキャノン（main.cannon） | 3% | +2 | 167 | 507 | 61% |  |  |  |
| はねかえり弾（main.bounce） | 17% | +8 | 292 | 471 | 73% |  |  |  |
| 照準レーザー（main.laser） | 7% | +6 | 172 | 499 | 69% |  | melee＊ -6<br>evasive＊ -5 |  |
| うちあげアーム（main.upper） | 13% | +4 | 265 | 462 | 64% | stage.desk +9 | frame.S -6 |  |
| ぶんぶんハンマー（main.hammer） | 26% | +25 | 340 | 468 | 82% |  |  |  |
| ツインガトリング（main.gatling） | 5% | -4 | 213 | 482 | 64% |  |  |  |
| ぐりぐりドリル（main.drill） | 21% | +12 | 311 | 461 | 82% | guard＊ +5 | frame.S -13 | 要件にない frame.S -13 |
| ねらい撃ちボウ（main.bow） | 19% | -14 | 273 | 392 | 72% | frame.L +6<br>stage.factory +6<br>treads +6 | stage.open -7 |  |
| カーブショット（main.curve） | 22% | +13 | 312 | 465 | 67% | frame.S +5 | treads -9<br>frame.L -9 |  |
| まめつぶマシンガン（main.peagun） | 29% | -4 | 312 | 377 | 75% | frame.S +9 | frame.M -6 |  |
| くいうちバンカー（main.pile） | 47% | +38 | 395 | 408 | 81% | guard＊ +7<br>frame.M＊ +6 | frame.S -19<br>treads -12<br>frame.L -12 | **違反** 得意 armor＊ が -6<br>要件にない frame.L -12<br>要件にない treads -12 |
| ぽんぽん迫撃砲（main.mortar） | 14% | +13 | 280 | 490 | 54% | frame.L＊ +7<br>treads＊ +7<br>armor＊ +6 | frame.S＊ -6<br>evasive＊ -6 |  |
| ひのたまランチャー（main.fireball） | 20% | +11 | 315 | 467 | 64% | frame.L +5<br>stage.open +5<br>treads +5 |  |  |
| もくもくスプレー（main.mist） | 63% | +54 | 432 | 383 | 48% | frame.S +8 | stage.desk -8 |  |
| あなうめランチャー（main.underdog） | 23% | +14 | 367 | 476 | 68% | stage.open +5 |  |  |
| いっきうちランス（main.lance） | 35% | +26 | 340 | 423 | 80% | ranged +7 | melee＊ -9 |  |
| ふたごニードル（main.twin） | 46% | +13 | 376 | 358 | 75% | frame.S +11<br>evasive +6 | armor -7<br>treads -5<br>frame.L -5 |  |
| ころころボム（sub.bomb） | 31% | +29 | 359 | 475 | 68% |  |  |  |
| とりもちネット（sub.net） | 32% | -2 | 335 | 382 | 71% | stage.open +5 | treads -11<br>frame.L -11<br>armor -8 |  |
| ちびミサイル（sub.missile）※ | 9% | -5 | 255 | 476 | 69% | armor＊ +6<br>frame.L +5<br>treads +5 | frame.M＊ -5 |  |
| はじけ弾（sub.cluster） | 15% | +6 | 314 | 472 | 87% |  |  |  |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | 22% | -5 | 298 | 480 | 80% | armor +7<br>frame.L +6<br>treads +6 |  | **違反** 苦手 armor が +7<br>**違反** 苦手 frame.L が +6 |
| 対空バルカン（sub.aa） | 8% | -1 | 259 | 478 | 71% |  |  |  |
| しめのバズーカ（sub.shime） | 6% | +5 | 244 | 503 | 68% |  |  |  |
| 空から落下弾（sub.sky） | 28% | -6 | 326 | 383 | 65% | frame.L +18<br>treads +18<br>armor +17 | frame.S -12<br>evasive -11<br>stage.open -7 | 要件にない armor +17 |
| ばらまきロケット（sub.rockets） | 12% | +11 | 294 | 498 | 61% |  |  |  |
| ねばねばボム（sub.sticky） | 57% | +24 | 414 | 345 | 71% | evasive +8<br>stage.factory +7 | treads -8<br>stage.open -8<br>frame.L -8 |  |
| ふたまたネット（sub.net2） | 3% | -6 | 214 | 479 | 66% |  |  |  |
| 低空ミサイル（sub.lowmissile） | 9% | +8 | 271 | 501 | 68% |  |  |  |
| スーパーボール（sub.superball） | 50% | +17 | 386 | 356 | 70% | evasive +8<br>frame.S +8<br>stage.desk +5 | treads -9<br>frame.L -9<br>armor -8 |  |
| 入れ替えビーコン（sub.swap） | 32% | -1 | 344 | 376 | 66% | frame.M +7<br>guard +7<br>stage.open +5 | treads -11<br>frame.L -11<br>armor -9 |  |
| ハッキング弾（sub.hack） | 5% | -5 | 237 | 478 | 72% |  |  |  |
| めらめらボム（sub.firebomb） | 11% | +2 | 289 | 476 | 63% | frame.L +13<br>treads +13<br>armor＊ +7 | frame.S -10<br>stage.desk -5 |  |
| クラスター爆弾（sub.clusterbomb） | 5% | +4 | 255 | 503 | 78% | armor＊ +7<br>frame.L＊ +6<br>treads＊ +6 |  |  |
| にらみ札（sub.glare） | 31% | -2 | 332 | 380 | 72% | guard +7<br>frame.M +6<br>evasive +5 | treads -11<br>frame.L -11<br>armor -9 |  |
| ぽこぽこ地雷（device.mine） | 27% | +18 | 350 | 460 | 74% | melee＊ +5 |  |  |
| 磁石ブイ（device.magnet） | 40% | +31 | 321 | 394 | 68% | frame.S +12<br>ranged +8 | treads -17<br>frame.L -17<br>melee＊ -10 |  |
| チャフ（device.chaff） | 24% | -9 | 298 | 379 | 45% | stage.desk +8 |  |  |
| ミニタレット（device.turret） | 4% | +3 | 227 | 508 | 66% |  |  |  |
| ロケット砲台（device.rocketpod） | 4% | +3 | 250 | 509 | 66% |  | frame.S＊ -5 |  |
| どっかん地雷（device.bigmine） | 15% | +14 | 283 | 491 | 70% | melee＊ +9 |  |  |
| おとり人形（device.decoy） | 56% | +22 | 394 | 338 | 70% | evasive +5 |  |  |
| ばね床（device.spring） | 9% | 0 | 260 | 477 | 69% |  |  |  |
| ぬかるみパッド（device.mud） | 1% | 0 | 173 | 508 | 67% | frame.L＊ +5<br>treads＊ +5 |  |  |
| ダッシュレッグ（legs.dash）※ | 33% | -7 | 343 | 377 | 71% |  |  |  |
| のっしり履帯（legs.treads） | 1% | 0 | 178 | 509 | 68% |  |  |  |
| ホバー（legs.hover） | 8% | -1 | 232 | 465 | 68% |  |  |  |
| ブースター（legs.booster） | 57% | +24 | 398 | 342 | 70% | melee＊ +8<br>frame.M +6<br>armor +5 | frame.S -8<br>ranged -7<br>stage.factory -5 |  |
| テレポ装置（legs.blink） | 8% | -1 | 235 | 481 | 69% |  | melee＊ -8 | **違反** 得意 melee＊ が -8 |
| ロケットローラー（legs.roller） | 35% | +1 | 342 | 377 | 72% | frame.S +7 |  |  |
| どっしりアンカー（legs.anchor） | 6% | +5 | 228 | 495 | 68% |  |  |  |
| ギャロップホイール（legs.gallop）<br>main.lance と組んで測る | 34% | -1 | 328 | 414 | 79% |  |  |  |
| ほうきぼしロケット（legs.comet） | 52% | +18 | 395 | 354 | 69% | evasive +6<br>melee＊ +6 |  |  |
| まるシールド（defense.shield）※ | 9% | -1 | 255 | 476 | 69% |  |  |  |
| はねかえし板（defense.reflector） | 31% | -2 | 317 | 380 | 76% |  | treads -5<br>frame.L -5 |  |
| 厚手アーマー（defense.armor） | 3% | +2 | 198 | 511 | 67% |  |  |  |
| ぶあつい鉄板（defense.plate） | 5% | +3 | 207 | 508 | 67% |  |  |  |
| スポンジ装甲（defense.sponge） | 11% | +2 | 244 | 471 | 71% | frame.L +14<br>treads +14 | frame.S -12 | 要件にない frame.L +14<br>要件にない treads +14<br>要件にない frame.S -12 |
| もんしょうシールド（defense.crest）<br>main.lance と組んで測る | 38% | +3 | 359 | 417 | 81% | frame.S +10<br>armor +7<br>frame.L +7 | guard -10<br>frame.M -8<br>stage.corridor -5 |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、always>hold、always>jump、chain3>jump、ewind>guard、always>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **60** | 34 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **63** | 52 | 25 | always>retreat | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **32** | 20 | 19 | always>hold | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **31** | 10 | 28 | always>hold | 500 | 64 | 25.8 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **34** | 25 | 16 | always>hold | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **23** | 9 | 23 | always>hold | 500 | 58 | 18.9 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **23** | 14 | 18 | always>jump | 480 | 132 | 22.9 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **59** | 29 | 52 | always>jump | 500 | 67 | 40.6 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **20** | 10 | 16 | always>retreat | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **32** | 20 | 23 | always>jump | 480 | 132 | 68.7 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **39** | 19 | 34 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **39** | 30 | 17 | always>retreat | 480 | 132 | 24.7 | 300 | 17 | 10 |
| まめつぶマシンガン（main.peagun） | **55** | 29 | 49 | always>retreat | 400 | 178 | 45.2 | 250 | 8 | 8 |
| くいうちバンカー（main.pile） | **72** | 49 | 41 | always>jump | 480 | 132 | 26.8 | 50 | 11 | 12 |
| ぽんぽん迫撃砲（main.mortar） | **31** | 23 | 18 | always>hold | 500 | 64 | 19.4 | 380 | 36 | -2 |
| ひのたまランチャー（main.fireball） | **41** | 32 | 21 | always>guard | 480 | 132 | 14.4 | 300 | 15 | 8 |
| もくもくスプレー（main.mist） | **75** | 60 | 31 | chain3>jump | 480 | 132 | 85 | 160 | 18 | 12 |
| あなうめランチャー（main.underdog） | **40** | 31 | 18 | always>jump | 480 | 132 | 30.7 | 250 | 14 | 10 |
| いっきうちランス（main.lance） | **52** | 35 | 40 | always>jump | 480 | 132 | 29.3 | 62 | 11 | 10 |
| ふたごニードル（main.twin） | **68** | 46 | 41 | always>retreat | 400 | 178 | 40.3 | 300 | 6 | 8 |
| ころころボム（sub.bomb） | **63** | 41 | 34 | always>hold | 500 | 67 | 31.5 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **62** | 29 | 54 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **26** | 18 | 18 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はじけ弾（sub.cluster） | **42** | 32 | 24 | always>hold | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire）<br>main.hammer と組んで測る | **51** | 26 | 45 | always>jump | 500 | 67 | 35.3 | 74.25 | 34 | 6 |
| 対空バルカン（sub.aa） | **32** | 19 | 24 | always>hold | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **56** | 19 | 52 | always>hold | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **57** | 31 | 42 | always>retreat | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **50** | 25 | 39 | always>hold | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **81** | 59 | 40 | always>retreat | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **22** | 11 | 19 | always>hold | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **47** | 20 | 38 | always>hold | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **72** | 49 | 44 | always>retreat | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **58** | 33 | 47 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **32** | 18 | 26 | always>hold | 480 | 132 | 22.7 | 260 | 19 | 10 |
| めらめらボム（sub.firebomb） | **35** | 23 | 25 | always>hold | 480 | 132 | 24.2 | 260 | 19 | 14 |
| クラスター爆弾（sub.clusterbomb） | **43** | 18 | 38 | always>hold | 500 | 67 | 36.7 | 260 | 40 | 2 |
| にらみ札（sub.glare） | **57** | 30 | 47 | always>retreat | 400 | 178 | 27 | 300 | 12 | 18 |
| ぽこぽこ地雷（device.mine） | **43** | 38 | 15 | always>hold | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **53** | 44 | 15 | always>hold | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **54** | 26 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **30** | 13 | 27 | always>hold | 500 | 56 | 24.2 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **34** | 16 | 28 | always>hold | 500 | 56 | 24.2 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **51** | 26 | 37 | always>hold | 500 | 58 | 25.2 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **74** | 56 | 37 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **26** | 19 | 16 | always>retreat | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ぬかるみパッド（device.mud） | **25** | 8 | 24 | always>hold | 500 | 65 | 28.3 | 260 | 36 | -1 |
| ダッシュレッグ（legs.dash）※ | **60** | 34 | 46 | always>retreat | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **30** | 8 | 30 | always>hold | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **29** | 17 | 28 | always>retreat | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **81** | 53 | 59 | always>retreat | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **22** | 16 | 12 | always>jump | 480 | 115 | 27.9 | 260 | 21 | 4 |
| ロケットローラー（legs.roller） | **52** | 37 | 36 | always>retreat | 400 | 225 | 34.1 | 300 | 6 | 2 |
| どっしりアンカー（legs.anchor） | **55** | 20 | 50 | always>hold | 500 | 49 | 29 | 260 | 40 | 8 |
| ギャロップホイール（legs.gallop）<br>main.lance と組んで測る | **49** | 33 | 35 | always>jump | 480 | 121 | 29.3 | 62 | 9 | 6 |
| ほうきぼしロケット（legs.comet） | **78** | 53 | 51 | always>retreat | 400 | 178 | 34.1 | 300 | 6 | 4 |
| まるシールド（defense.shield）※ | **26** | 18 | 18 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **51** | 29 | 45 | always>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **15** | 8 | 12 | always>hold | 500 | 67 | 29 | 260 | 34 | 4 |
| ぶあつい鉄板（defense.plate） | **21** | 11 | 16 | always>hold | 500 | 60 | 29 | 260 | 24 | 6 |
| スポンジ装甲（defense.sponge） | **28** | 17 | 17 | always>retreat | 480 | 132 | 27.9 | 260 | 19 | 16 |
| もんしょうシールド（defense.crest）<br>main.lance と組んで測る | **58** | 38 | 46 | always>jump | 480 | 132 | 29.3 | 62 | 13 | 12 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| めらめらボム（sub.firebomb） | クラスター爆弾（sub.clusterbomb） | **0.76** | 0.71 | 0.5 | 0.9 | 0.94 |
| ポップブラスター（main.blaster） | まめつぶマシンガン（main.peagun） | **0.72** | 0.5 | 1 | 0.69 | 0.7 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.71** | 1 | 0.67 | 0.66 | 0.51 |
| ダッシュレッグ（legs.dash） | ロケットローラー（legs.roller） | **0.71** | 0.67 | 1 | 0.43 | 0.72 |
