# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.43.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +47 | 99% | 4.76 | sub.shime | frame.L +10<br>stage.factory +10 | evasive -30<br>frame.S -13 |
| always>finish | 常に | 締めの一発 | +40 | 100% | 6.61 | sub.shime | stage.open +8<br>guard +5 | evasive -19<br>melee -12 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +40 | 92% | 3.04 | sub.shime | frame.L +10<br>treads +10 | evasive -21<br>melee -15 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +28 | 98% | 4.1 | sub.shime | stage.open +18<br>guard +7 | evasive -16<br>stage.factory -11 |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +28 | 99% | 4.66 | sub.shime | stage.open +12 | evasive -13<br>stage.town -9 |
| always>retreat | 常に | 距離をとる | +24 | 100% | 1.1 |  | frame.L +17<br>stage.corridor +17 | stage.factory -15<br>frame.M -7 |
| wall>finish | 自分が壁際 | 締めの一発 | +24 | 97% | 4.25 | sub.shime | stage.open +14<br>armor +9 | evasive -18<br>stage.town -9 |
| always>place | 常に | 設置物を置く | +24 | 100% | 4.36 | device.mine | melee +22<br>armor +17 | stage.factory -13<br>frame.S -10 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +23 | 99% | 3.96 | device.mine | armor +21<br>frame.L +19 | guard -8<br>frame.S -8 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +22 | 78% | 3.86 | sub.shime | frame.L +9<br>treads +9 | melee -11 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +22 | 98% | 3.94 | sub.wire device.mine | stage.blocks +6<br>guard +5 | evasive -10<br>armor -7 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +21 | 85% | 3.41 | sub.shime | stage.factory +13 | evasive -9 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +19 | 96% | 3.14 | sub.shime | stage.open +9 | stage.factory -9<br>evasive -6 |
| far>finish | 敵が射程外 | 締めの一発 | +19 | 76% | 2.88 | sub.shime | ranged +6<br>stage.desk +6 | melee -17<br>stage.factory -12 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +17 | 64% | 1.78 | sub.shime | stage.open +6 | armor -8<br>evasive -7 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +17 | 98% | 3.64 | sub.net device.mine | melee +11<br>stage.open +6 | evasive -10<br>stage.corridor -6 |
| always>dodge | 常に | 回避ダッシュ | +17 | 100% | 12.5 | legs.booster | armor +20<br>frame.L +13 | guard -12<br>frame.M -6 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +17 | 99% | 8.78 | legs.booster | armor +23<br>frame.L +16 | guard -10<br>frame.M -7 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +16 | 85% | 2.73 | device.mine | armor +12<br>evasive +9 | stage.blocks -10<br>stage.factory -7 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +15 | 54% | 3.24 | sub.shime | frame.L +14<br>treads +14 | frame.S -11<br>melee -5 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +15 | 80% | 2.82 | device.mine | frame.L +10<br>treads +10 | stage.factory -8<br>stage.desk -5 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +15 | 55% | 4.52 | legs.booster | frame.L +30<br>treads +30 | stage.town -9<br>frame.S -9 |
| wall>place | 自分が壁際 | 設置物を置く | +14 | 96% | 3.19 | device.mine | armor +16<br>frame.L +16 | stage.blocks -9<br>guard -6 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +14 | 95% | 3.13 | device.mine | stage.corridor +13<br>frame.L +9 | stage.factory -7 |
| late>place | 試合の後半（12秒から） | 設置物を置く | +14 | 99% | 3.27 | device.mine | armor +15<br>melee +15 | stage.open -5<br>stage.blocks -5 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +14 | 56% | 7.15 |  | evasive +24 | melee -13 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +13 | 97% | 7.02 | legs.booster | armor +17<br>melee +10 | guard -11<br>stage.town -8 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +12 | 66% | 3.68 | legs.booster | melee +18<br>armor +17 | guard -10<br>ranged -6 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +12 | 85% | 5.11 | legs.booster | armor +16<br>melee +10 | guard -7 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +12 | 98% | 6.07 | legs.booster | armor +17<br>frame.L +13 | guard -7<br>frame.M -5 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +12 | 99% | 8 | legs.booster | armor +13<br>melee +6 | guard -6 |
| emelee>place | 敵が近接武器 | 設置物を置く | +11 | 25% | 1.27 | device.mine | melee +34<br>armor +16 | ranged -11<br>frame.S -11 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +11 | 84% | 6.36 | legs.booster | frame.L +21<br>treads +21 | stage.town -9<br>guard -7 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +10 | 99% | 4.4 | sub.wire | stage.factory +8 | evasive -15<br>stage.town -7 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +10 | 98% | 3.09 | device.mine | melee +7<br>armor +6 |  |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 55% | 2.22 | device.mine | frame.L +15<br>treads +15 | stage.desk -5<br>stage.blocks -5 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +10 | 100% | 6.46 | sub.wire legs.booster | stage.factory +5<br>stage.open +5 | stage.corridor -8 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +9 | 99% | 4.76 |  | armor +18<br>frame.L +16 | guard -8<br>stage.blocks -7 |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +9 | 91% | 3.5 | sub.shime | frame.L +5<br>treads +5 | stage.factory -5 |
| far>place | 敵が射程外 | 設置物を置く | +9 | 100% | 2.67 | device.mine | armor +9<br>frame.L +8 | stage.factory -11<br>frame.S -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +8 | 98% | 1.02 |  | stage.corridor +9<br>frame.L +7 | stage.factory -6<br>stage.desk -5 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +8 | 99% | 1.05 |  | evasive +7<br>stage.town +5 | stage.factory -10 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +8 | 100% | 5.89 |  | armor +14<br>melee +11 | stage.open -7<br>guard -6 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +8 | 96% | 3.38 |  | frame.L +14<br>treads +14 | stage.blocks -10<br>frame.M -6 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 57% | 2.01 | sub.shime | melee +14<br>armor +5 | evasive -8<br>ranged -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +8 | 55% | 1.66 | device.mine | melee +21<br>armor +12 | ranged -7<br>guard -7 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +8 | 72% | 4.1 | legs.booster | armor +6<br>frame.S +5 | stage.blocks -5 |
| wall>retreat | 自分が壁際 | 距離をとる | +7 | 96% | 1.53 |  | frame.L +23<br>treads +23 | stage.factory -12<br>frame.M -7 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +7 | 99% | 6.75 |  | stage.corridor +8<br>stage.town +7 | stage.open -9<br>stage.factory -7 |
| always>sub | 常に | サブ武器を撃つ | +7 | 99% | 11.14 |  | armor +10<br>stage.corridor +8 | stage.desk -7 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +7 | 95% | 3.43 |  | armor +13<br>frame.L +11 | guard -8<br>stage.blocks -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.68 | sub.shime | melee +21<br>armor +6 | ranged -7<br>frame.S -7 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +7 | 64% | 2.04 | sub.shime | stage.desk +6 | melee -8<br>stage.open -7 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +7 | 97% | 2.5 | device.mine |  | stage.factory -5 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +7 | 74% | 1.91 | device.mine | armor +6<br>melee +6 |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +7 | 72% | 1.87 | device.mine | evasive +5 | stage.open -7<br>melee -5 |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +7 | 77% | 2.45 | device.mine | frame.L +7<br>treads +7 |  |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +7 | 98% | 7.63 | legs.booster | armor +12<br>melee +7 | guard -5 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +7 | 25% | 2.94 | legs.booster | melee +20<br>armor +15 | ranged -7<br>frame.S -7 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +7 | 99% | 5.95 | sub.net legs.booster | melee +18<br>stage.open +6 | stage.corridor -7<br>ranged -6 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +6 | 56% | 7.73 |  | frame.L +13<br>treads +13 |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +6 | 99% | 5.69 | sub.net |  |  |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +6 | 47% | 7.07 |  | stage.desk +13<br>frame.L +8 | frame.S -7<br>stage.open -6 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +6 | 82% | 3.68 |  | frame.L +24<br>treads +24 | stage.open -8<br>guard -7 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +6 | 99% | 3.96 |  | frame.S +7<br>evasive +6 | stage.blocks -14<br>guard -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +6 | 85% | 9.44 |  | evasive +29<br>stage.corridor +9 | stage.open -11<br>melee -9 |
| emelee>retreat | 敵が近接武器 | 距離をとる | +5 | 25% | 0.25 |  | armor +14<br>frame.L +14 | frame.S -5 |
| far>retreat | 敵が射程外 | 距離をとる | +5 | 100% | 3.52 |  | stage.corridor +7<br>stage.town +7 | stage.factory -14 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +5 | 99% | 7.76 |  | stage.corridor +12<br>armor +8 | stage.open -7<br>stage.blocks -7 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +5 | 70% | 2.19 |  | stage.corridor +9<br>armor +6 | guard -6<br>stage.blocks -5 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +5 | 25% | 1.57 |  | armor +15<br>melee +14 | guard -6<br>ranged -5 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +5 | 98% | 3.85 | sub.net | melee +6<br>stage.open +6 | stage.blocks -6<br>guard -5 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +5 | 73% | 2.35 | sub.shime device.spring |  | treads -5<br>frame.L -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 40% | 1.54 | device.mine | guard +5 | treads -5<br>stage.open -5 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +5 | 93% | 5.77 | legs.booster | armor +11<br>melee +8 | stage.town -9<br>guard -6 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +4 | 85% | 4.05 |  | frame.L +15<br>treads +15 | stage.factory -6<br>frame.S -6 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 85% | 8.54 |  | armor +8<br>frame.L +8 | stage.blocks -6 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +4 | 34% | 4.94 |  | frame.S +5 | melee -5 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +4 | 94% | 2.46 |  | armor +7<br>frame.L +6 | stage.blocks -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +4 | 55% | 2.02 |  | armor +16<br>frame.L +11 | stage.factory -8<br>guard -7 |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +4 | 25% | 0.88 | sub.shime | frame.L +7<br>treads +7 |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +4 | 40% | 1.51 | device.mine |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +4 | 18% | 0.64 | device.mine | evasive +16 |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +4 | 31% | 0.72 | device.mine | frame.L +8<br>treads +8 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +4 | 24% | 0.77 | device.mine | frame.L +11<br>treads +11 |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +4 | 99% | 6.96 | sub.wire | evasive +11<br>stage.factory +7 |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +3 | 97% | 3.76 |  | melee +8<br>frame.L +5 | stage.factory -5<br>stage.blocks -5 |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +3 | 77% | 1.2 |  | stage.corridor +6 |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +3 | 25% | 0.25 |  | frame.L +10<br>treads +10 | stage.desk -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +3 | 56% | 6.72 |  | frame.L +9<br>treads +9 |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +3 | 83% | 2.86 |  | stage.corridor +11 | stage.factory -8<br>stage.blocks -5 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +3 | 99% | 3.26 | sub.net |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +3 | 99% | 3.63 | sub.wire | evasive +9 | stage.corridor -6<br>treads -5 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +3 | 97% | 6.85 |  | stage.corridor +11<br>armor +10 | stage.blocks -6<br>frame.S -5 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +3 | 43% | 2.54 | main.hammer |  | evasive -20 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +3 | 98% | 3.47 |  | stage.corridor +6<br>stage.town +6 | stage.open -10 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +3 | 100% | 3.04 |  | armor +19<br>frame.L +17 | stage.blocks -8<br>stage.factory -7 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +3 | 83% | 3.01 |  | stage.corridor +10<br>armor +8 | stage.open -8<br>stage.blocks -6 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +3 | 72% | 1.95 |  | armor +9<br>frame.L +8 | frame.S -5 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +3 | 56% | 2.92 |  | frame.L +11<br>treads +11 | stage.open -8 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +3 | 17% | 0.68 | sub.shime | stage.factory +15 |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +2 | 69% | 2 |  | armor +12<br>frame.L +12 | stage.blocks -6<br>frame.S -6 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 40% | 5.31 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | +2 | 34% | 1.47 |  | frame.L +8<br>treads +8 |  |
| always>strafe | 常に | 横に回り込む | +2 | 100% | 1.13 |  | frame.L +17<br>treads +17 | frame.S -13<br>stage.open -8 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +2 | 99% | 6.82 | sub.wire | evasive +13 |  |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +2 | 97% | 2.54 |  | frame.L +18<br>treads +18 | frame.S -11<br>stage.blocks -7 |
| wall>focus | 自分が壁際 | 集中射撃 | +2 | 95% | 3.49 |  | stage.corridor +7<br>frame.L +5 |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 71% | 1.98 | device.spring | melee +10<br>armor +6 | stage.desk -6<br>frame.S -5 |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | +2 | 76% | 3.03 |  |  |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | +2 | 99% | 3.86 |  |  | stage.factory -5 |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +2 | 16% | 0.5 | device.mine | stage.factory +9 |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | +2 | 15% | 0.34 | device.mine | stage.town +5 |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +1 | 18% | 1.21 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 94% | 0.98 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 70% | 0.73 |  |  | stage.factory -6 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 18% | 1.33 |  | evasive +6 |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 99% | 6.63 | sub.wire | stage.desk +7<br>evasive +6 | stage.corridor -9 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 40% | 3.84 |  | stage.corridor +5 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | +1 | 69% | 1.92 |  | stage.corridor +8<br>armor +7 | stage.desk -7 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +1 | 85% | 3.13 |  | stage.corridor +16<br>frame.L +10 | stage.factory -7<br>stage.blocks -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +1 | 99% | 4.47 |  | frame.L +16<br>treads +16 | frame.S -11<br>stage.blocks -8 |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 74% | 2.76 | device.spring |  |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | +1 | 15% | 0.22 |  |  |  |
| always>hide | 常に | 障害物に隠れる | +1 | 83% | 0.87 |  | evasive +15<br>stage.desk +12 | melee -14<br>treads -12 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +1 | 15% | 1.06 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +1 | 71% | 7.38 |  | frame.L +9<br>treads +9 | stage.factory -6 |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 40% | 1.96 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | +1 | 40% | 1.97 |  |  |  |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | +1 | 30% | 0.72 |  | stage.corridor +7<br>frame.L +5 |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +1 | 96% | 3.26 |  | stage.town +6 | stage.open -5 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | +1 | 0% | 0 | sub.wire | stage.town +6<br>stage.blocks +5 | stage.corridor -8<br>stage.open -6 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +1 | 43% | 2.63 | main.hammer | stage.town +8<br>frame.S +6 | evasive -16<br>stage.factory -6 |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | +1 | 69% | 3.14 | main.hammer | stage.desk +8 | stage.blocks -8<br>melee -6 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +1 | 40% | 1.67 |  |  |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 16% | 0.62 |  | stage.factory +5 |  |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | +1 | 76% | 2.86 |  | stage.town +5 |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | +1 | 4% | 0.07 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | +1 | 4% | 0.07 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | +1 | 4% | 0.06 | sub.shime |  |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | +1 | 46% | 1.23 | sub.shime |  |  |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | +1 | 47% | 1.06 | device.mine | frame.L +5<br>treads +5 |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +1 | 18% | 1.24 |  | evasive +5 |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +1 | 40% | 6.33 |  |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +1 | 96% | 6 |  | stage.corridor +5<br>stage.town +5 | stage.blocks -6<br>stage.open -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +1 | 39% | 3.49 | legs.booster |  |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | +1 | 100% | 5.67 | legs.booster | stage.corridor +5 |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +1 | 18% | 1.25 | legs.booster | evasive +5 | stage.town -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +1 | 39% | 3.95 | legs.booster |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | +1 | 34% | 1.28 | legs.booster |  |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +1 | 71% | 2.58 | device.spring legs.booster | melee +7<br>stage.desk +6 | stage.factory -12 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +1 | 16% | 0.88 | legs.booster | stage.factory +7 |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +1 | 75% | 6.33 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | +1 | 18% | 0.8 | legs.booster |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 40% | 3.84 |  |  |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | 0 | 72% | 3.17 |  | evasive +12 | stage.blocks -5 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 18% | 1.13 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 40% | 4.43 |  |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | 0 | 74% | 3.01 | device.spring | stage.blocks +5 |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | 0 | 16% | 0.17 |  |  |  |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | 0 | 15% | 0.18 |  |  |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | 0 | 44% | 0.79 |  |  |  |
| far>strafe | 敵が射程外 | 横に回り込む | 0 | 100% | 5.03 |  | armor +12<br>frame.L +12 | frame.S -7<br>stage.open -6 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 18% | 1.16 |  |  |  |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | 0 | 85% | 7.13 |  | stage.corridor +11<br>evasive +5 | stage.open -5<br>stage.blocks -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | 0 | 40% | 4.21 |  |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | 0 | 16% | 0.17 |  |  |  |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | 0 | 15% | 0.22 |  |  |  |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | 0 | 44% | 1.08 |  | evasive +7 |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | 0 | 40% | 3.79 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 18% | 1.15 |  |  | stage.open -5 |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | 0 | 34% | 1.45 |  | evasive +5 |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | 0 | 99% | 6.71 | sub.wire | evasive +6 |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 16% | 0.17 |  |  | stage.factory -5 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 34% | 3.98 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | 0 | 72% | 1.97 |  | evasive +8<br>guard +7 | treads -7<br>stage.factory -7 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 82% | 5.37 | sub.wire |  | stage.desk -5 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 62% | 2.46 | device.spring |  | frame.S -6<br>stage.town -5 |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | 0 | 13% | 0.2 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | 0 | 98% | 3.44 |  | stage.open +5 | stage.factory -8 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | 0 | 70% | 2.02 |  | stage.corridor +8 | stage.factory -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 25% | 1.3 |  | frame.L +5<br>treads +5 |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 55% | 1.53 |  | stage.corridor +7 | stage.desk -5 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | 0 | 72% | 2.22 |  | evasive +8 |  |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | 0 | 56% | 2.65 |  | evasive +6<br>stage.town +5 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | 0 | 18% | 0.69 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | 0 | 82% | 3.48 |  | stage.corridor +6<br>evasive +5 |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | 0 | 99% | 4.44 |  | stage.corridor +10 | stage.desk -5 |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 16% | 0.48 |  |  |  |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | 0 | 83% | 5.01 |  | stage.corridor +11<br>melee +6 | stage.open -10<br>treads -6 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | 0 | 94% | 5.16 |  | stage.corridor +9<br>evasive +5 | stage.factory -9<br>stage.open -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 41% | 0.76 | main.hammer | frame.S +5 | melee -5 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | 0 | 18% | 0.93 | main.hammer |  | stage.corridor -5 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | 0 | 97% | 4.88 | main.hammer sub.net | stage.desk +9 | melee -10<br>stage.factory -5 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 9% | 0.11 | main.hammer |  |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | 0 | 18% | 0.67 |  |  |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | 0 | 40% | 1.85 |  |  |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | 0 | 30% | 0.86 |  | frame.L +7<br>treads +7 | stage.blocks -5 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 71% | 2.32 | device.spring | stage.corridor +9<br>melee +7 | stage.town -7<br>stage.open -6 |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | 0 | 40% | 7.45 |  |  |  |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 7.72 |  | evasive +7<br>stage.corridor +5 | stage.factory -8 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 69% | 4.4 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 72% | 5.13 |  | evasive +7 | treads -5<br>frame.L -5 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | 0 | 99% | 11.4 |  | stage.corridor +6<br>stage.desk +5 | stage.blocks -8<br>melee -6 |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | 0 | 47% | 1.94 | legs.booster |  | stage.town -8 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 40% | 4.1 |  |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | -1 | 34% | 1.43 |  |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -1 | 99% | 6.55 | sub.wire | evasive +10<br>stage.factory +5 |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 16% | 0.17 |  |  | stage.factory -7 |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | -1 | 15% | 0.26 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | -1 | 40% | 3.6 |  | evasive +5 |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -1 | 72% | 4.54 |  | stage.corridor +10<br>evasive +6 | stage.desk -6 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 40% | 3.53 |  |  |  |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | -1 | 44% | 1.1 |  | evasive +7 | treads -5<br>stage.blocks -5 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 72% | 3.08 |  | stage.corridor +5 | stage.blocks -9 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -1 | 99% | 5.26 | sub.net | evasive +8<br>stage.factory +5 | stage.blocks -6 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | -1 | 74% | 2.84 | device.spring | stage.blocks +10 | stage.town -10<br>treads -5 |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | -1 | 77% | 1.1 |  | stage.corridor +8 | stage.open -6 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 25% | 0.25 |  | evasive +5<br>stage.factory +5 | melee -6 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 69% | 1.64 |  | evasive +5 | treads -5<br>frame.L -5 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -1 | 72% | 3.2 |  | evasive +5 | stage.desk -6 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 40% | 3.89 |  | evasive +5 |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | -1 | 28% | 1.26 |  |  | stage.blocks -5 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -1 | 82% | 6.39 |  | stage.desk +8<br>guard +7 | treads -10<br>frame.L -10 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | -1 | 16% | 0.18 |  |  | stage.factory -8 |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -1 | 36% | 0.71 |  | evasive +6 | treads -8<br>frame.L -8 |
| always>focus | 常に | 集中射撃 | -1 | 100% | 5.82 |  | stage.corridor +14<br>frame.L +7 | stage.factory -7<br>stage.desk -5 |
| far>focus | 敵が射程外 | 集中射撃 | -1 | 100% | 3.61 |  | stage.corridor +6 |  |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | -1 | 15% | 0.32 |  |  |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | -1 | 42% | 1.15 |  |  |  |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -1 | 21% | 0.56 | main.hammer |  |  |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | -1 | 14% | 0.41 |  |  |  |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | -1 | 42% | 0.98 |  |  | treads -5<br>frame.L -5 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -1 | 85% | 8.13 |  |  | stage.factory -7 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -1 | 73% | 3.19 | device.spring |  |  |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | -1 | 16% | 1.41 |  |  |  |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | -1 | 14% | 0.71 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | -1 | 72% | 2.71 | legs.booster | evasive +9<br>stage.factory +5 | treads -7<br>frame.L -7 |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -2 | 34% | 1.4 |  | stage.corridor +7<br>evasive +5 | melee -7<br>stage.town -6 |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | -2 | 16% | 0.17 |  |  | stage.factory -12 |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | -2 | 15% | 0.29 |  | evasive +6<br>stage.factory +6 | frame.S -6 |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | -2 | 34% | 1.36 |  | stage.corridor +6 |  |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | -2 | 99% | 1.06 |  | evasive +10<br>stage.corridor +8 | stage.open -14 |
| far>hide | 敵が射程外 | 障害物に隠れる | -2 | 83% | 3.67 |  | evasive +8<br>stage.corridor +7 | frame.S -8<br>stage.factory -5 |
| wall>hide | 自分が壁際 | 障害物に隠れる | -2 | 80% | 7.37 |  | evasive +5<br>guard +5 | treads -9<br>frame.L -9 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -2 | 71% | 3.31 |  |  | stage.factory -6<br>frame.S -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 80% | 3.63 |  | evasive +10<br>frame.M +6 | frame.S -8 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -2 | 94% | 2.57 |  |  | treads -8<br>frame.L -8 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -2 | 76% | 5.46 |  | frame.L +10<br>stage.corridor +10 | frame.S -13<br>stage.open -7 |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | -2 | 98% | 7.81 |  | stage.corridor +12 | stage.desk -7<br>frame.S -6 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -2 | 62% | 1.07 | main.hammer |  | evasive -9 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -2 | 16% | 0.61 | main.hammer |  | stage.factory -9 |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | -2 | 77% | 9.71 |  |  |  |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -2 | 42% | 2.48 |  |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -3 | 99% | 6.71 | sub.wire | evasive +6<br>stage.factory +6 | stage.open -6 |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -3 | 99% | 4.94 | sub.net | evasive +6<br>stage.town +5 | stage.blocks -5 |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -3 | 77% | 0.97 |  |  | stage.open -6 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -3 | 21% | 0.21 |  | evasive +6 | melee -11<br>stage.blocks -5 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -3 | 59% | 1.36 |  | evasive +6<br>stage.corridor +6 | stage.factory -7 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -3 | 82% | 4.15 | sub.net | evasive +8<br>stage.open +5 | stage.blocks -7 |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -3 | 64% | 0.77 |  |  | treads -6<br>frame.L -6 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -3 | 98% | 6.73 |  | stage.corridor +19 | stage.blocks -14<br>stage.factory -8 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -3 | 0% | 0 | sub.net | evasive +5 | stage.blocks -8<br>frame.S -5 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | -3 | 65% | 1.77 | main.hammer device.spring | stage.open +7<br>melee +5 | stage.blocks -5 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -3 | 34% | 1.82 |  |  | treads -6<br>frame.L -6 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -3 | 99% | 6.01 | sub.net | evasive +8<br>stage.town +5 | stage.blocks -5 |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  | evasive +8<br>stage.corridor +6 | melee -14<br>stage.blocks -5 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -4 | 74% | 2.65 | device.spring | stage.factory +6 | melee -6<br>stage.desk -5 |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -4 | 44% | 0.62 |  | evasive +6<br>frame.M +5 | treads -11<br>frame.L -11 |
| emelee>approach | 敵が近接武器 | 接近する | -4 | 25% | 0.25 |  | evasive +8<br>ranged +5 | melee -16<br>stage.blocks -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | -4 | 98% | 1.05 |  | evasive +9<br>stage.corridor +8 | stage.open -7 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -4 | 94% | 0.99 |  | evasive +6<br>stage.town +6 | stage.open -6<br>frame.S -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -4 | 72% | 3.3 |  | evasive +5 | frame.S -6<br>stage.blocks -5 |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | -4 | 44% | 0.67 |  |  | treads -8<br>frame.L -8 |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | -4 | 82% | 0.85 |  | stage.corridor +13<br>frame.M +5 | stage.blocks -9<br>treads -7 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -4 | 90% | 2.24 | main.hammer | frame.S +7 | melee -12<br>treads -7 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -4 | 94% | 7.53 |  |  | stage.open -5 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -4 | 70% | 5.78 |  | evasive +6<br>frame.M +6 | treads -7<br>frame.L -7 |
| emelee>guard | 敵が近接武器 | 盾を構える | -4 | 25% | 3.38 |  |  | melee -13 |
| near>hold | 敵が近い（120以内） | その場に留まる | -5 | 69% | 1.36 |  | evasive +8<br>stage.corridor +6 | melee -14<br>treads -6 |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | -5 | 77% | 0.91 |  | frame.M +5<br>guard +5 | treads -10<br>frame.L -10 |
| far>approach | 敵が射程外 | 接近する | -5 | 100% | 5.73 |  | melee +8<br>stage.corridor +6 | stage.open -11<br>treads -6 |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | -5 | 77% | 0.96 |  | frame.M +5 | stage.open -11<br>treads -6 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -5 | 70% | 0.76 |  | stage.corridor +11<br>evasive +8 | frame.S -7<br>stage.open -6 |
| wall>strafe | 自分が壁際 | 横に回り込む | -5 | 96% | 5.14 |  | stage.town +8<br>melee +6 | stage.open -10<br>frame.S -7 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -5 | 56% | 5.9 |  |  |  |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -5 | 56% | 2.76 |  | melee +10<br>frame.M +9 | frame.S -10<br>stage.open -9 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -5 | 98% | 10.58 |  | evasive +10<br>stage.corridor +8 | treads -8<br>frame.L -8 |
| wall>guard | 自分が壁際 | 盾を構える | -5 | 95% | 10.23 |  | evasive +10<br>frame.M +7 | frame.S -7<br>treads -5 |
| late>guard | 試合の後半（12秒から） | 盾を構える | -5 | 99% | 11.76 |  | evasive +10<br>frame.M +8 | frame.S -11<br>stage.open -9 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -6 | 56% | 5.46 |  | stage.corridor +5 | treads -8<br>frame.L -8 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -6 | 99% | 4.77 | sub.net | stage.factory +8<br>evasive +7 | stage.blocks -8 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -6 | 85% | 2.76 |  | stage.corridor +8 | frame.S -8<br>stage.open -7 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -6 | 97% | 2.42 |  | stage.corridor +7<br>guard +6 | stage.open -10<br>treads -9 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -6 | 78% | 0.8 |  | stage.open +6<br>frame.M +5 | treads -9<br>frame.L -9 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -6 | 96% | 5.16 |  | evasive +7<br>stage.corridor +6 | melee -10<br>stage.factory -7 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -6 | 65% | 2.95 |  | stage.corridor +11<br>evasive +6 | treads -6<br>frame.L -6 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -6 | 54% | 4.86 |  | stage.town +18<br>evasive +15 | frame.S -19<br>stage.open -16 |
| wall>lunge | 自分が壁際 | 踏み込み | -6 | 93% | 3.7 | main.hammer | frame.S +10<br>stage.desk +6 | evasive -14<br>stage.corridor -8 |
| always>guard | 常に | 盾を構える | -6 | 100% | 18.81 |  | evasive +18<br>stage.corridor +9 | melee -12<br>stage.open -8 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -7 | 56% | 5.81 |  | stage.corridor +6 | treads -12<br>frame.L -12 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -7 | 74% | 2.56 | device.spring | stage.factory +7<br>evasive +5 | melee -11<br>treads -7 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -7 | 85% | 6.67 |  |  | stage.open -7<br>treads -5 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -7 | 90% | 3.73 | main.hammer | frame.S +8<br>stage.open +6 | evasive -13<br>stage.corridor -7 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -8 | 99% | 4.87 | sub.net | evasive +8<br>stage.factory +8 | frame.S -7<br>stage.blocks -6 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -8 | 97% | 3.11 |  | evasive +8<br>frame.M +8 | treads -8<br>stage.open -8 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -8 | 100% | 2.78 |  | stage.factory +8<br>stage.town +6 | stage.blocks -10<br>stage.open -7 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -8 | 96% | 3.01 |  | frame.M +7<br>guard +6 | stage.open -15<br>treads -8 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -8 | 99% | 4.31 |  | frame.M +6<br>stage.factory +6 | stage.open -12<br>treads -9 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -8 | 81% | 0.84 |  | stage.corridor +9<br>evasive +8 | stage.blocks -11<br>treads -9 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -8 | 58% | 0.59 |  | evasive +10<br>stage.open +8 | stage.blocks -11<br>treads -8 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -8 | 24% | 2.58 |  | melee +16<br>frame.M +10 | frame.S -17<br>stage.open -10 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -8 | 73% | 4.79 |  | evasive +14<br>stage.corridor +12 | frame.S -12<br>melee -10 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -8 | 52% | 2.13 | main.hammer | frame.S +8<br>ranged +6 | melee -18<br>treads -8 |
| far>hold | 敵が射程外 | その場に留まる | -9 | 100% | 2.01 |  | melee +10<br>evasive +9 | frame.S -12<br>stage.blocks -10 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -9 | 74% | 2.5 | device.spring | stage.blocks +10<br>evasive +9 | stage.open -11<br>treads -9 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -9 | 96% | 3.52 | main.hammer | frame.S +11<br>ranged +7 | melee -20<br>armor -14 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -9 | 69% | 2.24 | main.hammer | frame.S +13<br>ranged +6 | melee -18<br>evasive -14 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -9 | 99% | 5.44 | main.hammer sub.wire | stage.desk +13<br>frame.S +12 | evasive -14<br>stage.factory -11 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -10 | 85% | 6.93 |  | evasive +7 | treads -10<br>frame.L -10 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -10 | 97% | 2.94 |  | evasive +10<br>frame.M +8 | treads -13<br>frame.L -13 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -10 | 85% | 6.16 |  | stage.corridor +7 | treads -12<br>frame.L -12 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -10 | 98% | 1.05 |  | frame.M +7<br>stage.town +6 | stage.open -12<br>treads -11 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -10 | 94% | 0.99 |  | frame.M +7<br>guard +5 | treads -11<br>stage.open -11 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -10 | 70% | 0.76 |  | frame.M +7<br>stage.town +6 | stage.open -12<br>treads -11 |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -10 | 99% | 1.1 |  | frame.M +7<br>guard +6 | stage.open -12<br>treads -11 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -10 | 25% | 0.86 |  | evasive +10<br>frame.M +9 | frame.S -15<br>stage.open -11 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -10 | 25% | 1.41 | main.hammer | frame.S +10<br>ranged +10 | melee -31<br>armor -17 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -11 | 94% | 0.99 |  | frame.M +8<br>guard +7 | treads -10<br>stage.open -10 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -11 | 94% | 0.99 |  | frame.M +8<br>evasive +7 | treads -12<br>frame.L -12 |
| near>approach | 敵が近い（120以内） | 接近する | -11 | 69% | 0.95 |  | evasive +10<br>stage.corridor +6 | melee -11<br>stage.blocks -7 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -11 | 85% | 2.86 |  | stage.corridor +10<br>stage.desk +6 | stage.open -9<br>frame.S -8 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -11 | 89% | 4.28 | main.hammer | frame.S +10<br>ranged +6 | melee -18<br>treads -10 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -11 | 96% | 3.74 | main.hammer | frame.S +12<br>stage.desk +10 | melee -17<br>evasive -17 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -12 | 85% | 2.63 |  | stage.corridor +9<br>evasive +7 | frame.S -8<br>stage.blocks -6 |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -12 | 89% | 6.29 |  | stage.corridor +13<br>evasive +12 | stage.open -8<br>stage.blocks -8 |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -12 | 46% | 1.65 |  | evasive +14<br>stage.corridor +8 | melee -9<br>treads -7 |
| always>lunge | 常に | 踏み込み | -12 | 100% | 6.8 | main.hammer | frame.S +22<br>stage.desk +14 | melee -29<br>evasive -22 |
| far>lunge | 敵が射程外 | 踏み込み | -12 | 100% | 6.78 | main.hammer | frame.S +21<br>stage.desk +14 | melee -29<br>evasive -23 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -13 | 99% | 4.96 |  | stage.corridor +14<br>frame.M +9 | treads -14<br>frame.L -14 |
| wall>approach | 自分が壁際 | 接近する | -13 | 96% | 5.04 |  | stage.town +8<br>frame.M +7 | stage.open -12<br>frame.S -9 |
| always>keep | 常に | 射程ギリギリを保つ | -13 | 100% | 1.13 |  | frame.M +8<br>evasive +7 | frame.S -14<br>stage.open -9 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -13 | 59% | 2.6 | main.hammer | frame.S +13<br>stage.open +5 | treads -15<br>frame.L -15 |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | -13 | 99% | 5.84 | main.hammer | frame.S +21<br>ranged +9 | melee -28<br>evasive -19 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -14 | 98% | 1.05 |  | frame.M +10<br>guard +7 | treads -13<br>frame.L -13 |
| late>hold | 試合の後半（12秒から） | その場に留まる | -14 | 99% | 1.09 |  | frame.M +10<br>stage.corridor +9 | treads -13<br>frame.L -13 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -14 | 98% | 1.05 |  | frame.M +9<br>guard +8 | treads -10<br>frame.L -10 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -14 | 17% | 0.87 |  | evasive +14<br>frame.M +8 | stage.open -11<br>treads -9 |
| always>hold | 常に | その場に留まる | -15 | 100% | 1.12 |  | stage.corridor +13<br>evasive +11 | stage.open -11<br>treads -10 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -15 | 70% | 0.76 |  | evasive +9<br>frame.M +9 | treads -13<br>frame.L -13 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -15 | 99% | 5.47 |  | evasive +12<br>frame.M +10 | frame.S -15<br>stage.blocks -11 |
| late>approach | 試合の後半（12秒から） | 接近する | -15 | 99% | 1.08 |  | evasive +9<br>stage.corridor +9 | frame.S -10<br>device -8 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -15 | 4% | 0.07 |  | evasive +15<br>frame.M +8 | stage.open -10<br>frame.S -9 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -15 | 0% | 0 |  | evasive +15<br>frame.M +8 | stage.open -10<br>frame.S -9 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -15 | 0% | 0 |  | evasive +15<br>frame.M +8 | stage.open -10<br>frame.S -9 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -15 | 3% | 0.07 |  | evasive +15<br>frame.M +8 | frame.S -9<br>stage.open -8 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -15 | 4% | 0.15 |  | evasive +15<br>frame.M +8 | stage.open -8<br>frame.S -8 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -15 | 98% | 4.81 | main.hammer | frame.S +17<br>ranged +8 | melee -23<br>evasive -17 |
| wall>hold | 自分が壁際 | その場に留まる | -16 | 96% | 1.03 |  | evasive +8<br>frame.M +8 | treads -12<br>frame.L -12 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -17 | 70% | 0.76 |  | frame.M +9<br>evasive +8 | frame.S -10<br>stage.open -8 |
| always>approach | 常に | 接近する | -18 | 100% | 1.15 |  | stage.corridor +13<br>frame.M +10 | frame.S -15<br>stage.open -9 |
