# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.27.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +39 | 100% | 4.37 | sub.shime | frame.L +15<br>treads +15 | frame.S -26<br>device -9 |
| always>finish | 常に | 締めの一発 | +34 | 100% | 5.88 | sub.shime | armor +8<br>frame.L +8 | frame.S -22<br>stage.desk -10 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +34 | 94% | 3.01 | sub.shime | guard +9<br>frame.L +8 | frame.S -23<br>device -10 |
| always>dodge | 常に | 回避ダッシュ | +30 | 100% | 13.49 | legs.booster | armor +22<br>frame.L +20 | frame.S -20<br>evasive -14 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +28 | 100% | 8.9 | legs.booster | melee +26<br>armor +22 | frame.S -21<br>evasive -12 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +21 | 97% | 7.45 | legs.booster | melee +29<br>armor +19 | evasive -19<br>frame.S -17 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +21 | 73% | 4.97 | legs.booster | frame.L +25<br>treads +25 | frame.S -8<br>melee -7 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +20 | 100% | 6.82 |  | frame.L +27<br>treads +27 | evasive -16<br>frame.S -8 |
| always>place | 常に | 設置物を置く | +20 | 100% | 4.51 | device.mine | melee +40<br>stage.blocks +11 | frame.S -18<br>ranged -13 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +20 | 100% | 3.94 | sub.wire device.mine | evasive +12<br>guard +10 | stage.desk -14<br>armor -8 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +20 | 76% | 6.25 | legs.booster | frame.L +14<br>treads +14 | frame.S -12<br>stage.corridor -8 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +19 | 98% | 3.64 | sub.net device.mine | melee +31<br>evasive +9 | stage.desk -12<br>ranged -10 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +18 | 95% | 3.91 |  | frame.L +26<br>treads +26 | stage.desk -10<br>frame.M -7 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +18 | 73% | 3 |  | frame.L +41<br>treads +41 | guard -11<br>frame.M -11 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +17 | 99% | 3.13 | sub.shime | evasive +15<br>frame.M +7 | frame.S -10<br>device -8 |
| wall>finish | 自分が壁際 | 締めの一発 | +17 | 93% | 2.99 | sub.shime | stage.corridor +10<br>armor +8 | frame.S -12<br>device -7 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +17 | 66% | 2.32 | sub.shime | evasive +27<br>stage.open +8 | melee -14<br>device -6 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +17 | 100% | 4.08 | device.mine | melee +34<br>armor +13 | frame.S -18<br>evasive -14 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +17 | 97% | 8.12 | legs.booster | melee +12<br>armor +7 | frame.S -9<br>evasive -8 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +17 | 49% | 3.33 | legs.booster | melee +38<br>frame.M +9 | frame.S -21<br>ranged -13 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +16 | 100% | 4.35 |  | stage.blocks +7<br>frame.L +6 | melee -11<br>frame.S -9 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +16 | 96% | 3.64 |  | frame.L +28<br>treads +28 | evasive -14<br>frame.S -9 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +16 | 77% | 3.68 |  | frame.L +22<br>treads +22 | frame.S -11 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +16 | 100% | 5.11 |  | frame.L +17<br>treads +17 | evasive -10<br>stage.corridor -5 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +16 | 73% | 2.98 | sub.shime | evasive +12<br>guard +5 | melee -11<br>frame.S -8 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +16 | 87% | 5.12 | legs.booster | melee +31<br>armor +9 | evasive -14<br>frame.S -11 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +16 | 100% | 6.82 | legs.booster | armor +12<br>stage.desk +10 | frame.S -13<br>evasive -13 |
| always>strafe | 常に | 横に回り込む | +15 | 100% | 1.2 |  | stage.blocks +6<br>evasive +5 | melee -12<br>stage.corridor -7 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +15 | 99% | 2.83 |  | frame.L +15<br>treads +15 | melee -7<br>frame.S -7 |
| far>finish | 敵が射程外 | 締めの一発 | +15 | 76% | 2.62 | sub.shime | evasive +13<br>stage.corridor +8 | melee -17<br>stage.factory -7 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +15 | 84% | 2.87 | sub.shime | melee +7<br>armor +5 | stage.desk -6 |
| emelee>place | 敵が近接武器 | 設置物を置く | +15 | 25% | 1.45 | device.mine | melee +45<br>armor +13 | ranged -15<br>frame.S -15 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +14 | 83% | 3.01 |  | frame.L +20<br>treads +20 | stage.factory -5<br>stage.desk -5 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +14 | 100% | 3.41 | device.mine | melee +21<br>frame.L +11 | frame.S -12<br>ranged -7 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +13 | 96% | 1.04 |  | evasive +12<br>stage.open +6 | melee -8 |
| near>place | 敵が近い（120以内） | 設置物を置く | +13 | 39% | 1.61 | device.mine | melee +26<br>frame.L +8 | frame.S -12<br>evasive -10 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +13 | 77% | 8.72 |  | evasive +23<br>frame.S +5 | melee -13<br>armor -5 |
| always>retreat | 常に | 距離をとる | +12 | 100% | 1.1 |  | evasive +11<br>stage.blocks +11 | stage.desk -12<br>stage.open -8 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +12 | 100% | 3.51 |  | frame.L +21<br>treads +21 | evasive -10<br>stage.desk -8 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +12 | 87% | 3.19 |  | melee +13<br>stage.blocks +9 | stage.corridor -6 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +12 | 85% | 5.91 | legs.booster | armor +8<br>frame.L +6 | frame.S -9<br>stage.corridor -8 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +12 | 98% | 5.97 | sub.net legs.booster | melee +44<br>frame.M +11 | frame.S -19<br>ranged -15 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +11 | 89% | 3.31 |  | frame.L +7<br>treads +7 | stage.corridor -13<br>frame.S -9 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +11 | 100% | 4.57 | sub.wire | stage.blocks +10<br>guard +6 | evasive -7<br>frame.S -6 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +11 | 96% | 2.22 | sub.shime | stage.corridor +9<br>evasive +7 | stage.desk -5<br>stage.blocks -5 |
| wall>place | 自分が壁際 | 設置物を置く | +11 | 96% | 3.2 | device.mine | melee +22<br>frame.L +7 | ranged -7<br>frame.S -7 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +11 | 76% | 2.83 | device.mine | melee +24<br>stage.blocks +10 | ranged -8<br>frame.S -7 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +10 | 62% | 1.49 | sub.shime | evasive +12<br>stage.corridor +8 | stage.factory -6<br>armor -5 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +10 | 86% | 5.99 | legs.booster | melee +8<br>stage.open +7 | stage.corridor -8<br>frame.S -8 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +10 | 25% | 3.02 | legs.booster | melee +31<br>armor +8 | ranged -10<br>frame.S -10 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +10 | 38% | 3.53 | legs.booster | guard +10<br>frame.M +8 | treads -10<br>frame.L -10 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +9 | 100% | 6.48 |  | stage.corridor +9<br>melee +6 | stage.desk -10 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +9 | 75% | 7.19 |  | frame.L +17<br>treads +17 | guard -7<br>frame.M -7 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +9 | 99% | 4 | sub.net | melee +10<br>stage.desk +6 | stage.corridor -11<br>frame.S -9 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +9 | 87% | 2.78 | device.mine | melee +23<br>stage.desk +9 | frame.S -11<br>stage.corridor -8 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +8 | 96% | 1 |  | evasive +6 | stage.desk -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +8 | 100% | 5.77 |  | frame.L +18<br>treads +18 | stage.corridor -10<br>stage.desk -8 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +8 | 87% | 2.67 |  | frame.L +6<br>stage.blocks +6 | stage.open -6<br>stage.desk -6 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +8 | 85% | 2.38 | device.mine | melee +9<br>evasive +7 | stage.corridor -6 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +8 | 73% | 2.42 | device.mine | melee +19<br>stage.blocks +13 | stage.open -8<br>frame.S -8 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +8 | 100% | 6.69 | legs.booster | guard +6<br>stage.desk +5 | melee -11<br>treads -10 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +7 | 83% | 0.87 |  | melee +6<br>stage.factory +5 | stage.open -5<br>stage.desk -5 |
| far>retreat | 敵が射程外 | 距離をとる | +7 | 100% | 1.83 |  | evasive +14<br>stage.blocks +9 | stage.desk -12<br>armor -5 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +7 | 83% | 0.88 |  | evasive +7 | melee -5 |
| always>sub | 常に | サブ武器を撃つ | +7 | 100% | 10.26 |  | frame.L +16<br>treads +16 | stage.desk -7<br>stage.factory -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +7 | 39% | 2.1 |  | melee +18<br>frame.L +7 | frame.S -7<br>evasive -7 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +7 | 99% | 3.78 |  | frame.L +21<br>treads +21 | evasive -15<br>stage.open -9 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.33 | sub.shime | melee +21<br>armor +15 | ranged -7<br>frame.S -7 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +7 | 95% | 3.05 | device.mine | melee +18<br>frame.L +11 | frame.S -9<br>stage.corridor -8 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +7 | 84% | 2.37 | device.mine | evasive +10<br>melee +7 | stage.corridor -8<br>stage.open -5 |
| far>place | 敵が射程外 | 設置物を置く | +7 | 100% | 2.6 | device.mine | evasive +8<br>stage.blocks +6 | stage.corridor -14<br>device -6 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +7 | 100% | 6.63 | sub.wire legs.booster | stage.blocks +5 | stage.desk -5 |
| wall>retreat | 自分が壁際 | 距離をとる | +6 | 96% | 2.4 |  | frame.L +14<br>treads +14 | frame.S -9 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 1.78 |  | melee +18<br>frame.L +16 | ranged -6<br>frame.S -6 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +6 | 40% | 1.52 | sub.shime | melee +10 | evasive -6<br>stage.desk -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +6 | 38% | 2.7 | legs.booster | melee +10<br>guard +6 | treads -6<br>frame.L -6 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +5 | 68% | 7.08 |  | stage.blocks +10<br>frame.L +7 | stage.desk -7<br>frame.S -7 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +5 | 99% | 4.05 |  | stage.factory +12<br>evasive +7 | stage.open -9<br>frame.S -6 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +5 | 88% | 0.95 |  | stage.factory +8<br>evasive +7 | melee -7<br>stage.desk -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +5 | 77% | 7.18 |  | evasive +11<br>stage.factory +7 | stage.corridor -7<br>stage.desk -6 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +5 | 62% | 6.88 |  | evasive +11<br>stage.blocks +5 | frame.S -8<br>stage.open -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +5 | 79% | 3.93 |  | stage.blocks +10<br>evasive +9 | armor -8<br>treads -5 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +5 | 100% | 3.05 | sub.net | evasive +7<br>stage.blocks +7 | stage.open -5 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +5 | 100% | 7.23 |  | melee +13<br>stage.blocks +12 | stage.desk -11<br>frame.S -7 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +5 | 68% | 2.52 |  | stage.blocks +12<br>frame.L +7 | evasive -8<br>stage.open -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 40% | 1.39 | device.mine | evasive +5<br>guard +5 | treads -5<br>frame.L -5 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +5 | 67% | 1.74 | device.mine | stage.blocks +13<br>evasive +12 | stage.corridor -11<br>treads -9 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +5 | 96% | 10.43 |  | frame.L +5<br>stage.factory +5 |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 77% | 8.08 |  | frame.L +10<br>stage.blocks +10 | stage.desk -9<br>frame.S -7 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +4 | 20% | 1.42 |  | evasive +16 |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +4 | 80% | 4.52 |  | evasive +14<br>stage.blocks +11 | stage.corridor -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +4 | 96% | 3.59 |  |  |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +4 | 100% | 4.3 |  | evasive +6<br>frame.L +6 | stage.desk -8 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +4 | 99% | 3.47 |  | evasive +8 | melee -6 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 39% | 1.67 |  | stage.blocks +5 | stage.desk -6 |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  | frame.L +11<br>treads +11 | stage.desk -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 48% | 1.11 |  | melee +12<br>armor +9 | evasive -7<br>frame.S -6 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 69% | 2.17 | device.spring | melee +9<br>armor +6 | evasive -8 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +3 | 100% | 5.23 | sub.net | evasive +5<br>frame.L +5 |  |
| always>hide | 常に | 障害物に隠れる | +3 | 80% | 0.84 |  | evasive +7<br>guard +5 | frame.S -12<br>melee -7 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | +3 | 71% | 3.89 |  | stage.blocks +8<br>evasive +5 | stage.corridor -7 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +3 | 68% | 1.57 |  |  | frame.S -9 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +3 | 60% | 6.38 |  | frame.L +7<br>treads +7 |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 32% | 4.63 |  | stage.blocks +7<br>stage.desk +5 | stage.factory -5 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +3 | 80% | 6.43 |  | evasive +13<br>stage.blocks +5 | treads -9<br>frame.L -9 |
| far>focus | 敵が射程外 | 集中射撃 | +3 | 100% | 3.6 |  | stage.open +6 | stage.factory -5<br>stage.corridor -5 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +3 | 88% | 2.97 |  | frame.L +7<br>treads +7 | stage.corridor -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +3 | 73% | 2.82 |  | frame.L +11<br>treads +11 |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +3 | 21% | 0.86 | main.hammer | evasive +11 |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +3 | 38% | 1.44 |  | stage.blocks +5 | stage.desk -6 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +3 | 55% | 1.78 | sub.shime device.spring | melee +8<br>stage.factory +7 | stage.open -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +3 | 40% | 1.42 | device.mine |  |  |
| always>guard | 常に | 盾を構える | +3 | 100% | 20 |  | evasive +20<br>frame.S +10 | melee -13<br>stage.corridor -7 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | +3 | 83% | 8.5 |  | evasive +9 |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +3 | 66% | 3.98 | legs.booster |  |  |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +2 | 89% | 4.56 |  | frame.L +6<br>melee +6 | stage.corridor -9<br>frame.S -6 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +2 | 68% | 4.52 |  | stage.blocks +9 | stage.factory -6 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +2 | 20% | 1.6 |  | evasive +7 |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 39% | 5 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +2 | 100% | 5.52 | sub.net | stage.open +6 |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +2 | 100% | 5.93 | sub.wire | stage.blocks +8<br>evasive +6 | frame.S -7<br>stage.factory -5 |
| wall>strafe | 自分が壁際 | 横に回り込む | +2 | 96% | 5.72 |  | evasive +10<br>frame.L +8 | frame.S -6 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +2 | 68% | 7.31 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +2 | 20% | 1.42 |  | evasive +6 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +2 | 78% | 12.83 |  | stage.factory +12<br>melee +8 | stage.desk -7<br>stage.corridor -5 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +2 | 15% | 1.2 |  | evasive +8 |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +2 | 87% | 2.53 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +2 | 83% | 2.95 |  | frame.S +7<br>frame.L +5 | stage.desk -5<br>frame.M -5 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 20% | 0.82 |  | evasive +8 |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +2 | 77% | 3.46 |  | frame.L +12<br>treads +12 | stage.blocks -5 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 68% | 1.65 | device.spring | melee +11<br>stage.open +6 | frame.S -7<br>stage.factory -6 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +2 | 42% | 1.84 | main.hammer | stage.factory +8 | evasive -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +2 | 98% | 4.12 | main.hammer sub.net | frame.S +6<br>ranged +5 | melee -14<br>stage.blocks -6 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 20% | 0.79 |  | evasive +8<br>frame.S +5 | stage.open -6 |
| wall>guard | 自分が壁際 | 盾を構える | +2 | 96% | 9.53 |  | frame.L +5<br>frame.S +5 | stage.corridor -5 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +2 | 20% | 1.45 |  | stage.factory +7<br>evasive +6 |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +2 | 99% | 6.78 |  | evasive +10<br>stage.blocks +7 | stage.desk -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +2 | 64% | 2.17 | device.spring legs.booster | melee +5 | stage.desk -8<br>evasive -6 |
| eguard>hold | 敵がシールド中 | その場に留まる | +1 | 39% | 4.21 |  | stage.blocks +5 | stage.desk -5 |
| eguard>retreat | 敵がシールド中 | 距離をとる | +1 | 39% | 4.33 |  | stage.blocks +5 | stage.desk -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 75% | 7.35 |  | frame.L +5<br>stage.factory +5 | stage.corridor -5 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 25% | 0.25 |  | frame.L +5<br>stage.factory +5 | stage.corridor -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +1 | 68% | 5.98 |  | frame.L +7<br>melee +7 | frame.S -6<br>stage.desk -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +1 | 39% | 4.37 |  |  |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 39% | 4.31 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | +1 | 25% | 0.25 |  |  |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +1 | 100% | 3.63 |  | frame.L +9<br>stage.blocks +9 | stage.desk -10 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +1 | 32% | 4 |  | stage.blocks +5 |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 39% | 1.46 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 39% | 1.52 |  | frame.L +9<br>treads +9 |  |
| wall>focus | 自分が壁際 | 集中射撃 | +1 | 96% | 3.56 |  | frame.L +11<br>treads +11 |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +1 | 68% | 2.62 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +1 | 100% | 3.44 | sub.wire | frame.L +5<br>guard +5 | frame.S -11<br>device -5 |
| always>lunge | 常に | 踏み込み | +1 | 99% | 5.79 | main.hammer | frame.S +13<br>ranged +5 | melee -16<br>treads -7 |
| far>lunge | 敵が射程外 | 踏み込み | +1 | 99% | 5.79 | main.hammer | frame.S +13<br>ranged +5 | melee -16<br>treads -7 |
| wall>lunge | 自分が壁際 | 踏み込み | +1 | 85% | 2.32 | main.hammer | frame.S +7<br>stage.factory +5 | stage.corridor -9<br>treads -5 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | +1 | 82% | 3.06 | main.hammer | stage.desk +11<br>frame.S +9 | melee -11<br>treads -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +1 | 84% | 3.4 | main.hammer | frame.S +11<br>stage.desk +9 | melee -13<br>armor -8 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +1 | 63% | 1.95 | sub.shime |  | stage.factory -9 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +1 | 20% | 0.67 | device.mine | stage.desk +6 | stage.corridor -5 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +1 | 3% | 0.07 | device.mine |  |  |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +1 | 75% | 7.04 |  | frame.L +10<br>treads +10 | frame.S -6 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +1 | 39% | 7.13 |  |  |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +1 | 20% | 1.37 | legs.booster |  | stage.open -5 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | 0 | 75% | 6.82 |  | melee +7<br>stage.blocks +5 | stage.corridor -6<br>frame.S -5 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 20% | 1.45 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | 0 | 39% | 4.05 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 20% | 1.25 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | 0 | 39% | 4.02 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | 0 | 100% | 4.8 | sub.net | evasive +6 | stage.factory -5 |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 88% | 0.91 |  |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | 0 | 39% | 4.26 |  |  | stage.desk -5 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 48% | 0.88 |  |  | stage.corridor -5 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | 0 | 69% | 2.14 | device.spring | frame.L +6<br>melee +6 | evasive -9 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | 0 | 48% | 1.01 |  |  |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | 0 | 77% | 6.86 |  | evasive +8<br>stage.factory +6 | treads -5<br>frame.L -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | 0 | 39% | 3.95 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | 0 | 100% | 5.25 | sub.net |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | 0 | 100% | 5.9 | sub.wire | stage.blocks +5 | frame.S -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | 0 | 99% | 2.61 |  | frame.L +6<br>treads +6 |  |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | 0 | 66% | 0.67 |  | evasive +6 |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | 0 | 40% | 0.71 |  | evasive +6 | melee -5<br>armor -5 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 80% | 4.84 | sub.wire | stage.blocks +6 | frame.S -5 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 54% | 1.64 | device.spring |  |  |
| always>focus | 常に | 集中射撃 | 0 | 100% | 6.33 |  | frame.L +12<br>treads +12 | stage.factory -10<br>frame.M -5 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 39% | 1.6 |  |  | stage.desk -6 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 30% | 0.4 | main.hammer |  |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | 0 | 43% | 2.09 | main.hammer | stage.desk +6 | stage.corridor -8<br>melee -7 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | 0 | 61% | 1.4 | main.hammer device.spring |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.05 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | 0 | 88% | 7.26 |  |  |  |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 8.86 |  | frame.L +14<br>treads +14 | frame.M -7<br>stage.factory -5 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 48% | 4 |  |  |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | 0 | 88% | 8.24 |  | frame.S +6 | stage.corridor -10 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 68% | 6.77 |  | stage.blocks +8 | stage.desk -7 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 68% | 2.28 | device.spring |  | stage.blocks -7 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | 0 | 100% | 12.07 |  | evasive +10<br>stage.blocks +8 | melee -6<br>armor -5 |
| near>hold | 敵が近い（120以内） | その場に留まる | -1 | 48% | 0.82 |  |  |  |
| near>approach | 敵が近い（120以内） | 接近する | -1 | 48% | 0.6 |  | evasive +7<br>stage.blocks +5 | stage.factory -5<br>melee -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -1 | 75% | 6.53 |  | stage.factory +10<br>melee +5 | stage.corridor -5 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -1 | 100% | 5.95 | sub.wire | evasive +5<br>guard +5 | frame.S -9 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -1 | 89% | 3.36 |  | frame.L +7<br>treads +7 | stage.corridor -5 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 75% | 6.8 |  |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -1 | 20% | 0.2 |  |  | stage.corridor -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 80% | 4.11 | sub.net | stage.blocks +10 | stage.corridor -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -1 | 25% | 1.43 |  | frame.L +11<br>treads +11 | stage.corridor -5<br>frame.M -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -1 | 85% | 1.31 | main.hammer | frame.S +6 | stage.corridor -5<br>melee -5 |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 38% | 3.98 |  | stage.blocks +5 |  |
| wall>approach | 自分が壁際 | 接近する | -2 | 96% | 14.53 |  | stage.blocks +7 |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 68% | 13.36 |  | melee +9<br>armor +6 | stage.desk -5 |
| always>keep | 常に | 射程ギリギリを保つ | -2 | 100% | 1.19 |  | stage.blocks +6<br>melee +5 | stage.desk -7 |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | -2 | 69% | 2.17 | device.spring |  | evasive -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -2 | 100% | 4.38 |  | frame.L +8<br>treads +8 | stage.corridor -7<br>stage.desk -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -2 | 76% | 0.78 |  | evasive +7 | frame.S -5 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -2 | 98% | 5.41 |  | melee +16<br>armor +9 | guard -8<br>frame.M -6 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -2 | 75% | 2.13 | main.hammer | frame.S +7<br>evasive +6 | stage.blocks -9 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -2 | 53% | 0.9 | main.hammer | stage.open +8<br>evasive +5 | stage.factory -8<br>melee -6 |
| emelee>hold | 敵が近接武器 | その場に留まる | -3 | 25% | 0.25 |  |  | melee -7 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -3 | 39% | 3.98 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -3 | 100% | 4.79 | sub.net | stage.blocks +5 | frame.S -7 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -3 | 100% | 5.82 | sub.wire | stage.blocks +7 | frame.S -10 |
| emelee>approach | 敵が近接武器 | 接近する | -3 | 25% | 0.25 |  |  | melee -9 |
| far>approach | 敵が射程外 | 接近する | -3 | 100% | 8.55 |  | armor +5<br>frame.L +5 |  |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 70% | 0.71 |  |  |  |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -3 | 0% | 0 | sub.wire |  | frame.S -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -3 | 94% | 5.12 |  | frame.L +12<br>treads +12 | frame.S -14<br>evasive -11 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -3 | 57% | 1.5 | main.hammer | frame.S +7<br>evasive +5 | melee -13<br>stage.corridor -5 |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 3.63 |  |  | melee -7 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -3 | 100% | 5.68 | sub.net | stage.blocks +5 | frame.S -9 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -3 | 100% | 5.73 | sub.wire | frame.M +5<br>guard +5 | frame.S -13 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -4 | 77% | 6.93 |  | stage.factory +9 | stage.open -9 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -4 | 89% | 3.93 |  | stage.blocks +8 | stage.open -8<br>device -5 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -4 | 96% | 5.75 |  |  |  |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -4 | 0% | 0 | sub.net |  | frame.S -10 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -4 | 97% | 2.55 | main.hammer | frame.S +12<br>stage.desk +10 | melee -15<br>stage.corridor -7 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 25% | 1.27 | main.hammer |  | melee -11 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -4 | 99% | 5.13 | main.hammer sub.wire | stage.open +5 | stage.corridor -9 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -4 | 68% | 2 | device.spring | stage.desk +6 | armor -8<br>treads -6 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -5 | 69% | 2.03 | device.spring | evasive +6<br>ranged +6 | melee -19<br>stage.blocks -6 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -5 | 99% | 4.02 |  | stage.blocks +9 | frame.S -7<br>evasive -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -5 | 96% | 1.05 |  | frame.L +9<br>treads +9 | frame.S -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 88% | 0.93 |  | frame.L +11<br>treads +11 | frame.S -5 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -6 | 89% | 3.35 |  | stage.blocks +8 | frame.S -7<br>stage.desk -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -6 | 88% | 0.93 |  | stage.blocks +8<br>frame.L +7 | evasive -8<br>stage.open -6 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -6 | 77% | 6.84 |  |  | evasive -11<br>frame.S -10 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -6 | 100% | 5.88 | sub.wire | armor +6<br>frame.L +6 | frame.S -17 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -6 | 83% | 0.9 |  | frame.L +7<br>treads +7 | frame.S -6 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -6 | 71% | 4.29 |  | evasive +10<br>frame.S +9 | melee -9<br>stage.corridor -5 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -7 | 99% | 3.08 |  | stage.blocks +5 | treads -5<br>frame.L -5 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -7 | 65% | 3.92 |  | evasive +19<br>frame.L +13 | guard -8<br>stage.open -5 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -7 | 71% | 5.23 |  | frame.L +20<br>treads +20 | stage.corridor -12<br>frame.S -11 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -7 | 99% | 4.2 | main.hammer | frame.S +7 | melee -13<br>guard -5 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -8 | 96% | 1.04 |  | stage.factory +5 | evasive -8<br>frame.S -7 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -8 | 88% | 0.94 |  |  |  |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -8 | 83% | 0.91 |  | stage.blocks +6<br>frame.M +5 | frame.S -9 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -8 | 96% | 1.02 |  | stage.blocks +6 | evasive -6<br>stage.desk -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -8 | 84% | 4.45 |  | melee +14<br>frame.L +12 | evasive -12<br>stage.open -9 |
| wall>hold | 自分が壁際 | その場に留まる | -9 | 96% | 1.21 |  |  | frame.S -5<br>evasive -5 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -9 | 100% | 6.23 |  | frame.L +7<br>treads +7 | evasive -7 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -9 | 99% | 5.44 |  | frame.S +12<br>stage.blocks +6 | stage.factory -6<br>frame.M -5 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -9 | 95% | 3.75 |  | frame.S +11<br>frame.L +9 | guard -8<br>frame.M -8 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -9 | 60% | 2.42 |  | evasive +9<br>stage.blocks +7 | stage.factory -6 |
| far>hold | 敵が射程外 | その場に留まる | -10 | 100% | 1.78 |  | frame.L +14<br>treads +14 | frame.S -21<br>stage.open -6 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -10 | 100% | 4.79 |  | stage.blocks +8<br>stage.factory +5 | stage.corridor -7<br>stage.open -6 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -10 | 83% | 0.88 |  | stage.blocks +8<br>armor +5 | frame.S -10<br>evasive -10 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -11 | 25% | 2.36 |  | melee +31<br>armor +23 | evasive -15<br>frame.S -14 |
| always>approach | 常に | 接近する | -12 | 100% | 1.15 |  | stage.blocks +10<br>frame.L +6 | frame.S -10<br>stage.corridor -9 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -12 | 69% | 1.91 | device.spring | frame.S +9<br>ranged +9 | melee -26<br>stage.blocks -9 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -13 | 40% | 2.47 |  | melee +25<br>frame.L +17 | frame.S -14<br>evasive -13 |
| always>hold | 常に | その場に留まる | -14 | 100% | 1.2 |  | frame.M +6<br>stage.blocks +6 | frame.S -16<br>evasive -8 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -14 | 59% | 2 | device.spring | melee +14<br>frame.L +6 | guard -8<br>frame.S -6 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -20 | 0% | 0 |  | frame.L +8<br>treads +8 | stage.open -7<br>evasive -6 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -20 | 0% | 0 |  | frame.L +8<br>treads +8 | stage.open -7<br>evasive -6 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -20 | 0% | 0 |  | frame.L +8<br>treads +8 | stage.open -7<br>evasive -6 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -20 | 0% | 0 |  | frame.L +8<br>treads +8 | stage.open -7<br>evasive -6 |
