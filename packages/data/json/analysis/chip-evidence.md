# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.33.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +46 | 100% | 4.29 | sub.shime | guard +9<br>stage.factory +8 | frame.S -13<br>stage.blocks -12 |
| always>finish | 常に | 締めの一発 | +44 | 100% | 5.81 | sub.shime | guard +8<br>frame.L +6 | melee -18<br>frame.S -13 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +42 | 93% | 3.02 | sub.shime | frame.L +8<br>stage.open +8 | melee -14<br>stage.blocks -12 |
| always>dodge | 常に | 回避ダッシュ | +29 | 100% | 13.4 | legs.booster | armor +12<br>melee +12 | stage.factory -10<br>evasive -7 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +27 | 99% | 3.54 | sub.shime | stage.open +13<br>armor +5 | stage.desk -10<br>frame.S -10 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +26 | 100% | 3.85 | sub.wire device.mine | melee +15<br>evasive +10 | armor -13<br>treads -10 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +26 | 100% | 9.12 | legs.booster | melee +14<br>armor +12 | frame.S -14<br>evasive -8 |
| always>place | 常に | 設置物を置く | +25 | 100% | 4.39 | device.mine | melee +39<br>stage.desk +13 | stage.factory -15<br>ranged -13 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +24 | 100% | 4.07 | device.mine | melee +38<br>frame.M +6 | frame.S -13<br>ranged -12 |
| wall>finish | 自分が壁際 | 締めの一発 | +22 | 93% | 3.26 | sub.shime | stage.factory +15<br>guard +6 | stage.blocks -10<br>device -8 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +22 | 73% | 3.03 | sub.shime | frame.L +14<br>treads +14 | melee -14<br>frame.S -9 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +22 | 75% | 6.41 | legs.booster | frame.L +16<br>treads +16 | stage.corridor -11<br>stage.factory -5 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +20 | 98% | 4 |  | frame.L +26<br>treads +26 | evasive -10<br>frame.S -8 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +20 | 85% | 3.15 | sub.shime | stage.factory +20 | treads -10<br>frame.L -10 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +20 | 99% | 7.8 | legs.booster | melee +10<br>stage.desk +7 | stage.factory -9<br>treads -6 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +20 | 98% | 7.59 | legs.booster | melee +17<br>frame.M +7 | treads -8<br>frame.S -8 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +20 | 99% | 6.75 | legs.booster | melee +11<br>armor +10 | frame.S -11<br>evasive -10 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +18 | 90% | 5.64 | legs.booster | melee +21<br>stage.corridor +5 | evasive -8<br>ranged -7 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +18 | 73% | 4.99 | legs.booster | frame.L +15<br>treads +15 | melee -12<br>frame.S -8 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +17 | 100% | 6.82 |  | stage.desk +15<br>frame.L +13 | evasive -15<br>stage.factory -13 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +17 | 66% | 2.38 | sub.shime | evasive +19<br>stage.open +10 | melee -15<br>frame.S -9 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +17 | 88% | 3.01 | device.mine | melee +25<br>frame.L +5 | ranged -8<br>evasive -8 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +17 | 98% | 3.6 | sub.net device.mine | melee +36<br>frame.M +8 | frame.S -17<br>ranged -12 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +17 | 99% | 3.38 | device.mine | melee +19<br>armor +9 | evasive -12<br>stage.factory -10 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +17 | 51% | 3.63 | legs.booster | melee +40<br>armor +10 | frame.S -18<br>ranged -13 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +16 | 100% | 5.19 |  | frame.L +16<br>treads +16 | evasive -18<br>frame.S -6 |
| emelee>place | 敵が近接武器 | 設置物を置く | +16 | 25% | 1.37 | device.mine | melee +48<br>armor +9 | ranged -16<br>frame.S -16 |
| near>place | 敵が近い（120以内） | 設置物を置く | +16 | 41% | 1.68 | device.mine | melee +34<br>frame.M +9 | frame.S -19<br>ranged -11 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +16 | 99% | 5.83 | sub.net legs.booster | melee +36<br>stage.open +14 | ranged -12<br>frame.S -12 |
| wall>place | 自分が壁際 | 設置物を置く | +15 | 97% | 3.24 | device.mine | melee +20<br>stage.blocks +10 | stage.open -7<br>ranged -7 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +15 | 86% | 5.63 | legs.booster | stage.open +12 | stage.factory -7<br>stage.corridor -5 |
| always>strafe | 常に | 横に回り込む | +14 | 100% | 1.18 |  | evasive +11<br>guard +7 | melee -20<br>stage.factory -14 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +14 | 73% | 2.99 |  | frame.L +18<br>treads +18 | stage.corridor -8<br>frame.S -7 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +14 | 78% | 3.73 |  | frame.L +18<br>treads +18 | frame.S -8<br>evasive -8 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +14 | 97% | 2.48 | sub.shime | stage.open +7<br>stage.corridor +5 | stage.desk -8<br>stage.blocks -8 |
| always>retreat | 常に | 距離をとる | +13 | 100% | 1.12 |  | evasive +16 | stage.factory -10<br>armor -8 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +13 | 99% | 4.14 |  | frame.L +18<br>treads +18 | stage.factory -15<br>evasive -15 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +13 | 88% | 3.45 |  | melee +8<br>stage.open +6 | stage.corridor -6 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +13 | 60% | 1.57 | sub.shime | stage.corridor +6 | stage.blocks -11<br>melee -6 |
| far>finish | 敵が射程外 | 締めの一発 | +13 | 77% | 2.38 | sub.shime | stage.open +16<br>evasive +11 | melee -15<br>stage.factory -11 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +12 | 100% | 4.73 |  | guard +6<br>stage.open +5 | melee -12<br>stage.factory -6 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +12 | 100% | 3.14 |  | frame.L +8<br>treads +8 | stage.factory -14<br>melee -14 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +12 | 98% | 4.03 | sub.net | frame.S +7<br>stage.desk +5 | stage.corridor -8 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +12 | 78% | 8.7 |  | evasive +30<br>ranged +5 | melee -14<br>armor -9 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +11 | 85% | 2.98 |  | frame.L +5<br>treads +5 | stage.factory -7<br>evasive -7 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +11 | 73% | 2.47 | device.mine | melee +14<br>stage.blocks +8 | stage.open -11<br>frame.S -6 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +11 | 77% | 2.79 | device.mine | melee +17<br>stage.blocks +5 | ranged -6 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +11 | 92% | 5.6 | legs.booster | stage.open +14<br>armor +7 | frame.S -7<br>evasive -7 |
| far>retreat | 敵が射程外 | 距離をとる | +10 | 100% | 1.6 |  | evasive +17<br>stage.corridor +7 | treads -12<br>frame.L -12 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +10 | 99% | 2.9 |  | evasive +9<br>stage.desk +5 | frame.S -8<br>stage.factory -5 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +10 | 100% | 4.56 | sub.wire | frame.S +6 | evasive -14<br>armor -10 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +10 | 98% | 3.17 | device.mine | melee +15<br>guard +5 | evasive -9<br>ranged -5 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +10 | 25% | 3.26 | legs.booster | melee +31<br>armor +10 | ranged -10<br>frame.S -10 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +10 | 40% | 3.65 | legs.booster | guard +10<br>frame.M +7 | treads -10<br>frame.L -10 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +10 | 100% | 6.62 | sub.wire legs.booster | melee +5<br>stage.blocks +5 |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +9 | 92% | 2.85 |  | frame.L +13<br>treads +13 | stage.factory -11<br>evasive -5 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +9 | 99% | 3.9 |  | frame.L +7<br>stage.desk +7 | stage.factory -10<br>stage.corridor -7 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +9 | 84% | 2.43 | device.mine | melee +13<br>stage.factory +7 | evasive -6<br>stage.open -5 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +8 | 100% | 6.55 |  | stage.open +6<br>guard +5 | stage.factory -12<br>armor -6 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +8 | 90% | 3.39 |  | evasive +9 | melee -6<br>stage.factory -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.32 | sub.shime | melee +20<br>armor +13 | ranged -7<br>frame.S -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +7 | 42% | 1.55 | sub.shime | melee +8<br>stage.factory +8 | treads -5<br>frame.L -5 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +7 | 20% | 0.87 | sub.shime | stage.factory +27 | stage.open -7<br>stage.desk -7 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +7 | 92% | 2.47 | device.mine | melee +6<br>stage.corridor +6 | stage.open -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +6 | 100% | 5.7 |  | stage.open +17<br>evasive +8 | stage.factory -10<br>stage.corridor -6 |
| wall>strafe | 自分が壁際 | 横に回り込む | +6 | 99% | 6.81 |  | evasive +12<br>stage.open +10 | stage.factory -10<br>stage.corridor -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +6 | 76% | 7.25 |  | evasive +12<br>stage.open +5 | melee -7<br>stage.factory -6 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 1.83 |  | melee +19<br>frame.L +6 | ranged -6<br>frame.S -6 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +6 | 65% | 2.36 | sub.shime | frame.S +8<br>stage.corridor +7 | evasive -8<br>stage.open -6 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +6 | 40% | 2.79 | legs.booster | melee +9<br>guard +6 | treads -6<br>frame.L -6 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +6 | 100% | 5.73 | legs.booster | evasive +10<br>guard +6 | melee -13<br>armor -10 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +5 | 99% | 1.04 |  | stage.corridor +8<br>evasive +5 | stage.desk -9<br>melee -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +5 | 51% | 1.13 |  | melee +10 | stage.blocks -5 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +5 | 99% | 5.35 | sub.net |  | evasive -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 44% | 2.2 |  | melee +18<br>stage.desk +5 | frame.S -7<br>evasive -7 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 40% | 1.38 | device.mine | melee +7<br>guard +5 | evasive -7<br>treads -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +5 | 64% | 2.17 | device.spring legs.booster | melee +7<br>stage.open +6 | treads -5<br>stage.corridor -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +4 | 76% | 7.19 |  | stage.open +9 | stage.factory -10 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 78% | 7.8 |  | frame.M +5<br>guard +5 | frame.S -7 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +4 | 99% | 4.04 |  | evasive +10<br>guard +7 | treads -10<br>frame.L -10 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +4 | 99% | 1.07 |  | evasive +12<br>stage.desk +5 | melee -12<br>treads -10 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +4 | 78% | 6.97 |  | evasive +12<br>stage.open +6 | treads -10<br>frame.L -10 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +4 | 99% | 5.1 | sub.net | frame.L +5<br>treads +5 |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +4 | 63% | 6.89 |  | guard +7<br>evasive +6 | treads -10<br>frame.L -10 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +4 | 100% | 4.36 |  | stage.open +6 | stage.corridor -6<br>melee -6 |
| always>sub | 常に | サブ武器を撃つ | +4 | 100% | 10.01 |  | stage.open +8<br>melee +6 | stage.factory -6 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +4 | 100% | 7.31 |  |  | frame.S -7<br>stage.desk -5 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +4 | 21% | 0.88 | main.hammer | evasive +14 |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +4 | 39% | 1.49 |  |  |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 40% | 1.75 |  |  |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +4 | 40% | 1.48 | device.mine |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +4 | 20% | 0.63 | device.mine | stage.factory +15<br>melee +5 |  |
| wall>retreat | 自分が壁際 | 距離をとる | +3 | 99% | 2.35 |  | melee +9<br>stage.desk +5 | stage.blocks -5<br>frame.S -5 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +3 | 90% | 4.92 |  | stage.open +14<br>melee +6 | stage.factory -9<br>stage.corridor -5 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +3 | 85% | 0.91 |  | evasive +11<br>stage.open +8 | stage.corridor -6<br>treads -5 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +3 | 20% | 1.37 |  | evasive +11 | stage.factory -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 40% | 4.33 |  |  | stage.factory -5 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +3 | 61% | 6.34 |  | evasive +9<br>stage.desk +6 | melee -8<br>treads -7 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +3 | 16% | 1.18 |  | evasive +11<br>stage.blocks +5 |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +3 | 66% | 2.36 |  | stage.corridor +8 | stage.factory -7<br>treads -6 |
| far>place | 敵が射程外 | 設置物を置く | +3 | 100% | 2.46 | device.mine | guard +7 | treads -12<br>frame.L -12 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +3 | 66% | 1.78 | device.mine |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 20% | 1.4 |  | evasive +13 |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +3 | 64% | 2.37 | device.spring | stage.open +9<br>evasive +5 | stage.corridor -5 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +3 | 20% | 1.37 | legs.booster | evasive +9 |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +2 | 67% | 7.32 |  | stage.corridor +9 | frame.S -7<br>stage.desk -5 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +2 | 20% | 1.38 |  | evasive +7 |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +2 | 85% | 0.88 |  | evasive +6<br>frame.M +5 | treads -7<br>frame.L -7 |
| emelee>retreat | 敵が近接武器 | 距離をとる | +2 | 25% | 0.25 |  | melee +5 |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 40% | 4.78 |  |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 65% | 2.04 | device.spring | melee +10<br>armor +6 | evasive -9<br>frame.S -5 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +2 | 20% | 0.2 |  |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +2 | 65% | 2.07 | device.spring | stage.open +10<br>melee +9 | stage.blocks -7<br>stage.desk -5 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 32% | 4.66 |  | stage.desk +8 |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +2 | 50% | 1.7 | device.spring | melee +5 |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +2 | 80% | 6.47 |  | stage.desk +15<br>guard +8 | treads -16<br>frame.L -16 |
| far>focus | 敵が射程外 | 集中射撃 | +2 | 100% | 3.15 |  | stage.open +5 | frame.S -7<br>stage.factory -6 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +2 | 88% | 3.15 |  | stage.blocks +6<br>stage.open +6 | stage.factory -10<br>melee -7 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +2 | 99% | 3.07 | sub.net | stage.corridor +6 | stage.open -5 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +2 | 100% | 3.41 | sub.wire |  | frame.S -5 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 64% | 1.6 | device.spring | melee +13 |  |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | +2 | 93% | 5.01 |  | armor +8<br>frame.L +6 | frame.S -12<br>stage.factory -8 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +2 | 42% | 1.91 | main.hammer | frame.S +6<br>stage.factory +6 | melee -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +2 | 84% | 3.4 | main.hammer | stage.desk +15<br>evasive +8 | melee -12<br>stage.blocks -10 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 20% | 0.75 |  | evasive +6 |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +2 | 20% | 0.97 |  | stage.factory +7 | evasive -8 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +2 | 56% | 1.7 | sub.shime device.spring | melee +8 |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +2 | 99% | 11.43 |  | evasive +6 | melee -7 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +2 | 100% | 12.15 |  | evasive +6<br>guard +6 | stage.factory -6<br>melee -5 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +2 | 20% | 1.35 | legs.booster | stage.factory +7 |  |
| eguard>approach | 敵がシールド中 | 接近する | +1 | 40% | 4.25 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 67% | 4.25 |  | stage.blocks +6<br>stage.corridor +5 | stage.factory -9<br>frame.S -6 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 40% | 4.17 |  |  |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 40% | 4.38 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +1 | 20% | 1.25 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +1 | 99% | 5.12 | sub.net |  |  |
| always>hide | 常に | 障害物に隠れる | +1 | 80% | 0.84 |  | stage.desk +9<br>frame.M +6 | melee -10<br>stage.factory -9 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | +1 | 72% | 3.87 |  | stage.desk +8 | stage.factory -7<br>frame.S -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 79% | 3.95 | sub.net | stage.factory +7 | treads -5<br>stage.corridor -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +1 | 99% | 3.74 |  | guard +5 | melee -7<br>treads -5 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 20% | 0.76 |  | evasive +5<br>stage.blocks +5 |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +1 | 99% | 3.5 |  | evasive +7<br>stage.desk +7 | stage.factory -12<br>melee -9 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +1 | 97% | 4.18 | main.hammer sub.net | stage.desk +5 |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +1 | 57% | 1.4 | main.hammer device.spring | melee +9<br>stage.blocks +8 | stage.open -7<br>stage.corridor -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +1 | 53% | 0.93 | main.hammer | evasive +9<br>stage.desk +7 | treads -9<br>stage.blocks -9 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | +1 | 20% | 0.76 | main.hammer |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +1 | 20% | 0.73 | device.mine | stage.desk +6 |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | +1 | 85% | 9 |  | evasive +9<br>stage.open +5 | melee -6<br>treads -5 |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 40% | 4.09 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 20% | 1.19 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 92% | 0.95 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 40% | 4.48 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | 0 | 20% | 1.41 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | 0 | 100% | 5.79 | sub.wire | stage.open +5 |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 25% | 0.25 |  |  | stage.corridor -7<br>treads -6 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | 0 | 40% | 3.98 |  | stage.desk +5 |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 65% | 2.12 | device.spring |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 79% | 12.01 |  | stage.desk +8<br>melee +5 | stage.corridor -8<br>frame.S -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | 0 | 67% | 1.85 |  | evasive +9<br>stage.corridor +5 | treads -6<br>stage.factory -6 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | 0 | 92% | 2.75 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | 0 | 85% | 2.91 |  | stage.open +6 | stage.factory -5<br>stage.corridor -5 |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 40% | 1.49 |  | evasive +6 |  |
| wall>focus | 自分が壁際 | 集中射撃 | 0 | 98% | 3.89 |  | evasive +8<br>stage.open +6 | melee -9<br>treads -6 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | 0 | 67% | 2.51 |  | stage.corridor +6 |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | 0 | 78% | 3.38 |  | stage.open +5 | stage.factory -6 |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 20% | 0.73 |  |  |  |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | 0 | 87% | 1.63 | main.hammer | frame.S +7<br>stage.desk +5 | stage.blocks -6<br>melee -6 |
| wall>lunge | 自分が壁際 | 踏み込み | 0 | 86% | 2.79 | main.hammer | frame.S +9<br>stage.desk +5 | treads -7<br>frame.L -7 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | 0 | 86% | 3.33 | main.hammer | evasive +8<br>stage.desk +8 | melee -10<br>stage.factory -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 34% | 0.67 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 5% | 0.05 | main.hammer |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 64% | 2 | device.spring | melee +10 | frame.S -5 |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | 0 | 3% | 0.08 | device.mine |  |  |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 7.59 |  | stage.open +10<br>evasive +8 | stage.factory -11<br>stage.desk -6 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 51% | 4.25 |  |  |  |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | 0 | 76% | 6.69 |  |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | 0 | 40% | 7.43 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | 0 | 67% | 3.98 | legs.booster |  | stage.blocks -7 |
| near>hold | 敵が近い（120以内） | その場に留まる | -1 | 51% | 0.83 |  | evasive +5<br>frame.M +5 | treads -13<br>frame.L -13 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -1 | 100% | 5.73 | sub.wire |  | frame.S -7 |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 20% | 0.21 |  |  | stage.factory -8 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 40% | 4.21 |  | frame.S +6 | stage.factory -7 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -1 | 100% | 5.73 | sub.wire | stage.open +8 | frame.S -9<br>stage.factory -8 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | -1 | 25% | 0.25 |  | guard +5<br>stage.desk +5 | treads -11<br>frame.L -11 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 51% | 1 |  | stage.desk +5<br>stage.open +5 | treads -9<br>frame.L -9 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -1 | 67% | 5.34 |  | evasive +6 | stage.factory -5 |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | -1 | 20% | 0.21 |  |  | stage.factory -8 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 51% | 1.04 |  |  | treads -9<br>frame.L -9 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 76% | 6.73 |  | stage.open +5 | treads -5<br>frame.L -5 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -1 | 32% | 3.88 |  | evasive +5 |  |
| far>hide | 敵が射程外 | 障害物に隠れる | -1 | 80% | 3.82 |  | evasive +11<br>stage.blocks +7 | stage.factory -10<br>treads -5 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -1 | 80% | 4.6 | sub.wire |  | frame.S -6 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | -1 | 20% | 0.2 |  |  | stage.factory -8 |
| always>focus | 常に | 集中射撃 | -1 | 100% | 6.1 |  | evasive +9<br>stage.desk +5 | melee -11<br>armor -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | -1 | 73% | 2.84 |  | stage.open +8<br>frame.S +5 | treads -7<br>stage.factory -7 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -1 | 0% | 0 | sub.net |  | stage.corridor -5<br>frame.S -5 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 43% | 2.17 | main.hammer | frame.S +9 | melee -7<br>stage.blocks -5 |
| wall>guard | 自分が壁際 | 盾を構える | -1 | 99% | 10.71 |  | stage.open +12<br>evasive +9 | stage.corridor -7<br>stage.factory -5 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -1 | 89% | 9.36 |  | stage.blocks +8 | stage.factory -6<br>stage.corridor -5 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 76% | 6.55 |  |  | treads -10<br>frame.L -10 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -2 | 40% | 4.02 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -2 | 99% | 4.78 | sub.net |  |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | -2 | 20% | 0.2 |  |  | stage.factory -13<br>frame.S -5 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -2 | 92% | 0.98 |  | stage.desk +6 | melee -6 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -2 | 78% | 6.73 |  |  | treads -5<br>frame.L -5 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -2 | 100% | 5.8 | sub.wire |  | frame.S -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -2 | 100% | 4.66 |  | evasive +10<br>stage.corridor +6 |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | -2 | 20% | 0.21 |  |  | stage.factory -13 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -2 | 20% | 0.2 |  | stage.desk +8 | stage.corridor -9<br>melee -7 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 43% | 0.75 |  | evasive +6<br>stage.desk +6 | treads -12<br>frame.L -12 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 79% | 3.91 |  | stage.desk +10<br>evasive +6 | treads -12<br>frame.L -12 |
| near>focus | 敵が近い（120以内） | 集中射撃 | -2 | 44% | 1.66 |  |  | melee -9<br>stage.corridor -8 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -2 | 40% | 1.62 |  |  |  |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -2 | 0% | 0 | sub.wire |  |  |
| always>lunge | 常に | 踏み込み | -2 | 99% | 5.93 | main.hammer | frame.S +13<br>stage.desk +12 | melee -15<br>treads -10 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -2 | 96% | 2.77 | main.hammer | frame.S +11<br>stage.desk +10 | melee -8<br>stage.blocks -6 |
| far>lunge | 敵が射程外 | 踏み込み | -2 | 99% | 5.93 | main.hammer | frame.S +13<br>stage.desk +12 | melee -15<br>treads -10 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -2 | 76% | 2.15 | main.hammer | evasive +6<br>stage.desk +6 | stage.blocks -10<br>melee -6 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -2 | 99% | 5.48 | sub.net | melee +7<br>frame.L +6 | frame.S -10 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | -2 | 20% | 2.31 |  |  | stage.factory -7 |
| emelee>hold | 敵が近接武器 | その場に留まる | -3 | 25% | 0.25 |  | evasive +5<br>stage.desk +5 | treads -11<br>frame.L -11 |
| far>approach | 敵が射程外 | 接近する | -3 | 100% | 8 |  | evasive +5<br>stage.open +5 |  |
| wall>approach | 自分が壁際 | 接近する | -3 | 99% | 13.35 |  | evasive +8<br>stage.open +6 | treads -12<br>frame.L -12 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -3 | 76% | 6.52 |  | guard +5 | treads -7<br>frame.L -7 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -3 | 100% | 5.81 | sub.wire |  | frame.S -10 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -3 | 100% | 3.03 |  | melee +8<br>evasive +5 | frame.S -7 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -3 | 99% | 2.75 |  |  | stage.factory -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -3 | 25% | 1.43 |  | stage.desk +5 | melee -9<br>stage.corridor -7 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -3 | 57% | 1.71 | main.hammer | frame.S +8<br>stage.desk +8 | melee -10<br>stage.open -5 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -3 | 99% | 5.14 | main.hammer sub.wire | evasive +7 |  |
| always>guard | 常に | 盾を構える | -3 | 100% | 20.42 |  | evasive +11<br>frame.S +5 | treads -11<br>frame.L -11 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -3 | 91% | 8.29 |  | stage.desk +7<br>evasive +5 | stage.factory -9 |
| eguard>guard | 敵がシールド中 | 盾を構える | -3 | 38% | 3.99 |  | stage.blocks +5 |  |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 3.61 |  |  | stage.corridor -8<br>treads -7 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | -3 | 66% | 6.73 |  |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -3 | 100% | 5.86 | sub.wire |  | frame.S -9 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -3 | 99% | 6.53 |  | evasive +9<br>stage.open +9 | stage.desk -5 |
| emelee>approach | 敵が近接武器 | 接近する | -4 | 25% | 0.25 |  | evasive +6<br>stage.desk +6 | melee -13<br>treads -10 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -4 | 78% | 6.66 |  | stage.desk +9<br>frame.M +5 | treads -8<br>frame.L -8 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -4 | 99% | 4.73 | sub.net |  | frame.S -9 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -4 | 67% | 6.74 |  |  | stage.factory -8 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 67% | 0.68 |  |  | treads -7<br>frame.L -7 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 25% | 1.42 | main.hammer |  | melee -12 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -5 | 78% | 6.62 |  | frame.M +5<br>guard +5 | treads -17<br>frame.L -17 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -5 | 65% | 2.05 | device.spring | stage.factory +7<br>frame.S +5 | melee -15<br>stage.desk -6 |
| near>approach | 敵が近い（120以内） | 接近する | -5 | 51% | 0.66 |  | evasive +7<br>stage.desk +7 | treads -11<br>frame.L -11 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 92% | 1 |  | armor +5<br>frame.L +5 | frame.S -8<br>stage.factory -7 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -5 | 90% | 3.38 |  | evasive +7<br>stage.open +5 | stage.factory -9<br>frame.S -5 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -5 | 79% | 0.81 |  | stage.desk +5<br>stage.open +5 | stage.corridor -6 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -5 | 98% | 5.51 |  | melee +8<br>frame.S +7 | treads -7<br>stage.blocks -7 |
| nolos>approach | 敵が障害物で見えない | 接近する | -6 | 67% | 16.75 |  | evasive +8<br>melee +6 | stage.factory -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 99% | 1.09 |  | stage.desk +6 | stage.factory -9<br>frame.S -6 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -6 | 85% | 0.93 |  | stage.desk +8<br>armor +6 | stage.factory -9<br>frame.S -8 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -6 | 99% | 6.16 |  | stage.open +6 | stage.factory -9 |
| far>hold | 敵が射程外 | その場に留まる | -7 | 100% | 1.64 |  | stage.open +9<br>melee +6 | stage.blocks -9<br>frame.S -6 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -7 | 73% | 0.75 |  | stage.open +7<br>frame.M +5 | treads -7<br>frame.L -7 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -8 | 99% | 1.1 |  | frame.M +5 | treads -8<br>frame.L -8 |
| wall>hold | 自分が壁際 | その場に留まる | -8 | 99% | 1.23 |  | frame.M +5<br>stage.open +5 | treads -12<br>frame.L -12 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -8 | 90% | 3.08 |  | frame.M +7<br>guard +6 | frame.S -9<br>treads -6 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -8 | 92% | 0.98 |  | stage.desk +10<br>guard +5 | stage.corridor -7 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -8 | 90% | 3.97 |  | stage.corridor +6 | frame.S -10 |
| always>keep | 常に | 射程ギリギリを保つ | -8 | 100% | 1.17 |  | melee +8<br>stage.open +8 | frame.S -6<br>stage.factory -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -8 | 85% | 4.6 |  | melee +8<br>stage.desk +8 | stage.corridor -6 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -8 | 72% | 5.15 |  | evasive +16<br>frame.L +12 | frame.S -14<br>stage.factory -7 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -9 | 92% | 0.99 |  | stage.desk +6 | stage.corridor -8<br>treads -5 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -9 | 85% | 0.93 |  | frame.M +8<br>guard +6 | treads -13<br>frame.L -13 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -9 | 85% | 0.9 |  | frame.M +9<br>guard +8 | frame.S -14<br>treads -7 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -9 | 99% | 5.75 |  | evasive +12<br>stage.corridor +6 | stage.factory -10 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -9 | 98% | 4.21 | main.hammer | frame.S +14<br>stage.desk +7 | melee -18<br>stage.blocks -10 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -10 | 99% | 3.17 |  | evasive +8<br>frame.M +6 | treads -12<br>frame.L -12 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -10 | 65% | 1.93 | device.spring | ranged +8<br>stage.factory +8 | melee -24<br>armor -10 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -10 | 58% | 2.21 |  | evasive +14<br>frame.S +6 | stage.factory -5 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -11 | 100% | 5.05 |  | stage.desk +5 | treads -13<br>frame.L -13 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -11 | 99% | 1.07 |  | frame.M +7<br>guard +7 | frame.S -11<br>treads -5 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -11 | 99% | 4 |  | stage.open +11<br>frame.M +8 | treads -9<br>frame.S -9 |
| always>hold | 常に | その場に留まる | -12 | 100% | 1.2 |  | frame.M +7<br>guard +6 | treads -11<br>frame.L -11 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -12 | 98% | 3.96 |  | evasive +14<br>frame.S +11 | stage.factory -12<br>guard -6 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -12 | 65% | 4.1 |  | evasive +22<br>frame.L +6 | frame.S -11<br>stage.factory -9 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -13 | 100% | 6.49 |  | stage.desk +8<br>frame.M +6 | treads -7<br>frame.S -7 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -13 | 73% | 3.75 |  | evasive +15<br>stage.open +15 | stage.factory -12<br>melee -7 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -15 | 25% | 2.27 |  | melee +25<br>armor +15 | frame.S -18<br>stage.factory -8 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -15 | 41% | 2.51 |  | melee +21<br>armor +10 | frame.S -14<br>ranged -7 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -16 | 57% | 1.77 | device.spring | melee +15<br>evasive +10 | frame.S -11<br>guard -7 |
| always>approach | 常に | 接近する | -19 | 100% | 1.13 |  | guard +11<br>frame.M +10 | frame.S -25<br>device -6 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -20 | 20% | 1.1 |  | stage.factory +7 | stage.corridor -7<br>frame.S -5 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -22 | 0% | 0.03 |  | evasive +7<br>stage.desk +6 | frame.S -11<br>stage.factory -5 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -23 | 0% | 0 |  | stage.desk +6<br>device +5 | frame.S -10<br>stage.factory -6 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -23 | 0% | 0 |  | stage.desk +6<br>device +5 | frame.S -10<br>stage.factory -6 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -23 | 0% | 0 |  | stage.desk +6<br>device +5 | frame.S -10<br>stage.factory -6 |
