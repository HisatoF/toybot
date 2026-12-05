# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.42.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +43 | 99% | 4.45 | sub.shime | stage.open +10<br>frame.L +9 | evasive -22<br>frame.S -9 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +35 | 93% | 2.85 | sub.shime | stage.open +17<br>armor +5 | evasive -13<br>stage.factory -8 |
| always>finish | 常に | 締めの一発 | +34 | 100% | 6 | sub.shime | stage.open +7 | evasive -11<br>stage.desk -6 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +26 | 99% | 3.79 | sub.wire device.mine | guard +7 | armor -8<br>treads -6 |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +24 | 99% | 4.17 | sub.shime | stage.blocks +8 | stage.desk -7<br>evasive -5 |
| always>dodge | 常に | 回避ダッシュ | +24 | 100% | 12.07 | legs.booster | armor +29<br>frame.L +24 | guard -14<br>frame.M -10 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +24 | 99% | 8.1 | legs.booster | armor +31<br>frame.L +26 | guard -15<br>frame.M -11 |
| always>place | 常に | 設置物を置く | +23 | 100% | 4.42 | device.mine | melee +19<br>armor +18 | guard -7<br>stage.factory -6 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +20 | 99% | 3.81 | device.mine | armor +18<br>melee +16 | stage.factory -13<br>guard -10 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +19 | 98% | 3.67 | sub.shime | stage.open +11<br>guard +5 | treads -11<br>frame.L -11 |
| wall>finish | 自分が壁際 | 締めの一発 | +18 | 92% | 3.67 | sub.shime | melee +9<br>stage.factory +7 | treads -8<br>frame.L -8 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +18 | 85% | 3.23 | sub.shime | stage.factory +9<br>melee +7 | treads -7<br>frame.L -7 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +17 | 96% | 3.41 | sub.net device.mine | melee +16<br>device +6 | stage.factory -10<br>evasive -6 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +16 | 78% | 3.39 | sub.shime | stage.open +9<br>device +6 | melee -8 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +16 | 83% | 5.87 | legs.booster | frame.L +22<br>treads +22 | stage.factory -9<br>guard -7 |
| far>finish | 敵が射程外 | 締めの一発 | +15 | 75% | 2.26 | sub.shime | stage.open +15<br>evasive +6 | melee -15<br>stage.factory -12 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +15 | 55% | 6.96 |  | evasive +32<br>stage.open +10 | melee -19<br>stage.town -10 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +15 | 97% | 6.71 | legs.booster | armor +18<br>stage.open +15 | guard -9<br>stage.factory -6 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +15 | 54% | 4.26 | legs.booster | frame.L +36<br>treads +36 | frame.S -11<br>guard -9 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +15 | 99% | 7.71 | legs.booster | armor +16<br>frame.L +12 | stage.factory -9<br>guard -7 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +14 | 100% | 5.97 |  | armor +22<br>frame.L +18 | stage.blocks -16<br>guard -10 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +13 | 99% | 6.11 |  | frame.L +6<br>treads +6 | stage.town -6<br>frame.M -5 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +13 | 98% | 4.6 |  | armor +18<br>frame.L +16 | guard -11<br>frame.M -9 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +13 | 98% | 2.63 | sub.shime | evasive +6 | treads -12<br>frame.L -12 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +13 | 54% | 2.86 | sub.shime | evasive +16<br>stage.open +5 |  |
| wall>place | 自分が壁際 | 設置物を置く | +13 | 95% | 3.09 | device.mine | armor +20<br>frame.L +17 | guard -8<br>stage.factory -6 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +13 | 83% | 2.61 | device.mine | armor +15<br>melee +14 | stage.factory -10<br>stage.corridor -7 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +13 | 97% | 7.35 | legs.booster | armor +10<br>frame.L +7 | stage.factory -6<br>stage.corridor -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +13 | 97% | 5.6 | legs.booster | armor +16<br>frame.L +14 | stage.factory -8<br>guard -7 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +12 | 53% | 1.34 | sub.shime | evasive +8 | treads -11<br>frame.L -11 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +12 | 85% | 4.78 | legs.booster | armor +13<br>melee +10 | guard -8<br>stage.corridor -6 |
| always>retreat | 常に | 距離をとる | +11 | 100% | 1.08 |  | stage.corridor +9<br>evasive +7 | stage.blocks -8<br>stage.desk -7 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +11 | 96% | 3.63 |  | frame.L +13<br>treads +13 | stage.corridor -11<br>guard -7 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +11 | 80% | 3.57 |  | frame.L +23<br>treads +23 | stage.factory -11<br>frame.S -8 |
| emelee>place | 敵が近接武器 | 設置物を置く | +11 | 25% | 1.28 | device.mine | melee +32<br>armor +20 | ranged -11<br>frame.S -11 |
| near>place | 敵が近い（120以内） | 設置物を置く | +11 | 46% | 1.57 | device.mine | melee +21<br>armor +11 | guard -8<br>ranged -7 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +11 | 81% | 2.76 | device.mine | frame.L +18<br>treads +18 | guard -7<br>frame.M -7 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +11 | 96% | 2.99 | device.mine | armor +15<br>frame.L +14 | stage.factory -8<br>frame.S -5 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +11 | 95% | 5.67 | legs.booster | stage.open +14<br>armor +8 | stage.town -9<br>stage.desk -6 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +11 | 58% | 3.4 | legs.booster | melee +17<br>armor +14 | guard -10<br>ranged -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +10 | 94% | 3.45 |  | armor +17<br>frame.L +15 | guard -10<br>frame.M -7 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +10 | 98% | 3.95 |  | armor +8<br>stage.open +8 | stage.factory -7<br>guard -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +10 | 97% | 3.03 | device.mine | frame.L +8<br>treads +8 | stage.corridor -8 |
| late>place | 試合の後半（12秒から） | 設置物を置く | +10 | 98% | 3.07 | device.mine | melee +11<br>armor +9 | stage.corridor -10<br>frame.S -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +10 | 83% | 8.76 |  | evasive +30<br>guard +6 | melee -11<br>device -6 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +10 | 64% | 3.79 | legs.booster | armor +5<br>frame.S +5 | stage.factory -5 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +10 | 98% | 5.39 | sub.net legs.booster | stage.open +10<br>melee +6 | stage.town -6 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +9 | 95% | 3.6 | sub.net | frame.S +8<br>stage.desk +6 | frame.M -6<br>stage.town -5 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +8 | 46% | 7.06 |  | stage.desk +15<br>frame.L +10 | stage.open -10<br>melee -7 |
| always>sub | 常に | サブ武器を撃つ | +8 | 99% | 9.67 |  | evasive +9<br>melee +8 | stage.blocks -8<br>stage.town -5 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +8 | 96% | 3.22 |  | frame.L +12<br>treads +12 | stage.blocks -6<br>evasive -5 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +7 | 83% | 7.6 |  | frame.L +12<br>treads +12 | stage.desk -11 |
| always>strafe | 常に | 横に回り込む | +7 | 100% | 1.12 |  | frame.L +16<br>treads +16 | stage.town -8<br>frame.S -8 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +7 | 63% | 1.96 |  | frame.L +5<br>treads +5 | stage.blocks -5<br>melee -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.54 | sub.shime | melee +21<br>armor +5 | ranged -7<br>frame.S -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +7 | 48% | 1.86 | sub.shime | melee +18<br>stage.factory +5 | evasive -7<br>ranged -6 |
| far>place | 敵が射程外 | 設置物を置く | +7 | 100% | 2.62 | device.mine | armor +11<br>frame.L +10 | stage.factory -10 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +7 | 54% | 2.12 | device.mine | frame.L +18<br>treads +18 | frame.S -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +7 | 25% | 2.85 | legs.booster | melee +21<br>armor +16 | ranged -7<br>guard -7 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +7 | 98% | 5.92 | sub.wire legs.booster | stage.open +9<br>frame.S +6 | stage.town -7 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +6 | 55% | 6.69 |  | frame.L +11<br>treads +11 | melee -6<br>guard -5 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +6 | 99% | 4.33 |  | frame.L +19<br>treads +19 | stage.town -8<br>frame.S -6 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +6 | 70% | 7.56 |  | stage.desk +12<br>frame.L +8 | stage.open -8<br>melee -6 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +6 | 43% | 2.39 | main.hammer | guard +7<br>stage.town +5 | evasive -16<br>treads -6 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +6 | 95% | 2.56 |  | stage.open +7<br>frame.L +6 |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 1.54 |  | armor +17<br>melee +17 | stage.blocks -6<br>ranged -6 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +6 | 55% | 2.8 |  | frame.L +14<br>treads +14 | stage.town -6<br>frame.S -6 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +6 | 57% | 1.82 | sub.shime | stage.factory +10 | stage.open -6<br>melee -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 65% | 1.74 | device.mine | frame.L +10<br>treads +10 | stage.open -7 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +5 | 97% | 2.49 |  | frame.L +15<br>treads +15 | frame.S -8<br>stage.blocks -7 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +5 | 81% | 2.91 |  | evasive +5 |  |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +5 | 92% | 3.26 | sub.shime |  |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +5 | 71% | 1.68 | device.mine | stage.blocks +17<br>frame.L +6 | stage.town -5<br>stage.open -5 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +5 | 18% | 0.62 | device.mine | evasive +20 | treads -5<br>frame.L -5 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +5 | 100% | 5.86 | legs.booster | stage.open +12 | stage.factory -12<br>melee -7 |
| wall>retreat | 自分が壁際 | 距離をとる | +4 | 96% | 2.12 |  | stage.factory +5 | stage.desk -8 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +4 | 55% | 7.13 |  | evasive +10 | stage.town -5<br>melee -5 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +4 | 99% | 1.05 |  | evasive +7<br>stage.open +5 | stage.desk -7 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +4 | 97% | 4.96 | sub.net | frame.S +7 | frame.M -5 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +4 | 82% | 6.09 |  | stage.desk +9<br>stage.corridor +7 | stage.blocks -7<br>melee -7 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +4 | 96% | 2.82 | sub.net | frame.S +6 | evasive -6 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +4 | 100% | 3.29 |  | frame.L +13<br>treads +13 | device -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +4 | 46% | 1.86 |  | armor +11<br>melee +10 | guard -6<br>stage.blocks -5 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +4 | 99% | 4.05 | sub.wire | stage.desk +5 | evasive -10 |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +4 | 79% | 2.46 | device.mine | frame.L +8<br>treads +8 |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 57% | 1.76 |  | melee +9<br>armor +7 |  |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +3 | 82% | 3.81 |  | frame.L +6<br>treads +6 |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +3 | 97% | 4.91 | sub.net | melee +8 | evasive -9 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +3 | 69% | 2.74 | device.spring | stage.open +8<br>stage.factory +6 | stage.town -10 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 32% | 4.89 |  | stage.desk +6 | stage.open -5 |
| late>focus | 試合の後半（12秒から） | 集中射撃 | +3 | 99% | 3.69 |  | evasive +6<br>stage.desk +5 | stage.factory -8<br>stage.blocks -5 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +3 | 99% | 6.83 |  | stage.open +9<br>stage.corridor +7 | frame.S -6<br>stage.desk -5 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +3 | 43% | 2.46 | main.hammer | stage.town +6 | evasive -13 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +3 | 71% | 2.22 | sub.shime device.spring | melee +10<br>stage.blocks +5 | frame.S -5 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +3 | 17% | 0.71 | sub.shime | stage.factory +16 |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +3 | 96% | 2.41 | device.mine | frame.L +11<br>treads +11 | stage.corridor -7<br>frame.S -6 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +3 | 22% | 0.7 | device.mine | frame.L +12<br>treads +12 | stage.factory -7<br>evasive -5 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 18% | 1.18 |  | evasive +12 |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +2 | 25% | 0.25 |  | stage.corridor +7<br>armor +6 |  |
| far>retreat | 敵が射程外 | 距離をとる | +2 | 100% | 1.99 |  | evasive +8<br>stage.corridor +8 | treads -12<br>frame.L -12 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 69% | 3 | device.spring | armor +7<br>melee +7 | stage.blocks -6 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +2 | 97% | 3.58 |  | stage.open +5 | stage.blocks -5<br>frame.S -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +2 | 96% | 1.04 |  | evasive +12<br>stage.desk +5 | stage.corridor -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +2 | 100% | 5.15 |  | evasive +7<br>stage.open +7 | stage.blocks -6<br>frame.S -6 |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | +2 | 48% | 1.13 |  | frame.L +5<br>treads +5 |  |
| always>hide | 常に | 障害物に隠れる | +2 | 83% | 0.87 |  | stage.desk +12<br>evasive +8 | melee -13<br>stage.town -10 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +2 | 96% | 3.36 |  | stage.open +6<br>evasive +5 |  |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +2 | 94% | 5.52 |  | stage.corridor +13<br>melee +10 | stage.town -11<br>frame.S -5 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 18% | 0.71 |  | evasive +9 |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +2 | 67% | 2.29 | device.spring | melee +9<br>armor +5 | stage.blocks -8 |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | +2 | 48% | 1.2 |  | stage.blocks +5 | stage.town -6 |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +2 | 19% | 0.63 | sub.shime | melee +6 |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +2 | 38% | 1.43 | device.mine |  |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +2 | 38% | 1.4 | device.mine |  |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +2 | 23% | 0.59 | device.mine | frame.L +8<br>treads +8 |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | +2 | 10% | 0.27 | device.mine |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +2 | 69% | 3.04 | device.spring |  | stage.blocks -5 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +2 | 99% | 10.54 |  | evasive +14<br>stage.open +12 | melee -12<br>treads -7 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 18% | 1.13 | legs.booster | evasive +9<br>stage.open +5 |  |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +2 | 39% | 3.61 | legs.booster |  |  |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | +2 | 49% | 2.41 | legs.booster | stage.open +7 |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +1 | 96% | 1.01 |  | stage.open +6 | stage.town -5 |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +1 | 78% | 2.12 |  |  |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +1 | 63% | 0.68 |  | evasive +11 |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 38% | 6.39 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 25% | 0.25 |  | stage.corridor +6<br>frame.L +5 |  |
| wall>strafe | 自分が壁際 | 横に回り込む | +1 | 96% | 6.78 |  | stage.desk +6<br>evasive +5 |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +1 | 82% | 2.95 |  | evasive +6 | stage.blocks -7 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +1 | 18% | 1.16 |  |  |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +1 | 38% | 4.13 |  |  |  |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | +1 | 99% | 1.08 |  | evasive +12 | frame.S -6 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 99% | 6.11 | sub.wire | evasive +5<br>stage.town +5 |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 69% | 2.74 | device.spring | stage.factory +8 | stage.blocks -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 80% | 3.79 | sub.net | frame.S +5 |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 95% | 2.57 |  |  | stage.town -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | +1 | 25% | 1.3 |  |  |  |
| wall>focus | 自分が壁際 | 集中射撃 | +1 | 94% | 3.3 |  | evasive +6 |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +1 | 81% | 2.79 |  | stage.desk +5<br>stage.open +5 | stage.blocks -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +1 | 55% | 2.36 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 18% | 0.65 |  |  |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +1 | 96% | 2.99 |  |  |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +1 | 18% | 0.85 | main.hammer | evasive +6 | melee -5 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +1 | 38% | 1.79 |  |  |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | +1 | 36% | 0.73 | sub.shime |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +1 | 16% | 0.46 | device.mine |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +1 | 39% | 5.98 |  |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +1 | 99% | 6.5 | sub.wire | evasive +8 | stage.factory -5 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +1 | 97% | 5.74 |  | evasive +9<br>stage.open +6 | melee -7<br>frame.S -7 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +1 | 39% | 2.97 | legs.booster |  |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +1 | 75% | 6.13 | legs.booster |  |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | 0 | 70% | 4.41 |  | stage.factory +5 | frame.S -6 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 18% | 1.13 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | 0 | 38% | 6.13 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 18% | 1.08 |  |  |  |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | 0 | 12% | 0.5 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 95% | 0.99 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | 0 | 63% | 0.67 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 38% | 6.36 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | 0 | 18% | 1.17 |  |  |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | 0 | 38% | 4.56 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | 0 | 26% | 1.25 |  | stage.blocks +5 |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | 0 | 16% | 0.17 |  |  |  |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | 0 | 12% | 0.36 |  |  |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | 0 | 48% | 0.65 |  |  |  |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | 0 | 26% | 1.24 |  |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | 0 | 16% | 0.17 |  |  |  |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | 0 | 12% | 0.43 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 18% | 1.05 |  |  |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | 0 | 12% | 0.4 |  |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | 0 | 83% | 3.91 |  | evasive +8 | frame.S -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | 0 | 70% | 2.71 |  | stage.desk +8<br>evasive +6 | frame.S -11<br>device -6 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 15% | 1.01 |  |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 83% | 5 | sub.wire |  | stage.factory -7 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 58% | 2.43 | device.spring | stage.desk +5<br>stage.factory +5 | evasive -8<br>stage.town -5 |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 38% | 1.62 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | 0 | 80% | 3.05 |  | stage.open +7 | stage.desk -5 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | 0 | 24% | 0.61 |  |  | stage.town -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | 0 | 98% | 3.95 |  | evasive +5<br>stage.open +5 |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | 0 | 77% | 2.87 |  | stage.corridor +5 |  |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | 0 | 85% | 4.58 |  | melee +8<br>stage.corridor +7 | stage.blocks -6 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 37% | 0.58 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | 0 | 60% | 1.64 | main.hammer device.spring | stage.factory +6 | stage.corridor -5 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 9% | 0.13 | main.hammer |  |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | 0 | 38% | 1.56 |  |  |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | 0 | 16% | 0.57 |  |  |  |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | 0 | 12% | 0.32 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 1% | 0.04 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | 0 | 2% | 0.03 | sub.shime |  |  |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | 0 | 50% | 1.07 | device.mine |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | 0 | 39% | 6.54 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 57% | 4.13 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 70% | 5.61 |  | evasive +7<br>stage.factory +7 | stage.blocks -7 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | 0 | 16% | 1.69 |  |  |  |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | 0 | 12% | 0.67 |  |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | 0 | 27% | 1.14 | legs.booster |  |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | 0 | 68% | 2.46 | device.spring legs.booster | stage.desk +7 | stage.corridor -5 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | 0 | 16% | 0.88 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | 0 | 12% | 0.55 | legs.booster |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 38% | 6.02 |  |  |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 38% | 3.74 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -1 | 97% | 4.32 | sub.net | stage.factory +5 | stage.open -6<br>stage.blocks -6 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -1 | 99% | 6.16 | sub.wire | stage.desk +9<br>evasive +5 |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 16% | 0.17 |  |  | stage.factory -7 |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | -1 | 12% | 0.46 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -1 | 97% | 4.38 | sub.net | stage.desk +5 | stage.open -6 |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | -1 | 48% | 1.1 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 70% | 2.59 |  | evasive +5<br>stage.factory +5 | frame.S -6 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -1 | 95% | 0.98 |  | evasive +8 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 57% | 1.53 |  | melee +5 |  |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | -1 | 83% | 6.79 |  | stage.factory +7<br>stage.open +7 | stage.blocks -6<br>stage.town -5 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -1 | 38% | 6.17 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 25% | 0.25 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -1 | 70% | 7.81 |  |  |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 83% | 6.29 |  | stage.open +5 |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 38% | 3.67 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | -1 | 26% | 1.26 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -1 | 97% | 4.54 | sub.net |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | -1 | 16% | 0.18 |  |  | stage.factory -6 |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | -1 | 48% | 0.8 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -1 | 32% | 6.24 |  |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | -1 | 80% | 13.01 |  |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -1 | 69% | 3.11 |  | melee +5 |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | -1 | 21% | 1.07 |  | stage.desk +5 |  |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | -1 | 16% | 0.17 |  |  |  |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | -1 | 10% | 0.37 |  |  |  |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -1 | 39% | 0.88 |  |  |  |
| always>focus | 常に | 集中射撃 | -1 | 100% | 5.68 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | -1 | 63% | 1.9 |  |  | treads -5<br>frame.L -5 |
| far>focus | 敵が射程外 | 集中射撃 | -1 | 100% | 3.32 |  | evasive +5 | treads -10<br>stage.blocks -10 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -1 | 38% | 1.57 |  |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | -1 | 67% | 1.81 | device.spring | stage.open +7 | stage.blocks -6 |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | -1 | 16% | 0.53 |  |  | stage.factory -6 |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | -1 | 12% | 0.27 |  |  |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | -1 | 48% | 1.25 |  |  |  |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | -1 | 98% | 6.43 |  | evasive +11<br>stage.corridor +7 | stage.town -7<br>frame.S -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -1 | 96% | 4.67 | main.hammer sub.net | stage.factory +8<br>frame.S +6 | melee -7<br>stage.blocks -6 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -1 | 65% | 1.14 | main.hammer | stage.factory +10 | stage.town -6 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -1 | 15% | 0.55 | main.hammer |  | stage.factory -7 |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -1 | 20% | 0.58 | main.hammer | stage.town +7 |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | -1 | 24% | 0.72 |  |  | stage.town -5 |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | -1 | 77% | 2.96 |  | stage.desk +10 | stage.blocks -7<br>stage.corridor -5 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -1 | 96% | 10.07 |  | evasive +10<br>frame.M +5 | treads -10<br>frame.L -10 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -1 | 82% | 7.57 |  | evasive +10 | stage.town -6 |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | -1 | 78% | 9.36 |  |  |  |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -1 | 47% | 3.05 |  |  |  |
| late>guard | 試合の後半（12秒から） | 盾を構える | -1 | 99% | 11.3 |  | evasive +15<br>frame.M +9 | frame.S -10<br>treads -8 |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | -2 | 26% | 1.25 |  |  | treads -6<br>frame.L -6 |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -2 | 48% | 0.62 |  |  | frame.S -5 |
| far>approach | 敵が射程外 | 接近する | -2 | 100% | 5.72 |  | melee +5 |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 38% | 3.38 |  |  |  |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -2 | 26% | 1.28 |  |  | melee -8 |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | -2 | 16% | 0.17 |  |  | stage.factory -8 |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | -2 | 78% | 1.61 |  |  | treads -6<br>frame.L -6 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -2 | 99% | 6.12 | sub.wire |  | frame.S -6 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -2 | 70% | 5.25 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -2 | 99% | 6.1 | sub.wire | stage.desk +6 | stage.factory -7<br>frame.S -5 |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | -2 | 78% | 2.29 |  |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -2 | 57% | 1.31 |  |  | treads -5<br>frame.L -5 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -2 | 55% | 5.8 |  |  | treads -6<br>frame.L -6 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 80% | 3.4 |  | stage.desk +7 | stage.factory -7<br>stage.blocks -7 |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -2 | 64% | 1.28 |  |  | treads -5<br>frame.L -5 |
| near>focus | 敵が近い（120以内） | 集中射撃 | -2 | 46% | 1.45 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | -2 | 99% | 3.29 | sub.wire | evasive +6 | stage.factory -5 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -2 | 76% | 4.62 |  | evasive +10<br>frame.L +8 | frame.S -14<br>stage.open -7 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net |  | stage.open -5<br>stage.blocks -5 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -2 | 0% | 0 | sub.wire |  | evasive -10 |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | -2 | 69% | 2.73 | main.hammer |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | -2 | 70% | 1.91 |  |  | stage.blocks -5 |
| always>guard | 常に | 盾を構える | -2 | 100% | 18.63 |  | evasive +17<br>stage.desk +6 | melee -16<br>stage.blocks -9 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -2 | 63% | 5.43 |  | evasive +13<br>frame.M +7 | treads -9<br>frame.L -9 |
| far>guard | 敵が射程外 | 盾を構える | -2 | 100% | 7.16 |  | evasive +6<br>stage.factory +5 | stage.blocks -7 |
| wall>guard | 自分が壁際 | 盾を構える | -2 | 95% | 9.89 |  | evasive +8<br>frame.M +5 | stage.town -7<br>treads -6 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -2 | 26% | 1.59 |  |  | treads -7<br>frame.L -7 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -2 | 97% | 5.52 | sub.net |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | -2 | 69% | 2.7 | legs.booster |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -3 | 55% | 5.63 |  |  | treads -7<br>frame.L -7 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -3 | 69% | 2.73 | device.spring | stage.factory +7 | stage.blocks -10<br>melee -8 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -3 | 69% | 2.6 | device.spring | stage.factory +8<br>ranged +5 | melee -14<br>stage.town -10 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -3 | 100% | 2.79 |  |  | frame.S -7<br>stage.blocks -6 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -3 | 82% | 2.48 |  | evasive +5 | treads -5<br>frame.L -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -3 | 99% | 4.12 |  | evasive +6<br>frame.M +6 | frame.S -7<br>treads -5 |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -3 | 78% | 1.82 |  |  | treads -6<br>frame.L -6 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -3 | 21% | 0.21 |  |  | melee -8 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -3 | 49% | 1.13 |  | stage.desk +5 |  |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | -3 | 82% | 0.85 |  | stage.desk +7 | stage.blocks -6<br>melee -5 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -3 | 70% | 2.14 |  |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  |  | melee -13 |
| far>hold | 敵が射程外 | その場に留まる | -4 | 100% | 1.8 |  | evasive +5<br>frame.M +5 | frame.S -8 |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | -4 | 78% | 1.64 |  |  | treads -8<br>frame.L -8 |
| wall>approach | 自分が壁際 | 接近する | -4 | 96% | 11.44 |  | evasive +5 | melee -5<br>frame.S -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | -4 | 70% | 12.42 |  | stage.town +5 | stage.blocks -7<br>treads -5 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -4 | 99% | 6.13 | sub.wire |  | frame.S -7<br>evasive -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -4 | 97% | 2.37 |  | evasive +6<br>frame.M +6 | treads -8<br>frame.L -8 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -4 | 80% | 0.83 |  |  | treads -8<br>frame.L -8 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 51% | 0.53 |  |  | treads -5<br>frame.L -5 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -4 | 97% | 5.57 |  | stage.corridor +9<br>evasive +7 | stage.blocks -9<br>frame.S -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -4 | 93% | 4.59 |  | stage.corridor +6 | stage.town -5<br>stage.blocks -5 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -4 | 95% | 2.97 | main.hammer | frame.S +8<br>stage.blocks +6 | melee -14<br>evasive -11 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -4 | 89% | 1.77 | main.hammer | frame.S +7<br>stage.blocks +6 | evasive -10<br>melee -7 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -4 | 94% | 7.4 |  | evasive +5 | treads -5<br>stage.open -5 |
| emelee>guard | 敵が近接武器 | 盾を構える | -4 | 25% | 3.44 |  |  | melee -13<br>treads -5 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -5 | 83% | 6.29 |  | evasive +7 | melee -8<br>stage.town -6 |
| emelee>approach | 敵が近接武器 | 接近する | -5 | 25% | 0.25 |  | evasive +5<br>frame.S +5 | melee -14<br>treads -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -5 | 55% | 5.44 |  | stage.desk +5 | treads -10<br>frame.L -10 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -5 | 78% | 0.8 |  | stage.desk +5 | treads -6<br>frame.L -6 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -5 | 24% | 2.47 |  | melee +21<br>armor +13 | frame.S -19<br>ranged -7 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -5 | 88% | 3.49 | main.hammer | frame.S +10<br>stage.blocks +5 | evasive -13<br>stage.desk -7 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -6 | 83% | 5.93 |  | evasive +7 | treads -8<br>stage.blocks -8 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -6 | 97% | 3 |  | frame.M +7<br>guard +6 | frame.S -11 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 96% | 1.02 |  |  | frame.S -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -6 | 95% | 0.99 |  |  | treads -5<br>frame.L -5 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -6 | 63% | 0.68 |  | frame.M +5 | frame.S -6 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -6 | 96% | 4.52 |  |  |  |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -6 | 99% | 1.07 |  | evasive +7<br>stage.desk +6 | frame.S -6 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -6 | 96% | 3.9 |  | evasive +6 | melee -6 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -6 | 51% | 2.01 |  | evasive +7<br>stage.corridor +6 | stage.town -6<br>melee -6 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -6 | 49% | 2.73 |  | melee +14<br>armor +9 | frame.S -16<br>stage.town -6 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -6 | 54% | 4.18 |  | evasive +14<br>frame.M +10 | frame.S -18<br>stage.blocks -6 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -6 | 25% | 1.4 | main.hammer | frame.S +6<br>ranged +6 | melee -18<br>treads -8 |
| near>hold | 敵が近い（120以内） | その場に留まる | -7 | 57% | 1.06 |  | stage.desk +7<br>evasive +5 | melee -11<br>treads -9 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -7 | 97% | 2.78 |  | evasive +7<br>stage.factory +7 | stage.blocks -8<br>frame.S -7 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -7 | 19% | 0.71 |  | melee +10<br>armor +7 | frame.S -17<br>stage.blocks -6 |
| wall>lunge | 自分が壁際 | 踏み込み | -7 | 90% | 2.98 | main.hammer | frame.S +9<br>stage.blocks +7 | treads -11<br>frame.L -11 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -7 | 99% | 4.99 | main.hammer sub.wire | frame.S +14<br>stage.corridor +7 | evasive -14<br>frame.M -9 |
| always>keep | 常に | 射程ギリギリを保つ | -8 | 100% | 1.14 |  | evasive +6<br>frame.M +6 | frame.S -12<br>stage.blocks -6 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -8 | 73% | 3.75 |  | evasive +10<br>stage.open +8 | melee -11<br>frame.S -6 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -8 | 69% | 2.36 | device.spring | stage.desk +6 | stage.blocks -5<br>frame.S -5 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -9 | 96% | 1.04 |  | evasive +8<br>frame.M +7 | frame.S -8<br>treads -6 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -9 | 95% | 0.99 |  | frame.M +7<br>evasive +6 | treads -7<br>frame.S -7 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -9 | 82% | 2.55 |  | evasive +7<br>frame.M +5 | treads -8<br>melee -8 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -9 | 99% | 4.75 |  | frame.M +7<br>evasive +6 | stage.town -7<br>frame.S -7 |
| late>hold | 試合の後半（12秒から） | その場に留まる | -9 | 99% | 1.07 |  | evasive +8<br>frame.M +6 | treads -6<br>frame.S -6 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -9 | 95% | 0.98 |  | evasive +7<br>frame.M +7 | frame.S -7<br>treads -6 |
| near>approach | 敵が近い（120以内） | 接近する | -9 | 57% | 0.79 |  | evasive +9 | melee -11<br>treads -7 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -9 | 82% | 2.77 |  | evasive +10<br>frame.M +6 | stage.blocks -9<br>treads -6 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -9 | 99% | 5.32 |  | frame.M +7<br>stage.factory +7 | frame.S -12<br>stage.blocks -9 |
| always>lunge | 常に | 踏み込み | -9 | 100% | 6.4 | main.hammer | frame.S +14<br>stage.town +7 | treads -15<br>melee -15 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -9 | 66% | 2.01 | main.hammer | frame.S +13<br>stage.town +6 | evasive -12<br>melee -11 |
| far>lunge | 敵が射程外 | 踏み込み | -9 | 100% | 6.36 | main.hammer | frame.S +14<br>stage.town +7 | melee -16<br>treads -15 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -9 | 59% | 2.35 | main.hammer | frame.S +10 | treads -13<br>frame.L -13 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -9 | 53% | 2.12 | main.hammer | frame.S +9<br>stage.corridor +5 | melee -12<br>treads -8 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -10 | 63% | 0.68 |  | evasive +8<br>frame.M +7 | frame.S -9<br>treads -5 |
| wall>hold | 自分が壁際 | その場に留まる | -10 | 96% | 1.17 |  | evasive +9<br>stage.open +8 | melee -8<br>treads -7 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -10 | 96% | 1.01 |  | evasive +7<br>frame.M +7 | frame.S -8<br>melee -7 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -10 | 63% | 0.66 |  | evasive +7<br>frame.M +7 | frame.S -12<br>melee -7 |
| late>approach | 試合の後半（12秒から） | 接近する | -10 | 99% | 1.08 |  | evasive +12<br>frame.M +7 | frame.S -11<br>melee -9 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -10 | 94% | 3.32 | main.hammer | frame.S +12<br>stage.blocks +8 | evasive -14<br>melee -9 |
| always>hold | 常に | その場に留まる | -11 | 100% | 1.13 |  | evasive +11<br>frame.M +8 | frame.S -10<br>stage.blocks -6 |
| always>approach | 常に | 接近する | -11 | 100% | 1.16 |  | evasive +10<br>frame.M +8 | frame.S -14<br>stage.blocks -8 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -11 | 89% | 3.97 | main.hammer | frame.S +10<br>stage.corridor +6 | stage.desk -11<br>melee -11 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -12 | 17% | 0.85 |  | evasive +9<br>stage.factory +9 | frame.S -8<br>stage.blocks -7 |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | -12 | 99% | 5.42 | main.hammer | frame.S +9<br>stage.town +5 | melee -11<br>treads -6 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -13 | 1% | 0.04 |  | evasive +10<br>frame.M +7 | frame.S -10<br>melee -6 |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -13 | 91% | 5.41 |  | evasive +9<br>frame.M +8 | frame.S -12 |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -13 | 41% | 1.21 |  | evasive +11<br>frame.M +7 | frame.S -9<br>melee -6 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -13 | 98% | 4.8 | main.hammer | frame.S +13 | melee -13<br>evasive -10 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -14 | 0% | 0 |  | evasive +11<br>frame.M +7 | frame.S -11<br>stage.blocks -5 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -14 | 0% | 0 |  | evasive +11<br>frame.M +7 | frame.S -11<br>stage.blocks -5 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -14 | 1% | 0.02 |  | evasive +11<br>frame.M +7 | frame.S -11<br>stage.blocks -5 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -14 | 2% | 0.03 |  | evasive +11<br>frame.M +7 | frame.S -11<br>stage.blocks -5 |
