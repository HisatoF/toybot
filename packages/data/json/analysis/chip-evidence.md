# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.24.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +38 | 100% | 4.44 | sub.shime | frame.L +19<br>treads +19 | frame.S -34<br>device -10 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +37 | 95% | 3.19 | sub.shime | frame.L +20<br>treads +20 | frame.S -29<br>stage.factory -7 |
| always>finish | 常に | 締めの一発 | +36 | 100% | 5.92 | sub.shime | frame.L +22<br>treads +22 | frame.S -28<br>device -10 |
| always>dodge | 常に | 回避ダッシュ | +31 | 100% | 14.27 | legs.booster | melee +29<br>armor +11 | frame.S -21<br>ranged -10 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +27 | 100% | 9.41 | legs.booster | melee +39<br>armor +23 | frame.S -36<br>evasive -17 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +23 | 100% | 7.07 |  | frame.L +19<br>treads +19 | frame.S -17<br>stage.open -7 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +23 | 100% | 4.22 | device.mine | melee +39<br>frame.M +9 | frame.S -19<br>ranged -13 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +21 | 100% | 3.32 | sub.shime | evasive +9<br>frame.M +8 | frame.S -17<br>device -9 |
| always>place | 常に | 設置物を置く | +21 | 100% | 4.5 | device.mine | melee +39<br>stage.corridor +15 | frame.S -23<br>evasive -14 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +20 | 65% | 2.32 | sub.shime | evasive +25<br>frame.L +10 | frame.S -9<br>device -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +19 | 100% | 4.56 |  | frame.L +13<br>treads +13 | melee -13<br>frame.S -13 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +19 | 95% | 8.14 | legs.booster | melee +25<br>armor +8 | frame.S -12<br>evasive -11 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +19 | 77% | 6.52 | legs.booster | melee +16<br>frame.L +13 | frame.S -21<br>stage.corridor -11 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +18 | 99% | 2.9 |  | frame.L +14<br>treads +14 | frame.S -14<br>melee -12 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +18 | 76% | 3.81 |  | frame.L +15<br>treads +15 | frame.S -16<br>device -6 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +18 | 100% | 3.8 | sub.net device.mine | melee +45<br>evasive +11 | frame.S -17<br>ranged -15 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +18 | 99% | 6.2 | sub.net legs.booster | melee +47<br>frame.M +11 | frame.S -18<br>ranged -16 |
| always>strafe | 常に | 横に回り込む | +17 | 100% | 1.19 |  | evasive +13<br>guard +9 | melee -21<br>frame.S -13 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +17 | 73% | 3.1 | sub.shime | frame.L +20<br>treads +20 | frame.S -10<br>stage.blocks -5 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +17 | 97% | 3.14 | device.mine | melee +20<br>frame.L +10 | frame.S -13<br>ranged -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +17 | 40% | 1.64 | device.mine | melee +38<br>frame.M +7 | frame.S -17<br>ranged -12 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +17 | 100% | 3.99 | sub.wire device.mine | guard +12<br>frame.M +9 | frame.S -13<br>armor -10 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +17 | 99% | 3.44 | device.mine | melee +22<br>evasive +12 | stage.factory -7<br>stage.blocks -7 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +17 | 50% | 3.53 | legs.booster | melee +51<br>armor +20 | evasive -25<br>frame.S -22 |
| always>retreat | 常に | 距離をとる | +16 | 100% | 1.13 |  | evasive +13<br>guard +7 | frame.S -9<br>stage.open -8 |
| wall>finish | 自分が壁際 | 締めの一発 | +16 | 93% | 3.06 | sub.shime | melee +20<br>armor +13 | frame.S -18<br>device -8 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +16 | 96% | 7.72 | legs.booster | melee +36<br>armor +19 | evasive -18<br>frame.S -15 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +15 | 97% | 4.21 |  | frame.L +20<br>treads +20 | frame.S -17<br>evasive -9 |
| far>finish | 敵が射程外 | 締めの一発 | +15 | 77% | 2.66 | sub.shime | evasive +13<br>stage.open +8 | frame.S -15<br>melee -13 |
| emelee>place | 敵が近接武器 | 設置物を置く | +15 | 25% | 1.48 | device.mine | melee +45<br>armor +12 | ranged -15<br>frame.S -15 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +15 | 25% | 3.46 | legs.booster | melee +45<br>armor +10 | ranged -15<br>frame.S -15 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +14 | 75% | 7.6 |  | frame.L +31<br>treads +31 | frame.S -9<br>stage.factory -8 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +14 | 100% | 3.58 |  | frame.L +23<br>treads +23 | frame.S -12<br>stage.corridor -8 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +14 | 73% | 2.94 |  | frame.L +21<br>treads +21 | frame.S -14<br>device -7 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +13 | 100% | 6.82 |  | frame.L +12<br>treads +12 | frame.S -17 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +13 | 100% | 5.16 |  | frame.L +14<br>melee +14 | frame.S -17<br>evasive -17 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +13 | 95% | 2.16 | sub.shime | evasive +17<br>frame.M +7 | frame.S -11<br>treads -7 |
| wall>place | 自分が壁際 | 設置物を置く | +13 | 92% | 3.21 | device.mine | melee +34<br>armor +12 | frame.S -15<br>ranged -11 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +13 | 77% | 2.79 | device.mine | melee +18<br>evasive +8 | ranged -6<br>stage.open -5 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +13 | 88% | 6.67 | legs.booster | melee +22<br>armor +14 | frame.S -13<br>evasive -13 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +13 | 100% | 7.03 | legs.booster | melee +22<br>armor +14 | frame.S -26<br>evasive -18 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +12 | 85% | 3.14 |  |  | stage.corridor -6<br>frame.S -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +12 | 95% | 3.69 |  | frame.L +20<br>treads +20 | stage.corridor -11<br>frame.S -11 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +12 | 99% | 4.07 |  | guard +5 | frame.S -10 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +12 | 58% | 1.52 | sub.shime | evasive +18<br>guard +5 | treads -7<br>frame.L -7 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +12 | 84% | 5.89 | legs.booster | melee +9<br>frame.M +5 | frame.S -10 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +12 | 40% | 3.92 | legs.booster | guard +12<br>frame.M +10 | treads -12<br>frame.S -12 |
| far>retreat | 敵が射程外 | 距離をとる | +11 | 100% | 1.75 |  | evasive +14<br>stage.corridor +13 | treads -9<br>frame.L -9 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +11 | 76% | 9.6 |  | evasive +25 | melee -9<br>device -6 |
| far>strafe | 敵が射程外 | 横に回り込む | +10 | 100% | 6.07 |  | stage.blocks +12<br>frame.L +8 | stage.corridor -10<br>stage.factory -8 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +10 | 100% | 4.7 | sub.wire | guard +5 | armor -8<br>treads -7 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +10 | 86% | 2.42 | device.mine | melee +13<br>evasive +8 | frame.S -12 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +10 | 89% | 2.54 | device.mine | melee +13<br>evasive +9 | frame.S -8<br>stage.open -6 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +9 | 99% | 4.29 |  | frame.L +13<br>treads +13 | frame.S -13<br>stage.blocks -10 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +9 | 97% | 1.08 |  | frame.L +11<br>treads +11 | stage.corridor -9<br>frame.S -9 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +9 | 76% | 7.43 |  | frame.L +16<br>treads +16 | frame.S -11<br>stage.corridor -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +9 | 25% | 1.39 | sub.shime | melee +28<br>armor +20 | ranged -9<br>frame.S -9 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +9 | 73% | 2.46 | device.mine | evasive +10<br>melee +10 | stage.factory -7 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +9 | 100% | 6.92 | legs.booster | stage.factory +7<br>armor +5 | frame.S -7 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +9 | 73% | 5.4 | legs.booster | frame.L +17<br>treads +17 | stage.corridor -15<br>frame.S -11 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +9 | 65% | 2.24 | device.spring legs.booster | melee +20<br>armor +12 | frame.S -13<br>ranged -7 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +8 | 98% | 4.22 | sub.net | melee +6<br>stage.corridor +5 | device -6 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +8 | 56% | 1.84 | sub.shime device.spring | melee +18 | ranged -6<br>frame.S -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +8 | 39% | 1.42 | device.mine | guard +8<br>frame.M +6 | treads -8<br>frame.S -8 |
| far>place | 敵が射程外 | 設置物を置く | +8 | 100% | 2.59 | device.mine | evasive +10<br>stage.corridor +8 | treads -6<br>frame.L -6 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +8 | 100% | 7.05 | sub.wire legs.booster | stage.blocks +6 | stage.open -5 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +7 | 76% | 8.21 |  | frame.L +13<br>treads +13 | frame.S -15<br>device -7 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +7 | 25% | 1.9 |  | melee +22<br>frame.L +18 | ranged -7<br>frame.S -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +7 | 41% | 1.55 | sub.shime | melee +22<br>armor +14 | frame.S -10<br>ranged -7 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +7 | 39% | 1.48 | device.mine | guard +7<br>frame.M +6 | treads -7<br>frame.S -7 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +6 | 97% | 1.03 |  | evasive +8<br>stage.blocks +8 | frame.S -6 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +6 | 56% | 5.92 |  | stage.blocks +11<br>frame.L +7 | stage.open -6<br>stage.corridor -5 |
| always>focus | 常に | 集中射撃 | +6 | 100% | 6.56 |  | evasive +11<br>stage.blocks +10 | stage.corridor -8<br>frame.S -8 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +6 | 87% | 2.94 |  |  |  |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +6 | 39% | 2.17 |  | melee +12 | frame.S -6<br>evasive -6 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +6 | 38% | 1.79 |  | guard +6<br>frame.M +5 | treads -6<br>frame.S -6 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +5 | 65% | 8.3 |  | stage.factory +5 | stage.open -5<br>stage.corridor -5 |
| wall>retreat | 自分が壁際 | 距離をとる | +5 | 95% | 2.31 |  | guard +5 | frame.S -8 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +5 | 74% | 3.77 |  | evasive +8 | frame.S -6<br>stage.open -5 |
| far>focus | 敵が射程外 | 集中射撃 | +5 | 100% | 3.92 |  | armor +5<br>evasive +5 | device -8<br>stage.corridor -6 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +5 | 76% | 3.55 |  | frame.L +13<br>treads +13 | frame.S -11<br>stage.open -8 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +5 | 99% | 3.62 |  | evasive +8<br>stage.factory +5 | melee -9<br>stage.corridor -8 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +5 | 40% | 3.05 | legs.booster | melee +9<br>frame.M +5 | evasive -10<br>treads -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +4 | 75% | 7.58 |  | frame.L +11<br>treads +11 | stage.factory -6 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +4 | 38% | 5.33 |  | evasive +8 |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +4 | 85% | 0.92 |  |  | stage.corridor -8<br>frame.S -6 |
| wall>strafe | 自分が壁際 | 横に回り込む | +4 | 95% | 5.6 |  | frame.L +9<br>treads +9 | stage.corridor -7<br>frame.S -5 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +4 | 75% | 5.86 |  | evasive +9<br>stage.blocks +8 | treads -6<br>melee -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +4 | 73% | 2.91 |  | frame.L +8<br>treads +8 | stage.open -8<br>frame.S -6 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +4 | 100% | 4.42 |  | frame.L +13<br>treads +13 | stage.corridor -9<br>frame.S -7 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +4 | 65% | 2.71 |  | stage.blocks +7<br>evasive +6 | stage.corridor -7 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +4 | 63% | 1.78 | device.mine |  | frame.S -6 |
| far>guard | 敵が射程外 | 盾を構える | +4 | 100% | 9.11 |  | evasive +17<br>stage.blocks +11 | stage.corridor -11 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +4 | 64% | 8.19 |  | stage.blocks +9 | device -5 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +3 | 85% | 0.89 |  | evasive +5 |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  | melee +6<br>stage.blocks +5 |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 38% | 4.52 |  |  | stage.corridor -5 |
| always>hide | 常に | 障害物に隠れる | +3 | 75% | 0.78 |  | stage.corridor +6 | frame.S -12<br>melee -7 |
| wall>focus | 自分が壁際 | 集中射撃 | +3 | 95% | 3.63 |  | frame.L +7<br>treads +7 | stage.corridor -9 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +3 | 100% | 3.43 | sub.wire | frame.S +7<br>stage.open +7 | stage.blocks -7 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +3 | 20% | 0.91 | main.hammer | evasive +10 |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +3 | 20% | 0.88 |  | evasive +13<br>stage.factory +5 |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +3 | 59% | 2.13 | sub.shime | stage.blocks +8<br>frame.L +5 | frame.S -5 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 20% | 1.62 |  | evasive +11 |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +2 | 20% | 1.55 |  | evasive +7 | frame.S -7<br>device -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +2 | 48% | 1.08 |  | stage.blocks +7<br>evasive +6 | stage.open -6 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 64% | 2.16 | device.spring |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +2 | 38% | 4.77 |  | evasive +10 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +2 | 20% | 1.59 |  | evasive +7 |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | +2 | 25% | 0.25 |  | stage.blocks +5 |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | +2 | 75% | 7.11 |  |  | frame.S -8<br>device -5 |
| far>hide | 敵が射程外 | 障害物に隠れる | +2 | 75% | 4.03 |  | frame.L +5<br>treads +5 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +2 | 70% | 12.06 |  | frame.L +6<br>treads +6 |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +2 | 65% | 2.7 |  |  | evasive -6 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +2 | 99% | 3.12 | sub.net |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 64% | 1.61 | device.spring | melee +9 |  |
| always>lunge | 常に | 踏み込み | +2 | 99% | 6.08 | main.hammer | frame.S +12<br>ranged +7 | melee -20<br>armor -10 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +2 | 42% | 1.97 | main.hammer | stage.corridor +5 | melee -8 |
| far>lunge | 敵が射程外 | 踏み込み | +2 | 99% | 6.05 | main.hammer | frame.S +13<br>ranged +7 | melee -22<br>armor -9 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +2 | 84% | 3.48 | main.hammer | evasive +16<br>ranged +6 | melee -18<br>device -7 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +2 | 97% | 4.18 | main.hammer sub.net |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +2 | 20% | 0.76 | device.mine | evasive +7 |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 87% | 0.91 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | +1 | 38% | 4.94 |  | evasive +6 |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 65% | 4.02 |  | evasive +5<br>stage.factory +5 |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 100% | 6.05 | sub.wire |  |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | +1 | 48% | 0.9 |  | evasive +7<br>stage.blocks +7 | armor -8<br>treads -6 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +1 | 65% | 6.21 |  | armor +8<br>frame.L +7 | evasive -8<br>frame.S -6 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 38% | 4.64 |  | evasive +7 |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | +1 | 48% | 1 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +1 | 65% | 6.26 |  | armor +7<br>frame.L +6 |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +1 | 99% | 5.42 | sub.net |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 64% | 2.17 | device.spring | evasive +7 |  |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | +1 | 63% | 0.66 |  |  | frame.S -5 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | +1 | 38% | 0.65 |  | evasive +8 | melee -5<br>armor -5 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +1 | 57% | 6.32 |  | guard +7<br>frame.M +6 | frame.S -9<br>treads -5 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +1 | 29% | 4.19 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +1 | 97% | 3.76 |  | evasive +6<br>stage.blocks +6 | stage.corridor -5 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 87% | 2.63 |  | evasive +5 |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 39% | 1.62 |  | frame.L +7<br>treads +7 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 20% | 0.86 |  |  | frame.S -8 |
| wall>lunge | 自分が壁際 | 踏み込み | +1 | 85% | 2.46 | main.hammer | evasive +9 | melee -8<br>device -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +1 | 26% | 0.39 | main.hammer | evasive +5 |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +1 | 38% | 1.63 |  | stage.blocks +5 |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +1 | 63% | 1.9 | device.spring | stage.open +7 | treads -8<br>stage.corridor -8 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +1 | 3% | 0.04 | device.mine |  |  |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +1 | 75% | 7.29 |  | frame.L +11<br>treads +11 | frame.S -11<br>evasive -7 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | 0 | 75% | 6.85 |  |  | frame.S -8 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | 0 | 38% | 4.47 |  | evasive +5 |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | 0 | 20% | 1.62 |  |  |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | 0 | 87% | 0.91 |  | stage.blocks +6 | melee -6 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 25% | 0.25 |  | stage.blocks +6<br>evasive +5 | armor -6<br>treads -5 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | 0 | 100% | 3.65 |  | armor +12<br>frame.L +12 | frame.S -15<br>device -7 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | 0 | 38% | 4.42 |  | evasive +8 |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 19% | 0.19 |  | evasive +5 |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | 0 | 65% | 1.58 |  | frame.L +7<br>treads +7 | frame.S -12 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 15% | 1.31 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | 0 | 85% | 2.91 |  | evasive +6 |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 38% | 1.57 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 25% | 1.53 |  | frame.L +7<br>treads +7 |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 38% | 1.72 |  |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.04 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 48% | 4.11 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 65% | 2.32 | device.spring |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | 0 | 62% | 4.26 | legs.booster | frame.L +5<br>treads +5 | evasive -7 |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 38% | 4.64 |  | evasive +6 |  |
| emelee>hold | 敵が近接武器 | その場に留まる | -1 | 25% | 0.25 |  | evasive +6<br>stage.blocks +5 | treads -9<br>frame.L -9 |
| near>hold | 敵が近い（120以内） | その場に留まる | -1 | 48% | 0.77 |  | evasive +8 | treads -9<br>frame.L -9 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 38% | 4.29 |  | evasive +6 |  |
| eguard>approach | 敵がシールド中 | 接近する | -1 | 38% | 4.53 |  | evasive +8 |  |
| emelee>approach | 敵が近接武器 | 接近する | -1 | 25% | 0.25 |  | evasive +6<br>stage.blocks +5 | treads -9<br>frame.L -9 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -1 | 100% | 5.96 | sub.wire |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | -1 | 20% | 1.53 |  |  | evasive -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 76% | 7.01 |  | stage.corridor +5 | frame.S -8 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -1 | 73% | 0.75 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -1 | 29% | 3.81 |  | evasive +8 |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 74% | 3.86 | sub.net |  | treads -7<br>frame.L -7 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -1 | 75% | 4.49 | sub.wire | stage.corridor +5 | stage.factory -5 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -1 | 99% | 5.01 | main.hammer sub.wire | stage.blocks +8 |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -1 | 99% | 5.89 | sub.net | evasive +6<br>stage.corridor +6 | stage.blocks -6 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -1 | 100% | 6.02 | sub.wire |  |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -1 | 100% | 12.43 |  | evasive +8<br>stage.corridor +5 | melee -7<br>armor -5 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | -1 | 20% | 1.63 | legs.booster | melee +5 | frame.S -9 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 75% | 7.01 |  |  | evasive -11<br>stage.corridor -8 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -2 | 20% | 1.47 |  |  | evasive -7 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -2 | 100% | 6.02 | sub.wire |  | frame.S -5 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -2 | 99% | 5.63 | sub.net |  | frame.S -8<br>evasive -6 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -2 | 99% | 5.48 | sub.net |  | treads -5<br>frame.L -5 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | -2 | 64% | 2.18 | device.spring | stage.open +8 | melee -11<br>stage.factory -7 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -2 | 100% | 5.9 | sub.wire |  |  |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -2 | 86% | 1.45 | main.hammer |  | guard -5 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | -2 | 58% | 1.42 | main.hammer device.spring | frame.S +6 | melee -6 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -2 | 87% | 7.55 |  |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 38% | 4.93 |  |  |  |
| emelee>guard | 敵が近接武器 | 盾を構える | -2 | 25% | 3.79 |  |  | treads -8<br>frame.L -8 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -2 | 38% | 7.48 |  |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -3 | 100% | 5.93 | sub.wire |  | frame.S -6 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -3 | 99% | 4.79 | sub.net |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 4.42 |  | frame.L +8<br>treads +8 |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -3 | 99% | 2.75 |  | armor +8<br>frame.L +8 | evasive -13 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -3 | 75% | 2.18 | main.hammer | evasive +5<br>stage.corridor +5 | melee -10<br>stage.blocks -5 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -3 | 43% | 2.33 | main.hammer | stage.blocks +5 | melee -8<br>evasive -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -3 | 61% | 1.13 | main.hammer | frame.L +6<br>treads +6 | melee -5 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -3 | 85% | 8.94 |  |  |  |
| wall>guard | 自分が壁際 | 盾を構える | -3 | 95% | 9.73 |  |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -3 | 99% | 7.02 |  | stage.factory +5 | stage.open -5 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -4 | 76% | 7.22 |  |  | frame.S -6 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -4 | 99% | 4.94 | sub.net | stage.corridor +5 | stage.blocks -5 |
| far>approach | 敵が射程外 | 接近する | -4 | 100% | 8.64 |  | armor +7<br>frame.L +7 | frame.S -9 |
| near>approach | 敵が近い（120以内） | 接近する | -4 | 48% | 0.63 |  |  | melee -7<br>armor -7 |
| nolos>approach | 敵が障害物で見えない | 接近する | -4 | 65% | 14.13 |  | frame.L +7<br>treads +7 |  |
| always>keep | 常に | 射程ギリギリを保つ | -4 | 100% | 1.21 |  | armor +10<br>frame.L +9 | frame.S -13<br>stage.corridor -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -4 | 97% | 1.09 |  | frame.L +9<br>treads +9 | evasive -7 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -4 | 65% | 0.67 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -4 | 47% | 1.54 | device.spring | evasive +8<br>ranged +7 | melee -21<br>armor -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -4 | 96% | 2.67 | main.hammer | frame.S +6 | melee -8 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 25% | 1.31 | main.hammer |  | melee -13<br>armor -5 |
| always>guard | 常に | 盾を構える | -4 | 100% | 21.29 |  | stage.corridor +6 | stage.factory -7 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -4 | 97% | 11.03 |  | stage.blocks +7 | evasive -7<br>stage.open -6 |
| wall>approach | 自分が壁際 | 接近する | -5 | 95% | 13.76 |  | stage.blocks +5 |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 95% | 6.19 |  |  |  |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -6 | 76% | 6.96 |  |  | evasive -15<br>stage.open -8 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -7 | 100% | 4.9 |  |  | stage.open -5<br>frame.S -5 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -7 | 99% | 3.14 |  |  | evasive -8 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -7 | 85% | 0.95 |  | armor +7<br>frame.L +7 | evasive -12<br>frame.S -5 |
| far>hold | 敵が射程外 | その場に留まる | -8 | 100% | 1.83 |  | melee +12<br>frame.L +11 | frame.S -19<br>stage.open -11 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -8 | 64% | 1.99 | device.spring | frame.S +9<br>ranged +9 | melee -26<br>armor -7 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -8 | 87% | 0.92 |  |  | evasive -13 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -8 | 87% | 0.95 |  | armor +8<br>frame.L +8 | evasive -10<br>frame.S -6 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -8 | 57% | 1.7 | main.hammer | frame.S +5<br>stage.corridor +5 | melee -11<br>stage.factory -5 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -8 | 99% | 4.46 | main.hammer | stage.corridor +11<br>frame.S +8 | melee -17<br>treads -5 |
| wall>hold | 自分が壁際 | その場に留まる | -9 | 95% | 1.19 |  |  | evasive -10<br>frame.S -5 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -9 | 97% | 1.05 |  | armor +5<br>melee +5 | frame.S -10<br>evasive -10 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -9 | 85% | 0.91 |  |  | stage.open -8<br>evasive -5 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -9 | 64% | 1.95 | device.spring | evasive +10<br>frame.S +10 | melee -29<br>armor -10 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -10 | 97% | 1.08 |  | stage.blocks +7<br>armor +6 | evasive -13<br>frame.S -11 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -10 | 87% | 0.94 |  | armor +6<br>melee +6 | evasive -14<br>frame.S -9 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -10 | 100% | 6.34 |  | stage.blocks +6 | frame.S -9<br>evasive -8 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -10 | 99% | 4.15 |  |  | evasive -8<br>frame.S -5 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -11 | 85% | 0.95 |  | frame.M +5 | evasive -15<br>frame.S -11 |
| always>approach | 常に | 接近する | -11 | 100% | 1.13 |  | guard +5<br>stage.blocks +5 | evasive -13<br>frame.S -12 |
| always>hold | 常に | その場に留まる | -13 | 100% | 1.19 |  | guard +8<br>frame.M +7 | frame.S -18<br>evasive -12 |
