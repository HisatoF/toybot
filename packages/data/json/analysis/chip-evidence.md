# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.18.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +40 | 100% | 4.81 | sub.shime | guard +12<br>frame.M +10 | frame.S -23<br>stage.factory -9 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +38 | 98% | 3.51 | sub.shime | guard +12<br>frame.M +9 | frame.S -21<br>device -10 |
| always>finish | 常に | 締めの一発 | +36 | 100% | 5.68 | sub.shime | guard +10<br>stage.open +10 | frame.S -21<br>stage.factory -8 |
| always>dodge | 常に | 回避ダッシュ | +29 | 100% | 14.83 | legs.booster | frame.M +7<br>stage.corridor +7 | frame.S -16<br>stage.blocks -8 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +25 | 100% | 9.74 | legs.booster | armor +8<br>stage.corridor +8 | frame.S -15<br>stage.blocks -10 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +22 | 99% | 2.96 | sub.shime | evasive +13<br>guard +8 | device -10<br>frame.S -9 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +22 | 99% | 4.21 | sub.wire device.mine | melee +19<br>guard +11 | armor -8<br>stage.open -7 |
| always>strafe | 常に | 横に回り込む | +21 | 100% | 1.18 |  | evasive +6<br>ranged +6 | melee -19<br>frame.S -11 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +20 | 99% | 7.86 | legs.booster | stage.corridor +9<br>armor +8 | frame.S -20<br>stage.factory -7 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +18 | 100% | 4.32 |  | frame.L +12<br>treads +12 | melee -26<br>frame.S -9 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +18 | 64% | 2.51 | sub.shime | evasive +20<br>stage.open +9 | melee -8<br>frame.S -8 |
| always>place | 常に | 設置物を置く | +18 | 100% | 4.68 | device.mine | melee +13<br>frame.M +10 | stage.blocks -15<br>frame.S -14 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +17 | 99% | 2.96 |  | frame.L +8<br>treads +8 | melee -17<br>frame.S -13 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +17 | 100% | 5.1 | sub.wire | guard +14<br>frame.M +7 | treads -15<br>frame.L -15 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +17 | 100% | 3.96 | sub.net device.mine | melee +41<br>frame.M +9 | frame.S -15<br>ranged -14 |
| wall>finish | 自分が壁際 | 締めの一発 | +16 | 88% | 2.9 | sub.shime | melee +7<br>stage.blocks +5 | stage.corridor -14<br>frame.S -7 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +16 | 72% | 3.09 | sub.shime | evasive +21<br>stage.open +11 | stage.corridor -8<br>frame.S -6 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +16 | 100% | 4.32 | device.mine | evasive +14<br>melee +13 | frame.S -12<br>stage.blocks -11 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +16 | 100% | 7.44 | sub.wire legs.booster | melee +20<br>stage.blocks +11 | stage.corridor -14<br>frame.S -9 |
| far>finish | 敵が射程外 | 締めの一発 | +15 | 72% | 2.34 | sub.shime | evasive +18<br>stage.open +17 | melee -15<br>stage.factory -8 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +15 | 96% | 8.16 | legs.booster | evasive +5<br>stage.open +5 | stage.blocks -7 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +15 | 98% | 8.12 | legs.booster | stage.factory +6 | stage.blocks -7<br>frame.S -5 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +15 | 77% | 6.98 | legs.booster | frame.L +7<br>treads +7 | melee -9<br>stage.blocks -6 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +14 | 39% | 3.84 | legs.booster | guard +14<br>frame.M +12 | treads -14<br>frame.S -14 |
| always>retreat | 常に | 距離をとる | +13 | 100% | 1.13 |  | evasive +17<br>frame.M +8 | treads -27<br>frame.L -27 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +13 | 92% | 2.13 | sub.shime | evasive +15<br>guard +6 | stage.corridor -8<br>device -7 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +13 | 77% | 1.93 | sub.shime | evasive +10<br>melee +6 | device -6 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +13 | 77% | 2.92 | device.mine | evasive +19<br>guard +8 | armor -9<br>treads -8 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +13 | 90% | 7.7 | legs.booster |  | stage.blocks -7 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +13 | 47% | 3.23 | legs.booster | melee +15<br>frame.M +10 | treads -13<br>frame.L -13 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +13 | 100% | 6.22 | sub.net legs.booster | melee +20<br>frame.M +13 | treads -23<br>frame.L -23 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +12 | 94% | 1.04 |  |  | melee -12 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +12 | 73% | 2.64 | device.mine | evasive +26<br>stage.corridor +9 | stage.blocks -10<br>armor -8 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +12 | 83% | 5.88 | legs.booster |  | melee -6<br>stage.corridor -5 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +11 | 100% | 7.04 |  | evasive +14<br>frame.M +5 | treads -15<br>frame.L -15 |
| far>lunge | 敵が射程外 | 踏み込み | +11 | 99% | 5.76 | main.hammer | frame.S +12 | armor -7<br>treads -6 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +11 | 88% | 5.12 |  | stage.blocks +5 | treads -9<br>frame.L -9 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +11 | 88% | 4.2 |  | frame.M +9<br>guard +9 | treads -11<br>frame.S -11 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +11 | 83% | 3.25 |  | stage.factory +9<br>frame.M +7 | treads -9<br>frame.L -9 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +11 | 100% | 3.63 | device.mine | melee +11<br>stage.open +9 | frame.S -11<br>stage.blocks -10 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +10 | 99% | 4.63 |  | evasive +10<br>guard +10 | treads -15<br>frame.L -15 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +10 | 75% | 8.01 |  | frame.L +8<br>treads +8 | melee -8 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +10 | 92% | 2.91 | device.mine | evasive +10<br>stage.corridor +9 | stage.blocks -10<br>frame.S -8 |
| far>retreat | 敵が射程外 | 距離をとる | +9 | 100% | 2.91 |  | evasive +13<br>frame.S +5 | treads -18<br>frame.L -18 |
| far>strafe | 敵が射程外 | 横に回り込む | +9 | 100% | 30.53 |  | stage.open +7<br>evasive +6 | melee -7<br>stage.blocks -5 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +9 | 59% | 1.91 |  | guard +8<br>frame.M +7 | frame.S -9<br>treads -7 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +9 | 65% | 2.51 |  | guard +5<br>melee +5 | treads -10<br>frame.L -10 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +9 | 96% | 3.11 | device.mine | melee +8<br>guard +5 | frame.S -7 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +9 | 75% | 6.09 | legs.booster | frame.L +8<br>treads +8 | melee -9<br>frame.S -9 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +8 | 42% | 2.11 | main.hammer | guard +8 | treads -8<br>frame.L -8 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +8 | 70% | 2.95 | sub.net | melee +9<br>guard +8 | evasive -13<br>stage.corridor -5 |
| emelee>place | 敵が近接武器 | 設置物を置く | +8 | 25% | 1.57 | device.mine | melee +23<br>frame.M +5 | ranged -8<br>frame.S -8 |
| wall>place | 自分が壁際 | 設置物を置く | +8 | 96% | 3.3 | device.mine | melee +17<br>frame.M +7 | frame.S -10<br>stage.blocks -7 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +8 | 77% | 10.28 |  | evasive +24 | treads -11<br>frame.L -11 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +8 | 39% | 3.02 | legs.booster | guard +8<br>frame.M +7 | treads -8<br>frame.S -8 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +7 | 91% | 0.99 |  | frame.L +5<br>stage.corridor +5 | melee -7<br>frame.S -7 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +7 | 56% | 6.71 |  | stage.factory +8<br>frame.L +7 | stage.open -7 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +7 | 94% | 3.81 |  | evasive +6 | melee -7<br>stage.blocks -5 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +7 | 99% | 3.31 | sub.net | stage.open +8<br>frame.L +5 |  |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +7 | 77% | 2.08 |  | stage.factory +6 | treads -9<br>frame.L -9 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +7 | 69% | 2.12 |  | guard +7<br>frame.M +6 | treads -9<br>frame.L -9 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +7 | 71% | 2.07 |  | melee +11 | evasive -9<br>treads -7 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.5 | sub.shime | melee +21<br>armor +13 | ranged -7<br>frame.S -7 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +7 | 56% | 1.7 | sub.shime device.spring | melee +14<br>armor +7 | evasive -7<br>ranged -5 |
| far>place | 敵が射程外 | 設置物を置く | +7 | 100% | 2.66 | device.mine | evasive +25<br>stage.factory +9 | stage.blocks -18<br>treads -11 |
| near>place | 敵が近い（120以内） | 設置物を置く | +7 | 36% | 1.59 | device.mine | melee +20 | ranged -7<br>frame.S -7 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +7 | 65% | 1.93 | device.mine | evasive +13<br>stage.factory +10 | treads -7<br>stage.open -7 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +6 | 65% | 7.76 |  |  | stage.open -6 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +6 | 75% | 8.42 |  | evasive +12 | stage.corridor -7 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +6 | 77% | 8.19 |  |  | stage.corridor -8 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +6 | 99% | 5.87 | sub.net | stage.open +8<br>frame.L +7 | stage.blocks -8<br>frame.M -6 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +6 | 37% | 1.45 | sub.shime | melee +19<br>armor +10 | ranged -6<br>frame.S -6 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +6 | 84% | 2.31 | device.mine | evasive +9<br>melee +7 | stage.blocks -6<br>frame.S -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +6 | 25% | 3.4 | legs.booster | melee +17<br>frame.M +6 | treads -9<br>frame.L -9 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +5 | 77% | 9.07 |  | evasive +5 | frame.S -7<br>device -7 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +5 | 40% | 5.85 |  | evasive +7<br>guard +5 | treads -5<br>frame.S -5 |
| wall>strafe | 自分が壁際 | 横に回り込む | +5 | 95% | 8.55 |  | evasive +8<br>frame.M +5 | treads -15<br>frame.L -15 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +5 | 30% | 4.64 |  | evasive +5<br>guard +5 | treads -5<br>stage.open -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +5 | 100% | 4.72 |  | stage.corridor +7<br>evasive +5 | melee -11<br>stage.blocks -7 |
| always>lunge | 常に | 踏み込み | +5 | 99% | 6.42 | main.hammer | frame.S +17<br>stage.factory +5 | melee -11<br>frame.M -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +5 | 85% | 3.74 | main.hammer |  |  |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 34% | 1.71 |  | melee +14 | treads -5<br>ranged -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 39% | 1.45 | device.mine | guard +5<br>melee +5 | treads -5<br>frame.S -5 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +5 | 20% | 0.76 | device.mine | evasive +20<br>stage.factory +5 | treads -5<br>melee -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 39% | 1.53 | device.mine | melee +6<br>guard +5 | treads -5<br>stage.blocks -5 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +5 | 65% | 7.88 |  | evasive +5 | treads -8<br>frame.L -8 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +4 | 94% | 1.02 |  | evasive +6<br>stage.corridor +6 | treads -9<br>frame.L -9 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +4 | 65% | 7.13 |  | stage.factory +10 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +4 | 20% | 1.58 |  | evasive +14 |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +4 | 40% | 4.88 |  |  |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +4 | 40% | 4.99 |  | evasive +8 |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +4 | 57% | 7.04 |  |  | melee -8 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +4 | 77% | 3.8 |  | evasive +6 |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +4 | 99% | 3.95 |  |  | melee -10 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +4 | 25% | 1.91 |  | melee +11 | treads -6<br>frame.L -6 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +4 | 20% | 1.61 |  | evasive +14 |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | +4 | 100% | 6.85 | legs.booster | frame.L +6<br>treads +6 | melee -12<br>stage.corridor -6 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +4 | 63% | 1.98 | device.spring legs.booster | melee +5 | evasive -9<br>stage.factory -6 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +3 | 91% | 1.01 |  | evasive +9<br>stage.corridor +9 | treads -13<br>frame.L -13 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 48% | 1.27 |  | melee +5 |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +3 | 20% | 1.66 |  | evasive +12 |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +3 | 82% | 0.88 |  | frame.L +10<br>treads +10 | stage.corridor -5<br>melee -5 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +3 | 40% | 4.85 |  | evasive +7 |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | +3 | 25% | 0.25 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | +3 | 40% | 4.63 |  | evasive +5 |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +3 | 30% | 4.29 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +3 | 91% | 3.65 |  | stage.open +7<br>frame.L +5 | melee -6<br>frame.S -5 |
| far>focus | 敵が射程外 | 集中射撃 | +3 | 100% | 4.05 |  |  | frame.S -5 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +3 | 65% | 2.95 |  | stage.blocks +9<br>frame.S +5 | stage.corridor -7 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +3 | 73% | 3.18 |  | stage.open +10<br>evasive +7 | stage.blocks -5<br>melee -5 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +3 | 65% | 1.53 | device.spring | evasive +9<br>melee +5 |  |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | +3 | 99% | 2.93 | main.hammer | frame.S +11 |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +3 | 43% | 2.52 | main.hammer | frame.S +7 |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +3 | 52% | 0.94 |  | melee +6 | evasive -9 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +3 | 31% | 1.07 |  |  | stage.corridor -5<br>evasive -5 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +2 | 20% | 1.54 |  | evasive +6 |  |
| eguard>approach | 敵がシールド中 | 接近する | +2 | 40% | 4.8 |  | evasive +6 |  |
| wall>retreat | 自分が壁際 | 距離をとる | +2 | 95% | 2.55 |  | stage.factory +6 | armor -8<br>treads -7 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 65% | 2.13 | device.spring | evasive +6 | armor -6 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +2 | 25% | 0.25 |  |  | treads -7<br>frame.L -7 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +2 | 100% | 25.72 |  | stage.factory +7 | frame.S -8<br>device -5 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +2 | 65% | 6.9 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +2 | 20% | 1.64 |  | evasive +8 |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +2 | 99% | 5.71 | sub.net |  |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +2 | 15% | 1.18 |  | evasive +6 |  |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +2 | 74% | 4.05 |  | guard +6<br>stage.corridor +6 | treads -15<br>frame.L -15 |
| always>focus | 常に | 集中射撃 | +2 | 100% | 6.89 |  | stage.open +5 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 20% | 0.94 |  | evasive +8 |  |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | +2 | 57% | 1.39 | main.hammer |  |  |
| wall>lunge | 自分が壁際 | 踏み込み | +2 | 85% | 2.83 | main.hammer | frame.S +6 |  |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | +2 | 77% | 2.46 | main.hammer |  |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +2 | 21% | 0.99 | main.hammer | evasive +6 |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +2 | 64% | 1.44 | main.hammer device.spring |  |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 18% | 0.63 |  | evasive +8 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +2 | 31% | 1.21 |  |  | evasive -7 |
| far>guard | 敵が射程外 | 盾を構える | +2 | 100% | 10.93 |  |  | stage.blocks -9 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 20% | 1.73 | legs.booster | evasive +7<br>melee +7 |  |
| eguard>hold | 敵がシールド中 | その場に留まる | +1 | 40% | 4.84 |  |  | stage.corridor -5 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | +1 | 40% | 4.84 |  | evasive +7 |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 82% | 0.86 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 65% | 4.28 |  | stage.factory +10<br>frame.S +7 | treads -6<br>frame.L -6 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +1 | 99% | 6.2 | sub.net | stage.open +6<br>guard +5 | frame.S -6 |
| far>hide | 敵が射程外 | 障害物に隠れる | +1 | 75% | 15.17 |  | evasive +7<br>guard +5 | treads -11<br>frame.L -11 |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 40% | 1.7 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | +1 | 40% | 1.79 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +1 | 100% | 3.58 | sub.wire | evasive +9<br>stage.corridor +6 | treads -13<br>melee -13 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | +1 | 94% | 1.59 | main.hammer | frame.S +8 |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +1 | 32% | 0.49 | main.hammer |  |  |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | +1 | 99% | 5.49 | main.hammer sub.wire |  |  |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +1 | 63% | 1.32 | main.hammer |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | 0 | 75% | 7.41 |  | frame.M +5<br>guard +5 | treads -10<br>frame.L -10 |
| far>approach | 敵が射程外 | 接近する | 0 | 100% | 38.27 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 40% | 5.46 |  | evasive +5 |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 25% | 0.25 |  | frame.M +6<br>evasive +5 | treads -17<br>frame.L -17 |
| always>keep | 常に | 射程ギリギリを保つ | 0 | 100% | 1.21 |  | armor +10<br>frame.L +8 | evasive -6 |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 65% | 2.11 | device.spring |  | treads -5<br>frame.L -5 |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 71% | 19.42 |  |  |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | 0 | 82% | 2.63 |  |  | stage.corridor -6 |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 34% | 1.41 |  |  |  |
| near>lunge | 敵が近い（120以内） | 踏み込み | 0 | 97% | 4.51 | main.hammer | frame.S +8 | melee -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | 0 | 97% | 4.32 | main.hammer sub.net |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 5% | 0.06 | main.hammer |  |  |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | 0 | 57% | 1.56 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 48% | 3.85 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -1 | 20% | 1.48 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 40% | 4.77 |  |  |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -1 | 91% | 1.02 |  | frame.L +9<br>treads +9 | stage.corridor -7 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 48% | 1.19 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 75% | 7.9 |  | frame.L +6<br>treads +6 | frame.S -9<br>evasive -9 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -1 | 60% | 0.63 |  |  | melee -7 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -1 | 65% | 1.83 |  | frame.M +5<br>stage.corridor +5 | treads -9<br>frame.L -9 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -1 | 25% | 1.55 |  |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | -1 | 2% | 0.03 | device.mine |  |  |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -1 | 82% | 7.39 |  |  | evasive -6 |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 40% | 5.13 |  |  |  |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | -1 | 75% | 8.02 |  | stage.factory +8 | evasive -6 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -1 | 99% | 8.13 |  |  | treads -5<br>stage.corridor -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 65% | 18.2 |  | evasive +5 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -2 | 48% | 1.21 |  |  | stage.corridor -7<br>melee -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -2 | 94% | 1.06 |  | frame.L +9<br>treads +9 | stage.corridor -9 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -2 | 82% | 0.89 |  | frame.L +9<br>treads +9 | stage.corridor -13<br>frame.S -9 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -2 | 95% | 8.54 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -2 | 100% | 6.46 | sub.wire |  | treads -5<br>frame.L -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -2 | 100% | 4.32 |  | stage.blocks +6 | evasive -6<br>stage.factory -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -2 | 99% | 2.81 |  | frame.L +9<br>treads +9 | evasive -10<br>stage.corridor -5 |
| always>hide | 常に | 障害物に隠れる | -2 | 75% | 0.79 |  | ranged +8<br>evasive +7 | melee -24<br>treads -20 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 38% | 0.81 |  | stage.blocks +7 | treads -10<br>frame.L -10 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -2 | 74% | 4.3 | sub.net |  | melee -11 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -2 | 49% | 1.68 | device.spring |  | melee -7 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -2 | 75% | 6.45 |  | guard +9<br>ranged +9 | treads -26<br>melee -26 |
| wall>focus | 自分が壁際 | 集中射撃 | -2 | 95% | 3.85 |  | stage.blocks +6 | stage.corridor -6<br>melee -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -2 | 25% | 1.5 | main.hammer |  | melee -5 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -2 | 40% | 7.92 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | -2 | 63% | 4.73 | legs.booster | stage.corridor +12 | stage.factory -10<br>melee -6 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -3 | 99% | 5.42 | sub.net |  | melee -8<br>stage.blocks -7 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -3 | 100% | 6.4 | sub.wire | evasive +8<br>stage.corridor +5 | treads -10<br>frame.L -10 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -3 | 100% | 6.33 | sub.wire | evasive +8<br>stage.corridor +7 | treads -12<br>frame.L -12 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | -3 | 65% | 2.16 | device.spring | evasive +5<br>frame.S +5 | melee -12<br>armor -6 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -3 | 77% | 7.65 |  | stage.factory +5 | evasive -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -3 | 69% | 0.72 |  | frame.M +5<br>guard +5 | treads -10<br>frame.L -10 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -3 | 69% | 0.72 |  | frame.S +5 | treads -17<br>frame.L -17 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -3 | 49% | 1.65 | device.spring | guard +6<br>evasive +5 | melee -12<br>armor -12 |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 4.68 |  |  | treads -13<br>frame.L -13 |
| wall>approach | 自分が壁際 | 接近する | -4 | 95% | 19.39 |  |  | melee -13<br>treads -11 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -4 | 75% | 4.83 | sub.wire | guard +5 | treads -9<br>frame.L -9 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -4 | 66% | 2.35 | device.spring |  | stage.blocks -5<br>melee -5 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -5 | 82% | 0.89 |  |  | stage.corridor -5<br>evasive -5 |
| far>hold | 敵が射程外 | その場に留まる | -5 | 100% | 5.72 |  | frame.M +8<br>guard +7 | treads -10<br>frame.L -10 |
| near>hold | 敵が近い（120以内） | その場に留まる | -5 | 48% | 0.83 |  | evasive +15<br>frame.S +10 | treads -35<br>frame.L -35 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -5 | 77% | 7.8 |  | stage.factory +5 | evasive -17<br>frame.S -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -5 | 75% | 7.56 |  | stage.factory +7 | evasive -10<br>treads -5 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -5 | 19% | 0.19 |  | evasive +10<br>guard +7 | treads -21<br>melee -21 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -5 | 94% | 11.31 |  | frame.S +8<br>device +5 | evasive -7 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -5 | 90% | 10.95 |  | stage.open +6 | stage.corridor -7<br>treads -5 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -6 | 100% | 6.3 | sub.wire | evasive +6 | treads -14<br>frame.L -14 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -6 | 65% | 2.06 | device.spring | frame.L +9<br>treads +9 | melee -19<br>frame.M -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -6 | 82% | 0.87 |  | stage.blocks +6 | stage.corridor -9<br>melee -5 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -6 | 99% | 6.39 | sub.net |  | melee -9 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -6 | 100% | 6.48 | sub.wire | stage.corridor +6 | treads -14<br>frame.L -14 |
| emelee>hold | 敵が近接武器 | その場に留まる | -7 | 25% | 0.25 |  | evasive +12<br>frame.M +10 | treads -33<br>frame.L -33 |
| emelee>approach | 敵が近接武器 | 接近する | -8 | 25% | 0.25 |  | evasive +13<br>frame.M +9 | treads -32<br>frame.L -32 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -8 | 77% | 7.51 |  | frame.S +5<br>ranged +5 | treads -17<br>frame.L -17 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -8 | 99% | 5.21 | sub.net | frame.S +10<br>ranged +8 | melee -23<br>treads -20 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -8 | 100% | 6.41 | sub.wire | guard +8<br>frame.M +7 | treads -14<br>frame.L -14 |
| wall>guard | 自分が壁際 | 盾を構える | -8 | 95% | 10.84 |  | frame.S +10<br>stage.open +9 | stage.corridor -9<br>melee -9 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -8 | 100% | 13.93 |  | frame.S +6<br>stage.open +6 | treads -12<br>frame.L -12 |
| near>approach | 敵が近い（120以内） | 接近する | -9 | 48% | 0.68 |  | ranged +9<br>frame.M +8 | treads -31<br>frame.L -31 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -11 | 94% | 1.04 |  | frame.M +6<br>guard +5 | treads -17<br>frame.L -17 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -11 | 65% | 1.99 | device.spring | ranged +10<br>frame.S +9 | melee -30<br>stage.blocks -7 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -12 | 94% | 1.03 |  | stage.factory +8<br>frame.M +5 | treads -13<br>frame.L -13 |
| always>guard | 常に | 盾を構える | -12 | 100% | 22.35 |  | frame.S +7 | evasive -12<br>treads -10 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -13 | 99% | 3.58 |  | frame.S +9<br>frame.M +8 | treads -32<br>frame.L -32 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -14 | 100% | 5.23 |  | frame.M +9<br>frame.S +8 | treads -33<br>frame.L -33 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -15 | 91% | 1.03 |  | frame.M +11<br>guard +10 | treads -30<br>frame.L -30 |
| wall>hold | 自分が壁際 | その場に留まる | -15 | 95% | 1.29 |  | frame.M +9<br>guard +8 | treads -25<br>frame.L -25 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -15 | 99% | 4.43 |  | frame.M +7<br>frame.S +7 | treads -27<br>frame.L -27 |
| always>hold | 常に | その場に留まる | -18 | 100% | 1.2 |  | frame.M +13<br>guard +10 | treads -29<br>frame.L -29 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -19 | 100% | 6.57 |  | frame.S +9<br>frame.M +7 | treads -28<br>frame.L -28 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -20 | 91% | 0.99 |  | frame.M +7<br>guard +5 | treads -20<br>frame.L -20 |
| always>approach | 常に | 接近する | -23 | 100% | 1.09 |  | frame.M +11<br>guard +10 | treads -19<br>frame.L -19 |
