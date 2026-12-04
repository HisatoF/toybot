# パーツの根拠（自動対戦、エンジン 0.39.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 6 × シード 2。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。
> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。
> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: frame.L = treads。相手が 4 体より少なく測っていない物差し: hover（2体）。

## 得意・苦手と要件との差

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 32% | -5 | 340 | 368 | 72% | frame.S +15<br>evasive +5 | treads -19<br>frame.L -19<br>armor -18 | 要件にない frame.S +15 |
| ばらまきショット（main.scatter） | 28% | -4 | 320 | 369 | 56% | melee +40<br>stage.factory +9<br>frame.M +6 | ranged -13<br>treads -11<br>frame.L -11 |  |
| ロングライフル（main.rifle） | 31% | +14 | 315 | 439 | 71% | frame.L +37<br>treads +37<br>armor +32 | guard -12<br>frame.M -12<br>evasive -11 | 要件にない frame.M -12<br>要件にない guard -12 |
| ドカンキャノン（main.cannon） | 22% | +3 | 278 | 471 | 64% | frame.L +31<br>treads +31<br>armor +26 | guard -12<br>frame.M -10<br>evasive -9 | **違反** 得意 frame.S が -6<br>**違反** 苦手 melee が +12<br>要件にない guard -12 |
| はねかえり弾（main.bounce） | 35% | +18 | 333 | 432 | 72% | evasive +9<br>stage.blocks +9<br>stage.open +6 | stage.desk -7<br>melee -6<br>stage.factory -5 | **違反** 苦手 stage.open が +6 |
| 照準レーザー（main.laser） | 23% | +5 | 303 | 463 | 65% | frame.L +29<br>treads +29<br>armor +14 | melee -18<br>evasive -15<br>frame.S -14 | 要件にない frame.S -14 |
| うちあげアーム（main.upper） | 28% | +11 | 290 | 424 | 59% | stage.desk +29<br>frame.M +20<br>guard +19 | treads -34<br>frame.L -34<br>armor -24 | **違反** 苦手 evasive が +12<br>要件にない stage.desk +29<br>要件にない frame.M +20<br>要件にない guard +19<br>要件にない frame.S -15 |
| ぶんぶんハンマー（main.hammer） | 14% | -4 | 272 | 476 | 80% | frame.S +8<br>melee +7<br>guard +5 | treads -15<br>frame.L -15<br>armor -9 | **違反** 得意 armor が -9 |
| ツインガトリング（main.gatling） | 21% | +5 | 299 | 460 | 68% | frame.S +21 | treads -16<br>frame.L -16<br>melee -11 | **違反** 得意 melee が -11<br>要件にない frame.S +21 |
| ぐりぐりドリル（main.drill） | 17% | 0 | 285 | 457 | 86% | guard +14<br>evasive +11<br>frame.M +7 | melee -11<br>frame.S -11<br>armor -8 | **違反** 得意 melee が -11<br>**違反** 得意 device が -6<br>**違反** 苦手 evasive が +11<br>要件にない guard +14 |
| ねらい撃ちボウ（main.bow） | 14% | -18 | 264 | 389 | 68% | device +6<br>frame.M +6 | frame.S -13<br>evasive -8 |  |
| カーブショット（main.curve） | 43% | +27 | 332 | 416 | 64% | frame.S +22<br>evasive +19<br>stage.open +5 | melee -10<br>frame.M -9<br>stage.town -5 |  |
| ころころボム（sub.bomb） | 74% | +55 | 442 | 368 | 74% | frame.S +10<br>stage.factory +7<br>evasive +6 | stage.desk -10<br>armor -9<br>melee -7 | **違反** 苦手 frame.S が +10 |
| とりもちネット（sub.net） | 27% | -5 | 336 | 364 | 74% | stage.desk +10<br>evasive +7<br>frame.S +7 | treads -17<br>frame.L -17<br>armor -12 | 要件にない armor -12 |
| ちびミサイル（sub.missile）※ | 17% | -16 | 293 | 462 | 72% | armor +6<br>frame.L +6<br>treads +6 |  |  |
| クラスター弾（sub.cluster） | 32% | +15 | 351 | 439 | 86% | melee +8 | stage.factory -5 |  |
| 引き寄せワイヤー（sub.wire） | 17% | -1 | 303 | 472 | 71% | stage.open +7<br>evasive +6 | frame.S -7 | **違反** 得意 frame.S が -7 |
| 対空バルカン（sub.aa） | 23% | +6 | 322 | 445 | 76% | frame.S +13<br>evasive +9 | melee -12<br>stage.factory -6 | 要件にない frame.S +13<br>要件にない melee -12 |
| しめのバズーカ（sub.shime） | 58% | +40 | 398 | 404 | 65% | melee +23<br>frame.L +15<br>treads +15 | frame.S -18<br>evasive -12<br>ranged -8 | 要件にない evasive -12 |
| 空から落下弾（sub.sky） | 47% | +15 | 377 | 340 | 69% | ranged +8<br>frame.M +6<br>device +5 | melee -25<br>frame.S -17<br>evasive -15 | 要件にない melee -25 |
| ばらまきロケット（sub.rockets） | 45% | +26 | 373 | 429 | 62% | melee +19<br>frame.L +10<br>stage.factory +10 | frame.S -10<br>stage.desk -9<br>ranged -7 |  |
| ねばねばボム（sub.sticky） | 67% | +35 | 421 | 313 | 75% | guard +7<br>ranged +6<br>stage.factory +6 | melee -19<br>armor -11<br>treads -8 | 要件にない melee -19 |
| ふたまたネット（sub.net2） | 9% | -8 | 275 | 469 | 73% | armor +6<br>frame.S +6<br>frame.L +5 | melee -6<br>guard -6<br>frame.M -5 | **違反** 得意 melee が -6 |
| 低空ミサイル（sub.lowmissile） | 52% | +33 | 386 | 425 | 69% | frame.S +12<br>guard +8<br>stage.town +7 | armor -14<br>melee -13<br>treads -12 | **違反** 苦手 frame.S が +12<br>要件にない frame.L -12<br>要件にない treads -12<br>要件にない melee -13<br>要件にない armor -14 |
| スーパーボール（sub.superball） | 50% | +18 | 388 | 334 | 71% | stage.factory +7<br>device +5<br>stage.desk +5 | melee -9<br>stage.corridor -8<br>stage.blocks -6 | **違反** 得意 melee が -9 |
| 入れ替えビーコン（sub.swap） | 29% | -3 | 331 | 358 | 67% | melee +6<br>stage.desk +6 | treads -7<br>stage.town -7<br>frame.L -7 |  |
| ハッキング弾（sub.hack） | 22% | +5 | 313 | 448 | 76% | melee +33<br>armor +17<br>stage.corridor +9 | ranged -11<br>guard -11<br>frame.S -9 | 要件にない armor +17 |
| ぽこぽこ地雷（device.mine） | 37% | +20 | 356 | 431 | 74% | melee +23<br>evasive +9<br>armor +7 | ranged -8 |  |
| 磁石ブイ（device.magnet） | 63% | +46 | 375 | 280 | 73% | ranged +13<br>guard +12<br>frame.M +5 | melee -39<br>armor -10<br>treads -9 | 要件にない guard +12 |
| チャフ（device.chaff） | 23% | -9 | 299 | 373 | 45% | stage.desk +7<br>frame.M +5<br>frame.S +5 | treads -18<br>frame.L -18<br>armor -14 | 要件にない armor -14 |
| ミニタレット（device.turret） | 36% | +18 | 340 | 459 | 68% | frame.L +8<br>melee +8<br>stage.factory +8 | stage.open -7<br>stage.desk -5<br>evasive -5 | **違反** 得意 evasive が -5<br>**違反** 得意 stage.open が -7<br>**違反** 苦手 armor が +5 |
| ロケット砲台（device.rocketpod） | 37% | +18 | 353 | 458 | 67% | frame.L +10<br>treads +10<br>armor +7 | evasive -5 | **違反** 得意 evasive が -5 |
| どっかん地雷（device.bigmine） | 41% | +23 | 353 | 423 | 68% | melee +31<br>armor +9<br>frame.L +7 | ranged -11<br>frame.S -6<br>guard -5 | **違反** 得意 frame.S が -6 |
| おとり人形（device.decoy） | 52% | +20 | 374 | 318 | 71% | ranged +7<br>frame.S +5<br>stage.desk +5 | melee -19 |  |
| ばね床（device.spring） | 17% | 0 | 300 | 463 | 71% |  |  |  |
| ダッシュレッグ（legs.dash）※ | 32% | -8 | 340 | 368 | 72% | ranged +6<br>frame.S +5<br>guard +5 | melee -17<br>armor -12<br>treads -10 | 要件にない armor -12 |
| のっしり履帯（legs.treads） | 26% | +7 | 311 | 471 | 68% | frame.L +17<br>treads +17<br>armor +10 | frame.M -5 | 要件にない frame.L +17<br>要件にない treads +17 |
| ホバー（legs.hover） | 20% | +4 | 294 | 447 | 73% | frame.S +6 | melee -12 | **違反** 得意 melee が -12 |
| ブースター（legs.booster） | 49% | +17 | 373 | 322 | 72% | melee +29<br>frame.M +10<br>evasive +5 | frame.S -12<br>treads -11<br>frame.L -11 |  |
| テレポ装置（legs.blink） | 20% | +3 | 295 | 459 | 71% | armor +6<br>frame.L +5<br>treads +5 | melee -5<br>evasive -5 | **違反** 得意 melee が -5 |
| まるシールド（defense.shield）※ | 17% | +3 | 293 | 462 | 72% | melee +14 | frame.S -6<br>ranged -5<br>evasive -5 |  |
| はねかえし板（defense.reflector） | 27% | -5 | 320 | 377 | 74% |  | treads -5<br>frame.L -5 |  |
| 厚手アーマー（defense.armor） | 18% | 0 | 290 | 487 | 67% | frame.S +6 | melee -9 |  |

