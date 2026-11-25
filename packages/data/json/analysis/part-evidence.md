# パーツの根拠（自動対戦、エンジン 0.15.0）

> 生成物。手で直さない（`npm run parts:profile`）。相手 48 体 × ステージ 4 × シード 6。
> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸び。
> 標準の構成に入っているパーツ（※印）は、同じ枠のほかのパーツに替えたときの平均の裏返し。
> 相手の顔ぶれが同じ物差し（どちらかの見立てで足りる）: frame.L = treads。
> 相手が 4 体より少ない物差しは測っていない: hover（2体）。

| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 見立てとの食い違い |
|---|---:|---:|---:|---:|---:|---|---|---|
| ポップブラスター（main.blaster）※ | 48% | +17 | 495 | 309 | 62% | evasive +10<br>frame.L +9<br>treads +9 | frame.S -6<br>device -5 |  |
| ばらまきショット（main.scatter） | 27% | -21 | 464 | 371 | 55% | melee +65<br>armor +15<br>frame.M +5 | ranged -22<br>evasive -16<br>frame.S -11 |  |
| ロングライフル（main.rifle） | 36% | -8 | 440 | 497 | 66% | device +5 | evasive -8 |  |
| ドカンキャノン（main.cannon） | 20% | -27 | 404 | 694 | 63% | frame.S +17<br>ranged +6<br>stage.blocks +6 | melee -18<br>frame.M -9<br>evasive -9 |  |
| はねかえり弾（main.bounce） | 36% | -8 | 452 | 528 | 62% | frame.S +21 | treads -21<br>frame.L -21<br>armor -18 |  |
| 照準レーザー（main.laser） | 44% | -3 | 523 | 664 | 70% | ranged +14<br>stage.corridor +9<br>stage.blocks +8 | melee -41<br>evasive -21<br>stage.open -13 |  |
| うちあげアーム（main.upper） | 15% | -28 | 359 | 577 | 63% | device +14<br>melee +14<br>frame.M +9 | evasive -22<br>treads -21<br>frame.L -21 |  |
| ぶんぶんハンマー（main.hammer） | 37% | -10 | 466 | 711 | 82% | melee +9<br>stage.blocks +5 | evasive -15<br>guard -7<br>treads -6 |  |
| ツインガトリング（main.gatling） | 20% | -23 | 436 | 543 | 59% | melee +13 | evasive -14<br>stage.corridor -5 |  |
| ぐりぐりドリル（main.drill） | 12% | -31 | 388 | 587 | 87% | melee +11<br>device +10<br>frame.M +7 | evasive -18<br>treads -17<br>frame.L -17 |  |
| ねらい撃ちボウ（main.bow） | 19% | -29 | 366 | 354 | 67% | melee +16<br>stage.corridor +9<br>frame.M +6 | frame.S -13<br>stage.open -8<br>stage.factory -5 |  |
| カーブショット（main.curve） | 43% | 0 | 438 | 512 | 64% | frame.S +52<br>evasive +7<br>device +5 | treads -38<br>frame.L -38<br>armor -32 |  |
| ころころボム（sub.bomb） | 68% | +21 | 581 | 590 | 59% | evasive +14<br>frame.M +8<br>stage.blocks +8 | frame.S -15<br>stage.open -9<br>armor -6 |  |
| とりもちネット（sub.net） | 37% | -11 | 440 | 319 | 61% | melee +9<br>device +5<br>frame.M +5 | treads -7<br>frame.L -7<br>frame.S -6 |  |
| ちびミサイル（sub.missile）※ | 43% | +3 | 491 | 516 | 59% | frame.S +8 | melee -13<br>evasive -10<br>frame.M -5 |  |
| クラスター弾（sub.cluster） | 25% | -18 | 455 | 533 | 67% | melee +14<br>device +6<br>evasive +5 | ranged -5<br>guard -5 |  |
| 引き寄せワイヤー（sub.wire） | 30% | -17 | 436 | 708 | 60% | evasive +23<br>frame.S +9 | armor -17<br>treads -14<br>frame.L -14 |  |
| 対空バルカン（sub.aa） | 29% | -15 | 448 | 527 | 58% | melee +7<br>device +6<br>evasive +5 | frame.S -8 |  |
| しめのバズーカ（sub.shime） | 57% | +10 | 493 | 608 | 55% | frame.L +16<br>treads +16<br>melee +15 | frame.S -18<br>guard -7<br>stage.blocks -5 |  |
| 空から落下弾（sub.sky） | 48% | 0 | 505 | 302 | 58% | frame.M +10<br>guard +5 | frame.S -18<br>melee -5 |  |
| ばらまきロケット（sub.rockets） | 51% | +4 | 489 | 632 | 51% | melee +19<br>evasive +15<br>stage.blocks +5 | frame.S -8<br>stage.open -7<br>guard -7 |  |
| ねばねばボム（sub.sticky） | 54% | +6 | 507 | 298 | 62% | frame.S +12<br>stage.corridor +6 | treads -19<br>frame.L -19<br>armor -15 |  |
| ふたまたネット（sub.net2） | 20% | -23 | 412 | 540 | 59% | melee +13<br>evasive +9<br>device +7 | treads -6<br>guard -6<br>frame.L -6 |  |
| 低空ミサイル（sub.lowmissile） | 55% | +8 | 498 | 630 | 57% | evasive +14<br>melee +10<br>frame.M +6 | frame.S -12<br>stage.blocks -7 |  |
| 入れ替えビーコン（sub.swap） | 53% | +5 | 490 | 283 | 60% | melee +54<br>frame.M +13<br>evasive +9 | frame.S -23<br>ranged -18<br>treads -7 |  |
| ハッキング弾（sub.hack） | 31% | -12 | 444 | 503 | 60% | melee +43<br>evasive +15<br>frame.M +8 | ranged -14<br>frame.S -11<br>treads -9 |  |
| ぽこぽこ地雷（device.mine） | 63% | +20 | 548 | 482 | 63% | melee +17<br>device +5<br>stage.open +5 | treads -14<br>frame.L -14<br>armor -13 |  |
| 磁石ブイ（device.magnet） | 73% | +30 | 556 | 323 | 58% | frame.S +24<br>ranged +10<br>device +7 | melee -31<br>armor -22<br>treads -21 |  |
| チャフ（device.chaff） | 35% | -13 | 353 | 300 | 32% | evasive +10<br>frame.M +5 | treads -13<br>frame.L -13<br>armor -9 |  |
| ミニタレット（device.turret） | 62% | +15 | 526 | 629 | 58% | evasive +16<br>melee +10 | device -7 |  |
| ロケット砲台（device.rocketpod） | 67% | +20 | 529 | 619 | 55% | evasive +10<br>frame.L +9<br>treads +9 | frame.S -7<br>device -6 |  |
| どっかん地雷（device.bigmine） | 65% | +18 | 520 | 567 | 58% | frame.S +14<br>melee +9<br>evasive +5 | guard -8<br>armor -6<br>frame.M -5 |  |
| おとり人形（device.decoy） | 61% | +13 | 510 | 269 | 59% | guard +7 | treads -11<br>frame.L -11<br>armor -11 |  |
| ばね床（device.spring） | 52% | +9 | 514 | 503 | 60% | melee +17<br>device +6 | treads -12<br>frame.L -12<br>armor -7 |  |
| ダッシュレッグ（legs.dash）※ | 48% | -6 | 495 | 309 | 62% | frame.S +10<br>ranged +8<br>evasive +5 | melee -23<br>armor -5 |  |
| のっしり履帯（legs.treads） | 42% | -5 | 491 | 676 | 58% |  | treads -10<br>frame.L -10<br>armor -8 |  |
| ホバー（legs.hover） | 44% | 0 | 494 | 522 | 61% | frame.L +10<br>melee +10<br>treads +10 | frame.S -6 |  |
| ブースター（legs.booster） | 76% | +28 | 558 | 211 | 64% | melee +54<br>armor +14<br>frame.M +12 | frame.S -28<br>ranged -18<br>evasive -9 |  |
| テレポ装置（legs.blink） | 43% | 0 | 495 | 514 | 60% | melee +32<br>frame.L +7<br>treads +7 | ranged -11<br>frame.S -9<br>evasive -9 |  |
| まるシールド（defense.shield）※ | 43% | -7 | 491 | 516 | 59% | melee +16<br>armor +8<br>frame.L +8 | ranged -5<br>frame.S -5 |  |
| はねかえし板（defense.reflector） | 45% | -3 | 457 | 312 | 63% |  | melee -9 |  |
| 厚手アーマー（defense.armor） | 64% | +17 | 526 | 712 | 60% | frame.S +7<br>ranged +7<br>guard +5 | melee -22<br>armor -13<br>treads -12 |  |
