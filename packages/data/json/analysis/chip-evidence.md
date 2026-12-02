# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.32.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +49 | 100% | 4.45 | sub.shime | guard +9<br>stage.factory +9 | melee -14<br>evasive -11 |
| always>finish | 常に | 締めの一発 | +46 | 100% | 5.82 | sub.shime | ranged +9<br>frame.L +6 | melee -26<br>evasive -16 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +43 | 94% | 3.1 | sub.shime | ranged +9<br>stage.corridor +9 | melee -28<br>stage.desk -8 |
| always>dodge | 常に | 回避ダッシュ | +32 | 100% | 11.93 | legs.booster | frame.L +34<br>treads +34 | evasive -24<br>frame.S -22 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +31 | 99% | 3.41 | sub.shime | stage.open +10<br>stage.blocks +8 | melee -20<br>stage.desk -17 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +31 | 100% | 9.26 | legs.booster | armor +31<br>frame.L +31 | frame.S -26<br>evasive -15 |
| wall>finish | 自分が壁際 | 締めの一発 | +28 | 99% | 3.74 | sub.shime | stage.blocks +8<br>guard +5 | device -11<br>treads -10 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +27 | 96% | 3.94 | sub.shime | stage.factory +10<br>frame.S +8 | treads -15<br>stage.desk -15 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +25 | 74% | 3.1 | sub.shime | frame.L +11<br>treads +11 | melee -21<br>frame.S -8 |
| shrink>finish | 場が縮み始めた（15秒から） | 締めの一発 | +24 | 80% | 2.9 | sub.shime | stage.corridor +18<br>stage.blocks +6 | stage.desk -24<br>melee -10 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +24 | 100% | 7.21 | legs.booster | frame.L +28<br>treads +28 | frame.S -20<br>evasive -20 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +24 | 97% | 7.17 | legs.booster | melee +20<br>armor +16 | evasive -14<br>frame.S -11 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +21 | 100% | 4 | sub.wire device.mine | frame.S +7<br>guard +7 | armor -12<br>treads -10 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +21 | 79% | 6.23 | legs.booster | frame.L +23<br>treads +23 | frame.S -13<br>stage.blocks -6 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +20 | 67% | 2.39 | sub.shime | evasive +20<br>ranged +7 | melee -20<br>frame.S -10 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +20 | 100% | 4.14 | device.mine | melee +23<br>guard +5 | ranged -8<br>frame.S -6 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +20 | 76% | 5.01 | legs.booster | frame.L +26<br>treads +26 | frame.S -18<br>melee -13 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +20 | 100% | 6.9 | legs.booster | frame.L +16<br>treads +16 | evasive -9<br>frame.S -8 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +19 | 100% | 5.33 |  | frame.L +11<br>treads +11 | evasive -14<br>frame.S -7 |
| always>place | 常に | 設置物を置く | +19 | 100% | 4.45 | device.mine | melee +31<br>stage.blocks +11 | frame.S -11<br>stage.factory -10 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +18 | 100% | 6.83 |  | frame.L +20<br>treads +20 | stage.open -14<br>evasive -8 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +18 | 63% | 1.49 | sub.shime | frame.S +11<br>stage.open +9 | treads -12<br>frame.L -12 |
| always>strafe | 常に | 横に回り込む | +17 | 100% | 1.16 |  | frame.L +9<br>treads +9 | melee -20<br>stage.factory -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +17 | 100% | 4.39 |  | frame.L +20<br>treads +20 | evasive -11<br>frame.S -7 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +17 | 97% | 4.52 |  | frame.L +19<br>treads +19 | stage.open -9<br>evasive -9 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +17 | 98% | 2.43 | sub.shime | frame.S +10<br>stage.corridor +8 | melee -10<br>treads -9 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +17 | 79% | 8.68 |  | evasive +29<br>frame.S +7 | melee -17<br>stage.desk -8 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +16 | 63% | 4.06 | legs.booster | melee +37<br>armor +14 | frame.S -18<br>ranged -12 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +15 | 74% | 3.04 |  | frame.L +27<br>treads +27 | frame.M -8<br>guard -7 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +15 | 78% | 3.79 |  | frame.L +21<br>treads +21 | evasive -11<br>frame.M -7 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +14 | 99% | 3.87 |  | frame.L +12<br>treads +12 | stage.open -8<br>melee -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +14 | 25% | 3.05 | legs.booster | melee +41<br>armor +18 | ranged -14<br>frame.S -14 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +13 | 98% | 3.71 |  | evasive +13<br>stage.blocks +8 | melee -13<br>stage.open -7 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +13 | 100% | 4.53 | sub.wire | frame.S +15<br>guard +5 | armor -12<br>treads -11 |
| emelee>place | 敵が近接武器 | 設置物を置く | +13 | 25% | 1.43 | device.mine | melee +38<br>armor +13 | ranged -12<br>frame.S -12 |
| near>place | 敵が近い（120以内） | 設置物を置く | +13 | 52% | 1.9 | device.mine | melee +22<br>frame.L +9 | frame.S -13<br>evasive -9 |
| wall>place | 自分が壁際 | 設置物を置く | +13 | 99% | 3.45 | device.mine | melee +19<br>stage.blocks +11 | frame.S -7<br>evasive -7 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +13 | 99% | 6.46 | legs.booster | stage.desk +10<br>frame.L +7 | stage.blocks -11<br>frame.S -8 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +12 | 100% | 4.66 |  | frame.L +12<br>treads +12 | melee -16<br>frame.S -9 |
| shrink>dodge | 場が縮み始めた（15秒から） | 回避ダッシュ | +12 | 80% | 4.84 | legs.booster | frame.L +26<br>treads +26 | stage.desk -12<br>frame.S -11 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +11 | 100% | 2.92 |  | frame.L +13<br>treads +13 | melee -12<br>frame.S -9 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +11 | 85% | 2.76 |  | frame.L +15<br>treads +15 | stage.open -9<br>frame.M -5 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +11 | 100% | 3.95 |  | frame.L +9<br>treads +9 | evasive -13 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +11 | 96% | 3.42 | device.mine | melee +20<br>frame.L +7 | frame.S -13<br>ranged -7 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +11 | 99% | 3.63 | sub.net device.mine | melee +20<br>guard +7 | ranged -7<br>frame.S -6 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +11 | 88% | 4.38 | legs.booster | frame.L +17<br>treads +17 | evasive -9<br>stage.blocks -7 |
| far>finish | 敵が射程外 | 締めの一発 | +10 | 70% | 1.65 | sub.shime | stage.open +9<br>stage.desk +5 | melee -10<br>stage.blocks -8 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +10 | 65% | 2.3 | sub.shime | stage.blocks +15<br>stage.factory +8 | stage.open -10<br>melee -10 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 75% | 2.43 | device.mine | melee +9<br>evasive +6 | frame.S -8<br>stage.desk -6 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +10 | 100% | 3.41 | device.mine | frame.L +9<br>treads +9 | frame.S -11 |
| always>retreat | 常に | 距離をとる | +9 | 100% | 1.1 |  | evasive +19<br>stage.blocks +16 | melee -14<br>stage.open -9 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +9 | 98% | 4.03 | sub.net | stage.desk +10<br>guard +5 | stage.blocks -9<br>frame.S -8 |
| shrink>jump | 場が縮み始めた（15秒から） | ジャンプ（着地で押しのける） | +9 | 80% | 3.29 |  | stage.factory +8<br>evasive +7 | stage.desk -9<br>melee -6 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +9 | 98% | 4.18 | legs.booster | stage.corridor +8<br>frame.L +5 | stage.factory -11<br>melee -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +8 | 77% | 6.93 |  | evasive +12<br>frame.L +9 | melee -10 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 48% | 1.67 | sub.shime | frame.S +5<br>melee +5 | treads -8<br>frame.L -8 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +8 | 99% | 3.06 | device.mine | melee +10<br>frame.L +5 | frame.S -7<br>stage.desk -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +8 | 40% | 3.51 | legs.booster | guard +8<br>frame.M +6 | treads -8<br>frame.L -8 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +8 | 98% | 5.7 | sub.net legs.booster | melee +14<br>stage.desk +13 | stage.corridor -8<br>frame.S -7 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +7 | 95% | 2.64 |  | frame.L +15<br>treads +15 | stage.open -11<br>evasive -7 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +7 | 68% | 2.33 |  | stage.blocks +14<br>frame.L +5 | stage.open -7<br>melee -7 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +7 | 78% | 2.84 | device.mine | melee +15<br>guard +6 | frame.S -7<br>stage.corridor -5 |
| shrink>place | 場が縮み始めた（15秒から） | 設置物を置く | +7 | 80% | 2.44 | device.mine | melee +8<br>frame.L +7 | stage.desk -7<br>frame.S -6 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +7 | 100% | 6.48 | sub.wire legs.booster | frame.S +5 | stage.corridor -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +6 | 99% | 1.04 |  | evasive +7 | melee -9 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +6 | 63% | 6.43 |  | evasive +7 | stage.open -6<br>melee -6 |
| always>lunge | 常に | 踏み込み | +6 | 100% | 6.31 | main.hammer | frame.S +8<br>stage.desk +7 | melee -11<br>stage.blocks -7 |
| far>lunge | 敵が射程外 | 踏み込み | +6 | 100% | 6.34 | main.hammer | frame.S +8<br>stage.desk +7 | melee -11<br>stage.blocks -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +6 | 85% | 3.64 | main.hammer | evasive +14<br>stage.desk +5 | melee -9<br>stage.factory -8 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +6 | 95% | 2.23 | device.mine |  |  |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 87% | 2.27 | device.mine | frame.L +7<br>treads +7 | stage.open -6<br>frame.S -6 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +6 | 67% | 1.7 | device.mine |  | stage.open -6<br>melee -5 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +5 | 100% | 6.32 |  | stage.blocks +12<br>evasive +9 | armor -9<br>treads -8 |
| far>strafe | 敵が射程外 | 横に回り込む | +5 | 100% | 3.3 |  | stage.blocks +8<br>evasive +5 | melee -6<br>stage.desk -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +5 | 99% | 3.16 |  | stage.factory +10<br>evasive +7 | melee -8<br>stage.desk -6 |
| always>sub | 常に | サブ武器を撃つ | +5 | 100% | 9.49 |  | stage.blocks +7 | stage.desk -7 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +5 | 100% | 7.44 |  | stage.blocks +6<br>stage.factory +6 | stage.desk -9<br>stage.open -7 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +5 | 43% | 2.05 | main.hammer | guard +5 | treads -5<br>stage.corridor -5 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | +5 | 96% | 4.08 | main.hammer | evasive +11<br>frame.S +9 | melee -11<br>stage.corridor -9 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +5 | 21% | 0.85 | main.hammer | evasive +19 | treads -5<br>melee -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 50% | 2.36 |  | melee +10<br>stage.factory +7 | stage.open -5 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +5 | 42% | 1.96 |  | guard +5<br>stage.open +5 | treads -5<br>stage.desk -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +5 | 25% | 1.27 | sub.shime | melee +15<br>armor +8 | ranged -5<br>frame.S -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 42% | 1.49 | device.mine | evasive +5<br>guard +5 | treads -5<br>stage.corridor -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +5 | 40% | 2.78 | legs.booster | guard +5<br>melee +5 | treads -5<br>stage.open -5 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +5 | 100% | 3.4 | legs.booster | stage.desk +5 | melee -7<br>frame.S -7 |
| wall>retreat | 自分が壁際 | 距離をとる | +4 | 100% | 2.43 |  |  | stage.open -8 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 79% | 7.37 |  | stage.blocks +7<br>evasive +6 | stage.open -6<br>stage.desk -6 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +4 | 56% | 1.68 | device.spring | stage.corridor +5 |  |
| shrink>retreat | 場が縮み始めた（15秒から） | 距離をとる | +4 | 80% | 0.85 |  | evasive +10<br>stage.blocks +8 | stage.open -12<br>treads -6 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +4 | 95% | 0.98 |  | evasive +6 | melee -5 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +4 | 62% | 6.13 |  | evasive +6<br>stage.factory +5 |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +4 | 100% | 4.45 |  | frame.S +6<br>stage.factory +6 | stage.desk -10<br>melee -9 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | +4 | 89% | 1.98 | main.hammer |  | stage.corridor -6 |
| wall>lunge | 自分が壁際 | 踏み込み | +4 | 95% | 3.6 | main.hammer | evasive +8<br>frame.S +8 | melee -9 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +4 | 41% | 1.6 |  | stage.corridor +6 | stage.desk -5 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +4 | 69% | 2.97 | legs.booster | frame.L +8<br>treads +8 | evasive -6 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +3 | 70% | 6.5 |  | stage.blocks +9 | stage.corridor -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +3 | 99% | 1.03 |  | evasive +8<br>stage.factory +5 | stage.open -7<br>treads -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 59% | 1.27 |  |  |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +3 | 42% | 4.68 |  |  |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +3 | 86% | 0.89 |  | evasive +8<br>stage.blocks +5 | melee -6 |
| wall>strafe | 自分が壁際 | 横に回り込む | +3 | 100% | 4.61 |  | evasive +9<br>stage.blocks +9 | stage.open -12<br>melee -7 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +3 | 56% | 1.68 | device.spring |  | stage.desk -5 |
| shrink>strafe | 場が縮み始めた（15秒から） | 横に回り込む | +3 | 80% | 0.85 |  | evasive +15<br>stage.corridor +5 | stage.open -5<br>melee -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +3 | 70% | 2.47 |  | evasive +7 |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +3 | 16% | 0.89 |  | evasive +11<br>stage.blocks +5 | stage.desk -5 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +3 | 100% | 3.4 | sub.wire | stage.desk +6<br>stage.factory +6 | stage.open -7<br>stage.blocks -5 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +3 | 56% | 1.4 | device.spring | evasive +7 |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +3 | 43% | 2.4 | main.hammer | evasive +5<br>stage.desk +5 | melee -8<br>stage.corridor -5 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +3 | 25% | 1.78 |  | frame.L +13<br>treads +13 | stage.corridor -5 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +3 | 100% | 2.04 |  | frame.L +9<br>treads +9 | melee -10<br>stage.corridor -7 |
| far>place | 敵が射程外 | 設置物を置く | +3 | 100% | 2.05 | device.mine | stage.desk +7 |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +3 | 42% | 1.49 | device.mine |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +3 | 41% | 7.39 |  | stage.blocks +5 | stage.desk -5<br>device -5 |
| eguard>retreat | 敵がシールド中 | 距離をとる | +2 | 42% | 4.48 |  |  | stage.desk -7 |
| far>retreat | 敵が射程外 | 距離をとる | +2 | 100% | 1.34 |  | evasive +12<br>stage.blocks +8 | melee -10<br>armor -10 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +2 | 98% | 4.92 |  | evasive +10<br>stage.blocks +10 | stage.open -13 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +2 | 77% | 6.99 |  | evasive +9<br>stage.blocks +8 | stage.open -6 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +2 | 20% | 1.18 |  | evasive +6 |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +2 | 100% | 2.28 |  | stage.factory +8<br>evasive +6 | stage.desk -8 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +2 | 20% | 1.03 |  | evasive +6 |  |
| always>hide | 常に | 障害物に隠れる | +2 | 80% | 0.85 |  | stage.desk +7 | melee -6<br>stage.blocks -5 |
| far>hide | 敵が射程外 | 障害物に隠れる | +2 | 80% | 2.34 |  | evasive +13<br>stage.blocks +11 | stage.factory -6<br>melee -6 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | +2 | 48% | 0.83 |  | stage.blocks +8<br>evasive +6 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +2 | 80% | 7.77 |  | evasive +5 |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 33% | 4.58 |  | stage.desk +9 | stage.factory -6 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +2 | 85% | 2.36 |  | frame.S +5 | melee -7 |
| far>focus | 敵が射程外 | 集中射撃 | +2 | 100% | 2.21 |  |  | stage.corridor -6 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +2 | 68% | 2.19 |  | frame.S +5<br>stage.factory +5 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 19% | 0.59 |  | evasive +8 |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +2 | 98% | 2.91 | sub.net | evasive +6<br>stage.corridor +5 |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 100% | 3.53 |  | evasive +10<br>stage.blocks +6 | melee -14 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +2 | 48% | 1.13 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +2 | 62% | 1.37 | main.hammer device.spring | frame.S +7<br>stage.desk +5 | stage.corridor -8<br>armor -7 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 19% | 0.73 |  | evasive +10 |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +2 | 56% | 1.59 | device.spring | stage.factory +6 | stage.open -7<br>stage.desk -5 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +2 | 49% | 1.43 | sub.shime device.spring | melee +5 |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +2 | 19% | 0.66 | device.mine | evasive +8 |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +2 | 20% | 1.21 |  | evasive +6 |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +2 | 100% | 6.67 |  | stage.blocks +11<br>evasive +7 | stage.desk -7<br>stage.open -5 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 20% | 1.13 | legs.booster | evasive +9 |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +2 | 55% | 1.63 | device.spring legs.booster |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | +1 | 59% | 1.01 |  |  | stage.desk -5<br>melee -5 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +1 | 20% | 1.13 |  | evasive +5 |  |
| far>approach | 敵が射程外 | 接近する | +1 | 100% | 4.97 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | +1 | 20% | 1.02 |  | evasive +5 |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 86% | 0.89 |  | stage.factory +11 | stage.open -7 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 70% | 4.18 |  | stage.blocks +9 | frame.S -5 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +1 | 100% | 3.87 |  | stage.blocks +11<br>evasive +7 | stage.open -7<br>armor -6 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 42% | 4.2 |  | evasive +5 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | +1 | 59% | 1.14 |  | evasive +7<br>stage.blocks +7 | stage.factory -5<br>armor -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +1 | 70% | 5.33 |  | frame.L +7<br>treads +7 | frame.S -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +1 | 79% | 6.9 |  | evasive +10<br>stage.blocks +7 | stage.open -6<br>stage.desk -6 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +1 | 42% | 4.27 |  | stage.blocks +6 | stage.factory -7 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 100% | 6.04 | sub.wire | evasive +5 |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 56% | 1.71 | device.spring |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +1 | 33% | 3.96 |  |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | +1 | 78% | 3.88 |  | evasive +8 |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +1 | 45% | 1.5 | device.spring |  |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +1 | 80% | 6.01 |  | stage.desk +8<br>evasive +5 | stage.corridor -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +1 | 80% | 3.67 |  | stage.blocks +10<br>evasive +5 | stage.factory -7<br>armor -6 |
| always>focus | 常に | 集中射撃 | +1 | 100% | 5.57 |  | frame.S +9<br>evasive +6 | melee -11<br>stage.open -9 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 95% | 2.18 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 42% | 1.5 |  |  |  |
| wall>focus | 自分が壁際 | 集中射撃 | +1 | 100% | 3.57 |  | stage.blocks +5 | melee -9<br>stage.desk -5 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | +1 | 76% | 2.4 | main.hammer | stage.factory +8<br>evasive +7 | stage.corridor -5 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +1 | 99% | 4.26 | main.hammer sub.net | evasive +13<br>frame.S +6 | melee -11<br>stage.factory -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +1 | 59% | 1.03 | main.hammer | evasive +7<br>stage.factory +5 | stage.corridor -5<br>frame.S -5 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +1 | 5% | 0.1 | device.mine |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +1 | 99% | 10.12 |  | evasive +9<br>stage.factory +5 |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | +1 | 98% | 12.26 |  | frame.S +5 | stage.open -5 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +1 | 70% | 7.4 |  | stage.blocks +8<br>evasive +5 |  |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +1 | 76% | 6.33 |  | frame.L +8<br>treads +8 | frame.S -6<br>stage.open -5 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +1 | 100% | 12.23 |  | evasive +9<br>stage.blocks +7 | melee -9<br>stage.open -7 |
| eguard>approach | 敵がシールド中 | 接近する | 0 | 42% | 4.4 |  |  |  |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | 0 | 77% | 6.32 |  | stage.blocks +11<br>stage.factory +7 | stage.open -10<br>stage.desk -8 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | 0 | 42% | 4.68 |  | frame.S +5 | stage.factory -6 |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 95% | 0.97 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | 0 | 98% | 5.21 | sub.net | evasive +6 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 20% | 1.11 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | 0 | 100% | 5.98 | sub.wire | stage.desk +6 | stage.open -5 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | 0 | 42% | 4.2 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 25% | 0.25 |  |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | 0 | 59% | 1.1 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | 0 | 77% | 6.53 |  | stage.factory +9 | stage.desk -9 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | 0 | 79% | 6.55 |  | frame.S +5<br>stage.blocks +5 | stage.desk -6 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | 0 | 68% | 0.69 |  |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 80% | 4.73 | sub.wire |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | 0 | 78% | 3.23 |  | stage.blocks +8<br>frame.S +5 | stage.open -6 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 42% | 1.65 |  | evasive +6 |  |
| shrink>focus | 場が縮み始めた（15秒から） | 集中射撃 | 0 | 80% | 2.55 |  | evasive +10 | melee -7 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | 0 | 0% | 0 | sub.wire | frame.S +7<br>stage.factory +7 |  |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | 0 | 94% | 5.13 |  |  |  |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | 0 | 100% | 5.11 | main.hammer sub.wire | frame.S +7 |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.04 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 2% | 0.08 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 3% | 0.07 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| always>guard | 常に | 盾を構える | 0 | 100% | 19.31 |  | evasive +16<br>stage.blocks +8 | melee -8 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | 0 | 95% | 6.56 |  | evasive +6 | stage.factory -5 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | 0 | 85% | 7.45 |  | stage.factory +6<br>evasive +5 |  |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 4.23 |  | frame.S +9<br>evasive +8 | stage.desk -8<br>melee -5 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 59% | 4.46 |  |  |  |
| wall>guard | 自分が壁際 | 盾を構える | 0 | 100% | 10.85 |  | evasive +8<br>stage.blocks +7 | stage.open -6 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | 0 | 100% | 5.94 | sub.wire | frame.S +5 |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 56% | 1.86 | device.spring |  | evasive -5 |
| shrink>guard | 場が縮み始めた（15秒から） | 盾を構える | 0 | 80% | 7.85 |  |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 42% | 4.19 |  |  |  |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -1 | 79% | 6.52 |  | evasive +7<br>stage.blocks +7 | stage.open -10 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -1 | 56% | 1.6 | device.spring |  | melee -7<br>stage.desk -5 |
| near>approach | 敵が近い（120以内） | 接近する | -1 | 59% | 0.68 |  | stage.blocks +5 | stage.factory -7 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -1 | 100% | 5.92 | sub.wire | stage.factory +5 | stage.open -5 |
| emelee>retreat | 敵が近接武器 | 距離をとる | -1 | 25% | 0.25 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -1 | 100% | 5.95 | sub.wire | stage.factory +8 | stage.open -7 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | -1 | 25% | 0.25 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -1 | 98% | 4.99 | sub.net | frame.L +7<br>treads +7 | frame.S -8<br>stage.blocks -5 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -1 | 70% | 8.02 |  |  | stage.factory -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 42% | 4.08 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -1 | 98% | 5.08 | sub.net |  | frame.S -6 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -1 | 100% | 4.65 |  | evasive +9<br>stage.corridor +7 |  |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -1 | 79% | 0.81 |  | armor +5<br>frame.L +5 | stage.desk -5 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -1 | 20% | 0.2 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | -1 | 50% | 1.71 |  | evasive +7 | melee -11 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | -1 | 97% | 3.52 |  | evasive +9<br>stage.blocks +5 | melee -11<br>armor -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | -1 | 74% | 2.61 |  | evasive +7 |  |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -1 | 99% | 5.68 |  | stage.blocks +11<br>stage.factory +9 | stage.open -11<br>stage.desk -6 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -1 | 65% | 1.95 | main.hammer | evasive +9<br>stage.blocks +6 | melee -11<br>stage.corridor -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -1 | 25% | 1.3 | main.hammer |  |  |
| shrink>lunge | 場が縮み始めた（15秒から） | 踏み込み | -1 | 79% | 2.78 | main.hammer | frame.S +8<br>evasive +7 | melee -11<br>stage.corridor -5 |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 40% | 3.88 |  | evasive +5 | stage.factory -5 |
| emelee>hold | 敵が近接武器 | その場に留まる | -2 | 25% | 0.25 |  |  | melee -5 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -2 | 42% | 4.05 |  |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -2 | 100% | 5.83 | sub.wire | stage.desk +6 | stage.blocks -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 70% | 15.96 |  | evasive +6 | stage.factory -6 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -2 | 100% | 4.48 |  |  |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -2 | 100% | 2.79 |  | evasive +7<br>stage.corridor +6 | stage.open -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -2 | 78% | 3.85 | sub.net |  | frame.S -6 |
| shrink>hide | 場が縮み始めた（15秒から） | 障害物に隠れる | -2 | 60% | 0.63 |  |  |  |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -2 | 97% | 3.19 | main.hammer | frame.S +9 | melee -9 |
| emelee>guard | 敵が近接武器 | 盾を構える | -2 | 25% | 3.37 |  |  | melee -7 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -3 | 77% | 6.32 |  | stage.blocks +7<br>evasive +5 | stage.open -10<br>frame.S -6 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -3 | 100% | 3.18 |  | stage.blocks +11<br>stage.factory +9 | stage.desk -13<br>stage.open -9 |
| emelee>approach | 敵が近接武器 | 接近する | -3 | 25% | 0.25 |  |  | melee -7 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -3 | 79% | 6.7 |  | stage.blocks +5<br>stage.factory +5 | stage.open -10<br>frame.S -5 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -3 | 56% | 1.58 | device.spring | stage.factory +7 | melee -8<br>stage.desk -6 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -3 | 86% | 0.9 |  | stage.corridor +5 | stage.factory -5 |
| shrink>keep | 場が縮み始めた（15秒から） | 射程ギリギリを保つ | -3 | 80% | 0.87 |  | frame.L +5<br>stage.corridor +5 | stage.factory -6 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 76% | 0.78 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | -3 | 25% | 1.32 |  | frame.L +5<br>treads +5 | melee -7 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -4 | 98% | 3.37 |  | stage.corridor +6 | frame.S -9<br>stage.desk -8 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -4 | 99% | 1.05 |  | stage.corridor +6 |  |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -4 | 95% | 0.99 |  | stage.corridor +6 |  |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -4 | 98% | 3.63 |  |  |  |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -5 | 95% | 0.97 |  | stage.blocks +5 |  |
| wall>hold | 自分が壁際 | その場に留まる | -5 | 100% | 1.2 |  | stage.blocks +5 | stage.open -5 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -5 | 98% | 4.7 | sub.net | armor +5<br>evasive +5 | frame.S -13 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -5 | 99% | 1.02 |  | armor +7<br>frame.L +7 | stage.desk -5<br>frame.S -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -5 | 95% | 0.97 |  | frame.L +7<br>treads +7 | frame.S -5 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -5 | 98% | 4.91 | sub.net | armor +5<br>evasive +5 | frame.S -14<br>stage.open -7 |
| always>keep | 常に | 射程ギリギリを保つ | -5 | 100% | 1.16 |  | armor +11<br>frame.L +11 | frame.S -11 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -5 | 97% | 6.03 |  | frame.S +5<br>stage.blocks +5 | stage.desk -9<br>stage.open -5 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -5 | 0% | 0 | sub.net | frame.L +7<br>stage.desk +7 | frame.S -15<br>stage.factory -8 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -5 | 100% | 4.4 | main.hammer | frame.S +10<br>stage.desk +6 | melee -13<br>stage.corridor -7 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -6 | 99% | 1.04 |  | stage.blocks +8 | stage.open -5<br>stage.desk -5 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -6 | 86% | 0.89 |  | stage.blocks +10 | stage.desk -9<br>stage.open -6 |
| shrink>hold | 場が縮み始めた（15秒から） | その場に留まる | -6 | 80% | 0.85 |  | stage.desk +6 | stage.open -5<br>stage.factory -5 |
| wall>approach | 自分が壁際 | 接近する | -6 | 100% | 18.97 |  | stage.blocks +5 |  |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -6 | 100% | 4.2 |  |  | stage.open -7 |
| shrink>approach | 場が縮み始めた（15秒から） | 接近する | -6 | 80% | 0.83 |  | stage.desk +6<br>armor +5 |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -6 | 98% | 5.43 | sub.net | evasive +8<br>armor +6 | frame.S -19<br>stage.factory -5 |
| far>hold | 敵が射程外 | その場に留まる | -7 | 100% | 1.37 |  | stage.blocks +15<br>evasive +5 | stage.open -10<br>stage.desk -8 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -7 | 86% | 0.88 |  | stage.corridor +5 | evasive -5 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -8 | 98% | 4.02 |  | armor +10<br>frame.L +10 | frame.S -15<br>stage.open -8 |
| shrink>sub | 場が縮み始めた（15秒から） | サブ武器を撃つ | -8 | 80% | 4.22 |  | stage.blocks +16<br>frame.L +8 | stage.desk -13<br>stage.open -11 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -9 | 100% | 6.77 |  | stage.blocks +11<br>frame.L +7 | stage.open -6<br>frame.S -6 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -9 | 99% | 4.93 |  | frame.S +10<br>evasive +7 | stage.open -12<br>guard -7 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -9 | 61% | 1.9 |  | frame.S +9<br>stage.blocks +8 | stage.open -8<br>guard -7 |
| always>hold | 常に | その場に留まる | -10 | 100% | 1.16 |  | stage.blocks +10 | stage.open -11<br>frame.S -6 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -10 | 100% | 5.06 |  | stage.blocks +14 | stage.open -13<br>frame.S -10 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -10 | 66% | 3.85 |  | evasive +19<br>frame.L +12 | frame.S -10<br>stage.open -5 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -11 | 74% | 4.93 |  | evasive +15<br>frame.L +12 | frame.S -11<br>stage.open -8 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -12 | 98% | 3.25 |  | stage.blocks +12<br>evasive +10 | stage.open -11<br>guard -8 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -12 | 48% | 2.73 |  | melee +15<br>frame.L +8 | stage.open -5<br>stage.desk -5 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -12 | 51% | 1.49 | device.spring | melee +16<br>frame.L +11 | stage.open -9<br>guard -8 |
| always>approach | 常に | 接近する | -13 | 100% | 1.1 |  | frame.L +19<br>treads +19 | frame.S -20<br>evasive -5 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -16 | 25% | 2.18 |  | melee +21<br>armor +13 | frame.S -14<br>ranged -7 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -16 | 63% | 2.33 |  | evasive +14<br>frame.L +10 | frame.S -7 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -20 | 3% | 0.12 |  | frame.L +12<br>treads +12 | frame.S -10<br>stage.open -7 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -21 | 2% | 0.05 |  | frame.L +13<br>treads +13 | frame.S -9<br>stage.open -6 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -21 | 0% | 0 |  | frame.L +13<br>treads +13 | frame.S -9<br>stage.open -6 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -21 | 0% | 0 |  | frame.L +13<br>treads +13 | frame.S -9<br>stage.open -6 |