## 強さスコアとマシンスペック

> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード 1）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。
> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: なし、always>retreat、ejustatk>retreat、always>jump、ewind>jump、ewind>guard、ejustatk>guard。
> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。

| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| ポップブラスター（main.blaster）※ | **41** | 38 | 11 | always>jump | 400 | 178 | 34.1 | 300 | 8 | 12 |
| ばらまきショット（main.scatter） | **47** | 37 | 21 | ewind>guard | 400 | 178 | 62.4 | 180 | 6 | 10 |
| ロングライフル（main.rifle） | **40** | 35 | 13 | ewind>guard | 480 | 132 | 25.2 | 380 | 13 | 6 |
| ドカンキャノン（main.cannon） | **41** | 33 | 17 | ewind>guard | 500 | 67 | 26.9 | 330 | 34 | -2 |
| はねかえり弾（main.bounce） | **50** | 43 | 15 | ewind>guard | 480 | 132 | 28.7 | 280 | 17 | 12 |
| 照準レーザー（main.laser） | **45** | 35 | 18 | always>jump | 500 | 67 | 21.4 | 420 | 36 | -6 |
| うちあげアーム（main.upper） | **29** | 24 | 12 | always>jump | 480 | 132 | 21.2 | 50 | 13 | 12 |
| ぶんぶんハンマー（main.hammer） | **42** | 19 | 32 | always>jump | 500 | 67 | 35.5 | 74.25 | 34 | 4 |
| ツインガトリング（main.gatling） | **41** | 34 | 22 | always>jump | 480 | 132 | 33.3 | 270 | 13 | 8 |
| ぐりぐりドリル（main.drill） | **28** | 16 | 20 | always>jump | 480 | 132 | 60.4 | 48 | 15 | 10 |
| ねらい撃ちボウ（main.bow） | **26** | 20 | 13 | always>retreat | 400 | 178 | 24.7 | 340 | 8 | 10 |
| カーブショット（main.curve） | **52** | 47 | 11 | ewind>guard | 480 | 132 | 24.7 | 300 | 17 | 10 |
| ころころボム（sub.bomb） | **87** | 78 | 20 | ewind>guard | 500 | 67 | 31.7 | 260 | 42 | 6 |
| とりもちネット（sub.net） | **40** | 34 | 13 | always>retreat | 400 | 178 | 28 | 300 | 10 | 16 |
| ちびミサイル（sub.missile）※ | **38** | 30 | 20 | ewind>guard | 480 | 132 | 27.9 | 260 | 19 | 12 |
| クラスター弾（sub.cluster） | **55** | 45 | 23 | ewind>guard | 480 | 132 | 37.2 | 260 | 17 | 12 |
| 引き寄せワイヤー（sub.wire） | **35** | 23 | 20 | ewind>guard | 500 | 67 | 23.7 | 260 | 44 | 4 |
| 対空バルカン（sub.aa） | **41** | 33 | 21 | ejustatk>guard | 480 | 132 | 45 | 260 | 19 | 14 |
| しめのバズーカ（sub.shime） | **76** | 64 | 24 | ewind>guard | 500 | 67 | 22.6 | 260 | 40 | 4 |
| 空から落下弾（sub.sky） | **52** | 48 | 8 | ewind>guard | 400 | 178 | 35.4 | 300 | 6 | 14 |
| ばらまきロケット（sub.rockets） | **71** | 55 | 27 | ewind>guard | 500 | 67 | 34.3 | 260 | 40 | 4 |
| ねばねばボム（sub.sticky） | **73** | 68 | 17 | ewind>guard | 400 | 178 | 35.9 | 300 | 8 | 16 |
| ふたまたネット（sub.net2） | **24** | 18 | 15 | ewind>guard | 480 | 132 | 23.2 | 260 | 19 | 14 |
| 低空ミサイル（sub.lowmissile） | **70** | 58 | 20 | ewind>guard | 500 | 67 | 31.9 | 260 | 42 | 2 |
| スーパーボール（sub.superball） | **60** | 55 | 11 | ewind>guard | 400 | 178 | 36 | 300 | 7 | 14 |
| 入れ替えビーコン（sub.swap） | **51** | 38 | 23 | always>retreat | 400 | 178 | 28.1 | 300 | 8 | 12 |
| ハッキング弾（sub.hack） | **41** | 31 | 21 | ewind>guard | 480 | 132 | 22.7 | 260 | 19 | 10 |
| ぽこぽこ地雷（device.mine） | **55** | 47 | 18 | ewind>guard | 480 | 132 | 27.9 | 260 | 13 | 6 |
| 磁石ブイ（device.magnet） | **70** | 65 | 9 | ewind>jump | 480 | 132 | 27.9 | 260 | 9 | 4 |
| チャフ（device.chaff） | **39** | 28 | 20 | always>retreat | 400 | 178 | 34.1 | 300 | 2 | 6 |
| ミニタレット（device.turret） | **52** | 43 | 20 | ejustatk>guard | 500 | 67 | 29 | 260 | 32 | -8 |
| ロケット砲台（device.rocketpod） | **57** | 50 | 19 | always>jump | 500 | 67 | 29 | 260 | 30 | -8 |
| どっかん地雷（device.bigmine） | **64** | 51 | 23 | ewind>guard | 500 | 67 | 29 | 260 | 34 | -6 |
| おとり人形（device.decoy） | **62** | 59 | 7 | ewind>guard | 400 | 178 | 34.1 | 300 | 2 | 4 |
| ばね床（device.spring） | **35** | 29 | 19 | ewind>guard | 480 | 132 | 27.9 | 260 | 11 | 4 |
| ダッシュレッグ（legs.dash）※ | **41** | 38 | 11 | always>jump | 400 | 178 | 34.1 | 300 | 8 | 12 |
| のっしり履帯（legs.treads） | **50** | 36 | 26 | ewind>guard | 500 | 58 | 29 | 260 | 38 | 8 |
| ホバー（legs.hover） | **41** | 33 | 19 | always>jump | 480 | 138 | 27.9 | 260 | 24 | 10 |
| ブースター（legs.booster） | **60** | 55 | 12 | ewind>guard | 400 | 183 | 34.1 | 300 | 8 | 6 |
| テレポ装置（legs.blink） | **38** | 30 | 19 | ewind>guard | 480 | 115 | 27.9 | 260 | 21 | 4 |
| まるシールド（defense.shield）※ | **38** | 30 | 20 | ewind>guard | 480 | 132 | 27.9 | 260 | 19 | 12 |
| はねかえし板（defense.reflector） | **36** | 30 | 12 | ejustatk>retreat | 400 | 178 | 34.1 | 300 | 10 | 10 |
| 厚手アーマー（defense.armor） | **30** | 21 | 13 | ewind>jump | 500 | 67 | 29 | 260 | 34 | 4 |

## 似たもの

> 同じ枠で総合 0.7 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（`npm run parts:similar -- <パーツ>` で1つずつ）。

| パーツ | 似ているパーツ | 総合 | 要件 | 仕組み | 数値 | 戦い方 |
|---|---|---:|---:|---:|---:|---:|
| うちあげアーム（main.upper） | ぐりぐりドリル（main.drill） | **0.76** | 1 | 0.5 | 0.7 | 0.84 |
| ぽこぽこ地雷（device.mine） | ばね床（device.spring） | **0.73** | 1 | 0.67 | 0.66 | 0.61 |
