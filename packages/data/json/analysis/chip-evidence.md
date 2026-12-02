# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.36.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +45 | 100% | 4.32 | sub.shime | stage.corridor +9<br>stage.factory +9 | evasive -21<br>stage.desk -10 |
| always>finish | 常に | 締めの一発 | +41 | 100% | 6.08 | sub.shime | guard +11<br>frame.M +6 | evasive -23<br>frame.S -10 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +37 | 94% | 3.02 | sub.shime | armor +5<br>frame.L +5 | evasive -17<br>stage.blocks -11 |
| always>dodge | 常に | 回避ダッシュ | +25 | 100% | 12.18 | legs.booster | armor +24<br>frame.L +18 | evasive -13<br>stage.factory -7 |
| wall>finish | 自分が壁際 | 締めの一発 | +23 | 93% | 3.39 | sub.shime | stage.factory +10<br>melee +7 | evasive -13<br>stage.corridor -8 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +22 | 98% | 3.62 | sub.shime | stage.open +9<br>stage.corridor +7 | evasive -14<br>stage.desk -10 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +22 | 100% | 3.68 | sub.wire device.mine | evasive +10<br>guard +10 | armor -17<br>treads -16 |
| always>place | 常に | 設置物を置く | +21 | 100% | 4.28 | device.mine | melee +24<br>evasive +23 | treads -11<br>frame.L -11 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +21 | 100% | 3.85 | device.mine | melee +26<br>evasive +16 | stage.open -9<br>ranged -9 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +20 | 86% | 3.4 | sub.shime | stage.factory +19<br>melee +5 | stage.desk -8<br>stage.blocks -6 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +20 | 98% | 3.48 | sub.net device.mine | melee +33<br>frame.M +5 | ranged -11<br>frame.S -8 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +20 | 100% | 8.13 | legs.booster | armor +22<br>frame.L +20 | frame.S -11<br>evasive -10 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +19 | 73% | 3.17 | sub.shime | frame.L +9<br>treads +9 | frame.S -9<br>evasive -7 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +19 | 98% | 7.39 | legs.booster | melee +22<br>armor +16 | ranged -7<br>frame.S -6 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +19 | 99% | 5.78 | sub.net legs.booster | melee +34<br>stage.open +20 | ranged -11<br>stage.corridor -9 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +18 | 55% | 2.83 |  | frame.L +23<br>treads +23 | frame.S -14<br>device -9 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +18 | 55% | 4.65 | legs.booster | frame.L +38<br>treads +38 | frame.S -13<br>frame.M -9 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +17 | 75% | 6.01 | legs.booster | frame.L +22<br>treads +22 | stage.blocks -7<br>frame.S -7 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +16 | 55% | 6.74 |  | evasive +32<br>ranged +6 | melee -17<br>device -5 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +16 | 98% | 7.2 | legs.booster | stage.open +17<br>armor +14 | stage.factory -14<br>stage.blocks -7 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +16 | 89% | 5.51 | legs.booster | melee +14<br>armor +9 | evasive -8<br>stage.desk -6 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +15 | 100% | 4.64 |  | frame.L +17<br>treads +17 | evasive -9<br>frame.M -8 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +15 | 98% | 3.17 | device.mine | melee +15<br>armor +7 | frame.S -7<br>device -7 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +14 | 92% | 5.45 | legs.booster | armor +18<br>frame.L +14 | evasive -8 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +13 | 77% | 3.48 |  | frame.L +14<br>treads +14 | stage.corridor -12<br>frame.S -6 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +13 | 85% | 2.88 | device.mine | melee +15<br>evasive +11 | stage.corridor -6<br>ranged -5 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +13 | 65% | 3.94 | legs.booster | armor +6<br>stage.desk +6 | stage.factory -10<br>evasive -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +13 | 98% | 5.99 | legs.booster | frame.L +12<br>treads +12 | evasive -8 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +12 | 100% | 6.03 |  | frame.L +23<br>treads +23 | frame.M -8<br>evasive -8 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +12 | 53% | 2.52 | sub.shime | guard +5<br>stage.factory +5 | frame.S -12<br>stage.desk -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +12 | 55% | 2.09 | device.mine | evasive +14<br>melee +14 | frame.S -9<br>ranged -5 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +11 | 97% | 2.63 | sub.shime | stage.open +10<br>stage.factory +5 | stage.desk -9<br>stage.blocks -9 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +11 | 58% | 1.58 | sub.shime | stage.corridor +5<br>stage.open +5 | stage.blocks -9<br>stage.desk -5 |
| emelee>place | 敵が近接武器 | 設置物を置く | +11 | 25% | 1.27 | device.mine | melee +34<br>armor +7 | ranged -11<br>frame.S -11 |
| wall>place | 自分が壁際 | 設置物を置く | +11 | 96% | 3.07 | device.mine | melee +13 | stage.open -7 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +10 | 67% | 2.22 |  | frame.L +6<br>treads +6 | frame.M -5<br>device -5 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +10 | 98% | 3.84 | sub.net | frame.S +9<br>melee +5 |  |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +10 | 98% | 3.4 |  | frame.L +10<br>treads +10 | stage.corridor -6<br>evasive -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +10 | 65% | 1.79 | device.mine | frame.S +10<br>evasive +6 | treads -10<br>frame.L -10 |
| near>place | 敵が近い（120以内） | 設置物を置く | +10 | 43% | 1.5 | device.mine | melee +22<br>stage.desk +7 | stage.factory -7<br>ranged -7 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +10 | 78% | 2.65 | device.mine | melee +15<br>evasive +6 | ranged -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +10 | 77% | 8.53 |  | evasive +42<br>ranged +7 | melee -20<br>treads -12 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +10 | 25% | 2.78 | legs.booster | melee +30<br>armor +15 | ranged -10<br>frame.S -10 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +9 | 98% | 3.48 |  | stage.open +8<br>frame.S +6 | stage.blocks -7<br>melee -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +9 | 25% | 1.49 | sub.shime | melee +27<br>armor +8 | ranged -9<br>frame.S -9 |
| far>finish | 敵が射程外 | 締めの一発 | +9 | 75% | 2.31 | sub.shime | stage.open +12<br>frame.L +5 | melee -9<br>stage.factory -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +9 | 42% | 1.7 | sub.shime | melee +13<br>stage.factory +6 | evasive -7<br>stage.desk -6 |
| far>place | 敵が射程外 | 設置物を置く | +9 | 100% | 2.61 | device.mine | evasive +15<br>guard +9 | treads -15<br>frame.L -15 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +9 | 50% | 3.4 | legs.booster | melee +31<br>armor +21 | evasive -15<br>frame.S -12 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +9 | 100% | 6.45 | sub.wire legs.booster | stage.blocks +8 | stage.corridor -7<br>stage.factory -6 |
| always>retreat | 常に | 距離をとる | +8 | 100% | 1.1 |  | evasive +15<br>stage.desk +7 | melee -10<br>armor -9 |
| always>strafe | 常に | 横に回り込む | +8 | 100% | 1.14 |  | evasive +12<br>frame.S +7 | melee -18<br>stage.factory -8 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +8 | 97% | 3.46 |  | frame.L +10<br>treads +10 | stage.corridor -8<br>evasive -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +8 | 98% | 3 | device.mine | melee +7<br>stage.blocks +6 | stage.corridor -5 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +8 | 100% | 5.78 | legs.booster | frame.L +14<br>treads +14 | stage.factory -14<br>evasive -8 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +7 | 100% | 6.02 |  |  | device -5 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +7 | 91% | 2.42 |  | armor +5<br>frame.L +5 | evasive -7<br>stage.factory -5 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +7 | 86% | 3.25 |  | frame.S +8 | stage.corridor -11<br>device -5 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +7 | 100% | 4.26 | sub.wire | stage.corridor +7<br>frame.L +5 | evasive -17<br>stage.blocks -5 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +7 | 63% | 2.31 | sub.shime | stage.factory +10<br>frame.S +8 | stage.open -7<br>evasive -7 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +7 | 20% | 0.8 | device.mine | evasive +25 | treads -7<br>frame.L -7 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +6 | 44% | 6.7 |  | evasive +16<br>stage.desk +10 | melee -8<br>stage.open -6 |
| always>sub | 常に | サブ武器を撃つ | +6 | 100% | 9.91 |  |  |  |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +6 | 100% | 2.9 |  | frame.L +9<br>treads +9 | stage.corridor -10<br>frame.S -6 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +6 | 20% | 0.87 | sub.shime | stage.factory +25 | stage.open -6<br>stage.desk -6 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +6 | 64% | 2.15 | device.spring legs.booster | melee +15<br>armor +7 | evasive -8<br>stage.corridor -6 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +5 | 88% | 3.42 |  | evasive +15<br>stage.desk +9 | melee -9<br>stage.open -5 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +5 | 99% | 5.05 | sub.net | frame.S +5<br>stage.factory +5 | stage.corridor -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +5 | 100% | 4 |  | evasive +5 | stage.corridor -11<br>melee -5 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +5 | 91% | 2.33 | device.mine |  | stage.open -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 39% | 1.31 | device.mine | frame.S +7<br>guard +5 | treads -5<br>frame.L -5 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +5 | 65% | 1.73 | device.mine | frame.S +6<br>guard +6 | treads -7<br>frame.L -7 |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +5 | 26% | 0.68 | device.mine | melee +12 | frame.S -5 |
| always>guard | 常に | 盾を構える | +5 | 100% | 18.82 |  | evasive +21<br>guard +8 | melee -17<br>treads -13 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +5 | 100% | 10.95 |  | evasive +15<br>guard +9 | melee -18<br>treads -17 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +5 | 40% | 3.55 | legs.booster | frame.S +5<br>guard +5 | treads -5<br>frame.L -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +4 | 55% | 7.35 |  | evasive +9<br>frame.S +5 | stage.factory -6 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 77% | 7.43 |  | evasive +6<br>stage.open +5 |  |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +4 | 100% | 4.25 |  | stage.desk +13 | melee -12<br>stage.blocks -6 |
| always>hide | 常に | 障害物に隠れる | +4 | 80% | 0.83 |  | evasive +14<br>stage.desk +10 | melee -26<br>treads -12 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +4 | 100% | 7.03 |  | stage.factory +5 | stage.blocks -6 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +4 | 43% | 2.38 | main.hammer | frame.S +8 | evasive -10 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +4 | 67% | 2.08 |  | frame.L +8<br>treads +8 |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +4 | 66% | 2 | device.spring | armor +11<br>melee +11 | evasive -6 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +4 | 39% | 1.35 | device.mine | frame.S +9 | evasive -6 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +4 | 98% | 10.58 |  | evasive +12<br>stage.open +5 | melee -12<br>treads -8 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +4 | 67% | 2.53 | device.spring | stage.blocks +7 | stage.desk -6 |
| far>retreat | 敵が射程外 | 距離をとる | +3 | 100% | 1.91 |  | evasive +10<br>stage.corridor +6 | melee -10<br>treads -7 |
| wall>retreat | 自分が壁際 | 距離をとる | +3 | 98% | 2.22 |  | evasive +9 | frame.S -6 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +3 | 40% | 4.91 |  | frame.S +6 | stage.open -5 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +3 | 99% | 5.47 | sub.net | stage.factory +6 | stage.blocks -5 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 67% | 2.35 | device.spring | melee +7<br>stage.blocks +7 | stage.desk -7<br>frame.S -5 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +3 | 55% | 6.94 |  | evasive +11 | melee -11 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +3 | 98% | 2.51 |  | evasive +10<br>stage.factory +5 | melee -11<br>stage.corridor -8 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 32% | 5.16 |  | frame.S +5 | melee -5 |
| eguard>focus | 敵がシールド中 | 集中射撃 | +3 | 40% | 1.51 |  |  |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +3 | 99% | 3.04 | sub.net | frame.S +6 |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +3 | 21% | 1.11 | main.hammer | evasive +13<br>guard +6 | melee -8 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +3 | 40% | 1.48 |  | frame.S +5 |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +3 | 25% | 1.55 |  | frame.L +11<br>treads +11 | stage.corridor -7 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +3 | 40% | 1.52 |  | frame.S +5 |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +3 | 20% | 0.7 |  | stage.factory +12 |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +3 | 57% | 1.81 | sub.shime device.spring | melee +10 |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | +3 | 67% | 6.02 |  | evasive +11<br>stage.desk +6 | treads -12<br>frame.L -12 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +3 | 40% | 7.06 |  | frame.S +5 |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +3 | 100% | 6.68 | sub.wire | evasive +7 |  |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +3 | 40% | 2.87 | legs.booster | frame.S +7 | evasive -5 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +3 | 21% | 1.68 | legs.booster | evasive +11 | stage.factory -7<br>frame.S -6 |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | +3 | 26% | 1.02 | legs.booster | melee +15<br>frame.L +9 | ranged -5<br>frame.S -5 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +2 | 68% | 7.08 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | +2 | 40% | 3.94 |  | frame.S +6 |  |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +2 | 88% | 4.4 |  | frame.L +6<br>treads +6 |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +2 | 21% | 1.73 |  | evasive +6 |  |
| far>strafe | 敵が射程外 | 横に回り込む | +2 | 100% | 5.43 |  | stage.open +8<br>evasive +6 | stage.corridor -9<br>melee -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +2 | 68% | 2.66 |  | evasive +12<br>stage.desk +6 | treads -10<br>melee -10 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +2 | 61% | 6.73 |  | stage.desk +9<br>evasive +6 | stage.corridor -10<br>melee -10 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +2 | 86% | 2.99 |  | evasive +6<br>frame.S +5 | melee -10<br>stage.corridor -6 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | +2 | 40% | 1.46 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +2 | 100% | 3.47 | sub.wire | evasive +6 |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 98% | 3.1 |  |  | melee -8<br>device -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +2 | 42% | 1.78 |  | melee +6<br>armor +5 |  |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +2 | 18% | 0.6 | sub.shime |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +2 | 68% | 6.38 |  | evasive +14 | treads -8<br>frame.L -8 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +2 | 21% | 1.83 |  | evasive +8 |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +1 | 98% | 1.01 |  | evasive +5 | treads -13<br>frame.L -13 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +1 | 52% | 1.25 |  |  | stage.corridor -8 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 68% | 4.57 |  | stage.corridor +9 | stage.desk -5 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 20% | 0.2 |  |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 40% | 6.08 |  |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +1 | 21% | 1.7 |  |  |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +1 | 40% | 4.33 |  | frame.S +6 |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +1 | 67% | 2.26 | device.spring | stage.blocks +5<br>stage.open +5 | stage.desk -9 |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +1 | 99% | 5.13 | sub.net |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 67% | 2.3 | device.spring | stage.blocks +5 | stage.desk -7 |
| far>hide | 敵が射程外 | 障害物に隠れる | +1 | 80% | 4.14 |  | evasive +9<br>stage.desk +9 | treads -9<br>melee -9 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +1 | 17% | 1.43 |  |  |  |
| always>focus | 常に | 集中射撃 | +1 | 100% | 5.59 |  | evasive +9 | melee -12<br>treads -8 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 91% | 2.5 |  |  | stage.open -5 |
| far>focus | 敵が射程外 | 集中射撃 | +1 | 100% | 3.23 |  | evasive +11<br>stage.desk +5 | treads -9<br>frame.L -9 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 21% | 0.84 |  | evasive +5 |  |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +1 | 97% | 5.71 |  | melee +8<br>armor +6 | stage.open -7 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +1 | 21% | 0.94 |  | evasive +5 |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +1 | 20% | 0.59 | device.mine | stage.factory +6 |  |
| eguard>guard | 敵がシールド中 | 盾を構える | +1 | 40% | 6.35 |  |  |  |
| far>guard | 敵が射程外 | 盾を構える | +1 | 100% | 7.05 |  | stage.open +5 | stage.corridor -6<br>melee -6 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | +1 | 20% | 2.1 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +1 | 66% | 3.41 | legs.booster | stage.blocks +5 | evasive -5 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +1 | 20% | 1.2 | legs.booster | frame.L +5<br>treads +5 | evasive -7 |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 40% | 5.71 |  |  |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 21% | 1.52 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 21% | 1.53 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 91% | 0.94 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | 0 | 67% | 0.71 |  | evasive +8<br>stage.factory +6 | frame.S -7<br>stage.desk -5 |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 40% | 6.32 |  |  |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | 0 | 98% | 3.7 |  | evasive +8<br>frame.M +5 | treads -8<br>frame.L -8 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | 0 | 98% | 1.06 |  | evasive +10<br>stage.desk +6 | melee -7 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | 0 | 67% | 0.74 |  | evasive +8<br>stage.open +6 | stage.corridor -8<br>melee -5 |
| wall>strafe | 自分が壁際 | 横に回り込む | 0 | 98% | 6 |  |  |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 68% | 5.92 |  | stage.corridor +7 | melee -7<br>stage.desk -6 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | 0 | 77% | 6.9 |  | evasive +10 | treads -8<br>frame.L -8 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 21% | 1.49 |  |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 20% | 0.21 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 32% | 5.8 |  |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 78% | 10.28 |  | stage.blocks +7 | treads -6<br>stage.corridor -6 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | 0 | 71% | 3.77 |  | stage.desk +10<br>evasive +8 | melee -7<br>treads -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | 0 | 79% | 4.05 | sub.net |  | stage.corridor -5 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 53% | 1.91 | device.spring |  |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | 0 | 80% | 6.13 |  | stage.desk +13<br>evasive +9 | treads -16<br>frame.L -16 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | 0 | 98% | 3.29 |  | stage.factory +6<br>frame.S +5 | melee -9<br>stage.open -7 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | 0 | 67% | 2.21 |  | frame.S +8<br>guard +5 | melee -10<br>armor -9 |
| wall>focus | 自分が壁際 | 集中射撃 | 0 | 97% | 3.4 |  | evasive +6 | melee -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | 0 | 55% | 2.39 |  | stage.desk +5 | stage.corridor -9<br>melee -5 |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 20% | 0.64 |  |  |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 35% | 0.71 | main.hammer | frame.S +5 |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | 0 | 26% | 0.78 |  | stage.factory +7 | device -5 |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | 0 | 9% | 0.32 | device.mine |  |  |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | 0 | 91% | 7.01 |  | evasive +8 | treads -6<br>frame.L -6 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 52% | 3.82 |  |  |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | 0 | 87% | 8.57 |  | evasive +12<br>guard +7 | treads -16<br>frame.L -16 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | 0 | 98% | 6.03 |  | evasive +6<br>guard +6 | treads -12<br>frame.L -12 |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 20% | 0.2 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | -1 | 40% | 5.62 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | -1 | 25% | 0.25 |  | stage.desk +5 | stage.corridor -5<br>stage.blocks -5 |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | -1 | 28% | 1.27 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -1 | 100% | 6.21 | sub.wire | stage.open +10<br>frame.L +7 | frame.S -8<br>stage.factory -5 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -1 | 91% | 0.97 |  | armor +6<br>evasive +5 | stage.corridor -5 |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | -1 | 28% | 1.28 |  |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | -1 | 20% | 0.21 |  |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 52% | 1.12 |  |  | stage.open -5<br>stage.corridor -5 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 55% | 5.93 |  |  | treads -5<br>frame.L -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 40% | 3.85 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -1 | 100% | 6.42 | sub.wire | stage.open +5 |  |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | -1 | 20% | 0.2 |  |  |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 67% | 2.4 |  | evasive +5 |  |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | -1 | 26% | 0.68 |  |  |  |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -1 | 84% | 3.37 | main.hammer | frame.S +11<br>stage.blocks +6 | stage.factory -11<br>frame.M -5 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 44% | 2.64 | main.hammer | frame.S +8 | evasive -5 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | -1 | 9% | 0.12 | main.hammer |  |  |
| wall>guard | 自分が壁際 | 盾を構える | -1 | 97% | 9.22 |  | evasive +15<br>guard +6 | melee -11<br>treads -9 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -2 | 100% | 6.45 | sub.wire | stage.desk +6 | stage.blocks -7<br>stage.factory -6 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -2 | 67% | 2.16 | device.spring | stage.blocks +9<br>ranged +5 | melee -14<br>stage.open -6 |
| far>approach | 敵が射程外 | 接近する | -2 | 100% | 6.98 |  | stage.blocks +6 |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | -2 | 20% | 0.2 |  |  | stage.factory -6 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -2 | 52% | 1.14 |  | stage.desk +10 | stage.corridor -10 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -2 | 100% | 6.28 | sub.wire | stage.open +12<br>frame.L +6 | stage.corridor -7<br>stage.blocks -5 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -2 | 40% | 5.85 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -2 | 25% | 0.25 |  |  | treads -8<br>frame.L -8 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -2 | 68% | 6.57 |  | evasive +7 | treads -6<br>frame.L -6 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -2 | 77% | 6.52 |  |  | treads -6<br>frame.L -6 |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | -2 | 28% | 1.29 |  |  |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | -2 | 23% | 1.05 |  |  | stage.corridor -9<br>treads -6 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -2 | 80% | 5.05 | sub.wire | evasive +6<br>stage.desk +5 | stage.factory -6<br>stage.blocks -6 |
| near>focus | 敵が近い（120以内） | 集中射撃 | -2 | 42% | 1.38 |  | stage.open +5 | melee -11<br>stage.corridor -6 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | -2 | 77% | 3.27 |  | evasive +8 | melee -7<br>stage.corridor -5 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | -2 | 66% | 1.69 | device.spring | stage.blocks +10 | stage.desk -7 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -2 | 98% | 4.72 | main.hammer sub.net | frame.S +15<br>stage.desk +11 | evasive -14<br>stage.blocks -13 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | -2 | 57% | 1.39 | main.hammer device.spring |  |  |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -2 | 19% | 0.76 | main.hammer |  | stage.factory -7 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -2 | 28% | 1.7 |  |  | treads -6<br>frame.L -6 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -3 | 40% | 3.85 |  |  |  |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -3 | 28% | 1.3 |  | stage.desk +5 | stage.corridor -6<br>treads -5 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | -3 | 25% | 0.25 |  |  | melee -7 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -3 | 100% | 2.95 |  | melee +10<br>armor +7 | frame.S -12<br>stage.desk -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 4.14 |  | stage.blocks +8 | stage.open -9<br>frame.S -5 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -3 | 78% | 0.82 |  | evasive +5<br>stage.factory +5 | treads -13<br>frame.L -13 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -3 | 25% | 1.23 |  | evasive +5 | melee -9<br>treads -7 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -3 | 0% | 0 | sub.net |  | frame.S -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -3 | 96% | 4.83 |  | evasive +11 | melee -10<br>device -7 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -3 | 89% | 1.67 | main.hammer | frame.S +7 | melee -10<br>stage.factory -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -3 | 54% | 0.9 | main.hammer | frame.L +9<br>treads +9 | stage.factory -10 |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 3.23 |  | evasive +5<br>stage.open +5 | treads -11<br>frame.L -11 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -3 | 99% | 5.97 | sub.net | evasive +5 | frame.S -7 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -4 | 99% | 4.76 | sub.net |  | frame.S -6 |
| nolos>approach | 敵が障害物で見えない | 接近する | -4 | 68% | 16.31 |  |  | stage.blocks -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -4 | 55% | 5.36 |  |  | treads -10<br>frame.L -10 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -4 | 99% | 4.85 | sub.net | stage.factory +6<br>guard +5 | frame.S -7 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -4 | 72% | 5.06 |  | evasive +16<br>frame.M +5 | frame.S -14 |
| wall>lunge | 自分が壁際 | 踏み込み | -4 | 84% | 2.7 | main.hammer | frame.S +12 | stage.blocks -6<br>stage.factory -5 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -4 | 60% | 2.38 | main.hammer |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | -5 | 28% | 1.23 |  | stage.factory +5 | treads -9<br>frame.L -9 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 98% | 4.8 |  | stage.blocks +7<br>stage.factory +5 | stage.open -6<br>frame.S -5 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -5 | 88% | 2.95 |  | stage.desk +6<br>stage.blocks +5 | stage.corridor -8<br>frame.S -7 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -5 | 98% | 2.55 |  | stage.factory +5 | frame.S -7<br>stage.open -6 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -5 | 73% | 0.75 |  | evasive +5<br>stage.open +5 | stage.corridor -6<br>treads -5 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -5 | 53% | 0.55 |  | evasive +5<br>stage.desk +5 | treads -9<br>melee -9 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -5 | 42% | 0.84 |  | stage.desk +5<br>stage.open +5 | melee -12<br>treads -9 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -5 | 78% | 3.47 |  | evasive +6<br>stage.open +5 | stage.corridor -10<br>melee -10 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -5 | 85% | 4.76 |  | melee +5<br>stage.factory +5 |  |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -5 | 52% | 4.22 |  | evasive +17<br>frame.L +7 | frame.S -20<br>stage.factory -10 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -5 | 0% | 0 | sub.wire | armor +7<br>frame.L +7 | guard -7<br>evasive -5 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -5 | 50% | 1.89 | main.hammer | stage.desk +9<br>frame.S +7 | melee -12<br>stage.open -6 |
| emelee>hold | 敵が近接武器 | その場に留まる | -6 | 25% | 0.25 |  | frame.S +6<br>evasive +5 | melee -16<br>treads -14 |
| far>hold | 敵が射程外 | その場に留まる | -6 | 100% | 1.69 |  | stage.desk +7 | stage.blocks -6 |
| near>hold | 敵が近い（120以内） | その場に留まる | -6 | 52% | 0.93 |  | evasive +5<br>frame.M +5 | treads -14<br>melee -14 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -6 | 77% | 6.51 |  | evasive +7<br>frame.S +5 | treads -16<br>frame.L -16 |
| emelee>approach | 敵が近接武器 | 接近する | -6 | 25% | 0.25 |  | frame.S +6<br>ranged +6 | melee -17<br>treads -14 |
| wall>approach | 自分が壁際 | 接近する | -6 | 98% | 11.9 |  | stage.blocks +10<br>evasive +6 | treads -10<br>frame.L -10 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -6 | 77% | 6.14 |  | ranged +5 | melee -14<br>treads -12 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -6 | 98% | 3.53 |  | evasive +8<br>guard +8 | melee -12<br>treads -10 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 98% | 1.08 |  | frame.M +5 | frame.S -10<br>stage.corridor -6 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -6 | 20% | 0.2 |  | frame.S +6<br>stage.open +6 | melee -16<br>treads -10 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -6 | 98% | 5.58 |  | evasive +10 | melee -9<br>treads -6 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -6 | 84% | 3.83 | main.hammer | frame.S +9<br>ranged +5 | melee -14<br>stage.factory -6 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -7 | 98% | 1.05 |  | stage.factory +9<br>frame.M +7 | treads -11<br>frame.L -11 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -7 | 55% | 5.7 |  | frame.S +5 | treads -11<br>frame.L -11 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -7 | 91% | 0.96 |  | stage.desk +7<br>frame.M +6 | frame.S -10 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -7 | 100% | 6.82 | sub.wire | armor +7<br>frame.L +7 | frame.S -7<br>evasive -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -7 | 91% | 0.97 |  | frame.M +6<br>evasive +5 | frame.S -11<br>stage.open -5 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -7 | 67% | 0.76 |  | evasive +5<br>frame.M +5 | frame.S -10<br>stage.corridor -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -7 | 95% | 3.04 | main.hammer | frame.S +17<br>frame.L +6 | melee -12<br>frame.M -10 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -7 | 25% | 1.41 | main.hammer | frame.S +7<br>ranged +7 | melee -20<br>armor -7 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -8 | 91% | 0.95 |  | frame.M +5 | frame.S -7<br>stage.open -6 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -8 | 100% | 4.55 |  | evasive +8<br>stage.desk +8 | treads -16<br>frame.L -16 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -8 | 98% | 2.87 |  | frame.M +9<br>guard +8 | treads -16<br>frame.L -16 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -8 | 98% | 1.05 |  | frame.M +8<br>guard +5 | frame.S -10<br>treads -8 |
| near>approach | 敵が近い（120以内） | 接近する | -8 | 52% | 0.72 |  | frame.M +7<br>stage.desk +6 | treads -12<br>frame.L -12 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -8 | 25% | 2.38 |  | melee +17<br>armor +13 | frame.S -15<br>ranged -6 |
| always>lunge | 常に | 踏み込み | -8 | 100% | 6.42 | main.hammer | frame.S +19<br>ranged +6 | melee -19<br>stage.factory -9 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -8 | 58% | 1.71 | main.hammer | frame.S +13<br>stage.desk +6 | melee -10<br>frame.M -7 |
| far>lunge | 敵が射程外 | 踏み込み | -8 | 100% | 6.4 | main.hammer | frame.S +19<br>ranged +6 | melee -19<br>stage.factory -9 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -9 | 67% | 0.71 |  | stage.factory +7<br>frame.M +6 | treads -15<br>frame.L -15 |
| wall>hold | 自分が壁際 | その場に留まる | -9 | 98% | 1.18 |  | evasive +5<br>frame.M +5 | treads -11<br>melee -11 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -9 | 88% | 3.58 |  | evasive +7<br>frame.M +7 | frame.S -10<br>melee -8 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -9 | 40% | 2.44 |  | melee +7<br>evasive +5 | frame.S -10<br>stage.corridor -6 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -9 | 95% | 4.31 | main.hammer | frame.S +25<br>ranged +8 | melee -23<br>frame.M -10 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -10 | 88% | 3.1 |  | evasive +8<br>frame.M +7 | treads -12<br>melee -12 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -10 | 67% | 0.73 |  | frame.M +11<br>guard +10 | frame.S -14<br>treads -12 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -10 | 67% | 2.15 | device.spring | ranged +8<br>frame.S +7 | melee -25<br>armor -10 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -10 | 100% | 6.05 |  | stage.desk +10<br>guard +8 | melee -16<br>treads -8 |
| always>keep | 常に | 射程ギリギリを保つ | -10 | 100% | 1.17 |  | evasive +8<br>frame.M +7 | frame.S -10 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -10 | 56% | 2.07 |  | evasive +8 | melee -11<br>treads -6 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -10 | 98% | 5.35 | main.hammer sub.wire | melee +8<br>stage.desk +7 | evasive -32<br>guard -6 |
| always>hold | 常に | その場に留まる | -11 | 100% | 1.15 |  | evasive +8<br>frame.M +8 | treads -15<br>frame.L -15 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -11 | 97% | 4.17 |  | evasive +7 | melee -9<br>treads -5 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -12 | 17% | 0.75 |  | evasive +8<br>melee +5 | frame.S -12<br>stage.corridor -5 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -13 | 72% | 3.65 |  | evasive +13<br>ranged +5 | melee -16 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -13 | 58% | 1.9 | device.spring | evasive +13 | armor -5 |
| always>approach | 常に | 接近する | -14 | 100% | 1.14 |  | frame.M +11<br>guard +11 | frame.S -19<br>device -10 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -15 | 20% | 1.05 |  | evasive +13<br>stage.factory +13 | melee -13<br>stage.corridor -8 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -18 | 0% | 0 |  | evasive +14<br>stage.desk +6 | melee -13<br>treads -6 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -18 | 0% | 0 |  | evasive +14<br>stage.desk +6 | melee -13<br>treads -6 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -18 | 0% | 0 |  | evasive +14<br>stage.desk +6 | melee -13<br>treads -6 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -18 | 0% | 0 |  | evasive +14<br>stage.desk +6 | melee -13<br>treads -6 |
