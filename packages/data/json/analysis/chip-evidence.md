# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.28.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +35 | 100% | 5.05 | sub.shime | frame.L +22<br>treads +22 | frame.S -18<br>stage.desk -10 |
| always>finish | 常に | 締めの一発 | +33 | 100% | 6.68 | sub.shime | frame.L +19<br>treads +19 | frame.S -15<br>evasive -14 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +28 | 94% | 3.51 | sub.shime | frame.L +27<br>treads +27 | frame.S -14<br>evasive -11 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +25 | 96% | 3.45 | sub.shime | frame.L +9<br>treads +9 | frame.S -11<br>stage.factory -10 |
| always>place | 常に | 設置物を置く | +24 | 100% | 4.7 | device.mine | melee +24<br>frame.M +10 | frame.S -17<br>stage.open -11 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +24 | 100% | 4.3 | sub.wire device.mine | frame.S +13<br>stage.blocks +13 | stage.open -8<br>stage.desk -8 |
| always>dodge | 常に | 回避ダッシュ | +23 | 100% | 14.9 | legs.booster | melee +26<br>device +13 | ranged -9<br>evasive -7 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +23 | 95% | 7.21 | legs.booster | melee +19<br>frame.M +9 | frame.S -14<br>treads -8 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +22 | 100% | 4.36 | device.mine | melee +20<br>stage.open +7 | evasive -10<br>frame.S -9 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +20 | 100% | 7.75 |  | stage.factory +11<br>guard +6 | evasive -20<br>frame.S -15 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +19 | 73% | 2.18 | sub.shime | stage.open +13<br>guard +6 | treads -9<br>frame.L -9 |
| wall>finish | 自分が壁際 | 締めの一発 | +19 | 89% | 2.9 | sub.shime | melee +14<br>stage.open +8 | stage.desk -8<br>frame.S -7 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +19 | 86% | 3.11 | sub.shime | stage.open +14<br>melee +6 | stage.corridor -10<br>frame.S -9 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +19 | 99% | 6.75 | sub.net legs.booster | melee +31<br>frame.M +11 | frame.S -20<br>ranged -10 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +19 | 100% | 10.03 | legs.booster | melee +25<br>frame.M +11 | frame.S -17<br>stage.desk -12 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +18 | 92% | 2.03 | sub.shime | evasive +11<br>stage.open +11 | stage.corridor -8<br>melee -7 |
| far>finish | 敵が射程外 | 締めの一発 | +18 | 79% | 2.64 | sub.shime | stage.open +18<br>frame.L +17 | frame.S -17<br>melee -14 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +18 | 88% | 6.79 | legs.booster | melee +18<br>stage.open +12 | stage.desk -9<br>stage.factory -7 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +17 | 73% | 3.45 | sub.shime | frame.L +21<br>treads +21 | frame.S -11<br>stage.corridor -9 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +16 | 98% | 4.21 |  | guard +9<br>frame.M +6 | evasive -18<br>frame.S -16 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +16 | 90% | 3.58 |  | stage.desk +8<br>stage.open +7 | evasive -16<br>stage.corridor -11 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +16 | 100% | 3.65 | device.mine | melee +21<br>frame.L +9 | evasive -16<br>stage.factory -11 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +16 | 88% | 5.4 | legs.booster | melee +15<br>stage.open +13 | frame.S -13<br>evasive -10 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +15 | 97% | 7.87 | legs.booster | melee +28<br>armor +11 | ranged -9<br>frame.S -8 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +15 | 99% | 8.01 | legs.booster | armor +21<br>melee +18 | frame.S -12<br>stage.factory -7 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +14 | 66% | 2.72 | sub.shime | frame.L +22<br>treads +22 | frame.S -9<br>device -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +14 | 98% | 3.2 | device.mine | melee +18<br>frame.L +15 | evasive -18<br>frame.S -9 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +14 | 87% | 2.76 | device.mine | melee +23<br>stage.blocks +7 | evasive -14<br>stage.corridor -11 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +14 | 78% | 7 | legs.booster | melee +11<br>evasive +7 | stage.factory -6<br>stage.blocks -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +13 | 93% | 3.53 |  | frame.L +15<br>treads +15 | frame.S -12<br>evasive -12 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +13 | 77% | 4.1 |  | frame.L +9<br>treads +9 | frame.S -11<br>evasive -9 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +13 | 99% | 4.45 |  | melee +12<br>guard +6 | frame.S -13<br>evasive -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +13 | 41% | 1.79 | device.mine | melee +31<br>frame.M +7 | frame.S -13<br>ranged -10 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +13 | 50% | 3.85 | legs.booster | melee +35<br>armor +8 | ranged -12<br>frame.S -10 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | +12 | 81% | 3.48 | main.hammer | frame.S +16 | treads -16<br>frame.L -16 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +12 | 87% | 2.63 |  | frame.L +12<br>treads +12 | evasive -14<br>stage.factory -8 |
| emelee>place | 敵が近接武器 | 設置物を置く | +12 | 25% | 1.58 | device.mine | melee +36 | ranged -12<br>frame.S -12 |
| wall>place | 自分が壁際 | 設置物を置く | +12 | 93% | 3.19 | device.mine | melee +24<br>armor +7 | evasive -16<br>ranged -8 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +12 | 76% | 2.87 | device.mine | stage.blocks +15<br>frame.L +13 | evasive -18<br>stage.open -7 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +12 | 98% | 3.94 | sub.net device.mine | melee +25<br>stage.factory +15 | stage.corridor -10<br>stage.open -8 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +12 | 25% | 3.5 | legs.booster | melee +36<br>armor +8 | ranged -12<br>frame.S -12 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +11 | 99% | 3.28 |  | stage.desk +16<br>frame.L +10 | melee -12<br>stage.open -10 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +11 | 87% | 3.33 |  | stage.factory +16 | stage.blocks -9<br>evasive -5 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +11 | 100% | 5.19 | sub.wire | stage.factory +10<br>melee +7 | stage.blocks -11<br>stage.desk -5 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +11 | 100% | 5.75 |  | stage.factory +5 | evasive -7<br>stage.open -5 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +11 | 90% | 5.9 | legs.booster | melee +32<br>armor +11 | ranged -11<br>stage.blocks -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +11 | 39% | 4.11 | legs.booster | guard +11<br>melee +9 | treads -11<br>frame.L -11 |
| always>lunge | 常に | 踏み込み | +10 | 100% | 6.76 | main.hammer | frame.S +22<br>ranged +7 | melee -20<br>armor -16 |
| far>lunge | 敵が射程外 | 踏み込み | +10 | 100% | 6.74 | main.hammer | frame.S +22<br>ranged +7 | melee -20<br>armor -16 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +10 | 73% | 3.28 |  | frame.L +10<br>treads +10 | stage.open -10 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +10 | 98% | 4.48 | sub.net | melee +13<br>stage.open +12 | stage.corridor -11<br>treads -8 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +10 | 88% | 2.71 | device.mine | melee +19<br>frame.L +13 | evasive -12<br>stage.corridor -11 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +10 | 77% | 9.56 |  | evasive +14<br>stage.factory +7 | melee -13<br>treads -11 |
| always>strafe | 常に | 横に回り込む | +9 | 100% | 1.21 |  | stage.factory +10<br>ranged +7 | melee -21<br>stage.blocks -10 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +9 | 100% | 3.83 |  | stage.factory +14 | stage.blocks -15<br>evasive -9 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +9 | 74% | 5.4 | legs.booster | frame.L +14<br>treads +14 | melee -5 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +9 | 100% | 7.48 | sub.wire legs.booster | melee +23<br>stage.blocks +11 | frame.S -9<br>stage.desk -8 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +8 | 75% | 8.07 |  | frame.L +12<br>treads +12 |  |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +8 | 100% | 5.03 |  | stage.factory +13<br>frame.L +6 | melee -11<br>stage.open -10 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +8 | 69% | 2.97 |  | evasive +12 | stage.open -8<br>melee -8 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +8 | 25% | 1.49 | sub.shime | melee +24<br>armor +17 | ranged -8<br>frame.S -8 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +8 | 89% | 2.32 | device.mine | melee +14<br>stage.blocks +6 | evasive -8<br>stage.desk -6 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +8 | 69% | 1.98 | device.mine | stage.blocks +13<br>frame.L +12 | stage.factory -9<br>stage.open -8 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +8 | 73% | 2.55 | device.mine | stage.blocks +20<br>frame.L +14 | stage.factory -15<br>evasive -8 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +7 | 98% | 1.42 |  | stage.factory +6 | melee -7<br>evasive -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +7 | 85% | 3.95 | main.hammer | frame.S +13<br>stage.factory +5 | melee -8<br>treads -7 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +7 | 40% | 1.95 |  | guard +7<br>frame.M +5 | treads -7<br>stage.corridor -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +7 | 40% | 1.73 | sub.shime | melee +12<br>armor +5 | frame.S -7<br>evasive -7 |
| eguard>place | 敵がシールド中 | 設置物を置く | +7 | 41% | 1.45 | device.mine | frame.M +7<br>guard +7 | frame.S -9<br>treads -7 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +7 | 39% | 3.15 | legs.booster | guard +7<br>melee +5 | treads -7<br>frame.L -7 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +6 | 89% | 1.1 |  | frame.L +8<br>treads +8 | frame.S -6 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 2.02 |  | melee +18<br>stage.desk +5 | stage.factory -8<br>ranged -6 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +6 | 54% | 1.89 | sub.shime device.spring | melee +14<br>stage.corridor +6 | stage.desk -12<br>evasive -9 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +6 | 41% | 1.5 | device.mine | melee +7<br>guard +6 | treads -6<br>frame.S -6 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +5 | 88% | 3.64 |  | stage.corridor +9<br>stage.factory +8 | melee -10<br>stage.open -9 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +5 | 60% | 7 |  | evasive +17<br>stage.desk +10 | treads -13<br>frame.L -13 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +5 | 43% | 2.13 | main.hammer | stage.open +8<br>frame.S +5 | stage.factory -9<br>treads -5 |
| wall>lunge | 自分が壁際 | 踏み込み | +5 | 85% | 2.47 | main.hammer | frame.S +17<br>stage.open +6 | treads -13<br>frame.L -13 |
| far>place | 敵が射程外 | 設置物を置く | +5 | 100% | 2.7 | device.mine | frame.L +8<br>treads +8 | stage.factory -8<br>evasive -5 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +4 | 89% | 1.1 |  | stage.corridor +7<br>melee +6 | stage.open -6<br>evasive -6 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +4 | 87% | 1.13 |  |  | melee -7<br>treads -6 |
| far>strafe | 敵が射程外 | 横に回り込む | +4 | 100% | 6.4 |  | frame.L +16<br>treads +16 | stage.open -12<br>evasive -10 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +4 | 98% | 5.83 | sub.net | stage.open +9<br>frame.M +6 | treads -8<br>frame.L -8 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +4 | 69% | 7.43 |  | stage.factory +9 | stage.corridor -5 |
| always>grab | 常に | 鍵を取りに行く | +4 | 98% | 0.98 |  | evasive +7<br>stage.factory +7 |  |
| key>grab | ぜんまいの鍵が落ちている | 鍵を取りに行く | +4 | 98% | 0.98 |  | evasive +7<br>stage.factory +7 |  |
| chain3>grab | 自分が連続ヒット中（3ヒット以上） | 鍵を取りに行く | +4 | 86% | 1.25 |  |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +4 | 64% | 1.67 | device.spring | melee +11 |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +4 | 100% | 4.94 |  | stage.corridor +8 | stage.open -6<br>frame.S -5 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | +4 | 98% | 5.8 |  | stage.factory +15<br>evasive +8 | treads -10<br>frame.L -10 |
| key>lunge | ぜんまいの鍵が落ちている | 踏み込み | +4 | 85% | 1.08 | main.hammer | stage.blocks +9 | stage.desk -8 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +4 | 99% | 4.69 | main.hammer sub.net | frame.S +13<br>evasive +8 | melee -20<br>armor -15 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +4 | 40% | 1.73 |  |  | frame.S -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +4 | 40% | 2.27 |  | melee +11<br>frame.M +5 | frame.S -8 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +4 | 19% | 1.54 | legs.booster | evasive +16<br>stage.corridor +6 |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +4 | 60% | 2.08 | device.spring legs.booster | stage.open +12<br>armor +9 | stage.corridor -9 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +3 | 69% | 6.89 |  | evasive +15<br>stage.factory +6 | treads -17<br>frame.L -17 |
| always>retreat | 常に | 距離をとる | +3 | 100% | 1.13 |  | stage.factory +14<br>melee +6 | stage.open -15<br>treads -12 |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  | armor +6<br>melee +6 | stage.open -5 |
| wall>strafe | 自分が壁際 | 横に回り込む | +3 | 95% | 6.05 |  |  | stage.corridor -5<br>melee -5 |
| ehp50>grab | 敵の耐久が半分以下 | 鍵を取りに行く | +3 | 40% | 0.4 |  | evasive +5<br>stage.factory +5 |  |
| ewall>grab | 敵が壁際（端に近い） | 鍵を取りに行く | +3 | 50% | 0.55 |  | evasive +5<br>stage.factory +5 | stage.desk -5 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +3 | 100% | 3.79 | sub.wire | frame.S +7<br>stage.factory +7 | stage.corridor -5 |
| always>sub | 常に | サブ武器を撃つ | +3 | 100% | 11.45 |  | stage.factory +10<br>melee +5 | stage.open -7 |
| key>finish | ぜんまいの鍵が落ちている | 締めの一発 | +3 | 96% | 1.09 | sub.shime | stage.open +12 | frame.S -10<br>stage.blocks -7 |
| far>guard | 敵が射程外 | 盾を構える | +3 | 100% | 8.71 |  | stage.factory +15<br>evasive +11 | stage.corridor -13<br>stage.open -8 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +3 | 100% | 6.59 | legs.booster | frame.L +9<br>treads +9 | stage.corridor -9<br>melee -8 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +2 | 69% | 4.3 |  | stage.factory +6 | stage.desk -6 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +2 | 100% | 6.77 | sub.wire | evasive +6 |  |
| hp50>grab | 自分の耐久が半分以下 | 鍵を取りに行く | +2 | 65% | 0.65 |  |  |  |
| nolos>grab | 敵が障害物で見えない | 鍵を取りに行く | +2 | 35% | 0.45 |  | stage.factory +5 |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +2 | 61% | 7.29 |  | stage.desk +6 | stage.corridor -7 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 33% | 5.06 |  | stage.factory +7<br>evasive +6 | stage.corridor -6 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +2 | 87% | 2.56 |  | stage.blocks +6 |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +2 | 88% | 3.23 |  | stage.factory +17<br>evasive +8 | stage.blocks -10 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +2 | 73% | 3.12 |  | stage.factory +13<br>melee +5 | stage.open -6<br>evasive -6 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +2 | 77% | 3.78 |  | evasive +6<br>stage.factory +6 | stage.open -12<br>treads -6 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +2 | 91% | 5.15 |  | melee +11<br>stage.blocks +8 | treads -8<br>frame.L -8 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +2 | 100% | 8.48 |  | melee +17<br>stage.desk +7 | stage.blocks -8<br>frame.S -8 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | +2 | 97% | 3.08 | main.hammer | frame.S +26<br>stage.open +5 | melee -12<br>guard -9 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +2 | 21% | 1.09 | main.hammer | evasive +6 |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +2 | 43% | 2.45 | main.hammer | frame.S +8<br>stage.open +5 | device -5 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +2 | 66% | 2.45 | sub.shime | stage.blocks +5<br>stage.corridor +5 | stage.desk -5<br>frame.S -5 |
| key>place | ぜんまいの鍵が落ちている | 設置物を置く | +2 | 98% | 1.19 | device.mine | stage.blocks +11<br>melee +6 | evasive -14<br>stage.factory -11 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +2 | 75% | 7.66 |  | stage.factory +10<br>melee +5 | stage.open -6<br>stage.desk -5 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +2 | 100% | 6.75 | sub.wire | evasive +8<br>stage.blocks +6 |  |
| key>hold | ぜんまいの鍵が落ちている | その場に留まる | +1 | 98% | 0.98 |  |  |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +1 | 98% | 1.32 |  |  | treads -5<br>frame.L -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +1 | 50% | 1.27 |  | stage.blocks +5 |  |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 75% | 8.18 |  | evasive +5<br>frame.S +5 | stage.open -10<br>treads -5 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +1 | 64% | 2.23 | device.spring | melee +7<br>frame.L +5 |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 40% | 5.05 |  | evasive +7 |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +1 | 100% | 6.73 | sub.wire | stage.factory +10<br>evasive +7 | stage.blocks -12 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 40% | 4.88 |  | stage.factory +5 |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +1 | 20% | 1.5 |  | stage.factory +7 |  |
| far>grab | 敵が射程外 | 鍵を取りに行く | +1 | 32% | 0.35 |  | stage.factory +5 |  |
| near>grab | 敵が近い（120以内） | 鍵を取りに行く | +1 | 37% | 0.38 |  | evasive +5 | stage.corridor -5 |
| ejustatk>grab | 敵が攻撃を終えた直後（隙） | 鍵を取りに行く | +1 | 49% | 0.68 |  | frame.S +5<br>stage.factory +5 |  |
| eair>grab | 敵が空中（ジャンプ・浮かされ中） | 鍵を取りに行く | +1 | 13% | 0.16 | device.spring |  |  |
| chain5>grab | 自分が連続ヒット中（5ヒット以上） | 鍵を取りに行く | +1 | 73% | 0.83 |  |  |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +1 | 16% | 1.3 |  |  |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 78% | 4.44 | sub.net |  | stage.corridor -8<br>melee -8 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 90% | 3.5 |  | armor +8<br>frame.L +7 | evasive -6 |
| emelee>focus | 敵が近接武器 | 集中射撃 | +1 | 25% | 1.55 |  | armor +5<br>frame.L +5 | stage.factory -5 |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 40% | 1.71 |  |  |  |
| wall>focus | 自分が壁際 | 集中射撃 | +1 | 95% | 3.59 |  |  | stage.open -8 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +1 | 98% | 3.4 | sub.net | stage.open +6 | stage.corridor -9<br>evasive -8 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +1 | 99% | 3.99 |  | stage.factory +7 |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +1 | 37% | 0.54 | main.hammer |  |  |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | +1 | 76% | 2.48 | main.hammer | evasive +7<br>frame.S +6 | treads -13<br>frame.L -13 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +1 | 67% | 1.62 | main.hammer device.spring |  | stage.corridor -5 |
| eguard>guard | 敵がシールド中 | 盾を構える | +1 | 38% | 4.55 |  | stage.factory +5 | stage.corridor -5<br>stage.blocks -5 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +1 | 69% | 7.08 |  |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +1 | 20% | 1.55 |  | stage.factory +7 | stage.open -7 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +1 | 70% | 4.77 | legs.booster | stage.corridor +12<br>evasive +9 | stage.desk -9 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 20% | 1.5 |  | stage.factory +5 |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | 0 | 40% | 4.84 |  |  | stage.corridor -6 |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 87% | 1.09 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 40% | 4.95 |  |  | stage.open -5 |
| wall>retreat | 自分が壁際 | 距離をとる | 0 | 95% | 2.46 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | 0 | 100% | 6.75 | sub.wire | stage.factory +7 | stage.blocks -5 |
| key>strafe | ぜんまいの鍵が落ちている | 横に回り込む | 0 | 98% | 0.98 |  | stage.corridor +6<br>evasive +5 | stage.open -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 69% | 6.65 |  | evasive +6 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 20% | 1.47 |  | stage.factory +7 | stage.blocks -6 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | 0 | 40% | 5.02 |  |  | stage.corridor -5 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | 0 | 64% | 2.21 | device.spring | stage.factory +7<br>evasive +6 | stage.corridor -8<br>melee -6 |
| key>keep | ぜんまいの鍵が落ちている | 射程ギリギリを保つ | 0 | 98% | 0.98 |  |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 64% | 2.2 | device.spring | stage.desk +6 |  |
| hp30>grab | 自分の耐久が3割以下 | 鍵を取りに行く | 0 | 26% | 0.26 |  |  |  |
| eguard>grab | 敵がシールド中 | 鍵を取りに行く | 0 | 25% | 0.37 |  |  |  |
| emelee>grab | 敵が近接武器 | 鍵を取りに行く | 0 | 24% | 0.24 |  |  |  |
| wall>grab | 自分が壁際 | 鍵を取りに行く | 0 | 36% | 0.77 |  |  |  |
| ewind>grab | 敵が溜め中（予備動作） | 鍵を取りに行く | 0 | 38% | 0.58 |  | evasive +7<br>stage.factory +6 | treads -6<br>stage.blocks -6 |
| ejustdodge>grab | 敵が回避した直後 | 鍵を取りに行く | 0 | 10% | 0.13 |  |  |  |
| ejustguard>grab | 敵の構えが切れた直後 | 鍵を取りに行く | 0 | 31% | 0.52 |  |  |  |
| eslow>grab | 敵が足止め中（ネット） | 鍵を取りに行く | 0 | 63% | 0.8 | sub.net |  |  |
| epulled>grab | 敵を引き寄せた直後 | 鍵を取りに行く | 0 | 50% | 0.62 | sub.wire |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 33% | 4.6 |  | evasive +6 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 76% | 10.28 |  |  | stage.factory -7 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | 0 | 71% | 4.18 |  | evasive +6 | stage.blocks -11<br>treads -6 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | 0 | 69% | 1.78 |  | evasive +8<br>frame.M +7 | frame.S -10<br>stage.blocks -9 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 80% | 5.39 | sub.wire | frame.S +7<br>stage.factory +6 | stage.blocks -5<br>guard -5 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 50% | 1.66 | device.spring | stage.desk +8 | stage.factory -9 |
| always>focus | 常に | 集中射撃 | 0 | 100% | 6.88 |  | melee +5 | stage.open -7<br>evasive -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | 0 | 98% | 3.85 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 40% | 1.65 |  | stage.factory +6 | stage.corridor -8 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | 0 | 69% | 2.97 |  | evasive +6<br>stage.factory +6 | stage.desk -5<br>stage.corridor -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | 0 | 88% | 1.57 | main.hammer | frame.S +8 | stage.desk -6 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | 0 | 56% | 1.06 | main.hammer | frame.S +5 |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 5% | 0.05 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | 0 | 20% | 0.76 | device.mine |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | 0 | 3% | 0.05 | device.mine |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | 0 | 98% | 11.37 |  | frame.L +6<br>stage.desk +6 | stage.corridor -8<br>frame.S -5 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | 0 | 87% | 6.82 |  |  | stage.desk -5 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 50% | 4.57 |  |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | 0 | 40% | 7.93 |  | stage.factory +6 | stage.corridor -7 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 63% | 2.47 | device.spring |  |  |
| far>approach | 敵が射程外 | 接近する | -1 | 100% | 8.66 |  |  |  |
| key>approach | ぜんまいの鍵が落ちている | 接近する | -1 | 98% | 0.98 |  |  | frame.S -5 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -1 | 20% | 1.37 |  | stage.factory +12 | stage.open -5<br>evasive -5 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 50% | 1.05 |  | evasive +8 | treads -13<br>frame.L -13 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | -1 | 77% | 8.02 |  | stage.desk +8<br>stage.factory +5 | stage.open -13<br>evasive -8 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 25% | 0.25 |  |  | stage.factory -8 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -1 | 100% | 3.83 |  | stage.desk +13<br>melee +5 | stage.corridor -12<br>stage.blocks -5 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 50% | 1.17 |  |  | treads -7<br>frame.L -7 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 40% | 4.5 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -1 | 98% | 5.88 | sub.net |  | stage.corridor -5 |
| far>focus | 敵が射程外 | 集中射撃 | -1 | 100% | 4.04 |  | stage.factory +9<br>stage.desk +7 | stage.open -10<br>stage.blocks -10 |
| key>focus | ぜんまいの鍵が落ちている | 集中射撃 | -1 | 98% | 1.15 |  | stage.blocks +5<br>stage.factory +5 | stage.corridor -7<br>treads -5 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | -1 | 20% | 0.86 |  | stage.factory +8 | stage.blocks -5<br>evasive -5 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -1 | 40% | 1.85 |  |  |  |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -1 | 74% | 3.44 |  | stage.factory +16<br>evasive +9 | treads -21<br>frame.L -21 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -1 | 68% | 1.86 | main.hammer | frame.S +21<br>stage.corridor +5 | melee -11<br>treads -7 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -1 | 100% | 5.87 | main.hammer sub.wire | evasive +11<br>stage.factory +9 | stage.desk -14<br>stage.open -8 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | -1 | 20% | 0.84 |  | stage.factory +9 | stage.open -8 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -2 | 100% | 6.66 | sub.wire | stage.open +6<br>stage.factory +5 | stage.desk -8 |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 40% | 4.94 |  | stage.factory +8 |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 69% | 15.86 |  | evasive +9<br>frame.S +6 | treads -12<br>frame.L -12 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | -2 | 88% | 4.83 |  | stage.factory +8<br>stage.corridor +5 | treads -8<br>frame.L -8 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | -2 | 20% | 1.67 |  |  | evasive -6<br>stage.open -5 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -2 | 98% | 6.33 | sub.net | melee +10<br>stage.factory +7 | evasive -9<br>stage.corridor -6 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | -2 | 25% | 0.25 |  |  | treads -13<br>frame.L -13 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -2 | 88% | 3.58 |  | stage.factory +6 | treads -6<br>frame.L -6 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -2 | 75% | 7.76 |  | stage.factory +12 | stage.open -7<br>stage.desk -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -2 | 77% | 7.7 |  | stage.factory +8<br>guard +5 | stage.open -6<br>evasive -6 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 42% | 0.83 |  |  | treads -11<br>frame.L -11 |
| key>hide | ぜんまいの鍵が落ちている | 障害物に隠れる | -2 | 78% | 0.78 |  |  |  |
| far>sub | 敵が射程外 | サブ武器を撃つ | -2 | 72% | 4.46 |  | stage.desk +8<br>frame.M +7 | melee -15<br>treads -8 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -2 | 0% | 0 | sub.wire | stage.factory +15<br>device +10 | stage.desk -12<br>guard -11 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -2 | 25% | 1.45 | main.hammer |  | melee -8 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -2 | 99% | 4.83 | main.hammer | frame.S +19<br>ranged +5 | melee -15<br>treads -10 |
| wall>guard | 自分が壁際 | 盾を構える | -2 | 95% | 9.22 |  |  | evasive -8 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -2 | 100% | 14.05 |  | stage.desk +9<br>stage.factory +7 | treads -17<br>frame.L -17 |
| eguard>hold | 敵がシールド中 | その場に留まる | -3 | 40% | 4.91 |  | stage.factory +5 |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -3 | 40% | 4.68 |  | stage.factory +7 | stage.blocks -5 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -3 | 100% | 6.88 | sub.wire | evasive +7<br>stage.factory +6 | stage.corridor -9<br>guard -5 |
| key>retreat | ぜんまいの鍵が落ちている | 距離をとる | -3 | 98% | 0.98 |  | evasive +8<br>stage.factory +6 | treads -10<br>frame.L -10 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | -3 | 40% | 5.65 |  | evasive +5 |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -3 | 95% | 6.66 |  |  | treads -7<br>frame.L -7 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 4.96 |  | stage.desk +9<br>evasive +7 | stage.open -6<br>treads -5 |
| always>hide | 常に | 障害物に隠れる | -3 | 80% | 0.84 |  | frame.M +8<br>guard +6 | treads -15<br>frame.L -15 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -3 | 70% | 0.89 |  | frame.M +5 | treads -7<br>frame.L -7 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -3 | 20% | 0.2 |  | stage.desk +7<br>evasive +5 | melee -10<br>treads -8 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -3 | 79% | 4.65 |  | evasive +14<br>stage.factory +8 | treads -17<br>frame.L -17 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -3 | 65% | 4.64 |  | evasive +14<br>stage.factory +11 | stage.open -18<br>frame.S -9 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -3 | 88% | 8.39 |  | stage.factory +10<br>stage.corridor +7 | stage.desk -9<br>stage.blocks -5 |
| key>guard | ぜんまいの鍵が落ちている | 盾を構える | -3 | 98% | 2.43 |  | stage.desk +5 | treads -7<br>frame.L -7 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -3 | 98% | 6.47 | sub.net |  | stage.corridor -7<br>treads -5 |
| key>dodge | ぜんまいの鍵が落ちている | 回避ダッシュ | -3 | 98% | 1.73 | legs.booster | stage.corridor +12<br>melee +7 | stage.desk -9<br>stage.factory -8 |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  | evasive +6<br>frame.M +5 | treads -16<br>frame.L -16 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -4 | 75% | 7.56 |  | stage.factory +8<br>frame.M +6 | treads -20<br>frame.L -20 |
| emelee>approach | 敵が近接武器 | 接近する | -4 | 25% | 0.25 |  | evasive +6<br>ranged +5 | treads -16<br>frame.L -16 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -4 | 75% | 7.55 |  | frame.M +7<br>guard +7 | stage.open -17<br>treads -14 |
| always>keep | 常に | 射程ギリギリを保つ | -4 | 100% | 1.19 |  | stage.desk +11<br>evasive +6 | stage.corridor -9<br>stage.blocks -6 |
| far>hide | 敵が射程外 | 障害物に隠れる | -4 | 80% | 4.49 |  | frame.M +7<br>guard +7 | treads -14<br>frame.L -14 |
| key>jump | ぜんまいの鍵が落ちている | ジャンプ（着地で押しのける） | -4 | 94% | 1.33 |  | stage.desk +6<br>stage.factory +6 | stage.blocks -10<br>frame.S -9 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -4 | 64% | 2.03 | device.spring | stage.desk +9<br>ranged +5 | melee -14<br>stage.blocks -8 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -4 | 89% | 10.38 |  | stage.factory +7 | stage.blocks -7 |
| emelee>guard | 敵が近接武器 | 盾を構える | -4 | 25% | 4.2 |  |  | melee -13<br>treads -12 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -4 | 99% | 7.86 |  | stage.factory +8 | stage.open -7<br>treads -6 |
| near>hold | 敵が近い（120以内） | その場に留まる | -5 | 50% | 0.95 |  | frame.S +5<br>ranged +5 | melee -16<br>treads -15 |
| wall>approach | 自分が壁際 | 接近する | -5 | 95% | 13.1 |  | stage.desk +5 | treads -13<br>frame.L -13 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -5 | 98% | 5.52 | sub.net | frame.M +5<br>guard +5 | treads -11<br>frame.L -11 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | -5 | 100% | 7.47 |  |  | evasive -11<br>treads -9 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | -5 | 99% | 4.73 |  | stage.factory +13<br>evasive +7 | treads -13<br>frame.L -13 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -5 | 89% | 1.1 |  | stage.desk +7 | treads -5<br>frame.L -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -5 | 99% | 3.1 |  | stage.desk +5<br>stage.factory +5 | stage.blocks -8 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -5 | 78% | 1.08 |  | frame.M +6<br>stage.desk +5 | frame.S -8<br>treads -6 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -5 | 69% | 0.86 |  | frame.M +5<br>stage.open +5 | treads -7<br>frame.L -7 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -5 | 89% | 3.44 |  | stage.factory +10<br>evasive +9 | treads -20<br>frame.L -20 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -5 | 72% | 5.64 |  | stage.factory +9<br>evasive +7 | stage.open -14<br>frame.S -11 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -5 | 0% | 0 | sub.net | stage.blocks +5 | stage.corridor -9 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -6 | 64% | 2.18 | device.spring | ranged +5 | melee -14 |
| near>approach | 敵が近い（120以内） | 接近する | -6 | 50% | 0.68 |  | evasive +7<br>frame.M +5 | treads -18<br>frame.L -18 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -6 | 88% | 4.05 |  | frame.M +7<br>stage.desk +6 | frame.S -9<br>treads -8 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -6 | 77% | 7.7 |  | frame.S +7<br>guard +7 | treads -24<br>frame.L -24 |
| far>retreat | 敵が射程外 | 距離をとる | -6 | 100% | 2.17 |  | stage.factory +8<br>frame.M +6 | treads -19<br>frame.L -19 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | -6 | 77% | 8.95 |  | melee +10<br>stage.factory +10 | stage.open -16<br>evasive -14 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 98% | 1.38 |  | stage.desk +12 | treads -8<br>frame.L -8 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -6 | 87% | 1.12 |  | stage.desk +9 | stage.corridor -7<br>treads -6 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -6 | 80% | 7.43 |  | evasive +10<br>frame.S +8 | treads -23<br>frame.L -23 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -6 | 85% | 4.65 |  | stage.factory +12<br>frame.M +8 | treads -19<br>frame.L -19 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -6 | 94% | 6.09 |  | frame.M +10<br>stage.corridor +9 | frame.S -14<br>stage.open -11 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -7 | 98% | 5.43 | sub.net |  | treads -8<br>frame.L -8 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -7 | 99% | 4.77 |  | frame.M +7<br>stage.factory +7 | treads -20<br>frame.L -20 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -8 | 98% | 1.35 |  | stage.desk +9<br>frame.M +8 | treads -16<br>frame.L -16 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -8 | 87% | 1.11 |  | stage.desk +7<br>frame.M +6 | treads -10<br>frame.L -10 |
| always>guard | 常に | 盾を構える | -8 | 100% | 22.34 |  | stage.desk +7<br>stage.factory +6 | treads -16<br>frame.L -16 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -9 | 87% | 1.1 |  | frame.M +8<br>guard +7 | frame.S -11<br>treads -9 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -9 | 88% | 3.86 |  | stage.factory +9<br>frame.M +7 | treads -15<br>frame.L -15 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -10 | 64% | 2.14 | device.spring | frame.S +10<br>evasive +8 | melee -25<br>stage.open -7 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -11 | 77% | 7.82 |  | frame.M +9<br>stage.desk +9 | treads -27<br>frame.L -27 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -11 | 100% | 5.85 |  | evasive +24<br>frame.S +10 | treads -31<br>frame.L -31 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -12 | 89% | 1.12 |  | frame.M +11<br>guard +10 | treads -24<br>frame.L -24 |
| far>hold | 敵が射程外 | その場に留まる | -12 | 100% | 2.2 |  | melee +12<br>stage.desk +12 | stage.corridor -12<br>frame.S -11 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -12 | 99% | 3.67 |  | evasive +12<br>frame.S +9 | treads -28<br>frame.L -28 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -12 | 100% | 7.19 |  | frame.M +9<br>guard +5 | treads -17<br>frame.L -17 |
| wall>hold | 自分が壁際 | その場に留まる | -13 | 95% | 1.63 |  | frame.M +9<br>guard +8 | treads -15<br>frame.L -15 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -13 | 89% | 1.1 |  | frame.M +8<br>guard +7 | treads -21<br>frame.L -21 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -14 | 41% | 2.74 |  | melee +19<br>stage.factory +18 | frame.S -15<br>evasive -14 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -14 | 56% | 2.15 | device.spring | frame.M +5 | treads -10<br>frame.L -10 |
| always>hold | 常に | その場に留まる | -15 | 100% | 1.2 |  | stage.factory +14<br>frame.M +13 | treads -24<br>frame.L -24 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -15 | 98% | 1.31 |  | frame.M +11<br>guard +9 | frame.S -14<br>treads -13 |
| always>approach | 常に | 接近する | -15 | 100% | 1.13 |  | frame.M +12<br>guard +12 | treads -17<br>frame.L -17 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -15 | 25% | 2.63 |  | melee +24<br>stage.factory +17 | frame.S -16<br>stage.open -15 |
| key>sub | ぜんまいの鍵が落ちている | サブ武器を撃つ | -19 | 93% | 1.37 |  | frame.M +11<br>melee +6 | frame.S -14<br>treads -11 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -22 | 0% | 0 |  | stage.factory +14<br>frame.M +10 | treads -14<br>frame.L -14 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -22 | 0% | 0 |  | stage.factory +14<br>frame.M +10 | treads -14<br>frame.L -14 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -22 | 0% | 0 |  | stage.factory +14<br>frame.M +10 | treads -14<br>frame.L -14 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -22 | 0% | 0 |  | stage.factory +14<br>frame.M +10 | treads -14<br>frame.L -14 |
