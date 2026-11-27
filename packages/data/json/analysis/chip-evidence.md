# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.26.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +38 | 100% | 4.39 | sub.shime | frame.L +16<br>treads +16 | frame.S -24<br>device -10 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +35 | 94% | 3.02 | sub.shime | frame.L +11<br>treads +11 | frame.S -24<br>melee -9 |
| always>finish | 常に | 締めの一発 | +34 | 100% | 5.85 | sub.shime | armor +8<br>frame.L +8 | frame.S -22<br>device -10 |
| always>dodge | 常に | 回避ダッシュ | +27 | 100% | 14.06 | legs.booster | melee +11<br>armor +8 | frame.S -14<br>stage.corridor -9 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +24 | 100% | 4.15 | device.mine | melee +29<br>stage.blocks +11 | frame.S -16<br>ranged -10 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +24 | 100% | 9.27 | legs.booster | melee +19<br>armor +11 | frame.S -16<br>stage.corridor -9 |
| always>place | 常に | 設置物を置く | +23 | 100% | 4.51 | device.mine | melee +38<br>stage.blocks +16 | ranged -13<br>stage.open -12 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +20 | 77% | 6.48 | legs.booster | frame.L +14<br>treads +14 | frame.S -10<br>stage.corridor -7 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +19 | 98% | 3.66 | sub.net device.mine | melee +31<br>evasive +9 | stage.desk -13<br>ranged -10 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +19 | 97% | 7.7 | legs.booster | melee +26<br>armor +12 | evasive -13<br>frame.S -11 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +18 | 73% | 3.06 |  | frame.L +28<br>treads +28 | frame.S -14<br>device -7 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +18 | 100% | 3.95 | sub.wire device.mine | melee +12<br>guard +11 | frame.S -10<br>stage.desk -8 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +17 | 100% | 7.13 |  | frame.L +16<br>treads +16 | stage.desk -13<br>frame.S -12 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +17 | 95% | 4.04 |  | frame.L +19<br>treads +19 | frame.S -12<br>stage.factory -7 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +17 | 77% | 3.82 |  | frame.L +13<br>melee +13 | frame.S -15 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +17 | 66% | 2.32 | sub.shime | evasive +27<br>stage.open +8 | melee -13<br>frame.S -5 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +17 | 73% | 3 | sub.shime | evasive +11<br>frame.L +9 | melee -12<br>frame.S -9 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +17 | 48% | 3.58 | legs.booster | melee +39<br>frame.M +8 | frame.S -16<br>ranged -13 |
| always>strafe | 常に | 横に回り込む | +16 | 100% | 1.19 |  | guard +5<br>ranged +5 | melee -14<br>frame.S -7 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +16 | 100% | 4.53 |  | guard +7<br>frame.L +6 | frame.S -15<br>melee -11 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +16 | 99% | 2.87 |  | frame.L +12<br>treads +12 | frame.S -16<br>melee -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +16 | 96% | 3.88 |  | melee +21<br>frame.L +20 | frame.S -16<br>stage.corridor -9 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +16 | 99% | 3.15 | sub.shime | evasive +16<br>stage.corridor +8 | frame.S -9<br>device -9 |
| wall>finish | 自分が壁際 | 締めの一発 | +16 | 93% | 2.96 | sub.shime | stage.corridor +11<br>armor +9 | frame.S -11<br>stage.factory -7 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +16 | 99% | 7.11 | legs.booster | stage.desk +12<br>frame.M +7 | frame.S -14<br>stage.corridor -9 |
| emelee>place | 敵が近接武器 | 設置物を置く | +15 | 25% | 1.46 | device.mine | melee +46<br>armor +13 | ranged -15<br>frame.S -15 |
| wall>place | 自分が壁際 | 設置物を置く | +15 | 95% | 3.28 | device.mine | melee +22<br>stage.blocks +6 | frame.S -8<br>ranged -7 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +15 | 76% | 2.83 | device.mine | melee +20<br>frame.L +13 | frame.S -13<br>ranged -7 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +14 | 100% | 5.27 |  | melee +18<br>frame.L +7 | evasive -14<br>frame.S -12 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +14 | 73% | 2.48 | device.mine | stage.blocks +15<br>evasive +12 | stage.open -10 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +14 | 100% | 3.45 | device.mine | melee +20<br>frame.L +13 | frame.S -10<br>ranged -7 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +14 | 97% | 8.34 | legs.booster | melee +9<br>stage.desk +9 | stage.blocks -7<br>frame.S -5 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +14 | 88% | 5.63 | legs.booster | melee +27<br>armor +6 | ranged -9<br>evasive -6 |
| far>finish | 敵が射程外 | 締めの一発 | +13 | 76% | 2.58 | sub.shime | evasive +15<br>stage.open +10 | melee -15<br>stage.factory -7 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +13 | 85% | 2.88 | sub.shime | armor +7<br>evasive +7 | stage.desk -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +13 | 38% | 1.64 | device.mine | melee +25<br>frame.L +7 | frame.S -13<br>evasive -9 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +12 | 85% | 3.08 |  | frame.L +16<br>treads +16 | frame.S -10<br>device -5 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +12 | 86% | 2.9 | device.mine | melee +21<br>frame.L +7 | frame.S -10<br>ranged -7 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +12 | 73% | 5.43 | legs.booster | frame.L +14<br>treads +14 | evasive -11<br>melee -9 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +12 | 98% | 6.2 | sub.net legs.booster | melee +41<br>armor +11 | frame.S -19<br>ranged -14 |
| always>retreat | 常に | 距離をとる | +11 | 100% | 1.12 |  | evasive +18<br>stage.blocks +12 | stage.desk -11<br>stage.open -7 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +11 | 96% | 1.05 |  | evasive +10<br>stage.open +8 | frame.S -12<br>melee -8 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +11 | 96% | 2.21 | sub.shime | stage.corridor +9<br>evasive +7 | stage.desk -5<br>stage.blocks -5 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +11 | 95% | 3.13 | device.mine | melee +15<br>frame.L +7 | frame.S -8<br>ranged -5 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +11 | 83% | 5.96 | legs.booster | stage.open +7<br>armor +6 | evasive -9<br>frame.S -6 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +10 | 88% | 3.43 |  | frame.L +8<br>treads +8 | frame.S -13<br>stage.corridor -11 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +10 | 60% | 1.48 | sub.shime | evasive +12<br>stage.corridor +8 | stage.factory -6<br>armor -5 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +10 | 25% | 3.25 | legs.booster | melee +29<br>frame.M +6 | ranged -10<br>frame.S -10 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +9 | 75% | 7.38 |  | frame.L +15<br>treads +15 | stage.desk -7<br>stage.factory -5 |
| far>place | 敵が射程外 | 設置物を置く | +9 | 100% | 2.53 | device.mine | evasive +15<br>stage.desk +5 | stage.corridor -12<br>device -5 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +9 | 87% | 6.22 | legs.booster | armor +5<br>stage.desk +5 | evasive -7<br>stage.corridor -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +9 | 38% | 3.68 | legs.booster | guard +9<br>frame.M +8 | treads -9<br>frame.S -9 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +8 | 100% | 6.61 |  | stage.corridor +9<br>frame.L +7 | frame.S -15<br>stage.desk -7 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +8 | 85% | 3.3 |  | melee +12<br>frame.L +8 | frame.S -7 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +8 | 100% | 4.72 | sub.wire | guard +5 | treads -6<br>frame.L -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +8 | 86% | 2.46 | device.mine | evasive +10<br>stage.factory +8 | stage.open -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +7 | 96% | 1.02 |  | stage.blocks +6<br>stage.corridor +6 | frame.S -7<br>stage.desk -6 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +7 | 85% | 0.9 |  | evasive +7<br>frame.L +5 | stage.desk -7<br>frame.S -6 |
| far>retreat | 敵が射程外 | 距離をとる | +7 | 100% | 1.76 |  | evasive +16<br>stage.blocks +9 | stage.desk -13<br>armor -6 |
| far>strafe | 敵が射程外 | 横に回り込む | +7 | 100% | 5.83 |  | frame.L +15<br>treads +15 | stage.desk -11<br>stage.corridor -8 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +7 | 85% | 2.76 |  | frame.L +5<br>stage.blocks +5 | frame.S -6 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +7 | 100% | 3.63 |  | frame.L +10<br>treads +10 | stage.desk -10<br>frame.S -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.32 | sub.shime | melee +21<br>armor +15 | ranged -7<br>frame.S -7 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +7 | 85% | 2.38 | device.mine | frame.L +7<br>treads +7 |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +7 | 67% | 1.8 | device.mine | evasive +13<br>stage.blocks +13 | stage.open -7<br>melee -7 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +7 | 77% | 9.64 |  | evasive +25<br>stage.blocks +5 | melee -7<br>armor -6 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +7 | 100% | 6.75 | sub.wire legs.booster | frame.S +6 | stage.desk -7 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +6 | 86% | 0.93 |  | evasive +8 | melee -7 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +6 | 62% | 1.6 | device.spring | evasive +10<br>melee +9 | frame.S -6 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +6 | 99% | 4.01 | sub.net | melee +10<br>frame.L +6 | frame.S -8 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +6 | 99% | 3.99 |  | stage.blocks +9<br>melee +6 | frame.S -9<br>stage.factory -8 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +6 | 38% | 2.88 | legs.booster | melee +10<br>guard +6 | treads -6<br>frame.S -6 |
| wall>retreat | 自分が壁際 | 距離をとる | +5 | 96% | 2.39 |  | frame.L +13<br>treads +13 | frame.S -9 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +5 | 62% | 2.12 | device.spring | melee +9 |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +5 | 85% | 0.92 |  | evasive +9 | frame.S -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +5 | 77% | 7.21 |  | evasive +11<br>stage.open +10 | frame.S -8<br>stage.desk -7 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +5 | 100% | 3.03 | sub.net | evasive +7<br>stage.blocks +6 | stage.open -5 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +5 | 25% | 1.79 |  | frame.L +17<br>treads +17 | ranged -5<br>frame.S -5 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +5 | 40% | 1.53 | sub.shime | melee +11<br>armor +5 | stage.desk -5<br>evasive -5 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +5 | 55% | 1.85 | sub.shime device.spring | melee +12<br>stage.factory +6 | treads -5<br>stage.open -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 40% | 1.38 | device.mine | guard +5 | treads -5<br>frame.S -5 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +5 | 100% | 6.83 | legs.booster | evasive +6<br>frame.S +5 | melee -12<br>treads -9 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +4 | 68% | 7.39 |  | stage.blocks +11<br>frame.L +8 | frame.S -12<br>stage.desk -8 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 77% | 8.13 |  | stage.blocks +9<br>melee +8 | frame.S -11<br>stage.corridor -7 |
| always>hide | 常に | 障害物に隠れる | +4 | 80% | 0.84 |  | frame.M +7<br>guard +7 | frame.S -18<br>stage.factory -8 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +4 | 62% | 6.95 |  | evasive +10<br>stage.blocks +7 | frame.S -7<br>stage.factory -6 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +4 | 32% | 4.85 |  | evasive +8 |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +4 | 96% | 3.68 |  |  | frame.S -7<br>stage.factory -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +4 | 39% | 2.12 |  | melee +11<br>frame.L +10 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 39% | 1.78 |  | stage.blocks +5 |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +4 | 40% | 1.47 | device.mine | evasive +6 |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  | frame.L +11<br>treads +11 |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 47% | 1.06 |  | melee +11<br>armor +9 | frame.S -6<br>evasive -6 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +3 | 99% | 4.36 |  | guard +7<br>stage.factory +7 | frame.S -15<br>stage.open -5 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +3 | 20% | 1.47 |  | evasive +11 |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +3 | 100% | 5.26 | sub.net | evasive +5 |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +3 | 32% | 4.15 |  | evasive +6 |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +3 | 68% | 1.7 |  | frame.M +5<br>stage.corridor +5 | frame.S -13 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +3 | 60% | 6.26 |  | evasive +7<br>stage.blocks +6 |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +3 | 15% | 1.23 |  | evasive +9 | stage.desk -5 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +3 | 80% | 6.63 |  | evasive +13<br>guard +6 | frame.S -7<br>melee -6 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +3 | 79% | 4.12 |  | evasive +8<br>guard +6 | frame.S -6<br>armor -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +3 | 73% | 2.9 |  | stage.blocks +10<br>frame.L +9 | frame.S -9<br>stage.factory -5 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +3 | 77% | 3.54 |  | frame.L +9<br>treads +9 | frame.S -8<br>device -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +3 | 100% | 4.38 |  | frame.L +7<br>treads +7 | stage.desk -7<br>frame.S -6 |
| wall>lunge | 自分が壁際 | 踏み込み | +3 | 83% | 2.5 | main.hammer |  | stage.corridor -5 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +3 | 21% | 0.95 | main.hammer | evasive +11 |  |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +3 | 84% | 3.47 | main.hammer | evasive +7<br>stage.desk +7 | melee -12<br>stage.corridor -8 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +3 | 38% | 1.56 |  |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +3 | 67% | 2.6 |  | stage.blocks +12<br>frame.L +5 | stage.factory -8<br>frame.S -7 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +3 | 20% | 0.73 | device.mine | evasive +13<br>frame.S +7 |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +3 | 20% | 1.43 | legs.booster | evasive +11<br>stage.desk +7 | stage.open -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +3 | 65% | 2.23 | device.spring legs.booster |  | treads -7<br>frame.L -7 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 39% | 5.07 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +2 | 100% | 5.56 | sub.net | stage.open +6 |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +2 | 39% | 4.51 |  |  |  |
| wall>strafe | 自分が壁際 | 横に回り込む | +2 | 96% | 5.61 |  | frame.L +9<br>treads +9 | frame.S -9<br>stage.desk -6 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +2 | 39% | 4.57 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | +2 | 25% | 0.25 |  | stage.open +6 |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | +2 | 47% | 0.99 |  | evasive +5 |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +2 | 80% | 4.43 |  | evasive +11<br>stage.blocks +11 | frame.S -12<br>stage.factory -7 |
| eguard>focus | 敵がシールド中 | 集中射撃 | +2 | 39% | 1.56 |  | evasive +6 |  |
| far>focus | 敵が射程外 | 集中射撃 | +2 | 100% | 3.62 |  | frame.L +5<br>melee +5 | frame.S -7<br>stage.factory -6 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +2 | 87% | 3.08 |  | frame.L +8<br>treads +8 | stage.corridor -5<br>frame.S -5 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 20% | 0.86 |  | evasive +8 |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 99% | 3.55 |  | frame.L +8<br>treads +8 | frame.S -5 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +2 | 42% | 2 | main.hammer |  | stage.open -6<br>stage.corridor -6 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | +2 | 83% | 3.33 | main.hammer | frame.S +6 | melee -10<br>treads -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +2 | 98% | 4.14 | main.hammer sub.net | evasive +8<br>stage.factory +5 | melee -11<br>device -5 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 20% | 0.8 |  | evasive +8 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +2 | 3% | 0.06 | device.mine | evasive +6<br>frame.S +5 |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +2 | 67% | 4.16 | legs.booster |  | stage.blocks -6 |
| eguard>hold | 敵がシールド中 | その場に留まる | +1 | 39% | 4.53 |  | evasive +5 |  |
| eguard>approach | 敵がシールド中 | 接近する | +1 | 39% | 4.5 |  | evasive +5 |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 86% | 0.89 |  |  |  |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +1 | 88% | 4.7 |  | frame.L +7<br>melee +7 | frame.S -13<br>device -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 75% | 7.54 |  | frame.L +7<br>treads +7 | stage.desk -7 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 20% | 1.69 |  | evasive +6 | frame.S -6 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 25% | 0.25 |  | frame.L +5<br>treads +5 | stage.corridor -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +1 | 68% | 6.3 |  | stage.corridor +8<br>frame.L +7 | frame.S -10<br>stage.factory -8 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +1 | 62% | 2.12 | device.spring | frame.L +5<br>treads +5 |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 39% | 4.52 |  | evasive +5 |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +1 | 100% | 3.95 |  | melee +11<br>frame.L +9 | stage.desk -10<br>frame.S -9 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +1 | 68% | 7.65 |  | frame.L +5<br>treads +5 | stage.factory -5 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +1 | 20% | 1.48 |  | evasive +5 | frame.S -6 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | +1 | 39% | 4.29 |  | evasive +5 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +1 | 77% | 13.35 |  | melee +7<br>stage.factory +7 | stage.desk -6 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | +1 | 70% | 4.03 |  | stage.blocks +6<br>evasive +5 | frame.S -6 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +1 | 48% | 1.62 | device.spring | evasive +6<br>stage.factory +5 |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 85% | 2.65 |  |  | frame.S -6<br>stage.desk -5 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 85% | 3.01 |  | frame.L +5<br>treads +5 |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 39% | 1.54 |  | frame.L +9<br>treads +9 |  |
| wall>focus | 自分が壁際 | 集中射撃 | +1 | 96% | 3.6 |  | frame.L +11<br>treads +11 | frame.S -5 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +1 | 60% | 1.36 | main.hammer device.spring |  | stage.corridor -9<br>treads -5 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +1 | 20% | 1.53 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +1 | 62% | 2.23 | device.spring |  | stage.open -5 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +1 | 99% | 7.01 |  | stage.blocks +11<br>evasive +5 | stage.factory -8<br>frame.S -8 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 20% | 1.38 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 39% | 4.71 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | 0 | 100% | 5.95 | sub.wire | stage.open +8 | stage.corridor -5<br>frame.S -5 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 47% | 0.85 |  | stage.open +5 | stage.corridor -5 |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | 0 | 100% | 5.25 | sub.net |  |  |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | 0 | 67% | 0.68 |  |  | frame.S -6 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 20% | 0.2 |  |  | stage.corridor -6 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | 0 | 38% | 0.68 |  | evasive +5 | armor -5 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 80% | 4.88 | sub.wire | evasive +6<br>stage.blocks +6 | stage.corridor -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 25% | 1.49 |  | frame.L +10<br>treads +10 | stage.corridor -6 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 39% | 1.7 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | 0 | 100% | 3.44 | sub.wire | stage.blocks +5 | frame.S -6 |
| always>lunge | 常に | 踏み込み | 0 | 99% | 5.99 | main.hammer | frame.S +12 | melee -12<br>stage.corridor -6 |
| far>lunge | 敵が射程外 | 踏み込み | 0 | 99% | 5.99 | main.hammer | frame.S +12 | melee -12<br>stage.corridor -6 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 30% | 0.42 | main.hammer |  |  |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | 0 | 99% | 5.19 | main.hammer sub.wire |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.05 | main.hammer |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 62% | 2 | device.spring | stage.desk +7<br>frame.S +5 | armor -11<br>treads -10 |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | 0 | 62% | 1.96 | sub.shime |  | stage.factory -8 |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | 0 | 96% | 10.89 |  | frame.L +6<br>treads +6 |  |
| eguard>guard | 敵がシールド中 | 盾を構える | 0 | 38% | 4.67 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 47% | 4.09 |  |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | -1 | 25% | 0.25 |  |  | melee -6<br>armor -6 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -1 | 75% | 6.87 |  | melee +9 | frame.S -8 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | -1 | 20% | 1.44 |  |  |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 39% | 4.25 |  |  |  |
| emelee>approach | 敵が近接武器 | 接近する | -1 | 25% | 0.25 |  |  | melee -7<br>stage.corridor -5 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -1 | 100% | 4.9 | sub.net |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 68% | 3.64 |  | stage.blocks +5 | stage.factory -10<br>frame.S -8 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -1 | 88% | 3.36 |  | frame.L +7<br>treads +7 | frame.S -6 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 77% | 7.03 |  | evasive +5 | treads -5<br>frame.L -5 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -1 | 100% | 5.94 | sub.wire |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | -1 | 62% | 2.1 | device.spring |  |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -1 | 99% | 2.71 |  | frame.L +7<br>treads +7 | frame.S -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -1 | 76% | 0.79 |  |  | frame.S -9 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 80% | 4.1 | sub.net | stage.blocks +10 | stage.corridor -5 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 67% | 2.71 |  | frame.L +5<br>treads +5 | evasive -7 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -1 | 84% | 1.31 | main.hammer | frame.S +6 | melee -7<br>stage.corridor -5 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 43% | 2.3 | main.hammer | stage.blocks +5<br>stage.desk +5 | evasive -12<br>stage.corridor -6 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -1 | 85% | 9.14 |  |  | stage.factory -6 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | -1 | 67% | 6.26 |  | stage.blocks +6<br>armor +5 | stage.factory -7<br>stage.desk -5 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -1 | 39% | 7.65 |  |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | -2 | 47% | 0.78 |  | stage.open +6 |  |
| near>approach | 敵が近い（120以内） | 接近する | -2 | 47% | 0.56 |  | stage.open +6<br>stage.blocks +5 | stage.factory -6<br>frame.S -6 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -2 | 75% | 6.71 |  | melee +7 |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 39% | 4.4 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -2 | 100% | 5.99 | sub.wire |  | frame.S -5 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -2 | 96% | 6.65 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -2 | 75% | 6.93 |  |  | stage.desk -5 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -2 | 76% | 2.25 | main.hammer | evasive +6<br>stage.open +6 |  |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -2 | 86% | 7.32 |  |  |  |
| emelee>guard | 敵が近接武器 | 盾を構える | -2 | 25% | 3.72 |  |  | melee -5 |
| far>guard | 敵が射程外 | 盾を構える | -2 | 100% | 8.95 |  | stage.blocks +11<br>frame.L +8 | stage.factory -8<br>frame.M -5 |
| wall>guard | 自分が壁際 | 盾を構える | -2 | 96% | 9.69 |  | frame.L +9<br>treads +9 | stage.desk -6<br>frame.M -5 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -2 | 100% | 5.75 | sub.net | stage.blocks +5 | frame.S -7 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -2 | 100% | 12.72 |  | evasive +5 | stage.factory -6 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -3 | 100% | 4.83 | sub.net | stage.blocks +5 | frame.S -7 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -3 | 100% | 5.85 | sub.wire | stage.blocks +5 | frame.S -8<br>stage.desk -5 |
| far>approach | 敵が射程外 | 接近する | -3 | 100% | 8.42 |  | frame.L +5<br>treads +5 | frame.S -7 |
| wall>approach | 自分が壁際 | 接近する | -3 | 96% | 16.47 |  | stage.blocks +5 | frame.S -6 |
| nolos>approach | 敵が障害物で見えない | 接近する | -3 | 68% | 15.32 |  | melee +10<br>armor +7 | stage.desk -5<br>frame.S -5 |
| always>keep | 常に | 射程ギリギリを保つ | -3 | 100% | 1.2 |  | melee +8<br>stage.blocks +5 | stage.desk -8<br>frame.S -6 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 4.42 |  | frame.L +9<br>treads +9 | frame.S -9<br>stage.corridor -5 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 68% | 0.7 |  | stage.open +5 | frame.S -7 |
| always>focus | 常に | 集中射撃 | -3 | 100% | 6.47 |  | frame.L +9<br>stage.blocks +9 | stage.factory -10<br>frame.S -7 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -3 | 97% | 2.63 | main.hammer | frame.S +10<br>stage.desk +5 | melee -13<br>armor -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -3 | 25% | 1.29 | main.hammer |  | melee -9 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -3 | 59% | 1.03 | main.hammer | frame.L +5<br>stage.open +5 | stage.corridor -6<br>melee -6 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | -3 | 75% | 7.14 |  | melee +8 | frame.S -10<br>evasive -5 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -4 | 62% | 2.06 | device.spring | evasive +8<br>frame.S +6 | melee -16 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -4 | 96% | 1.05 |  | frame.L +8<br>treads +8 | frame.S -6 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -4 | 56% | 1.6 | main.hammer | stage.blocks +6<br>frame.S +5 | melee -11 |
| always>guard | 常に | 盾を構える | -4 | 100% | 20.89 |  | evasive +14<br>stage.blocks +8 | armor -8<br>treads -6 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -4 | 87% | 8.7 |  | stage.blocks +5 | evasive -8<br>stage.corridor -6 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -4 | 100% | 5.93 | sub.wire |  | frame.S -10 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -5 | 77% | 7.14 |  | stage.factory +6<br>frame.M +5 | frame.S -7<br>stage.open -6 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -5 | 100% | 5.94 | sub.wire | armor +5<br>frame.L +5 | frame.S -15 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 86% | 0.93 |  | frame.L +11<br>treads +11 | frame.S -10<br>evasive -5 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -5 | 85% | 0.94 |  | armor +6<br>frame.L +6 | frame.S -8<br>evasive -5 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -6 | 88% | 3.31 |  | frame.M +7<br>guard +7 | frame.S -15<br>evasive -8 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -6 | 77% | 6.95 |  |  | evasive -11<br>frame.S -10 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -7 | 99% | 4.46 | main.hammer | frame.S +7<br>stage.blocks +7 | melee -8<br>stage.corridor -6 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -8 | 96% | 1.05 |  | melee +5 | evasive -11<br>frame.S -10 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -8 | 86% | 0.93 |  | melee +6<br>armor +5 | frame.S -7<br>evasive -6 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -8 | 85% | 0.95 |  | frame.M +6<br>guard +6 | frame.S -10<br>evasive -6 |
| wall>hold | 自分が壁際 | その場に留まる | -8 | 96% | 1.22 |  | melee +7 | evasive -10<br>frame.S -8 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -8 | 99% | 3.15 |  |  |  |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -8 | 86% | 0.9 |  | armor +7<br>frame.L +7 | evasive -10<br>frame.S -8 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -8 | 88% | 3.88 |  | frame.M +6<br>guard +6 | frame.S -15<br>stage.open -6 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -9 | 96% | 1.02 |  | melee +6<br>stage.blocks +5 | frame.S -9<br>evasive -9 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -9 | 62% | 1.91 | device.spring | frame.S +11<br>ranged +8 | melee -24<br>armor -11 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -9 | 99% | 4.12 |  | stage.blocks +9 | frame.S -8<br>evasive -7 |
| far>hold | 敵が射程外 | その場に留まる | -10 | 100% | 1.79 |  | melee +15<br>frame.L +12 | frame.S -21<br>evasive -12 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -11 | 100% | 4.89 |  | stage.blocks +6 | stage.open -7<br>evasive -7 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -11 | 85% | 0.91 |  | melee +7<br>stage.blocks +6 | frame.S -13<br>evasive -9 |
| always>hold | 常に | その場に留まる | -13 | 100% | 1.23 |  | guard +9<br>frame.M +8 | frame.S -17<br>evasive -13 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -14 | 100% | 6.35 |  | stage.blocks +7<br>melee +5 | evasive -12<br>frame.S -8 |
| always>approach | 常に | 接近する | -15 | 100% | 1.18 |  | stage.blocks +9<br>frame.M +6 | frame.S -17<br>evasive -11 |
