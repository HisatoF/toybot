# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.47.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +48 | 99% | 4.65 | sub.shime | frame.L +11<br>treads +11 | evasive -25<br>stage.desk -14 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +38 | 92% | 3.05 | sub.shime | stage.corridor +12<br>guard +6 | evasive -23<br>stage.factory -12 |
| always>finish | 常に | 締めの一発 | +36 | 100% | 6.69 | sub.shime | guard +7<br>frame.M +6 | evasive -16<br>frame.S -9 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +27 | 98% | 4.05 | sub.shime | stage.open +9<br>guard +7 | evasive -12<br>stage.town -7 |
| always>retreat | 常に | 距離をとる | +26 | 100% | 1.09 |  | frame.L +11<br>treads +11 | melee -10<br>stage.desk -8 |
| always>place | 常に | 設置物を置く | +24 | 100% | 4.35 | device.mine | melee +19<br>armor +16 | ranged -6<br>guard -6 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +24 | 99% | 4.04 | sub.wire device.mine | stage.desk +8<br>guard +5 | stage.open -8 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +22 | 96% | 3.19 | sub.shime | stage.open +9<br>stage.corridor +7 | evasive -7<br>stage.factory -6 |
| wall>finish | 自分が壁際 | 締めの一発 | +22 | 97% | 4.24 | sub.shime | armor +8<br>melee +8 | evasive -14 |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +22 | 99% | 4.74 | sub.shime | guard +5 | frame.S -6<br>evasive -6 |
| always>dodge | 常に | 回避ダッシュ | +21 | 100% | 12.24 | legs.booster | armor +14<br>frame.L +8 | guard -12<br>stage.open -7 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +20 | 79% | 3.83 | sub.shime | frame.L +8<br>treads +8 | melee -6 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +20 | 99% | 8.7 | legs.booster | armor +18<br>frame.L +10 | guard -9<br>frame.M -6 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +19 | 99% | 3.97 | device.mine | armor +16<br>frame.L +14 | guard -7<br>stage.desk -5 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +18 | 83% | 3.32 | sub.shime | melee +7<br>stage.blocks +7 | stage.corridor -7<br>evasive -5 |
| far>finish | 敵が射程外 | 締めの一発 | +16 | 77% | 2.95 | sub.shime | stage.open +7<br>ranged +5 | melee -16<br>stage.factory -12 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +16 | 54% | 3.21 | sub.shime | frame.L +6<br>guard +6 | frame.S -13<br>stage.open -5 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +16 | 54% | 7.26 |  | evasive +26<br>stage.corridor +6 | melee -11<br>stage.desk -5 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +15 | 65% | 1.75 | sub.shime |  | armor -9<br>treads -8 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +15 | 98% | 3.65 | sub.net device.mine | melee +20 | ranged -7<br>stage.town -6 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +15 | 96% | 3.12 | device.mine | frame.L +14<br>treads +14 | frame.M -8<br>stage.blocks -6 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +13 | 84% | 2.69 | device.mine | melee +11<br>armor +7 | guard -6<br>stage.desk -5 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +13 | 55% | 4.43 | legs.booster | frame.L +23<br>treads +23 | frame.S -8<br>frame.M -6 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +13 | 99% | 6.02 | sub.net legs.booster | melee +20<br>armor +7 | ranged -7<br>stage.corridor -6 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +12 | 99% | 4.78 |  | armor +16<br>stage.corridor +15 | guard -10<br>stage.town -9 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +12 | 82% | 2.83 | device.mine | frame.L +14<br>treads +14 | stage.desk -6<br>stage.open -5 |
| late>place | 試合の後半（12秒から） | 設置物を置く | +12 | 99% | 3.17 | device.mine | armor +13<br>frame.L +11 | stage.desk -9<br>guard -5 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +12 | 97% | 6.98 | legs.booster | armor +13<br>melee +9 | guard -8<br>stage.open -5 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +11 | 97% | 3.04 | device.mine | frame.L +10<br>treads +10 | frame.M -5 |
| emelee>place | 敵が近接武器 | 設置物を置く | +11 | 25% | 1.26 | device.mine | melee +32<br>armor +19 | ranged -11<br>frame.S -11 |
| wall>place | 自分が壁際 | 設置物を置く | +11 | 96% | 3.16 | device.mine | melee +12<br>armor +11 | guard -8<br>frame.M -6 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +11 | 55% | 2.24 | device.mine | frame.L +22<br>treads +22 | frame.S -8<br>stage.open -7 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +11 | 73% | 4.22 | legs.booster | frame.S +11<br>stage.desk +8 | stage.open -6<br>melee -5 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +11 | 66% | 3.78 | legs.booster | melee +16<br>armor +15 | guard -9<br>ranged -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +11 | 97% | 5.93 | legs.booster | armor +14<br>frame.L +10 | stage.corridor -11<br>guard -5 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +11 | 99% | 8.13 | legs.booster | armor +8<br>frame.S +6 | guard -7<br>stage.corridor -6 |
| wall>retreat | 自分が壁際 | 距離をとる | +10 | 97% | 1.57 |  | stage.corridor +10<br>frame.L +8 | stage.blocks -9<br>stage.town -8 |
| always>sub | 常に | サブ武器を撃つ | +10 | 99% | 11 |  | evasive +10<br>stage.corridor +6 | stage.desk -8<br>stage.town -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +10 | 57% | 1.7 | device.mine | melee +21<br>armor +14 | ranged -7<br>guard -7 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +10 | 85% | 5.08 | legs.booster | armor +14<br>stage.factory +10 | guard -9<br>stage.corridor -8 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +10 | 83% | 6.48 | legs.booster | frame.L +15<br>treads +15 | stage.open -7<br>guard -7 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +10 | 99% | 6.4 | sub.wire legs.booster | frame.S +6 | evasive -8<br>stage.desk -5 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +9 | 99% | 6.57 |  | frame.L +10<br>treads +10 | stage.blocks -11<br>guard -5 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +9 | 97% | 3.99 |  | frame.L +13<br>treads +13 | stage.town -6<br>stage.blocks -6 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +9 | 99% | 1.04 |  | evasive +9<br>frame.L +6 | stage.desk -7 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +9 | 95% | 3.46 |  | armor +13<br>frame.L +11 | guard -10<br>stage.blocks -9 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +9 | 99% | 4 |  | evasive +8<br>armor +7 | stage.open -9<br>guard -7 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +9 | 98% | 7.44 | legs.booster | stage.desk +11<br>frame.S +10 | guard -7 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +8 | 98% | 1.02 |  | stage.corridor +6 | stage.town -8<br>stage.desk -5 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +8 | 100% | 6.08 |  | armor +12<br>melee +12 | stage.blocks -12<br>stage.town -9 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +8 | 98% | 3.56 |  | frame.L +12<br>treads +12 | guard -8<br>frame.M -7 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +8 | 71% | 2.19 |  | frame.S +8<br>frame.L +6 | stage.town -7<br>frame.M -7 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +8 | 81% | 3.66 |  | frame.L +17<br>treads +17 | stage.town -10<br>guard -7 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +8 | 97% | 3.85 | sub.net | stage.factory +8<br>frame.S +6 | frame.M -5 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +8 | 96% | 3.29 |  | frame.L +12<br>treads +12 | stage.blocks -7<br>guard -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 60% | 2.03 | sub.shime | melee +15<br>armor +5 | evasive -7<br>stage.corridor -5 |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +8 | 91% | 3.54 | sub.shime |  | melee -6<br>stage.factory -5 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +8 | 95% | 2.46 | device.mine | frame.L +11<br>treads +11 | stage.desk -9 |
| far>place | 敵が射程外 | 設置物を置く | +8 | 100% | 2.72 | device.mine | stage.town +11<br>evasive +9 | stage.desk -6 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +7 | 67% | 2.04 |  | frame.L +9<br>melee +9 |  |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +7 | 46% | 6.96 |  | frame.L +15<br>treads +15 | stage.town -8<br>frame.S -7 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +7 | 83% | 3.05 |  | stage.factory +14<br>frame.L +10 | stage.open -7<br>guard -7 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +7 | 99% | 4.4 | sub.wire | stage.factory +8<br>frame.S +6 | evasive -14<br>stage.corridor -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.71 | sub.shime | melee +21<br>armor +5 | ranged -7<br>frame.S -7 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +7 | 71% | 1.89 | device.mine | armor +8<br>frame.L +8 | stage.desk -6<br>guard -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +7 | 85% | 9.6 |  | evasive +31<br>stage.corridor +5 | stage.blocks -13<br>armor -7 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +6 | 84% | 3.89 |  | frame.L +15<br>treads +15 | stage.town -11<br>stage.blocks -10 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +6 | 54% | 7.97 |  | stage.corridor +10<br>frame.L +9 | stage.desk -10<br>stage.blocks -5 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +6 | 85% | 8.34 |  | frame.L +8<br>stage.factory +8 | stage.blocks -8<br>stage.town -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +6 | 54% | 6.63 |  | evasive +10<br>frame.L +8 | stage.town -8 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +6 | 98% | 3.32 | sub.net |  |  |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +6 | 55% | 2.02 |  | armor +14<br>melee +13 | guard -7<br>stage.blocks -6 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +6 | 71% | 1.85 | device.mine | evasive +5<br>frame.S +5 | melee -9<br>stage.open -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +6 | 25% | 2.86 | legs.booster | melee +17<br>armor +11 | ranged -6<br>frame.S -6 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +5 | 72% | 0.76 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +5 | 25% | 0.25 |  | melee +11<br>armor +10 | stage.town -6<br>frame.S -5 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +5 | 99% | 5.54 | sub.net |  |  |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +5 | 97% | 2.67 |  | frame.L +15<br>treads +15 | stage.blocks -9<br>frame.S -8 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +5 | 99% | 7.67 |  | stage.factory +10<br>armor +9 | stage.town -6<br>stage.desk -5 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +5 | 93% | 2.45 |  | frame.L +6<br>treads +6 | frame.M -6 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +5 | 25% | 1.61 |  | melee +15<br>armor +14 | ranged -5<br>guard -5 |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +5 | 27% | 0.87 | sub.shime | frame.L +6<br>melee +6 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +5 | 24% | 0.75 | device.mine | frame.L +12<br>treads +12 |  |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +5 | 94% | 5.71 | legs.booster | stage.desk +9<br>frame.S +6 | stage.blocks -7<br>treads -5 |
| always>strafe | 常に | 横に回り込む | +4 | 100% | 1.15 |  | evasive +13<br>frame.L +11 | stage.town -7<br>guard -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +4 | 99% | 4.45 |  | stage.corridor +10 | stage.town -9 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +4 | 54% | 2.98 |  | frame.L +12<br>treads +12 | stage.town -7 |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +4 | 15% | 0.62 |  | stage.factory +19 |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +4 | 64% | 2.01 | sub.shime | stage.corridor +10 |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +4 | 40% | 1.5 | device.mine | stage.town +12<br>guard +5 |  |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +4 | 79% | 2.44 | device.mine | stage.blocks +8 |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +4 | 18% | 1.17 | legs.booster | evasive +15 |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +4 | 72% | 2.65 | device.spring legs.booster | armor +13<br>melee +13 |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +3 | 72% | 2.71 | device.spring | frame.S +8 | stage.desk -12<br>frame.M -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +3 | 99% | 4.62 |  | frame.L +10<br>treads +10 | stage.blocks -10<br>stage.town -6 |
| always>hide | 常に | 障害物に隠れる | +3 | 83% | 0.87 |  | stage.desk +13<br>evasive +12 | melee -15<br>stage.town -13 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +3 | 71% | 7.36 |  | frame.L +11<br>treads +11 | frame.S -7 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 33% | 4.78 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +3 | 72% | 2.1 |  |  |  |
| far>focus | 敵が射程外 | 集中射撃 | +3 | 100% | 3.48 |  | stage.factory +11<br>stage.corridor +8 | stage.town -13<br>stage.blocks -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +3 | 54% | 2.72 |  | stage.corridor +6<br>stage.desk +6 | stage.town -7<br>stage.open -5 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +3 | 81% | 3.51 |  | stage.corridor +6<br>evasive +5 | stage.town -8 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +3 | 68% | 1.89 | device.spring | stage.open +12<br>stage.town +10 | stage.desk -15<br>stage.corridor -6 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +3 | 96% | 3.23 |  | frame.S +8<br>stage.factory +8 |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | +3 | 99% | 3.85 |  | stage.factory +10<br>stage.corridor +8 | stage.town -11 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +3 | 98% | 6.85 |  | armor +9<br>stage.corridor +8 | stage.town -13<br>stage.blocks -11 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +3 | 43% | 2.55 | main.hammer |  | evasive -20 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +3 | 100% | 3.15 |  | stage.corridor +9<br>frame.L +8 | stage.town -11<br>stage.blocks -5 |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | +3 | 76% | 2.89 |  | frame.L +6<br>stage.open +6 | frame.M -5 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +3 | 17% | 0.64 | sub.shime | stage.factory +17 |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +3 | 18% | 0.65 | device.mine | evasive +11 |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +3 | 40% | 1.51 | device.mine | stage.town +6 |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +3 | 31% | 0.74 | device.mine | frame.L +6<br>melee +6 |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +3 | 16% | 0.46 | device.mine | stage.factory +13 |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 18% | 1.26 |  | evasive +11 |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +3 | 79% | 6.24 | legs.booster | stage.desk +8<br>armor +7 | stage.open -5 |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | +2 | 34% | 1.45 |  | stage.factory +5 | stage.town -5 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +2 | 16% | 0.17 |  | stage.factory +7 |  |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +2 | 76% | 1.2 |  | stage.corridor +7<br>frame.L +5 |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +2 | 84% | 2.91 |  | stage.factory +12<br>frame.L +8 | stage.town -7 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +2 | 99% | 5.22 | sub.net |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | +2 | 16% | 0.17 |  | stage.factory +5 |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +2 | 72% | 2.79 | device.spring | frame.L +7<br>stage.open +7 | frame.M -5 |
| always>focus | 常に | 集中射撃 | +2 | 100% | 5.97 |  | stage.corridor +9<br>frame.L +6 | stage.town -8 |
| wall>focus | 自分が壁際 | 集中射撃 | +2 | 95% | 3.59 |  | frame.L +6<br>stage.corridor +6 | stage.town -10 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | +2 | 31% | 0.73 |  | frame.L +6<br>treads +6 |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | +2 | 76% | 2.96 |  | stage.open +8<br>stage.corridor +5 | stage.town -5 |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | +2 | 99% | 7.89 |  | stage.factory +12<br>stage.corridor +11 | stage.town -12<br>stage.blocks -10 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +2 | 72% | 2.07 |  | stage.corridor +8<br>evasive +5 | stage.town -7 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +2 | 76% | 2.38 | sub.shime device.spring | melee +6<br>stage.open +5 |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | +2 | 84% | 8.02 |  | evasive +18<br>stage.factory +11 | stage.town -9<br>treads -7 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +2 | 71% | 3.12 | device.spring | stage.town +11 | stage.desk -9<br>stage.corridor -7 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +2 | 99% | 11.26 |  | evasive +12<br>stage.factory +9 | stage.blocks -9<br>treads -8 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +1 | 18% | 1.17 |  |  |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | +1 | 16% | 0.17 |  |  |  |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | +1 | 15% | 0.29 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 94% | 0.97 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 18% | 1.24 |  | evasive +6<br>stage.open +6 |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +1 | 39% | 5.4 |  |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +1 | 72% | 2.98 | device.spring | stage.blocks +6 | stage.desk -10 |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | +1 | 15% | 0.22 |  | stage.factory +5 |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | +1 | 46% | 0.81 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 25% | 0.25 |  | evasive +5 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +1 | 18% | 1.17 |  |  |  |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | +1 | 34% | 1.45 |  | evasive +7 | stage.town -5 |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | +1 | 15% | 0.24 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | +1 | 34% | 1.49 |  |  |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | +1 | 15% | 0.23 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +1 | 33% | 3.88 |  |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | +1 | 71% | 3.21 |  | evasive +7<br>stage.factory +5 | stage.town -10 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +1 | 72% | 2.02 |  | evasive +13<br>stage.desk +11 | treads -11<br>stage.blocks -11 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +1 | 80% | 3.54 |  | stage.factory +9<br>evasive +7 | stage.town -10<br>stage.blocks -7 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | +1 | 16% | 0.17 |  |  |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 93% | 2.59 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 39% | 1.95 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 55% | 1.5 |  | frame.L +7<br>treads +7 | stage.town -5 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 18% | 0.67 |  | evasive +5 |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | +1 | 39% | 1.89 |  |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | +1 | 15% | 0.44 |  | stage.factory +7 |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | +1 | 46% | 1.23 |  |  |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +1 | 18% | 0.71 |  | evasive +5 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +1 | 39% | 1.88 |  | evasive +5 |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | +1 | 31% | 0.86 |  | stage.factory +6 |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +1 | 68% | 2.25 | device.spring | evasive +9<br>melee +7 | stage.desk -8<br>stage.corridor -7 |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | +1 | 14% | 0.44 |  | stage.factory +5 |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | +1 | 4% | 0.06 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | +1 | 4% | 0.07 | sub.shime |  |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | +1 | 47% | 1.27 | sub.shime |  |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | +1 | 13% | 0.32 | device.mine |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +1 | 40% | 6.36 |  |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +1 | 97% | 6.1 |  | evasive +11<br>stage.factory +10 | treads -10<br>frame.L -10 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | +1 | 16% | 1.4 |  |  |  |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +1 | 39% | 3.48 | legs.booster |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +1 | 73% | 2.87 | legs.booster |  | stage.corridor -8<br>melee -6 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +1 | 39% | 3.96 | legs.booster |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | +1 | 34% | 1.37 | legs.booster |  | stage.factory -5 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +1 | 16% | 0.94 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | +1 | 15% | 0.67 | legs.booster |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 39% | 3.95 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 18% | 1.11 |  |  |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | 0 | 16% | 0.17 |  | evasive +5 |  |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | 0 | 15% | 0.29 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 39% | 4.27 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | 0 | 72% | 2.97 |  | stage.factory +11<br>evasive +5 | stage.desk -6<br>stage.blocks -6 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | 0 | 98% | 1.04 |  | evasive +15<br>stage.factory +6 | stage.town -10 |
| far>strafe | 敵が射程外 | 横に回り込む | 0 | 100% | 4.95 |  | stage.factory +10<br>evasive +9 | stage.town -7<br>stage.blocks -6 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 67% | 1.82 |  | evasive +5<br>stage.open +5 | stage.town -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | 0 | 85% | 7.29 |  | stage.corridor +8<br>stage.factory +7 | stage.blocks -9<br>stage.town -7 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | 0 | 39% | 4.3 |  |  |  |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | 0 | 76% | 0.99 |  | stage.corridor +8<br>evasive +5 | stage.town -6 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | 0 | 67% | 1.59 |  |  | stage.town -5 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 18% | 1.15 |  |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 16% | 0.17 |  |  |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | 0 | 57% | 1.32 |  | stage.desk +7<br>evasive +5 | treads -5<br>stage.town -5 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 15% | 0.97 |  |  |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | 0 | 82% | 6.39 |  | stage.corridor +10<br>stage.desk +5 | stage.town -14<br>stage.blocks -8 |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | 0 | 13% | 0.2 |  | evasive +5 | stage.town -6 |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 25% | 1.3 |  |  |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | 0 | 83% | 2.84 |  | stage.open +7<br>evasive +6 | stage.blocks -6<br>stage.desk -5 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | 0 | 72% | 2.09 |  | stage.factory +6<br>evasive +5 | stage.blocks -5 |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | 0 | 14% | 0.34 |  | stage.factory +5 |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 41% | 0.71 | main.hammer | frame.S +5 | evasive -6 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | 0 | 18% | 0.93 | main.hammer |  |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | 0 | 43% | 2.57 | main.hammer | frame.S +7 | evasive -17<br>melee -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | 0 | 61% | 1.03 | main.hammer | stage.factory +11 | evasive -9<br>stage.corridor -7 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 7% | 0.09 | main.hammer |  |  |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | 0 | 69% | 3.21 | main.hammer | stage.town +7<br>frame.S +6 | melee -6<br>evasive -5 |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 1% | 0.01 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | 0 | 4% | 0.05 | sub.shime |  |  |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | 0 | 47% | 1.04 | device.mine |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 68% | 4.38 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 72% | 5.05 |  | stage.factory +11<br>evasive +8 | stage.blocks -9<br>treads -5 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | 0 | 35% | 1.94 |  |  | treads -7<br>frame.L -7 |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | 0 | 14% | 0.83 |  |  |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | 0 | 100% | 5.69 | legs.booster | stage.factory +9<br>stage.town +6 | melee -8<br>stage.open -7 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 39% | 3.93 |  | evasive +5 |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | -1 | 34% | 1.4 |  | evasive +8 | treads -9<br>stage.town -9 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 39% | 3.48 |  |  |  |
| far>retreat | 敵が射程外 | 距離をとる | -1 | 100% | 3.55 |  | stage.corridor +13<br>evasive +6 | stage.desk -7<br>stage.blocks -5 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | -1 | 39% | 3.76 |  |  |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -1 | 72% | 3.53 |  | stage.factory +10<br>evasive +6 | stage.blocks -8<br>treads -5 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -1 | 99% | 6.58 | sub.wire | stage.factory +5 |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -1 | 39% | 3.7 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -1 | 72% | 3.13 |  | evasive +7<br>stage.factory +6 | stage.desk -6<br>stage.town -5 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 54% | 5.86 |  | stage.corridor +6<br>stage.factory +5 | stage.blocks -6 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 39% | 3.79 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -1 | 99% | 6.51 | sub.wire |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | -1 | 83% | 3.84 |  | evasive +11<br>stage.desk +8 | stage.town -14<br>stage.blocks -10 |
| wall>hide | 自分が壁際 | 障害物に隠れる | -1 | 81% | 6.99 |  | stage.corridor +10<br>evasive +6 | stage.town -11<br>treads -5 |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | -1 | 29% | 1.32 |  |  | treads -7<br>stage.town -7 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 82% | 4.14 | sub.net | evasive +5 |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -1 | 82% | 5.26 | sub.wire | stage.open +5 |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -1 | 60% | 2.47 | device.spring | stage.blocks +5<br>stage.town +5 | stage.corridor -8<br>stage.desk -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | -1 | 98% | 3.51 |  | stage.corridor +5 | stage.town -7 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -1 | 98% | 6.97 |  | evasive +13<br>stage.corridor +8 | stage.town -16<br>stage.desk -6 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -1 | 85% | 4.96 |  | stage.factory +13<br>melee +5 | stage.town -10<br>treads -6 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -1 | 93% | 5.08 |  | evasive +10<br>stage.corridor +8 | stage.blocks -6<br>treads -5 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -1 | 15% | 0.61 | main.hammer |  | stage.factory -7 |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -1 | 22% | 0.6 | main.hammer | frame.L +5<br>treads +5 |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | -1 | 39% | 1.66 |  |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 40% | 7.26 |  |  |  |
| far>guard | 敵が射程外 | 盾を構える | -1 | 100% | 8.06 |  | evasive +8<br>frame.S +6 | stage.blocks -7<br>treads -6 |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -1 | 46% | 2.5 |  | evasive +5 | treads -5<br>frame.L -5 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | -2 | 72% | 3.33 |  | evasive +14<br>stage.factory +9 | treads -11<br>frame.L -11 |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 39% | 3.47 |  | evasive +7 |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -2 | 99% | 6.6 | sub.wire | evasive +9 |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -2 | 72% | 0.77 |  | evasive +11<br>stage.desk +7 | stage.town -10<br>stage.blocks -7 |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | -2 | 46% | 0.99 |  | evasive +5 |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -2 | 25% | 0.25 |  | evasive +5 | melee -8<br>stage.blocks -5 |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -2 | 99% | 4.94 | sub.net |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -2 | 21% | 0.21 |  | evasive +6 | melee -10<br>stage.town -5 |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -2 | 37% | 0.74 |  | evasive +5 | treads -7<br>frame.L -7 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | -2 | 99% | 3.66 | sub.wire |  |  |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -2 | 97% | 4.76 | main.hammer sub.net | stage.corridor +7<br>stage.open +5 | stage.factory -11<br>stage.blocks -7 |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | -2 | 46% | 1.01 |  |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -2 | 98% | 10.56 |  | evasive +11<br>stage.corridor +8 | frame.S -7 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -2 | 93% | 7.57 |  | evasive +8<br>stage.corridor +5 | stage.town -6<br>frame.S -5 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -2 | 99% | 6.72 | sub.wire | evasive +10 |  |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | -2 | 77% | 9.54 |  | evasive +7 | stage.town -6 |
| late>guard | 試合の後半（12秒から） | 盾を構える | -2 | 99% | 11.9 |  | evasive +11<br>stage.corridor +7 | frame.S -6 |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | -2 | 45% | 1.88 | legs.booster |  | treads -7<br>frame.L -7 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -3 | 72% | 2.63 | device.spring | frame.S +10<br>stage.open +9 | melee -14<br>stage.desk -7 |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -3 | 34% | 1.45 |  | evasive +7<br>stage.factory +5 | treads -9<br>frame.L -9 |
| wall>strafe | 自分が壁際 | 横に回り込む | -3 | 97% | 4.72 |  | evasive +12<br>stage.factory +12 | stage.town -10<br>treads -7 |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | -3 | 99% | 1.08 |  | evasive +13<br>stage.factory +8 | stage.open -6<br>stage.blocks -6 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -3 | 84% | 2.61 |  | stage.factory +9 | stage.town -5 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -3 | 96% | 5.36 |  | stage.corridor +10<br>evasive +8 | stage.town -9<br>melee -8 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -3 | 0% | 0 | sub.net |  |  |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -3 | 0% | 0 | sub.wire | frame.S +10 | guard -6<br>frame.M -5 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -3 | 72% | 6.15 |  | evasive +9<br>guard +7 | frame.S -7<br>treads -6 |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  | evasive +8<br>ranged +5 | melee -14<br>treads -5 |
| near>hold | 敵が近い（120以内） | その場に留まる | -4 | 67% | 1.39 |  | evasive +11<br>frame.S +8 | melee -14<br>treads -10 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -4 | 99% | 6.68 | sub.wire | evasive +8<br>frame.S +7 | stage.open -5 |
| emelee>approach | 敵が近接武器 | 接近する | -4 | 25% | 0.25 |  | evasive +8<br>ranged +5 | melee -15<br>stage.town -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | -4 | 72% | 4.66 |  | stage.factory +10<br>stage.open +6 | stage.blocks -11<br>treads -6 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -4 | 72% | 2.63 | device.spring | frame.S +10<br>stage.open +6 | melee -16<br>stage.corridor -8 |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | -4 | 46% | 1.09 |  | evasive +6 | treads -8<br>frame.L -8 |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -4 | 76% | 0.94 |  | evasive +5 | treads -5<br>frame.L -5 |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -4 | 64% | 0.76 |  | evasive +6<br>stage.open +6 | treads -6<br>stage.town -6 |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | -4 | 82% | 0.85 |  | evasive +11<br>stage.corridor +10 | stage.town -12<br>treads -6 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | -4 | 65% | 1.8 | main.hammer device.spring | frame.S +7 | stage.factory -7<br>treads -5 |
| emelee>guard | 敵が近接武器 | 盾を構える | -4 | 25% | 3.35 |  |  | melee -13 |
| wall>guard | 自分が壁際 | 盾を構える | -4 | 96% | 10.2 |  | stage.corridor +11<br>evasive +6 | stage.town -9<br>frame.S -6 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -4 | 99% | 6.14 | sub.net | stage.factory +5 | stage.open -5 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -5 | 54% | 5.79 |  | stage.corridor +7<br>evasive +5 | treads -15<br>frame.L -15 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -5 | 99% | 4.73 | sub.net |  | stage.open -6 |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -5 | 46% | 0.63 |  | stage.corridor +7<br>evasive +6 | treads -8<br>frame.L -8 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -5 | 99% | 4.86 | sub.net | stage.factory +5 | stage.open -6 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -5 | 99% | 6.55 | sub.wire | melee +5 |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -5 | 85% | 6.47 |  | stage.desk +6<br>evasive +5 | treads -7<br>frame.L -7 |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | -5 | 46% | 0.71 |  | evasive +5<br>frame.M +5 | treads -9<br>frame.L -9 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -5 | 59% | 0.61 |  | stage.factory +9<br>stage.open +7 | stage.town -11<br>stage.blocks -9 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -5 | 77% | 5.31 |  | frame.L +12<br>treads +12 | frame.S -12<br>stage.town -9 |
| always>guard | 常に | 盾を構える | -5 | 100% | 18.94 |  | evasive +21<br>stage.factory +11 | stage.blocks -17<br>melee -12 |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | -6 | 76% | 0.9 |  | evasive +9<br>frame.M +6 | treads -10<br>frame.L -10 |
| far>approach | 敵が射程外 | 接近する | -6 | 100% | 5.58 |  | melee +7<br>evasive +6 | treads -6<br>stage.town -6 |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | -6 | 76% | 0.9 |  | evasive +7<br>stage.corridor +6 | treads -8<br>frame.L -8 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -6 | 94% | 0.99 |  | evasive +10<br>stage.factory +9 | stage.blocks -7<br>treads -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -6 | 81% | 0.84 |  | stage.corridor +10<br>stage.open +8 | stage.town -14<br>treads -6 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -6 | 78% | 0.79 |  | stage.corridor +8<br>stage.open +8 | stage.town -11<br>treads -7 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -6 | 75% | 4.87 |  | evasive +15<br>stage.corridor +11 | melee -12<br>stage.town -10 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -6 | 57% | 2.78 |  | stage.factory +13<br>evasive +12 | stage.town -9<br>stage.blocks -8 |
| wall>lunge | 自分が壁際 | 踏み込み | -6 | 93% | 3.85 | main.hammer | frame.S +15<br>stage.blocks +8 | evasive -13<br>treads -12 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -6 | 88% | 3.65 | main.hammer | frame.S +11 | evasive -12<br>frame.M -6 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -7 | 54% | 5.44 |  | frame.S +7<br>stage.factory +7 | treads -15<br>frame.L -15 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -7 | 100% | 2.79 |  | stage.factory +15<br>melee +7 | stage.open -9 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -7 | 97% | 2.39 |  | evasive +9<br>stage.factory +7 | stage.open -7<br>treads -6 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -7 | 70% | 3.1 |  | stage.factory +12<br>evasive +11 | stage.town -10<br>treads -8 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -7 | 53% | 5 |  | evasive +13<br>stage.factory +9 | frame.S -16<br>stage.town -12 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -7 | 72% | 2.49 | device.spring | evasive +8<br>stage.blocks +5 | stage.desk -9 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -7 | 89% | 2.12 | main.hammer | frame.S +9 | treads -14<br>frame.L -14 |
| far>hold | 敵が射程外 | その場に留まる | -8 | 100% | 1.98 |  | stage.factory +13<br>melee +10 | stage.town -13<br>stage.open -8 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -8 | 85% | 6.76 |  | stage.factory +8<br>frame.S +7 | treads -15<br>frame.L -15 |
| near>approach | 敵が近い（120以内） | 接近する | -8 | 67% | 0.92 |  | evasive +11<br>stage.factory +10 | melee -12<br>treads -11 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -8 | 85% | 6.1 |  | evasive +8<br>stage.corridor +8 | treads -18<br>frame.L -18 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -8 | 24% | 2.61 |  | melee +20<br>evasive +15 | stage.town -11<br>frame.S -11 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -8 | 51% | 2.21 | main.hammer | frame.S +8<br>ranged +5 | melee -15<br>treads -8 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -9 | 94% | 1 |  | evasive +9<br>frame.M +8 | treads -11<br>frame.L -11 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -9 | 84% | 2.63 |  | evasive +11<br>stage.factory +6 | treads -9<br>frame.L -9 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -9 | 97% | 2.98 |  | stage.factory +9<br>frame.M +8 | treads -14<br>frame.L -14 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -9 | 84% | 2.67 |  | evasive +12<br>stage.factory +5 | stage.town -9<br>melee -6 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -9 | 97% | 2.74 |  | stage.factory +11<br>evasive +6 | treads -10<br>frame.L -10 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -9 | 99% | 4.25 |  | stage.factory +11<br>evasive +8 | treads -8<br>frame.L -8 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -9 | 96% | 3.54 | main.hammer | frame.S +11<br>ranged +5 | evasive -15<br>melee -14 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -9 | 25% | 1.41 | main.hammer | frame.S +9<br>ranged +9 | melee -27<br>armor -10 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -9 | 99% | 5.41 | main.hammer sub.wire | frame.S +12<br>stage.desk +8 | evasive -13<br>guard -8 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -10 | 97% | 2.98 |  | stage.factory +13<br>stage.corridor +10 | stage.town -9<br>stage.open -8 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -10 | 98% | 1.06 |  | stage.factory +12<br>evasive +8 | treads -9<br>frame.L -9 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -10 | 94% | 0.99 |  | stage.factory +11<br>evasive +7 | treads -9<br>frame.L -9 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -10 | 72% | 0.77 |  | stage.factory +10<br>evasive +7 | treads -8<br>stage.open -8 |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -10 | 99% | 1.09 |  | stage.factory +10<br>stage.corridor +7 | stage.open -8<br>treads -7 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -10 | 68% | 2.24 | main.hammer | frame.S +15<br>ranged +6 | melee -18<br>evasive -16 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -11 | 94% | 0.99 |  | stage.factory +11<br>evasive +9 | treads -10<br>frame.L -10 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -11 | 25% | 0.85 |  | evasive +15<br>stage.factory +11 | frame.S -9<br>stage.town -8 |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -11 | 89% | 6.2 |  | evasive +19<br>stage.corridor +9 | stage.town -10<br>frame.S -5 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -11 | 95% | 3.89 | main.hammer | frame.S +20<br>stage.town +7 | evasive -19<br>melee -17 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -12 | 98% | 1.05 |  | stage.factory +10<br>evasive +9 | treads -14<br>frame.L -14 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -12 | 99% | 5.01 |  | evasive +11<br>stage.factory +10 | treads -15<br>frame.L -15 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -12 | 98% | 1.07 |  | stage.factory +12<br>evasive +9 | treads -8<br>stage.town -8 |
| always>keep | 常に | 射程ギリギリを保つ | -12 | 100% | 1.16 |  | stage.factory +16<br>evasive +9 | treads -11<br>frame.L -11 |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -12 | 47% | 1.83 |  | evasive +17<br>stage.factory +7 | stage.town -14<br>melee -8 |
| always>lunge | 常に | 踏み込み | -12 | 100% | 6.88 | main.hammer | frame.S +28<br>ranged +8 | melee -24<br>evasive -21 |
| far>lunge | 敵が射程外 | 踏み込み | -12 | 100% | 6.86 | main.hammer | frame.S +28<br>ranged +8 | melee -24<br>evasive -21 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -12 | 98% | 4.88 | main.hammer | frame.S +23<br>ranged +7 | melee -22<br>evasive -18 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -12 | 89% | 4.27 | main.hammer | frame.S +14<br>stage.town +8 | melee -16<br>evasive -11 |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | -12 | 99% | 5.72 | main.hammer | frame.S +24<br>ranged +7 | melee -20<br>evasive -19 |
| wall>hold | 自分が壁際 | その場に留まる | -13 | 97% | 1.06 |  | evasive +13<br>stage.factory +13 | treads -17<br>frame.L -17 |
| late>hold | 試合の後半（12秒から） | その場に留まる | -13 | 99% | 1.07 |  | stage.factory +15<br>evasive +14 | treads -12<br>frame.L -12 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -13 | 72% | 0.78 |  | evasive +12<br>stage.factory +11 | stage.blocks -10<br>treads -7 |
| wall>approach | 自分が壁際 | 接近する | -13 | 97% | 5.07 |  | evasive +12<br>stage.factory +8 | stage.open -10<br>treads -9 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -13 | 17% | 0.92 |  | stage.factory +25<br>evasive +19 | stage.town -13<br>treads -10 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -14 | 72% | 0.76 |  | stage.factory +14<br>evasive +9 | treads -15<br>frame.L -15 |
| late>approach | 試合の後半（12秒から） | 接近する | -14 | 99% | 1.08 |  | evasive +13<br>stage.factory +8 | stage.town -9<br>treads -8 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -14 | 60% | 2.62 | main.hammer | frame.S +14<br>device +5 | melee -11<br>treads -9 |
| always>hold | 常に | その場に留まる | -15 | 100% | 1.12 |  | evasive +14<br>stage.corridor +12 | treads -13<br>frame.L -13 |
| always>approach | 常に | 接近する | -15 | 100% | 1.15 |  | evasive +15<br>stage.factory +12 | stage.town -11<br>frame.S -10 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -15 | 99% | 5.49 |  | evasive +12<br>frame.M +9 | stage.town -11<br>frame.S -10 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -15 | 5% | 0.16 |  | evasive +21<br>stage.factory +10 | stage.town -11<br>treads -10 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -16 | 4% | 0.12 |  | evasive +22<br>stage.factory +10 | treads -10<br>stage.town -10 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -16 | 0% | 0 |  | evasive +22<br>stage.factory +11 | treads -10<br>stage.town -10 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -16 | 0% | 0 |  | evasive +22<br>stage.factory +11 | treads -10<br>stage.town -10 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -16 | 4% | 0.1 |  | evasive +22<br>stage.factory +11 | treads -10<br>stage.town -10 |
