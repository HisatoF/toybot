# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.37.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +51 | 100% | 4.21 | sub.shime | stage.factory +12<br>frame.L +9 | evasive -25<br>frame.S -7 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +45 | 90% | 2.85 | sub.shime | ranged +6<br>stage.open +5 | melee -19<br>evasive -15 |
| always>finish | 常に | 締めの一発 | +42 | 100% | 5.83 | sub.shime | stage.factory +15<br>frame.S +7 | melee -12<br>evasive -12 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +23 | 98% | 3.48 | sub.shime | stage.factory +8<br>stage.corridor +6 | treads -13<br>frame.L -13 |
| wall>finish | 自分が壁際 | 締めの一発 | +22 | 91% | 3.2 | sub.shime | stage.factory +18<br>melee +8 | evasive -12<br>stage.blocks -10 |
| always>place | 常に | 設置物を置く | +21 | 100% | 4.22 | device.mine | melee +26<br>evasive +13 | stage.desk -10<br>ranged -9 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +21 | 98% | 3.47 | sub.net device.mine | melee +22<br>stage.corridor +6 | stage.desk -7<br>ranged -7 |
| always>dodge | 常に | 回避ダッシュ | +21 | 100% | 12.04 | legs.booster | frame.L +31<br>treads +31 | guard -10<br>frame.S -10 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +21 | 55% | 4.25 | legs.booster | frame.L +35<br>treads +35 | frame.S -9<br>frame.M -9 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +20 | 100% | 5.92 |  | frame.L +32<br>treads +32 | stage.blocks -16<br>evasive -16 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +20 | 100% | 3.66 | sub.wire device.mine | guard +8<br>evasive +7 | armor -10<br>treads -8 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +20 | 100% | 7.87 | legs.booster | frame.L +30<br>treads +30 | stage.corridor -10<br>frame.S -9 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +19 | 84% | 2.9 | sub.shime | stage.factory +15<br>frame.S +10 | treads -15<br>frame.L -15 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +19 | 100% | 3.82 | device.mine | melee +19<br>evasive +13 | device -8<br>ranged -6 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +19 | 55% | 6.22 |  | evasive +33<br>frame.L +9 | melee -24<br>stage.blocks -5 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +18 | 100% | 4.42 |  | frame.L +18<br>treads +18 | evasive -13<br>frame.M -10 |
| far>finish | 敵が射程外 | 締めの一発 | +18 | 73% | 2.29 | sub.shime | ranged +6<br>stage.open +5 | melee -18<br>frame.S -8 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +18 | 73% | 2.97 | sub.shime | evasive +10<br>frame.S +5 | melee -10 |
| always>strafe | 常に | 横に回り込む | +16 | 100% | 1.15 |  | frame.L +10<br>treads +10 | stage.blocks -9<br>stage.factory -8 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +16 | 76% | 5.78 | legs.booster | frame.L +25<br>treads +25 | frame.S -10<br>frame.M -5 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +15 | 98% | 3.58 |  | frame.L +13<br>treads +13 | stage.blocks -14<br>evasive -7 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +15 | 55% | 2.72 |  | frame.L +27<br>treads +27 | frame.S -14<br>stage.corridor -6 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +15 | 77% | 3.41 |  | frame.L +22<br>treads +22 | frame.S -10<br>stage.blocks -6 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +15 | 98% | 2.46 | sub.shime | frame.S +7 | treads -12<br>frame.L -12 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +15 | 77% | 8.29 |  | evasive +35<br>frame.S +10 | melee -20<br>stage.blocks -11 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +14 | 99% | 3.26 |  | frame.L +16<br>treads +16 | evasive -12<br>stage.blocks -10 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +14 | 55% | 1.45 | sub.shime | frame.S +11 | treads -12<br>frame.L -12 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +14 | 53% | 2.34 | sub.shime | evasive +10<br>stage.factory +7 | stage.corridor -7<br>melee -7 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +14 | 82% | 2.51 | device.mine | evasive +11<br>melee +11 | device -6 |
| always>retreat | 常に | 距離をとる | +13 | 100% | 1.09 |  | frame.S +9<br>stage.corridor +8 | stage.blocks -11<br>stage.desk -5 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +13 | 97% | 3.33 |  | frame.L +23<br>treads +23 | evasive -11<br>stage.blocks -9 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +13 | 98% | 5.82 | legs.booster | frame.L +28<br>treads +28 | frame.S -12<br>guard -7 |
| emelee>place | 敵が近接武器 | 設置物を置く | +12 | 25% | 1.27 | device.mine | melee +35<br>armor +20 | ranged -12<br>frame.S -12 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +12 | 65% | 3.99 | legs.booster | armor +14<br>frame.L +14 | stage.blocks -6<br>frame.S -6 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +12 | 98% | 6.65 | legs.booster | armor +22<br>frame.L +21 | frame.S -8<br>guard -6 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +11 | 100% | 5.92 |  | frame.L +11<br>treads +11 | stage.blocks -7<br>evasive -7 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +11 | 65% | 2.24 |  | frame.S +6<br>frame.L +5 | stage.blocks -7<br>melee -6 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +11 | 100% | 3.15 |  | frame.L +19<br>treads +19 | evasive -11<br>stage.factory -8 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +11 | 97% | 3.6 | sub.net | melee +8<br>stage.corridor +6 | stage.factory -8 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +11 | 96% | 3.08 | device.mine | melee +7<br>evasive +6 | device -8<br>stage.desk -7 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +11 | 99% | 5.47 | sub.net legs.booster | melee +18 | ranged -6<br>stage.desk -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 54% | 2.02 | device.mine | melee +15<br>evasive +8 | stage.blocks -8<br>stage.open -5 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +10 | 75% | 2.66 | device.mine | evasive +16<br>melee +13 | stage.desk -6<br>device -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +9 | 55% | 6.61 |  | frame.L +15<br>treads +15 | frame.M -7<br>guard -6 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +9 | 44% | 6.69 |  | evasive +12<br>frame.L +9 | stage.open -9<br>melee -5 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +9 | 98% | 3.06 | device.mine | melee +10<br>armor +5 |  |
| far>place | 敵が射程外 | 設置物を置く | +9 | 100% | 2.61 | device.mine | frame.S +8<br>evasive +7 | stage.blocks -9<br>stage.open -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +9 | 39% | 1.42 | device.mine | melee +21<br>armor +11 | frame.S -9<br>ranged -7 |
| wall>place | 自分が壁際 | 設置物を置く | +9 | 98% | 3.07 | device.mine | melee +20<br>stage.factory +12 | stage.desk -7<br>ranged -7 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +8 | 77% | 7.36 |  | frame.L +13<br>treads +13 | stage.blocks -9 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +8 | 95% | 2.68 |  | frame.L +12<br>treads +12 | stage.blocks -9<br>guard -6 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +8 | 84% | 2.95 |  | frame.S +10<br>stage.factory +7 | stage.blocks -10<br>evasive -8 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +8 | 100% | 3.91 | sub.wire | frame.S +12<br>stage.corridor +5 | evasive -18<br>treads -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +8 | 25% | 1.44 | sub.shime | melee +22 | ranged -8<br>frame.S -8 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 41% | 1.66 | sub.shime | melee +17<br>frame.M +5 | treads -8<br>frame.L -8 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +8 | 98% | 7.41 | legs.booster | frame.L +21<br>treads +21 | melee -8<br>guard -6 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +8 | 100% | 6.36 | legs.booster | frame.L +13<br>treads +13 | melee -11<br>stage.desk -7 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +8 | 100% | 5.95 | sub.wire legs.booster | stage.open +13<br>frame.S +5 | stage.blocks -12<br>armor -5 |
| far>retreat | 敵が射程外 | 距離をとる | +7 | 100% | 1.82 |  | stage.corridor +10<br>stage.open +10 | stage.blocks -11<br>stage.desk -9 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +7 | 100% | 4.13 |  | frame.L +9<br>stage.desk +9 | stage.blocks -16<br>melee -9 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +7 | 59% | 1.87 | device.spring | melee +22<br>armor +9 | frame.S -9<br>ranged -7 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +7 | 65% | 1.71 | device.mine | melee +11<br>stage.factory +7 | stage.blocks -7<br>stage.open -5 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +7 | 25% | 2.7 | legs.booster | melee +20<br>armor +17 | stage.desk -7<br>ranged -7 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +6 | 62% | 6.42 |  | stage.desk +10<br>frame.L +5 | stage.open -6<br>stage.factory -5 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +6 | 100% | 6.75 |  | armor +8<br>stage.factory +7 | stage.blocks -10 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 1.57 |  | melee +19<br>frame.L +16 | stage.blocks -6<br>ranged -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +6 | 41% | 1.8 |  | melee +16<br>frame.L +12 | stage.blocks -8<br>frame.S -6 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +6 | 61% | 1.77 | sub.shime | frame.S +6<br>stage.factory +6 | stage.open -6<br>stage.desk -6 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +6 | 20% | 0.75 | sub.shime | stage.factory +23 | stage.open -6<br>stage.desk -6 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +6 | 94% | 2.39 | device.mine | melee +9<br>armor +6 |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +6 | 23% | 0.63 | device.mine | melee +14<br>frame.L +12 | frame.S -6<br>ranged -5 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +6 | 94% | 5.65 | legs.booster | frame.L +14<br>treads +14 | stage.corridor -6<br>frame.S -5 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +6 | 48% | 3.03 | legs.booster | melee +18<br>armor +16 | frame.S -9<br>ranged -6 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +6 | 82% | 4.58 | legs.booster | armor +14<br>frame.L +12 | stage.corridor -6<br>stage.blocks -6 |
| wall>retreat | 自分が壁際 | 距離をとる | +5 | 98% | 2.12 |  | stage.factory +8 | stage.blocks -9 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +5 | 85% | 4.11 |  |  | stage.desk -5<br>stage.blocks -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +5 | 55% | 7.28 |  | evasive +11 | melee -6 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +5 | 99% | 2.4 |  | frame.L +13<br>treads +13 | stage.blocks -7<br>stage.factory -6 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +5 | 20% | 0.78 | device.mine | evasive +17 | treads -5<br>frame.S -5 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +5 | 100% | 10.58 |  | evasive +10<br>stage.corridor +8 | stage.blocks -11<br>melee -8 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +4 | 98% | 4.97 | sub.net | melee +7 |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +4 | 99% | 3.4 |  | evasive +6 | stage.blocks -9 |
| far>strafe | 敵が射程外 | 横に回り込む | +4 | 100% | 5.43 |  | frame.S +9 | stage.blocks -13<br>melee -11 |
| always>hide | 常に | 障害物に隠れる | +4 | 80% | 0.85 |  | stage.desk +15<br>evasive +13 | melee -23<br>stage.factory -12 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +4 | 31% | 5.13 |  | stage.desk +5 |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +4 | 80% | 6.31 |  | stage.desk +15 | melee -12<br>stage.factory -7 |
| always>focus | 常に | 集中射撃 | +4 | 100% | 5.67 |  | stage.corridor +6 | stage.blocks -8 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +4 | 97% | 2.74 | sub.net |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +4 | 59% | 1.47 | device.spring | melee +13<br>armor +5 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 38% | 1.59 |  | frame.S +5 | stage.blocks -6 |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +4 | 19% | 0.74 |  | stage.factory +18 |  |
| always>guard | 常に | 盾を構える | +4 | 100% | 18.39 |  | evasive +20<br>stage.factory +6 | melee -15<br>stage.blocks -10 |
| far>guard | 敵が射程外 | 盾を構える | +4 | 100% | 8.06 |  | evasive +9<br>stage.open +7 | stage.blocks -10 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +4 | 100% | 6.55 | sub.wire | evasive +10<br>stage.open +6 | stage.blocks -8<br>stage.desk -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +3 | 98% | 1.06 |  | stage.desk +5 | stage.blocks -9 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 49% | 1.33 |  | frame.L +13<br>treads +13 | frame.S -8<br>stage.blocks -7 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +3 | 38% | 4.87 |  | frame.S +8 |  |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +3 | 98% | 1.07 |  | frame.L +11<br>treads +11 | stage.blocks -9<br>guard -7 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +3 | 25% | 0.25 |  | armor +8<br>melee +8 | stage.factory -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 38% | 4.31 |  | frame.S +6 |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +3 | 100% | 6.3 | sub.wire |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +3 | 80% | 4.41 |  | frame.S +7<br>stage.corridor +5 | stage.blocks -10<br>treads -7 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +3 | 55% | 2.32 |  | evasive +10<br>stage.open +5 | melee -6 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +3 | 99% | 3.01 |  | evasive +5<br>stage.corridor +5 | melee -8<br>stage.blocks -7 |
| always>sub | 常に | サブ武器を撃つ | +3 | 100% | 9.27 |  | stage.corridor +10 | stage.blocks -6<br>device -5 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +3 | 44% | 2.37 | main.hammer | stage.factory +5 | evasive -19 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +3 | 38% | 1.49 |  |  | stage.blocks -5 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +3 | 57% | 1.65 | sub.shime device.spring | melee +9 |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +3 | 38% | 1.35 | device.mine | frame.S +5 |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +3 | 38% | 1.31 | device.mine |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 21% | 1.78 |  | evasive +11 | stage.desk -5 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +3 | 38% | 6.93 |  | frame.S +5 |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +3 | 60% | 2.36 | device.spring | melee +12<br>armor +7 | evasive -5 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +2 | 100% | 6.4 | sub.wire | stage.factory +5<br>stage.open +5 | stage.desk -6<br>stage.blocks -6 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +2 | 66% | 0.71 |  |  | stage.blocks -6 |
| eguard>retreat | 敵がシールド中 | 距離をとる | +2 | 38% | 5.71 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +2 | 25% | 0.25 |  | frame.L +7<br>treads +7 | stage.blocks -5 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 60% | 2.09 | device.spring | melee +12<br>frame.L +6 | frame.S -7 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +2 | 77% | 6.76 |  | evasive +10<br>frame.S +6 | melee -5 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +2 | 98% | 4.83 | sub.net | evasive +6 |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +2 | 60% | 2.03 | device.spring | melee +8 |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +2 | 31% | 5.72 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +2 | 65% | 1.94 |  |  | melee -5 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +2 | 21% | 1.06 | main.hammer | evasive +6<br>stage.blocks +5 | melee -5 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 21% | 0.83 |  | evasive +10 |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | +2 | 23% | 0.75 |  |  |  |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +2 | 18% | 0.63 | sub.shime |  |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +2 | 66% | 1.72 | device.mine | evasive +8<br>stage.factory +5 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +2 | 8% | 0.28 | device.mine |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +2 | 20% | 0.57 | device.mine | stage.factory +8<br>evasive +6 |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +2 | 98% | 10.52 |  | stage.open +8<br>frame.S +5 | melee -6 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +2 | 37% | 2.83 | legs.booster |  |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 20% | 1.48 | legs.booster | evasive +10 |  |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +2 | 37% | 3.22 | legs.booster |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | +2 | 24% | 1.01 | legs.booster | frame.L +6<br>treads +6 |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 19% | 0.2 |  |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 38% | 5.8 |  |  |  |
| wall>strafe | 自分が壁際 | 横に回り込む | +1 | 98% | 7.51 |  | frame.L +5<br>stage.open +5 | stage.blocks -6<br>evasive -5 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +1 | 85% | 2.77 |  | evasive +11<br>frame.S +9 | melee -6<br>treads -5 |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | +1 | 24% | 1.2 |  |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | +1 | 19% | 0.2 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +1 | 21% | 1.39 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +1 | 67% | 2.52 |  | stage.desk +13<br>evasive +5 | treads -8<br>frame.L -8 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 95% | 2.74 |  | frame.S +6 |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | +1 | 25% | 1.23 |  |  |  |
| far>focus | 敵が射程外 | 集中射撃 | +1 | 100% | 3.45 |  | stage.open +6 | stage.blocks -9 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +1 | 84% | 2.68 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 21% | 0.82 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +1 | 77% | 3.2 |  |  | stage.blocks -10 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | +1 | 23% | 0.57 |  | frame.L +7<br>treads +7 | stage.blocks -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +1 | 100% | 3.84 |  | frame.S +6<br>evasive +5 | melee -6<br>stage.blocks -5 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | +1 | 9% | 0.13 | main.hammer |  |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | +1 | 66% | 6.08 |  | stage.open +7<br>stage.desk +5 | stage.factory -5<br>stage.blocks -5 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | +1 | 84% | 7.81 |  | evasive +9<br>stage.desk +9 | treads -13<br>frame.L -13 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +1 | 99% | 5.93 |  | stage.open +6 | treads -7<br>frame.L -7 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +1 | 20% | 1.05 | legs.booster | stage.factory +5 |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | 0 | 67% | 5.44 |  | evasive +5<br>stage.corridor +5 | melee -7<br>stage.blocks -5 |
| eguard>approach | 敵がシールド中 | 接近する | 0 | 38% | 5.6 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 21% | 1.4 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | 0 | 38% | 3.48 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 95% | 1 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | 0 | 67% | 3.72 |  | frame.S +5 | stage.blocks -6<br>armor -5 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | 0 | 21% | 1.61 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | 0 | 24% | 1.18 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | 0 | 100% | 6.24 | sub.wire |  | evasive -8 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | 0 | 95% | 0.98 |  | evasive +10<br>stage.desk +8 | melee -8<br>stage.factory -7 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 49% | 1.05 |  | stage.desk +6 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 21% | 1.55 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | 0 | 100% | 6.2 | sub.wire | stage.corridor +10 | stage.desk -8 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | 0 | 38% | 5.9 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | 0 | 38% | 3.67 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | 0 | 24% | 1.2 |  |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 60% | 2.02 | device.spring |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 19% | 0.21 |  |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | 0 | 69% | 3.39 |  |  |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | 0 | 20% | 1.07 |  |  | stage.corridor -5 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 80% | 4.9 | sub.wire | stage.corridor +6<br>frame.S +5 | stage.desk -7 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 49% | 1.75 | device.spring | melee +7<br>stage.desk +6 | stage.corridor -6<br>frame.S -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | 0 | 79% | 3.46 |  | stage.corridor +8<br>stage.desk +8 | stage.blocks -13<br>armor -5 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | 0 | 19% | 0.19 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | 0 | 98% | 3.43 |  |  | melee -7<br>stage.blocks -5 |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 38% | 1.48 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 38% | 1.43 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | 0 | 100% | 3.4 | sub.wire | stage.open +6<br>stage.corridor +5 | stage.desk -6 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | 0 | 90% | 1.65 | main.hammer | frame.S +10<br>stage.corridor +5 | melee -12<br>armor -9 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 33% | 0.6 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | 0 | 53% | 1.34 | main.hammer device.spring |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | 0 | 66% | 1.97 |  |  | stage.blocks -6<br>evasive -6 |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | 0 | 38% | 6 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 48% | 3.54 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 67% | 7.17 |  | evasive +7 | treads -6<br>stage.blocks -6 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | 0 | 19% | 2.23 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | 0 | 68% | 3.31 | legs.booster |  |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | 0 | 60% | 2 | device.spring legs.booster | melee +5 | stage.corridor -6 |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 38% | 5.6 |  |  |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | -1 | 21% | 1.5 |  |  | evasive -5 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 38% | 3.7 |  |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | -1 | 24% | 1.2 |  |  | melee -7<br>treads -5 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -1 | 60% | 2.03 | device.spring |  |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 19% | 0.2 |  |  | stage.factory -5 |
| far>approach | 敵が射程外 | 接近する | -1 | 100% | 6.3 |  | evasive +5 |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -1 | 67% | 12.6 |  | stage.desk +7 | stage.blocks -10 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -1 | 55% | 5.36 |  |  | stage.blocks -7 |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | -1 | 19% | 0.2 |  |  | stage.factory -5 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -1 | 66% | 0.71 |  | evasive +13<br>stage.open +8 | stage.factory -9 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -1 | 100% | 2.82 |  | stage.open +6 | stage.blocks -7 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 49% | 0.9 |  |  |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -1 | 98% | 5.95 |  | stage.desk +5 | stage.blocks -5 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 55% | 5.53 |  |  | melee -6 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 77% | 6.22 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -1 | 98% | 4.6 | sub.net |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -1 | 100% | 4 |  | stage.open +5 | stage.blocks -5 |
| wall>hide | 自分が壁際 | 障害物に隠れる | -1 | 78% | 11.22 |  | stage.desk +7<br>stage.corridor +5 | stage.factory -9 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | -1 | 17% | 1.32 |  |  |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 78% | 3.65 | sub.net | evasive +5 |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | -1 | 41% | 1.36 |  | stage.open +8 | stage.blocks -7 |
| wall>focus | 自分が壁際 | 集中射撃 | -1 | 97% | 3.42 |  | stage.corridor +5<br>stage.open +5 | stage.blocks -11 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 67% | 2.33 |  |  | treads -5<br>frame.L -5 |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | -1 | 19% | 0.61 |  |  |  |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -1 | 97% | 5.42 |  | frame.S +6<br>stage.corridor +6 | stage.blocks -11<br>melee -9 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -1 | 95% | 4.97 |  | stage.factory +8<br>evasive +5 | stage.blocks -14 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 44% | 2.69 | main.hammer | frame.S +8 | evasive -9<br>device -6 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -1 | 69% | 1.29 | main.hammer | guard +8<br>stage.corridor +5 | armor -11<br>treads -9 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -1 | 95% | 7.68 |  | stage.open +5 | treads -5<br>frame.L -5 |
| wall>guard | 自分が壁際 | 盾を構える | -1 | 98% | 9.31 |  | evasive +5 | treads -7<br>melee -7 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -1 | 24% | 1.57 |  |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 55% | 5.33 |  |  |  |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -2 | 99% | 2.7 |  | stage.corridor +5 | treads -8<br>frame.L -8 |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -2 | 24% | 1.21 |  | stage.desk +5 | treads -10<br>frame.L -10 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -2 | 100% | 6.32 | sub.wire | stage.corridor +6 | stage.blocks -8<br>evasive -6 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -2 | 67% | 5.71 |  |  | stage.blocks -10 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -2 | 25% | 0.25 |  |  | treads -10<br>frame.L -10 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -2 | 85% | 2.33 |  | evasive +5 |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -2 | 99% | 2.29 |  | stage.desk +5 | stage.blocks -6 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 40% | 0.75 |  | stage.desk +6 | melee -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -2 | 82% | 4.09 |  | melee +7<br>frame.S +5 | stage.blocks -13 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -2 | 0% | 0 | sub.wire | frame.S +7<br>stage.corridor +6 | evasive -8<br>stage.desk -6 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -2 | 19% | 0.71 | main.hammer |  | stage.factory -8 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -2 | 98% | 5.77 | sub.net |  | frame.S -6 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -3 | 98% | 4.45 | sub.net | evasive +5 |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -3 | 98% | 4.5 | sub.net | evasive +7 | frame.S -6 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -3 | 60% | 2 | device.spring | armor +5 | melee -5 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -3 | 99% | 3.2 |  | stage.desk +5 | treads -7<br>stage.blocks -7 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -3 | 66% | 0.73 |  | stage.open +5 | frame.S -5 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -3 | 78% | 0.84 |  |  | stage.blocks -10<br>melee -7 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 75% | 0.78 |  |  | treads -7<br>frame.L -7 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -3 | 72% | 4.69 |  | evasive +11<br>frame.L +7 | frame.S -10<br>stage.blocks -7 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -3 | 97% | 4.86 | main.hammer sub.net | melee +5 | evasive -9<br>stage.open -5 |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 3.1 |  |  | melee -9<br>treads -7 |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  | evasive +6<br>ranged +5 | melee -14<br>treads -6 |
| far>hold | 敵が射程外 | その場に留まる | -4 | 100% | 1.7 |  | stage.corridor +6<br>stage.desk +6 | stage.blocks -9 |
| near>hold | 敵が近い（120以内） | その場に留まる | -4 | 49% | 0.77 |  | ranged +5 | melee -14<br>treads -6 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -4 | 77% | 5.97 |  |  | melee -8<br>treads -6 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -4 | 100% | 5.5 |  | ranged +5 | melee -14<br>stage.blocks -12 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -4 | 98% | 1.1 |  | stage.open +8 | stage.blocks -5<br>frame.S -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -4 | 95% | 1.02 |  | evasive +6<br>stage.open +6 | stage.blocks -5<br>frame.S -5 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -4 | 67% | 6.66 |  |  | stage.blocks -10<br>melee -5 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 53% | 0.55 |  |  | melee -10<br>treads -6 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -4 | 20% | 0.2 |  | evasive +6<br>ranged +5 | melee -14<br>treads -8 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -4 | 96% | 3.77 |  | evasive +11 | melee -7 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -4 | 0% | 0 | sub.net |  | frame.S -9 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -4 | 82% | 3.4 | main.hammer | frame.S +14<br>stage.open +6 | evasive -8<br>stage.blocks -5 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -5 | 95% | 0.98 |  |  | stage.blocks -7<br>frame.S -5 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -5 | 85% | 2.61 |  | evasive +5 | melee -10<br>treads -7 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -5 | 77% | 6.22 |  | stage.corridor +5 | stage.blocks -9 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -5 | 98% | 1.09 |  | stage.desk +5 | frame.S -9<br>melee -7 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -5 | 95% | 0.99 |  |  | stage.blocks -5<br>melee -5 |
| emelee>approach | 敵が近接武器 | 接近する | -5 | 25% | 0.25 |  | evasive +9<br>ranged +6 | melee -17<br>treads -7 |
| wall>approach | 自分が壁際 | 接近する | -5 | 98% | 10.18 |  | evasive +7<br>stage.corridor +5 | melee -9<br>stage.blocks -8 |
| always>keep | 常に | 射程ギリギリを保つ | -5 | 100% | 1.17 |  |  | stage.blocks -5<br>melee -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -5 | 93% | 4.57 |  | evasive +7<br>stage.corridor +5 | melee -10<br>stage.blocks -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -5 | 96% | 2.98 | main.hammer | frame.S +18<br>stage.desk +7 | melee -15<br>evasive -15 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -6 | 98% | 1.08 |  |  | melee -7<br>treads -6 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -6 | 66% | 0.72 |  | stage.desk +5 | stage.blocks -7 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -6 | 100% | 4.67 |  | stage.desk +6 | stage.blocks -9<br>melee -9 |
| always>approach | 常に | 接近する | -6 | 100% | 1.15 |  | evasive +7<br>stage.corridor +7 | stage.blocks -17<br>melee -15 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -6 | 66% | 0.72 |  |  | melee -10<br>frame.S -7 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -6 | 52% | 4.05 |  | evasive +12<br>stage.corridor +8 | frame.S -12<br>stage.blocks -9 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -6 | 60% | 1.92 | device.spring |  | frame.S -6<br>stage.corridor -5 |
| wall>lunge | 自分が壁際 | 踏み込み | -6 | 85% | 2.88 | main.hammer | frame.S +11<br>stage.open +8 | evasive -10<br>stage.blocks -5 |
| wall>hold | 自分が壁際 | その場に留まる | -7 | 98% | 1.18 |  |  | melee -9<br>stage.blocks -7 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -7 | 85% | 2.7 |  | evasive +7 | melee -8<br>device -5 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -7 | 39% | 2.4 |  | stage.corridor +7<br>melee +5 | stage.blocks -12<br>frame.S -5 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -7 | 65% | 2.19 | main.hammer | frame.S +15<br>ranged +6 | melee -18<br>evasive -11 |
| always>hold | 常に | その場に留まる | -8 | 100% | 1.14 |  | stage.desk +8<br>stage.factory +5 | stage.blocks -15<br>melee -11 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -8 | 57% | 1.89 |  | evasive +8<br>stage.corridor +8 | stage.blocks -6<br>melee -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -8 | 25% | 1.38 | main.hammer | frame.S +8<br>ranged +8 | melee -24<br>treads -10 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -8 | 85% | 3.84 | main.hammer | frame.S +11<br>ranged +5 | melee -16<br>stage.corridor -7 |
| near>approach | 敵が近い（120以内） | 接近する | -9 | 49% | 0.66 |  | evasive +9<br>ranged +5 | melee -15<br>stage.blocks -8 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -9 | 25% | 2.21 |  | armor +12<br>melee +10 | frame.S -10<br>stage.blocks -6 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -9 | 59% | 2.46 | main.hammer | frame.S +9<br>stage.open +7 | melee -18<br>treads -6 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -11 | 73% | 3.9 |  | stage.corridor +9<br>evasive +7 | melee -12<br>stage.blocks -10 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -11 | 16% | 0.7 |  | evasive +7<br>armor +5 | frame.S -7<br>stage.blocks -5 |
| always>lunge | 常に | 踏み込み | -11 | 100% | 6.25 | main.hammer | frame.S +24<br>stage.open +13 | melee -21<br>evasive -13 |
| far>lunge | 敵が射程外 | 踏み込み | -11 | 100% | 6.24 | main.hammer | frame.S +24<br>stage.open +13 | melee -21<br>evasive -13 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -11 | 55% | 2.06 | main.hammer | frame.S +11<br>ranged +7 | melee -22<br>stage.blocks -7 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -12 | 20% | 0.92 |  | stage.factory +15<br>evasive +10 | stage.blocks -13<br>melee -10 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -13 | 99% | 5.45 | main.hammer sub.wire | frame.S +11<br>stage.open +9 | evasive -25<br>stage.desk -11 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -15 | 0% | 0 |  | evasive +11 | stage.blocks -10<br>melee -9 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -15 | 0% | 0 |  | evasive +11 | stage.blocks -10<br>melee -9 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -15 | 0% | 0 |  | evasive +11 | stage.blocks -10<br>melee -9 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -15 | 0% | 0 |  | evasive +11 | stage.blocks -10<br>melee -9 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -15 | 99% | 4.91 | main.hammer | frame.S +17<br>stage.open +9 | melee -21<br>evasive -9 |
