# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.41.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +39 | 100% | 4.29 | sub.shime | frame.L +12<br>treads +12 | frame.S -16<br>evasive -16 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +36 | 92% | 2.77 | sub.shime | frame.L +10<br>treads +10 | evasive -14<br>melee -12 |
| always>finish | 常に | 締めの一発 | +33 | 100% | 5.9 | sub.shime | guard +6<br>armor +5 | frame.S -12<br>melee -11 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +26 | 100% | 8.14 | legs.booster | frame.L +26<br>treads +26 | guard -13<br>frame.M -13 |
| always>dodge | 常に | 回避ダッシュ | +24 | 100% | 11.96 | legs.booster | armor +24<br>frame.L +23 | guard -11<br>frame.M -10 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +23 | 99% | 3.71 | sub.wire device.mine | stage.corridor +8<br>stage.open +6 | stage.desk -7 |
| always>place | 常に | 設置物を置く | +22 | 100% | 4.21 | device.mine | melee +24<br>armor +19 | guard -9<br>ranged -8 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +21 | 100% | 3.82 | device.mine | frame.L +19<br>treads +19 | stage.town -10<br>device -8 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +18 | 100% | 5.81 |  | frame.L +23<br>treads +23 | frame.M -11<br>guard -10 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +18 | 99% | 3.57 | sub.shime | stage.factory +8<br>evasive +5 | treads -6<br>frame.L -6 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +18 | 76% | 3.23 | sub.shime | frame.L +16<br>treads +16 | frame.S -9<br>melee -7 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +18 | 54% | 6.65 |  | evasive +33<br>stage.factory +7 | melee -18<br>stage.town -11 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +17 | 83% | 3.04 | sub.shime | stage.factory +18<br>melee +7 | treads -8<br>stage.corridor -8 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +17 | 98% | 3.44 | sub.net device.mine | melee +15<br>stage.corridor +13 | stage.desk -7<br>stage.blocks -6 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +17 | 54% | 4.47 | legs.booster | frame.L +35<br>treads +35 | frame.S -11<br>frame.M -9 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +15 | 99% | 5.85 | legs.booster | armor +16<br>frame.L +15 | frame.M -8<br>guard -6 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +14 | 99% | 4.53 |  | frame.L +20<br>treads +20 | evasive -12<br>frame.M -9 |
| far>finish | 敵が射程外 | 締めの一発 | +14 | 73% | 2.15 | sub.shime | evasive +6<br>ranged +5 | melee -14<br>stage.factory -9 |
| wall>finish | 自分が壁際 | 締めの一発 | +14 | 90% | 3.33 | sub.shime | stage.factory +14<br>melee +7 | evasive -10<br>stage.desk -8 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +14 | 79% | 2.77 | device.mine | frame.L +16<br>treads +16 | stage.factory -5<br>guard -5 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +14 | 98% | 3.09 | device.mine | frame.L +15<br>treads +15 | stage.factory -5<br>frame.S -5 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +14 | 99% | 5.48 | sub.net legs.booster | melee +11<br>stage.open +11 | stage.town -6<br>stage.factory -5 |
| always>retreat | 常に | 距離をとる | +13 | 100% | 1.09 |  | stage.corridor +11<br>stage.factory +8 | stage.desk -9<br>stage.blocks -9 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +13 | 79% | 3.56 |  | frame.L +19<br>treads +19 | frame.S -7<br>guard -6 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +13 | 52% | 2.44 | sub.shime | evasive +14<br>stage.blocks +5 | frame.S -7<br>stage.desk -6 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +13 | 82% | 2.55 | device.mine | melee +12<br>frame.L +8 | stage.corridor -6<br>device -5 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +13 | 98% | 6.75 | legs.booster | armor +18<br>frame.L +16 | stage.town -6<br>guard -5 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +13 | 79% | 5.9 | legs.booster | frame.L +18<br>treads +18 | frame.S -7 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +12 | 100% | 5.89 |  | frame.L +8<br>treads +8 | stage.desk -8<br>stage.town -6 |
| emelee>place | 敵が近接武器 | 設置物を置く | +12 | 25% | 1.2 | device.mine | melee +35<br>armor +17 | ranged -12<br>frame.S -12 |
| wall>place | 自分が壁際 | 設置物を置く | +12 | 96% | 3.06 | device.mine | frame.L +16<br>treads +16 | frame.S -6<br>ranged -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +12 | 79% | 8.57 |  | evasive +35<br>ranged +6 | melee -18<br>stage.town -5 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +11 | 79% | 7.61 |  | frame.L +19<br>treads +19 | stage.desk -8<br>frame.M -6 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +11 | 100% | 3.08 |  | frame.L +13<br>treads +13 | frame.M -7<br>guard -5 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +11 | 95% | 3.44 |  | frame.L +19<br>treads +19 | guard -8<br>frame.M -7 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +11 | 54% | 2.65 |  | frame.L +18<br>treads +18 | frame.S -7<br>stage.town -6 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +11 | 98% | 3.22 |  | frame.L +15<br>treads +15 | evasive -7<br>frame.M -5 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +11 | 99% | 7.43 | legs.booster | frame.S +6<br>stage.blocks +5 | stage.desk -6<br>melee -5 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +11 | 85% | 4.43 | legs.booster | armor +10<br>frame.L +8 | guard -7<br>frame.M -6 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +10 | 98% | 3.61 |  | frame.L +14<br>treads +14 | evasive -8<br>melee -6 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +10 | 96% | 3.6 | sub.net | frame.S +7<br>stage.desk +6 | stage.town -9<br>evasive -7 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +10 | 99% | 2.53 | sub.shime | stage.factory +6 |  |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +10 | 99% | 3.09 | device.mine | frame.L +9<br>treads +9 | stage.corridor -8<br>frame.S -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 54% | 2.01 | device.mine | frame.L +20<br>treads +20 | frame.S -10<br>guard -5 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +10 | 66% | 3.79 | legs.booster | armor +10<br>frame.L +8 | stage.factory -7 |
| always>strafe | 常に | 横に回り込む | +9 | 100% | 1.11 |  | frame.L +14<br>treads +14 | stage.blocks -9<br>melee -9 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +9 | 54% | 6.63 |  | frame.L +16<br>treads +16 | frame.M -6<br>melee -5 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +9 | 100% | 4.28 |  | frame.L +19<br>treads +19 | stage.town -14<br>stage.desk -6 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +9 | 65% | 1.9 |  | frame.L +9<br>treads +9 | stage.desk -8<br>melee -6 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +9 | 51% | 1.26 | sub.shime | evasive +6<br>stage.town +5 | treads -5<br>frame.L -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +9 | 44% | 1.6 | device.mine | melee +18<br>armor +9 | ranged -6<br>guard -5 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +9 | 96% | 5.58 | legs.booster | stage.blocks +5<br>stage.open +5 | stage.desk -6 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +9 | 54% | 3.37 | legs.booster | armor +12<br>melee +10 | evasive -9<br>guard -8 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +8 | 45% | 6.96 |  | frame.L +17<br>treads +17 | stage.open -10<br>melee -9 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +8 | 81% | 2.69 |  | frame.L +6<br>stage.factory +6 | stage.town -6 |
| far>place | 敵が射程外 | 設置物を置く | +8 | 100% | 2.54 | device.mine | armor +9<br>evasive +9 | stage.factory -10<br>frame.S -6 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +7 | 66% | 7.18 |  | frame.L +11<br>treads +11 | stage.open -9<br>frame.S -7 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +7 | 94% | 2.58 |  | stage.open +10<br>frame.L +7 |  |
| near>finish | 敵が近い（120以内） | 締めの一発 | +7 | 45% | 1.8 | sub.shime | melee +11 | stage.desk -7<br>evasive -7 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +7 | 69% | 1.63 | device.mine | stage.blocks +8<br>evasive +7 | stage.open -7<br>stage.corridor -5 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +6 | 82% | 3.92 |  | stage.factory +10<br>frame.L +8 | stage.blocks -7<br>stage.town -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +6 | 54% | 7.04 |  | frame.L +11<br>treads +11 | melee -9 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +6 | 98% | 2.46 |  | frame.L +19<br>treads +19 | melee -9<br>stage.town -6 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 1.43 |  | melee +18<br>armor +13 | ranged -6<br>frame.S -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +6 | 25% | 1.4 | sub.shime | melee +17<br>armor +5 | stage.desk -6<br>ranged -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 62% | 1.67 | device.mine | frame.L +12<br>treads +12 |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +6 | 100% | 10.56 |  | evasive +14<br>stage.open +9 | melee -13<br>treads -7 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +5 | 98% | 1.02 |  |  | stage.town -6 |
| far>retreat | 敵が射程外 | 距離をとる | +5 | 100% | 1.77 |  | stage.corridor +9<br>evasive +5 | treads -12<br>frame.L -12 |
| wall>retreat | 自分が壁際 | 距離をとる | +5 | 97% | 2.16 |  | frame.L +9<br>treads +9 | stage.town -5<br>stage.desk -5 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +5 | 98% | 3.49 |  | stage.corridor +7 | stage.desk -6<br>stage.blocks -6 |
| far>strafe | 敵が射程外 | 横に回り込む | +5 | 100% | 5.29 |  | frame.L +11<br>treads +11 | stage.town -9<br>stage.desk -5 |
| always>sub | 常に | サブ武器を撃つ | +5 | 99% | 9.75 |  | stage.corridor +8<br>armor +7 | stage.desk -11<br>stage.town -5 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +5 | 99% | 6.79 |  | evasive +9<br>stage.open +7 | stage.town -5<br>stage.desk -5 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +5 | 57% | 1.7 | sub.shime | stage.factory +13 | stage.town -5<br>stage.open -5 |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +5 | 22% | 0.62 | device.mine | frame.L +13<br>treads +13 | frame.S -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +5 | 25% | 2.56 | legs.booster | melee +15<br>armor +10 | ranged -5<br>frame.S -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +5 | 68% | 2.3 | device.spring legs.booster | melee +6<br>stage.desk +5 | stage.corridor -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +4 | 98% | 1.05 |  | evasive +12<br>frame.L +10 |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +4 | 82% | 2.71 |  | evasive +7 |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +4 | 98% | 4.89 | sub.net | frame.S +7 |  |
| always>hide | 常に | 障害物に隠れる | +4 | 83% | 0.87 |  | evasive +12<br>stage.corridor +7 | melee -17<br>stage.town -9 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +4 | 83% | 6.18 |  | stage.corridor +10<br>stage.factory +5 | melee -11<br>stage.town -6 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +4 | 97% | 2.76 | sub.net | frame.S +6 |  |
| eguard>lunge | 敵がシールド中 | 踏み込み | +4 | 43% | 2.34 | main.hammer | guard +5 | evasive -19 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +4 | 45% | 1.88 |  | melee +13<br>armor +8 | stage.town -7<br>frame.S -5 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +4 | 99% | 3.99 | sub.wire |  | evasive -18 |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +4 | 18% | 0.58 | sub.shime | melee +6 |  |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +4 | 17% | 0.69 | sub.shime | stage.factory +21 |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +4 | 96% | 2.47 | device.mine | frame.L +9<br>treads +9 |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +4 | 18% | 0.67 | device.mine | evasive +19<br>frame.M +5 | frame.S -5 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +4 | 11% | 0.39 | device.mine | frame.L +17<br>treads +17 | evasive -6<br>frame.S -5 |
| always>guard | 常に | 盾を構える | +4 | 100% | 18.34 |  | evasive +19<br>stage.corridor +6 | melee -13<br>stage.blocks -7 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +4 | 100% | 5.76 | legs.booster | stage.town +7<br>frame.S +6 | melee -13<br>stage.desk -6 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +4 | 38% | 3.55 | legs.booster | frame.S +6 |  |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +4 | 99% | 5.85 | sub.wire legs.booster | frame.L +5<br>treads +5 | evasive -11 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +3 | 65% | 0.69 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  | melee +9<br>stage.corridor +6 | stage.desk -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 51% | 1.28 |  | frame.L +9<br>treads +9 |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +3 | 98% | 4.87 | sub.net |  | stage.open -5<br>evasive -5 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 66% | 2.34 | device.spring | stage.factory +10<br>melee +5 | stage.desk -7 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +3 | 66% | 2.31 | device.spring | stage.factory +6 |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +3 | 83% | 4.45 |  | frame.L +6<br>treads +6 | stage.town -8<br>frame.S -6 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +3 | 79% | 3.15 |  | stage.open +8<br>stage.factory +6 | stage.desk -8 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +3 | 64% | 1.65 | device.spring |  | stage.desk -8 |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | +3 | 24% | 0.79 |  |  |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +3 | 38% | 1.3 | device.mine |  |  |
| far>guard | 敵が射程外 | 盾を構える | +3 | 100% | 7.15 |  | stage.factory +10<br>evasive +9 | stage.blocks -6 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 18% | 1.58 |  | evasive +15 |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +3 | 98% | 5.72 |  | stage.open +9<br>evasive +5 | melee -12<br>treads -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +3 | 38% | 3.05 | legs.booster | frame.S +5 |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +3 | 18% | 1.29 | legs.booster | evasive +13 |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +2 | 69% | 4.42 |  | frame.L +7<br>stage.factory +7 | frame.S -6 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 38% | 4.92 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | +2 | 25% | 1.27 |  |  | stage.town -5 |
| wall>strafe | 自分が壁際 | 横に回り込む | +2 | 97% | 7.43 |  |  |  |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +2 | 79% | 6.73 |  | stage.factory +11<br>stage.corridor +9 | stage.desk -10<br>stage.town -8 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +2 | 38% | 4.49 |  |  |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 32% | 5.51 |  | stage.desk +5 | melee -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +2 | 82% | 3.51 |  |  | melee -5 |
| always>focus | 常に | 集中射撃 | +2 | 100% | 5.53 |  |  | stage.desk -7 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +2 | 98% | 3.4 |  | stage.open +10<br>evasive +9 | stage.town -6<br>stage.desk -6 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +2 | 94% | 2.51 |  | frame.S +5 | stage.town -5 |
| wall>focus | 自分が壁際 | 集中射撃 | +2 | 95% | 3.15 |  | evasive +8<br>stage.factory +7 | melee -8<br>treads -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +2 | 54% | 2.3 |  |  | melee -5 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 98% | 2.95 |  | stage.corridor +6 | melee -5 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +2 | 96% | 5.32 |  | armor +10<br>frame.L +8 | stage.town -7<br>frame.S -6 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +2 | 18% | 0.94 | main.hammer | evasive +10<br>guard +5 | melee -7 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 18% | 0.77 |  | evasive +8 |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +2 | 62% | 1.93 | sub.shime device.spring | melee +5 |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +2 | 38% | 1.35 | device.mine |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +2 | 69% | 4.85 |  | stage.factory +12<br>evasive +6 | stage.town -9 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +2 | 38% | 6.81 |  |  |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +1 | 18% | 1.3 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 18% | 1.42 |  |  |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 16% | 0.17 |  |  |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +1 | 94% | 0.98 |  | evasive +11<br>stage.factory +5 | melee -7 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +1 | 65% | 0.7 |  | evasive +11<br>armor +5 |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 38% | 6.18 |  |  |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | +1 | 51% | 1.09 |  | armor +6<br>frame.L +6 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +1 | 18% | 1.29 |  | evasive +5 |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | +1 | 16% | 0.17 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +1 | 32% | 6.25 |  |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +1 | 81% | 12.77 |  | stage.factory +5 |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | +1 | 21% | 1.17 |  |  |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 81% | 3.89 | sub.net |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +1 | 55% | 1.99 | device.spring | stage.factory +8 | stage.blocks -6 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | +1 | 16% | 0.17 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 65% | 1.85 |  | stage.open +6 | stage.desk -5 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +1 | 81% | 2.57 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 18% | 0.73 |  |  |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +1 | 99% | 3.87 |  | evasive +5 | stage.town -7<br>treads -5 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +1 | 38% | 1.48 |  |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +1 | 69% | 1.71 |  | stage.factory +6 | stage.town -7 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +1 | 38% | 1.6 |  |  | stage.town -5 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +1 | 64% | 2.04 | device.spring | stage.factory +7<br>armor +6 | stage.open -5 |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 16% | 0.57 |  | stage.factory +7 |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +1 | 16% | 0.46 | device.mine |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +1 | 98% | 10.18 |  | evasive +8<br>stage.open +5 | melee -9<br>stage.town -8 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | +1 | 16% | 1.63 |  |  |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +1 | 16% | 0.87 | legs.booster | stage.factory +6 |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | 0 | 99% | 6.14 | sub.wire |  | stage.town -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | 0 | 69% | 11.04 |  | stage.factory +6 | melee -5 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 18% | 1.28 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | 0 | 98% | 4.49 | sub.net | frame.S +5 |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | 0 | 16% | 0.16 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 94% | 0.98 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 38% | 6.07 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 25% | 0.25 |  |  |  |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | 0 | 25% | 1.27 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | 0 | 69% | 5.74 |  | stage.factory +6 | stage.desk -6 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 18% | 1.2 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | 0 | 98% | 4.53 | sub.net |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 66% | 2.28 | device.spring | stage.factory +6<br>frame.S +5 | melee -6<br>stage.desk -5 |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 16% | 0.17 |  |  |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 15% | 1.18 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 38% | 1.53 |  |  | stage.town -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 25% | 1.18 |  |  |  |
| far>focus | 敵が射程外 | 集中射撃 | 0 | 100% | 3.2 |  | stage.factory +5 | stage.blocks -6 |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 45% | 1.43 |  | stage.factory +5 |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 38% | 1.5 |  |  |  |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | 0 | 24% | 0.59 |  |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 16% | 0.49 |  |  |  |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | 0 | 83% | 4.2 |  | stage.corridor +8<br>stage.factory +7 | stage.town -9<br>stage.blocks -6 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 37% | 0.62 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | 0 | 60% | 1.44 | main.hammer device.spring | melee +8<br>stage.town +5 | stage.desk -6 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | 0 | 71% | 1.25 | main.hammer | stage.factory +7<br>stage.blocks +5 | stage.open -7 |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 2% | 0.04 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 2% | 0.03 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | 0 | 64% | 5.48 |  | evasive +11<br>stage.corridor +7 | melee -9<br>frame.S -6 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 51% | 3.86 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 66% | 2.55 | device.spring | stage.factory +5<br>stage.open +5 | stage.desk -7 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | 0 | 67% | 2.2 | legs.booster |  | melee -7 |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | 0 | 25% | 1.04 | legs.booster |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | -1 | 25% | 1.23 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -1 | 98% | 4.42 | sub.net |  |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 16% | 0.17 |  |  |  |
| far>approach | 敵が射程外 | 接近する | -1 | 100% | 6.4 |  |  | frame.S -5 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 69% | 2.55 |  | frame.L +8<br>treads +8 | frame.S -9<br>stage.desk -6 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -1 | 99% | 6 | sub.wire |  | frame.S -7<br>stage.open -6 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -1 | 69% | 3.96 |  |  | stage.blocks -5 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 25% | 0.25 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 54% | 5.74 |  |  | treads -5<br>stage.town -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 79% | 6.29 |  | stage.blocks +5 |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | -1 | 25% | 1.23 |  | stage.blocks +5 |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -1 | 99% | 5.94 | sub.wire |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -1 | 69% | 3.13 |  |  | stage.town -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -1 | 69% | 2.47 |  | evasive +9<br>frame.M +7 | frame.S -11<br>stage.town -7 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 69% | 1.93 |  |  | frame.S -5 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -1 | 99% | 5.79 |  | evasive +9<br>stage.factory +8 | stage.town -6<br>stage.desk -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -1 | 97% | 4.67 | main.hammer sub.net | stage.desk +5 | evasive -9 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | -1 | 10% | 0.13 | main.hammer |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 38% | 5.97 |  |  |  |
| wall>guard | 自分が壁際 | 盾を構える | -1 | 96% | 9.69 |  | evasive +11<br>stage.open +8 | melee -7<br>stage.town -6 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -1 | 82% | 7.06 |  | evasive +7 | stage.town -6 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -1 | 25% | 1.6 |  |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -1 | 98% | 5.41 | sub.net |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -2 | 38% | 5.76 |  |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 54% | 5.47 |  |  | treads -5<br>melee -5 |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 38% | 5.73 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 38% | 3.49 |  |  |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -2 | 38% | 5.96 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -2 | 38% | 3.84 |  |  |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 43% | 0.83 |  |  |  |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net |  | stage.blocks -5 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -2 | 43% | 2.59 | main.hammer | frame.S +5 | evasive -7 |
| emelee>guard | 敵が近接武器 | 盾を構える | -2 | 25% | 2.93 |  |  | melee -7<br>treads -6 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -2 | 99% | 6.31 | sub.wire |  |  |
| far>hold | 敵が射程外 | その場に留まる | -3 | 100% | 1.66 |  | stage.factory +8 | frame.S -8 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -3 | 79% | 6.37 |  | stage.factory +6<br>evasive +5 | melee -7<br>treads -6 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -3 | 38% | 3.82 |  |  |  |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -3 | 54% | 5.37 |  | stage.factory +5 | melee -7<br>treads -5 |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -3 | 25% | 1.28 |  |  | melee -9 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -3 | 99% | 6.06 | sub.wire |  | frame.S -7 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -3 | 100% | 2.69 |  | stage.factory +8 | stage.blocks -6<br>frame.S -5 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -3 | 51% | 0.93 |  |  | treads -6<br>melee -6 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -3 | 82% | 2.38 |  | evasive +8 | melee -6<br>treads -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -3 | 98% | 2.35 |  | evasive +6 | melee -7 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -3 | 21% | 0.21 |  |  | melee -9 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -3 | 83% | 4.93 | sub.wire |  | stage.corridor -6<br>frame.S -6 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | -3 | 99% | 3.29 | sub.wire | stage.factory +5 | frame.S -8 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -3 | 76% | 4.75 |  | frame.L +12<br>treads +12 | frame.S -14<br>stage.town -6 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -3 | 0% | 0 | sub.wire |  | evasive -9 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -3 | 93% | 4.56 |  | stage.corridor +7<br>evasive +5 | stage.town -9<br>melee -6 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -3 | 15% | 0.61 | main.hammer |  | stage.factory -13 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -3 | 94% | 7.17 |  | evasive +5 | frame.S -7 |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  |  | melee -11<br>treads -7 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -4 | 66% | 2.21 | device.spring | stage.factory +11<br>frame.S +6 | melee -10<br>treads -6 |
| wall>approach | 自分が壁際 | 接近する | -4 | 97% | 11.25 |  | evasive +7<br>stage.corridor +5 | melee -12<br>stage.blocks -5 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -4 | 79% | 5.9 |  | stage.factory +6<br>stage.open +6 | melee -9<br>treads -7 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -4 | 66% | 2.2 | device.spring | stage.factory +11<br>evasive +7 | melee -14<br>treads -7 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -4 | 100% | 4.12 |  | evasive +9<br>stage.factory +6 | melee -6<br>frame.S -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -4 | 82% | 0.85 |  | stage.factory +5 | stage.town -8<br>melee -7 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 53% | 0.54 |  |  | frame.S -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -4 | 90% | 1.72 | main.hammer | frame.S +5 | melee -11<br>stage.corridor -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 25% | 1.35 | main.hammer | guard +5 | melee -13<br>treads -9 |
| near>hold | 敵が近い（120以内） | その場に留まる | -5 | 51% | 0.77 |  | evasive +5 | melee -12<br>treads -6 |
| emelee>approach | 敵が近接武器 | 接近する | -5 | 25% | 0.25 |  | evasive +5<br>frame.S +5 | melee -14<br>treads -6 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -5 | 82% | 2.76 |  | evasive +9<br>guard +5 | melee -7<br>treads -6 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -5 | 99% | 6.07 | sub.wire | armor +5<br>frame.L +5 | evasive -7<br>stage.open -6 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -5 | 98% | 3 |  | frame.M +7<br>evasive +5 | frame.S -9<br>treads -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 94% | 0.99 |  | evasive +5 |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 97% | 4.85 |  |  |  |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -5 | 78% | 0.8 |  |  | stage.town -5<br>melee -5 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -5 | 98% | 4.01 |  | evasive +8<br>stage.factory +7 | stage.town -8 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -5 | 46% | 2.6 |  | armor +11<br>melee +10 | frame.S -15<br>stage.blocks -6 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -5 | 84% | 3.42 | main.hammer | frame.S +10<br>stage.town +5 | evasive -12<br>guard -7 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -6 | 98% | 2.75 |  | stage.factory +9<br>evasive +7 | frame.S -9<br>stage.blocks -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 98% | 1.05 |  | evasive +6 | frame.S -5 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -6 | 65% | 0.7 |  | evasive +6 | frame.S -6 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -6 | 50% | 1.96 |  | evasive +11<br>stage.factory +7 | stage.town -7<br>melee -6 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -6 | 24% | 2.15 |  | melee +15<br>armor +14 | frame.S -18<br>stage.desk -7 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -6 | 52% | 4.05 |  | evasive +16<br>frame.M +10 | frame.S -19 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -6 | 96% | 2.88 | main.hammer | frame.S +8 | evasive -11<br>stage.open -9 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -7 | 94% | 0.99 |  | evasive +6<br>stage.factory +6 | stage.town -5<br>melee -5 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -7 | 98% | 1.03 |  | evasive +6<br>frame.M +6 | frame.S -10<br>melee -7 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -7 | 94% | 0.98 |  | evasive +7<br>stage.factory +5 | melee -7<br>frame.S -7 |
| near>approach | 敵が近い（120以内） | 接近する | -7 | 51% | 0.62 |  | evasive +9<br>stage.factory +7 | melee -11<br>stage.town -7 |
| always>keep | 常に | 射程ギリギリを保つ | -7 | 100% | 1.15 |  | armor +7<br>frame.L +7 | frame.S -13 |
| wall>lunge | 自分が壁際 | 踏み込み | -7 | 86% | 2.92 | main.hammer | frame.S +12 | evasive -11<br>frame.M -7 |
| always>hold | 常に | その場に留まる | -8 | 100% | 1.13 |  | stage.factory +8<br>evasive +6 | stage.town -8<br>melee -7 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -8 | 65% | 0.7 |  | evasive +8<br>frame.M +6 | frame.S -9<br>stage.town -6 |
| wall>hold | 自分が壁際 | その場に留まる | -8 | 97% | 1.23 |  | evasive +8<br>stage.open +5 | melee -11<br>stage.town -6 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -8 | 82% | 2.56 |  | evasive +7 | melee -11<br>stage.town -6 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -8 | 100% | 5.6 |  | evasive +8<br>stage.corridor +7 | frame.S -10<br>melee -8 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -8 | 72% | 3.87 |  | evasive +9<br>stage.open +9 | melee -12<br>frame.S -8 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -8 | 18% | 0.69 |  | armor +7<br>frame.L +7 | frame.S -16<br>stage.blocks -5 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -8 | 58% | 2.26 | main.hammer | frame.S +9 | treads -9<br>frame.L -9 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -9 | 98% | 1.06 |  | evasive +9<br>frame.M +6 | frame.S -11 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -9 | 100% | 4.71 |  | evasive +7<br>frame.M +5 | melee -7<br>frame.S -7 |
| always>approach | 常に | 接近する | -9 | 100% | 1.16 |  | evasive +9<br>stage.factory +9 | frame.S -13<br>stage.blocks -9 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -9 | 65% | 0.68 |  | frame.M +8<br>evasive +7 | frame.S -14<br>melee -5 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -9 | 86% | 3.86 | main.hammer | frame.S +8<br>stage.corridor +7 | evasive -8<br>stage.desk -6 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -10 | 64% | 2.05 | device.spring | stage.factory +10<br>evasive +5 | frame.S -6<br>melee -5 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -10 | 17% | 0.79 |  | stage.factory +16<br>evasive +9 | frame.S -9<br>stage.blocks -8 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -10 | 67% | 2.01 | main.hammer | frame.S +13<br>stage.desk +5 | evasive -19<br>melee -7 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -10 | 50% | 2.07 | main.hammer | frame.S +10<br>stage.corridor +5 | melee -7<br>stage.town -5 |
| always>lunge | 常に | 踏み込み | -11 | 100% | 6.4 | main.hammer | frame.S +19 | evasive -17<br>treads -11 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -11 | 99% | 5.14 | main.hammer sub.wire | frame.S +12<br>armor +8 | evasive -28<br>guard -10 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -12 | 1% | 0.04 |  | evasive +11<br>frame.M +6 | frame.S -10<br>melee -7 |
| far>lunge | 敵が射程外 | 踏み込み | -12 | 100% | 6.38 | main.hammer | frame.S +19<br>stage.blocks +5 | evasive -16<br>treads -10 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -13 | 0% | 0 |  | evasive +11<br>frame.M +6 | frame.S -11<br>melee -7 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -13 | 0% | 0 |  | evasive +11<br>frame.M +6 | frame.S -11<br>melee -7 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -13 | 1% | 0.02 |  | evasive +11<br>frame.M +6 | frame.S -11<br>melee -7 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -14 | 99% | 4.88 | main.hammer | frame.S +16<br>stage.town +6 | evasive -11<br>stage.open -8 |
