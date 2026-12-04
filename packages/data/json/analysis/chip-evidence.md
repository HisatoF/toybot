# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.39.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +43 | 100% | 4.28 | sub.shime | stage.open +10<br>guard +7 | evasive -19<br>frame.S -13 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +38 | 93% | 2.83 | sub.shime | guard +6<br>armor +5 | evasive -16<br>frame.S -12 |
| always>finish | 常に | 締めの一発 | +36 | 100% | 6 | sub.shime | frame.M +5<br>guard +5 | melee -11<br>evasive -11 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +23 | 100% | 8.24 | legs.booster | frame.L +27<br>treads +27 | guard -9<br>frame.M -9 |
| always>dodge | 常に | 回避ダッシュ | +22 | 100% | 12.4 | legs.booster | armor +27<br>frame.L +26 | guard -9<br>frame.S -7 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +21 | 99% | 3.61 | sub.wire device.mine | guard +8<br>stage.open +8 | armor -9<br>treads -6 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +21 | 55% | 7.1 |  | evasive +31<br>stage.factory +9 | melee -20<br>stage.town -12 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +20 | 99% | 3.63 | sub.shime | stage.factory +10 | treads -7<br>frame.L -7 |
| always>place | 常に | 設置物を置く | +20 | 100% | 4.22 | device.mine | melee +34<br>armor +19 | frame.S -14<br>ranged -11 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +20 | 100% | 3.81 | device.mine | melee +22<br>armor +14 | stage.town -11<br>frame.S -9 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +19 | 81% | 3.01 | sub.shime | stage.factory +20<br>melee +9 | treads -11<br>frame.L -11 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +18 | 100% | 5.97 |  | frame.L +27<br>treads +27 | guard -9<br>frame.M -9 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +18 | 72% | 3.19 | sub.shime | frame.L +9<br>stage.open +9 | frame.S -7<br>melee -5 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +18 | 54% | 4.6 | legs.booster | frame.L +35<br>treads +35 | frame.S -10<br>frame.M -9 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +17 | 97% | 3.4 | sub.net device.mine | melee +20<br>stage.corridor +9 | stage.desk -8<br>ranged -7 |
| far>finish | 敵が射程外 | 締めの一発 | +16 | 76% | 2.32 | sub.shime | stage.open +7<br>ranged +5 | melee -16<br>stage.factory -10 |
| wall>finish | 自分が壁際 | 締めの一発 | +14 | 89% | 3.27 | sub.shime | stage.factory +14<br>melee +10 | evasive -11<br>stage.desk -8 |
| emelee>place | 敵が近接武器 | 設置物を置く | +14 | 25% | 1.25 | device.mine | melee +41<br>armor +20 | ranged -14<br>frame.S -14 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +14 | 98% | 3.14 | device.mine | melee +12<br>frame.L +11 | device -6 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +14 | 99% | 5.97 | legs.booster | armor +18<br>frame.L +17 | stage.factory -6<br>frame.M -6 |
| always>retreat | 常に | 距離をとる | +13 | 100% | 1.11 |  | stage.corridor +9<br>stage.factory +7 | stage.desk -9<br>stage.blocks -9 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +13 | 55% | 2.72 |  | frame.L +21<br>treads +21 | frame.S -7<br>guard -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +13 | 76% | 3.59 |  | frame.L +19<br>treads +19 | frame.S -7<br>guard -5 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +13 | 99% | 4.51 |  | frame.L +18<br>treads +18 | evasive -11<br>frame.M -8 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +13 | 52% | 2.46 | sub.shime | evasive +14<br>guard +5 | stage.desk -5<br>melee -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +13 | 76% | 8.95 |  | evasive +34<br>ranged +7 | melee -20<br>armor -9 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +12 | 82% | 2.57 | device.mine | melee +17<br>frame.L +7 | ranged -6<br>device -5 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +12 | 76% | 2.71 | device.mine | melee +17<br>frame.L +16 | frame.S -11<br>ranged -6 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +12 | 98% | 6.89 | legs.booster | armor +18<br>frame.L +16 | frame.S -5 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +12 | 76% | 6.06 | legs.booster | frame.L +14<br>treads +14 | frame.S -7 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +12 | 99% | 5.48 | sub.net legs.booster | melee +16<br>stage.open +10 | stage.town -6<br>ranged -5 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +11 | 76% | 7.91 |  | frame.L +14<br>treads +14 | frame.M -5 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +11 | 100% | 5.94 |  | frame.L +6<br>treads +6 | stage.desk -7<br>stage.town -5 |
| always>strafe | 常に | 横に回り込む | +11 | 100% | 1.13 |  | frame.L +14<br>treads +14 | melee -10<br>stage.blocks -9 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +11 | 100% | 3.27 |  | frame.L +12<br>treads +12 | frame.M -8<br>guard -5 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +11 | 96% | 3.5 |  | frame.L +23<br>treads +23 | guard -8<br>stage.town -7 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +11 | 95% | 3.57 | sub.net | frame.S +11<br>melee +6 | stage.town -9<br>evasive -8 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +11 | 99% | 2.61 | sub.shime | stage.factory +7 | treads -5<br>frame.L -5 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +11 | 53% | 1.36 | sub.shime | stage.town +6<br>evasive +5 | treads -6<br>frame.L -6 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +11 | 99% | 7.77 | legs.booster | armor +7<br>frame.L +6 |  |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +11 | 66% | 3.85 | legs.booster | armor +13<br>frame.L +11 | stage.factory -7 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +10 | 98% | 3.23 |  | frame.L +10<br>treads +10 | stage.town -6<br>evasive -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +10 | 98% | 3.16 | device.mine | melee +10<br>evasive +8 | stage.corridor -8<br>frame.S -6 |
| wall>place | 自分が壁際 | 設置物を置く | +10 | 98% | 3.1 | device.mine | melee +20<br>frame.L +13 | frame.S -8<br>ranged -7 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +10 | 95% | 5.84 | legs.booster | armor +7<br>stage.open +7 | stage.desk -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +9 | 100% | 4.22 |  | frame.L +17<br>treads +17 | stage.town -11<br>frame.S -5 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +9 | 98% | 3.72 |  | frame.L +13<br>treads +13 | evasive -7<br>stage.corridor -6 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +9 | 81% | 2.71 |  | stage.corridor +7<br>stage.factory +6 | stage.town -6 |
| near>place | 敵が近い（120以内） | 設置物を置く | +9 | 39% | 1.44 | device.mine | melee +23<br>armor +9 | frame.S -9<br>ranged -8 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +9 | 55% | 2.03 | device.mine | melee +18<br>frame.L +14 | frame.S -9<br>ranged -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +8 | 55% | 7.07 |  | evasive +12<br>frame.L +9 |  |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +8 | 65% | 1.92 |  | stage.factory +9<br>frame.L +7 | stage.desk -6<br>stage.corridor -5 |
| far>place | 敵が射程外 | 設置物を置く | +8 | 100% | 2.68 | device.mine | melee +10<br>evasive +9 | stage.factory -8<br>frame.S -6 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +8 | 83% | 4.43 | legs.booster | armor +11<br>melee +10 | stage.blocks -6 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +7 | 45% | 7.35 |  | evasive +12<br>frame.L +8 | stage.open -9<br>melee -7 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +7 | 25% | 1.54 |  | melee +21<br>armor +15 | ranged -7<br>frame.S -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +7 | 40% | 1.67 | sub.shime | melee +14<br>stage.factory +5 | stage.desk -7<br>evasive -7 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +6 | 64% | 7.51 |  | evasive +10<br>stage.desk +8 | stage.open -8<br>frame.S -8 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +6 | 94% | 2.68 |  | stage.open +11<br>frame.L +8 | stage.corridor -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +6 | 25% | 1.45 | sub.shime | melee +19<br>armor +5 | stage.desk -6<br>ranged -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 62% | 1.67 | device.mine | frame.L +9<br>treads +9 |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +6 | 72% | 1.76 | device.mine | stage.blocks +8<br>evasive +7 | stage.open -6<br>stage.corridor -6 |
| always>guard | 常に | 盾を構える | +6 | 100% | 18.95 |  | evasive +18<br>ranged +5 | melee -16<br>treads -10 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +6 | 100% | 10.74 |  | evasive +13<br>stage.open +9 | melee -15<br>treads -8 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +6 | 25% | 2.72 | legs.booster | melee +18<br>armor +11 | ranged -6<br>frame.S -6 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +6 | 50% | 3.19 | legs.booster | melee +16<br>armor +12 | evasive -6<br>ranged -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +6 | 65% | 2.15 | device.spring legs.booster | melee +7<br>stage.desk +5 | stage.town -7 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +5 | 82% | 4.03 |  | stage.factory +8<br>stage.corridor +7 | stage.blocks -7<br>stage.desk -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +5 | 98% | 1.07 |  | evasive +12<br>frame.L +7 | stage.town -5<br>stage.desk -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +5 | 100% | 5.81 |  | stage.open +10<br>frame.L +9 | stage.town -11<br>stage.blocks -5 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +5 | 97% | 4.91 | sub.net | frame.S +9 | stage.blocks -5<br>frame.M -5 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +5 | 98% | 2.43 |  | frame.L +13<br>treads +13 | melee -9<br>stage.town -5 |
| always>hide | 常に | 障害物に隠れる | +5 | 83% | 0.87 |  | stage.desk +12<br>evasive +11 | melee -19<br>treads -8 |
| always>sub | 常に | サブ武器を撃つ | +5 | 99% | 10.08 |  | armor +7<br>stage.factory +7 | stage.desk -10<br>stage.blocks -5 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +5 | 46% | 2.6 | main.hammer | guard +5<br>melee +5 | evasive -20<br>treads -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 40% | 1.77 |  | melee +15<br>armor +9 | stage.town -6<br>frame.S -6 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +5 | 99% | 3.89 | sub.wire |  | evasive -18 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +5 | 59% | 1.83 | sub.shime | stage.factory +14 | stage.town -5<br>stage.open -5 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +5 | 17% | 0.72 | sub.shime | stage.factory +23 | treads -5<br>stage.town -5 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +5 | 21% | 0.78 | device.mine | evasive +18<br>frame.M +5 | frame.S -6<br>treads -5 |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +5 | 23% | 0.65 | device.mine | melee +15<br>frame.L +10 | frame.S -6<br>ranged -5 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +5 | 99% | 5.92 | sub.wire legs.booster | stage.open +6<br>frame.L +5 | evasive -12<br>stage.corridor -7 |
| far>retreat | 敵が射程外 | 距離をとる | +4 | 100% | 1.81 |  | stage.corridor +7<br>evasive +5 | treads -12<br>frame.L -12 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +4 | 55% | 7.4 |  | evasive +12<br>stage.blocks +5 | melee -8 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +4 | 97% | 4.83 | sub.net | frame.S +5 | stage.open -6<br>evasive -6 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +4 | 98% | 3.6 |  | stage.corridor +5 | stage.blocks -8 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +4 | 97% | 2.73 | sub.net | frame.S +8 |  |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +4 | 99% | 6.89 |  | evasive +10<br>armor +6 | frame.S -8 |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +4 | 17% | 0.6 | sub.shime | melee +7<br>stage.open +5 |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +4 | 40% | 1.41 | device.mine |  |  |
| far>guard | 敵が射程外 | 盾を構える | +4 | 100% | 7.89 |  | stage.factory +9<br>evasive +8 | stage.blocks -6 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +4 | 20% | 1.84 |  | evasive +15 |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | +4 | 100% | 6.32 | legs.booster | frame.S +9<br>stage.open +8 | melee -15<br>stage.blocks -10 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +4 | 41% | 3.95 | legs.booster | frame.S +8 |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +3 | 98% | 1.03 |  | stage.open +5 | stage.town -7 |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  | melee +9 | stage.desk -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 48% | 1.2 |  | melee +9<br>armor +7 |  |
| wall>retreat | 自分が壁際 | 距離をとる | +3 | 98% | 2.08 |  | melee +6<br>frame.L +5 |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +3 | 82% | 2.77 |  | evasive +8<br>frame.S +6 |  |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +3 | 76% | 6.98 |  | stage.corridor +11<br>stage.factory +7 | stage.town -7<br>stage.desk -7 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +3 | 62% | 2.15 | device.spring | melee +6<br>stage.factory +6 |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +3 | 83% | 4.82 |  | stage.desk +8<br>stage.corridor +5 | stage.town -9<br>frame.S -6 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 34% | 6.25 |  | stage.desk +6 | melee -6<br>stage.open -5 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +3 | 83% | 6.23 |  | stage.corridor +8 | melee -12<br>treads -5 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +3 | 76% | 3.17 |  | stage.open +8<br>stage.factory +6 | stage.desk -7<br>stage.town -5 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +3 | 95% | 2.56 | device.mine | melee +8<br>frame.L +7 |  |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +3 | 41% | 3.42 | legs.booster | frame.S +7 |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +3 | 21% | 1.51 | legs.booster | evasive +13 |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +2 | 72% | 4.91 |  | stage.factory +7<br>frame.L +5 | frame.S -6 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 41% | 5.53 |  |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 62% | 2.13 | device.spring | stage.factory +11<br>melee +8 | stage.desk -6<br>frame.S -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +2 | 41% | 5.02 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +2 | 98% | 3.59 |  | evasive +9<br>stage.open +9 |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +2 | 65% | 1.89 |  | stage.open +5 | treads -5<br>melee -5 |
| wall>focus | 自分が壁際 | 集中射撃 | +2 | 96% | 3.25 |  | evasive +8<br>stage.factory +7 | melee -8<br>treads -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +2 | 55% | 2.4 |  |  | melee -5 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 60% | 1.53 | device.spring | melee +5<br>stage.town +5 | stage.desk -6 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +2 | 95% | 5.33 |  | armor +10<br>frame.L +7 | stage.town -6<br>frame.S -6 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +2 | 21% | 1.1 | main.hammer | evasive +9<br>guard +5 | melee -8 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +2 | 72% | 1.84 |  | stage.factory +5 | stage.town -6 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 20% | 0.9 |  | evasive +8 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +2 | 40% | 1.76 |  |  | stage.town -6 |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | +2 | 24% | 0.81 |  | melee +5 |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +2 | 40% | 1.46 | device.mine | frame.S +5 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +2 | 9% | 0.28 | device.mine | frame.L +8<br>treads +8 |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +2 | 72% | 5.35 |  | stage.factory +12<br>evasive +6 | stage.town -8<br>frame.S -5 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +2 | 41% | 7.74 |  |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +2 | 98% | 5.92 |  | stage.open +7<br>evasive +5 | melee -14<br>treads -9 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +2 | 16% | 0.93 | legs.booster | stage.factory +9 |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +1 | 21% | 1.51 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 65% | 0.7 |  | stage.blocks +5 |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 21% | 1.66 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | +1 | 25% | 1.3 |  | stage.blocks +5 |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +1 | 94% | 0.98 |  | evasive +11<br>stage.open +5 | melee -9<br>stage.corridor -6 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +1 | 65% | 0.72 |  | evasive +10<br>stage.blocks +5 |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 41% | 6.81 |  |  |  |
| wall>strafe | 自分が壁際 | 横に回り込む | +1 | 98% | 8 |  |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +1 | 21% | 1.5 |  | evasive +5 |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +1 | 34% | 6.94 |  | stage.blocks +5 |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +1 | 72% | 2.66 |  | evasive +8<br>frame.M +7 | frame.S -12<br>stage.town -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 81% | 3.86 | sub.net | frame.S +6<br>stage.corridor +5 |  |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +1 | 82% | 3.61 |  | stage.town +6<br>stage.desk +5 | melee -5 |
| always>focus | 常に | 集中射撃 | +1 | 100% | 5.73 |  | stage.town +5 | stage.desk -5 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 94% | 2.66 |  |  | stage.town -5 |
| far>focus | 敵が射程外 | 集中射撃 | +1 | 100% | 3.44 |  |  | stage.blocks -5 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +1 | 81% | 2.61 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 20% | 0.85 |  |  |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +1 | 99% | 3.93 |  | stage.open +5 | stage.town -6<br>melee -6 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +1 | 98% | 3 |  | evasive +5 | melee -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | +1 | 81% | 4.16 |  | stage.corridor +9<br>stage.factory +6 | stage.town -11<br>guard -5 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +1 | 58% | 1.39 | main.hammer device.spring | melee +9<br>armor +5 | stage.desk -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +1 | 69% | 1.27 | main.hammer | stage.factory +10 | stage.open -7<br>treads -6 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +1 | 40% | 1.61 |  |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +1 | 60% | 1.83 | device.spring | melee +8<br>armor +5 |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 17% | 0.6 |  | stage.factory +7 |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +1 | 57% | 1.68 | sub.shime device.spring | melee +6 |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +1 | 16% | 0.49 | device.mine |  |  |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | +1 | 17% | 1.76 |  |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | 0 | 99% | 6.3 | sub.wire |  | stage.town -6<br>frame.S -5 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 21% | 1.5 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | 0 | 97% | 4.43 | sub.net | frame.S +7 |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | 0 | 17% | 0.17 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 94% | 0.98 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 41% | 6.67 |  |  |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | 0 | 17% | 0.18 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 25% | 0.25 |  | frame.L +5<br>treads +5 |  |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | 0 | 25% | 1.3 |  |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | 0 | 17% | 0.18 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 21% | 1.4 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | 0 | 97% | 4.51 | sub.net |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 17% | 0.18 |  |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 81% | 13.19 |  |  |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 17% | 1.38 |  |  |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | 0 | 20% | 1.18 |  |  |  |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | 0 | 17% | 0.17 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 25% | 1.26 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 40% | 1.34 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 40% | 1.66 |  |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 17% | 0.52 |  |  |  |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | 0 | 99% | 6.05 |  | evasive +9<br>stage.factory +6 | stage.town -6<br>stage.blocks -6 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 36% | 0.63 | main.hammer |  | treads -7<br>frame.L -7 |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 2% | 0.05 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 2% | 0.03 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | 0 | 98% | 10.59 |  | evasive +8 | melee -10<br>treads -8 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | 0 | 65% | 5.5 |  | evasive +11<br>stage.corridor +6 | melee -10<br>treads -5 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 48% | 3.58 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | 0 | 68% | 2.38 | legs.booster |  | melee -8<br>stage.blocks -6 |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | 0 | 25% | 1.02 | legs.booster |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -1 | 97% | 4.42 | sub.net | frame.S +5 |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 17% | 0.18 |  |  | stage.factory -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | -1 | 72% | 12.32 |  | stage.factory +7 | melee -5 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 72% | 2.8 |  | armor +6<br>frame.L +6 | frame.S -9<br>stage.desk -7 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -1 | 99% | 6.15 | sub.wire |  | frame.S -10<br>stage.open -7 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 48% | 0.99 |  |  |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -1 | 72% | 4.36 |  |  | stage.blocks -5 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 25% | 0.25 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -1 | 72% | 6.5 |  | stage.factory +5 | stage.desk -6 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 55% | 6.11 |  |  | treads -6<br>frame.L -6 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -1 | 99% | 6.1 | sub.wire |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | -1 | 62% | 2.1 | device.spring | stage.factory +6 | stage.town -5<br>melee -5 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -1 | 69% | 3.26 |  |  | frame.S -6 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -1 | 52% | 1.81 | device.spring | stage.factory +9 | stage.blocks -8 |
| eguard>focus | 敵がシールド中 | 集中射撃 | -1 | 40% | 1.68 |  |  | stage.town -6 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | -1 | 24% | 0.62 |  | stage.open +5 |  |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -1 | 97% | 4.81 | main.hammer sub.net | stage.factory +5 | evasive -9<br>stage.blocks -6 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | -1 | 10% | 0.13 | main.hammer |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 41% | 6.81 |  |  | frame.S -5 |
| wall>guard | 自分が壁際 | 盾を構える | -1 | 96% | 9.63 |  | evasive +11<br>stage.open +7 | melee -9<br>frame.S -6 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -1 | 82% | 7.09 |  | evasive +7 | stage.town -8<br>melee -5 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -1 | 25% | 1.65 |  |  | treads -5<br>frame.L -5 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -1 | 63% | 2.33 | device.spring | stage.open +6 | stage.desk -5 |
| eguard>hold | 敵がシールド中 | その場に留まる | -2 | 41% | 6.32 |  |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 55% | 5.82 |  |  | melee -6<br>treads -5 |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | -2 | 25% | 1.25 |  |  | treads -5<br>melee -5 |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 41% | 6.29 |  |  |  |
| far>approach | 敵が射程外 | 接近する | -2 | 100% | 7.09 |  |  | frame.S -6 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 41% | 3.87 |  |  |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -2 | 41% | 6.55 |  |  |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -2 | 76% | 6.48 |  | stage.blocks +6 | stage.desk -5<br>melee -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -2 | 41% | 4.27 |  |  | frame.S -6 |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | -2 | 25% | 1.25 |  | stage.blocks +6 | melee -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -2 | 98% | 2.33 |  | evasive +6 | melee -9<br>treads -6 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 40% | 0.75 |  |  |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -2 | 72% | 2.09 |  |  | frame.S -6 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -2 | 72% | 4.93 |  | evasive +11<br>armor +7 | frame.S -13<br>stage.town -6 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -2 | 46% | 2.92 | main.hammer | frame.S +6 | evasive -6 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -2 | 16% | 0.65 | main.hammer |  | stage.factory -12 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -2 | 97% | 5.5 | sub.net | stage.corridor +5 | frame.S -5 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -2 | 99% | 6.55 | sub.wire |  | frame.S -5 |
| far>hold | 敵が射程外 | その場に留まる | -3 | 100% | 1.69 |  | stage.factory +6 | frame.S -11<br>stage.town -5 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -3 | 76% | 6.6 |  | evasive +6<br>stage.factory +5 | melee -9<br>treads -7 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -3 | 41% | 4.25 |  |  | frame.S -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -3 | 55% | 5.73 |  | stage.factory +5 | melee -8 |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -3 | 25% | 1.31 |  |  | melee -10<br>treads -7 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -3 | 98% | 3.06 |  | frame.M +6 | frame.S -8<br>treads -7 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -3 | 48% | 0.83 |  |  | treads -7<br>melee -7 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -3 | 82% | 2.36 |  | evasive +8<br>stage.factory +5 | treads -7<br>melee -7 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 4.1 |  | evasive +8<br>stage.factory +5 | melee -9<br>frame.S -5 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -3 | 83% | 4.99 | sub.wire |  | frame.S -8<br>stage.corridor -7 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | -3 | 99% | 3.31 | sub.wire | stage.factory +6 | frame.S -12<br>stage.corridor -5 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -3 | 24% | 2.31 |  | armor +15<br>melee +14 | frame.S -17<br>stage.desk -7 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -3 | 0% | 0 | sub.net | stage.desk +5 | stage.blocks -6 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -3 | 0% | 0 | sub.wire |  | evasive -9 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -3 | 93% | 4.7 |  | evasive +5<br>stage.factory +5 | stage.town -8<br>melee -7 |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 3.08 |  | stage.open +5 | melee -8<br>treads -7 |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  |  | melee -13<br>treads -9 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -4 | 76% | 6.07 |  | stage.factory +6<br>frame.S +5 | melee -11<br>treads -8 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -4 | 62% | 2.01 | device.spring | stage.factory +10<br>evasive +8 | melee -17<br>treads -7 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -4 | 99% | 6.19 | sub.wire | stage.desk +5 | frame.S -9 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -4 | 100% | 2.85 |  | stage.factory +6 | stage.blocks -7<br>frame.S -7 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -4 | 21% | 0.21 |  |  | melee -11<br>treads -5 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -4 | 98% | 4.15 |  | evasive +7<br>stage.factory +6 | stage.town -7<br>melee -7 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -4 | 41% | 2.48 |  | armor +9<br>melee +9 | frame.S -13<br>stage.blocks -6 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -4 | 52% | 4.22 |  | evasive +14<br>frame.M +9 | frame.S -18 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -4 | 90% | 1.7 | main.hammer | frame.S +5 | melee -13<br>stage.corridor -7 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -4 | 93% | 7.51 |  | evasive +5 | frame.S -6<br>stage.open -5 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -5 | 62% | 2 | device.spring | stage.factory +11<br>frame.S +5 | melee -11<br>stage.blocks -6 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -5 | 98% | 2.78 |  | evasive +7<br>stage.factory +7 | frame.S -9<br>treads -5 |
| emelee>approach | 敵が近接武器 | 接近する | -5 | 25% | 0.25 |  | evasive +5<br>frame.S +5 | melee -16<br>treads -8 |
| wall>approach | 自分が壁際 | 接近する | -5 | 98% | 11.16 |  | evasive +8<br>ranged +5 | melee -14<br>treads -7 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -5 | 82% | 2.82 |  | evasive +8<br>guard +5 | melee -10<br>treads -8 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -5 | 98% | 1.06 |  | evasive +5 | melee -5<br>frame.S -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 94% | 0.99 |  | evasive +5 | melee -6 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -5 | 65% | 0.72 |  | evasive +5 | frame.S -6 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 98% | 5.28 |  | stage.factory +5 | melee -6<br>treads -5 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -5 | 82% | 0.85 |  | evasive +5 | stage.town -7<br>melee -7 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -5 | 78% | 0.8 |  |  | melee -6 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -5 | 53% | 0.55 |  |  | frame.S -7 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -5 | 51% | 2.09 |  | evasive +10<br>stage.corridor +6 | melee -9<br>stage.town -6 |
| always>hold | 常に | その場に留まる | -6 | 100% | 1.15 |  | stage.factory +8<br>evasive +5 | melee -11<br>stage.town -8 |
| near>hold | 敵が近い（120以内） | その場に留まる | -6 | 48% | 0.74 |  | evasive +6<br>ranged +5 | melee -15<br>treads -6 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -6 | 99% | 6.21 | sub.wire | armor +6<br>frame.L +6 | frame.S -8<br>stage.open -7 |
| always>keep | 常に | 射程ギリギリを保つ | -6 | 100% | 1.17 |  | armor +5 | frame.S -11<br>stage.open -5 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -6 | 74% | 4.29 |  | evasive +8<br>stage.open +8 | melee -17<br>stage.desk -6 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -6 | 17% | 0.73 |  | armor +6<br>frame.L +6 | frame.S -15<br>stage.blocks -5 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -6 | 97% | 2.95 | main.hammer | frame.S +9 | evasive -11<br>stage.open -9 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -7 | 94% | 1 |  | evasive +5<br>stage.factory +5 | melee -7<br>treads -5 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -7 | 65% | 0.72 |  | evasive +7<br>frame.M +5 | stage.town -7<br>melee -7 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -7 | 98% | 1.04 |  | evasive +5<br>frame.M +5 | melee -11<br>frame.S -9 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -7 | 94% | 0.98 |  | evasive +7<br>stage.factory +5 | melee -9<br>stage.town -6 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -7 | 25% | 1.36 | main.hammer | frame.S +7<br>ranged +7 | melee -20<br>treads -10 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -7 | 85% | 3.58 | main.hammer | frame.S +10<br>stage.town +7 | evasive -10<br>stage.open -8 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -8 | 98% | 1.07 |  | evasive +8<br>frame.M +5 | frame.S -10<br>melee -5 |
| wall>hold | 自分が壁際 | その場に留まる | -8 | 98% | 1.18 |  | evasive +8<br>ranged +5 | melee -15<br>stage.town -7 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -8 | 82% | 2.6 |  | evasive +6<br>ranged +5 | melee -15<br>stage.town -6 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -8 | 65% | 0.69 |  | frame.M +7<br>evasive +6 | frame.S -15<br>melee -8 |
| near>approach | 敵が近い（120以内） | 接近する | -8 | 48% | 0.59 |  | evasive +9<br>stage.factory +8 | melee -14<br>stage.town -7 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -8 | 100% | 5.63 |  | evasive +8<br>frame.M +5 | melee -11<br>frame.S -11 |
| wall>lunge | 自分が壁際 | 踏み込み | -8 | 86% | 3 | main.hammer | frame.S +12<br>armor +5 | evasive -10<br>frame.M -7 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -9 | 100% | 4.69 |  | evasive +7 | melee -10<br>frame.S -7 |
| always>approach | 常に | 接近する | -9 | 100% | 1.18 |  | evasive +9<br>stage.factory +9 | frame.S -14<br>melee -13 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -9 | 59% | 1.82 | device.spring | stage.factory +11 | melee -9<br>stage.blocks -5 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -9 | 59% | 2.38 | main.hammer | frame.S +10 | treads -8<br>melee -8 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -10 | 17% | 0.8 |  | stage.factory +14<br>evasive +8 | melee -10<br>stage.blocks -8 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -10 | 84% | 3.98 | main.hammer | stage.corridor +10<br>frame.S +9 | stage.desk -8<br>evasive -7 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -11 | 2% | 0.05 |  | evasive +10 | melee -11<br>frame.S -8 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -11 | 67% | 2.09 | main.hammer | frame.S +16<br>stage.town +5 | evasive -17<br>melee -9 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -11 | 54% | 2.3 | main.hammer | frame.S +11<br>stage.corridor +5 | melee -9<br>stage.town -6 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -12 | 0% | 0 |  | evasive +10<br>frame.M +5 | melee -11<br>frame.S -9 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -12 | 0% | 0 |  | evasive +10<br>frame.M +5 | melee -11<br>frame.S -9 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -12 | 2% | 0.02 |  | evasive +10<br>frame.M +5 | melee -11<br>frame.S -9 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -12 | 99% | 5.29 | main.hammer sub.wire | frame.S +12<br>armor +11 | evasive -26<br>guard -10 |
| always>lunge | 常に | 踏み込み | -15 | 100% | 6.63 | main.hammer | frame.S +22<br>stage.corridor +6 | evasive -14<br>melee -12 |
| far>lunge | 敵が射程外 | 踏み込み | -15 | 100% | 6.6 | main.hammer | frame.S +22<br>stage.corridor +7 | melee -13<br>evasive -13 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -15 | 99% | 5.07 | main.hammer | frame.S +17<br>stage.town +5 | evasive -10<br>melee -8 |
