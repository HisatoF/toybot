# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.19.1）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +41 | 100% | 4.82 | sub.shime | guard +13<br>frame.M +9 | frame.S -22<br>device -9 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +37 | 98% | 3.5 | sub.shime | guard +11<br>frame.M +8 | frame.S -21<br>device -10 |
| always>finish | 常に | 締めの一発 | +36 | 100% | 5.67 | sub.shime | guard +10<br>stage.open +10 | frame.S -20<br>stage.factory -8 |
| always>dodge | 常に | 回避ダッシュ | +31 | 100% | 14.83 | legs.booster | frame.M +7<br>stage.open +5 | frame.S -14<br>stage.blocks -8 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +27 | 100% | 9.77 | legs.booster | armor +6<br>stage.factory +6 | frame.S -10<br>stage.blocks -8 |
| always>strafe | 常に | 横に回り込む | +23 | 100% | 1.18 |  | ranged +7<br>frame.M +6 | melee -21<br>frame.S -13 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +22 | 99% | 2.94 | sub.shime | evasive +13<br>guard +7 | device -9<br>frame.S -7 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +22 | 99% | 7.9 | legs.booster | frame.M +7<br>armor +5 | frame.S -15 |
| always>place | 常に | 設置物を置く | +21 | 100% | 4.72 | device.mine | melee +10<br>frame.M +9 | stage.blocks -16<br>treads -11 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +19 | 100% | 4.35 |  | frame.L +11<br>treads +11 | melee -28<br>frame.S -13 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +19 | 99% | 2.91 |  | frame.L +6<br>ranged +6 | melee -19<br>frame.S -13 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +19 | 99% | 4.2 | sub.wire device.mine | melee +23<br>guard +8 | frame.S -9<br>stage.open -8 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +18 | 64% | 2.52 | sub.shime | evasive +20<br>stage.open +9 | melee -8<br>frame.S -8 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +18 | 100% | 4.31 | device.mine | evasive +12<br>melee +11 | frame.S -10<br>stage.blocks -9 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +17 | 99% | 3.96 | sub.net device.mine | melee +41<br>frame.M +6 | ranged -14<br>frame.S -9 |
| always>retreat | 常に | 距離をとる | +16 | 100% | 1.13 |  | evasive +14<br>stage.corridor +11 | treads -30<br>frame.L -30 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +16 | 100% | 5.11 | sub.wire | guard +13<br>frame.M +8 | treads -14<br>frame.L -14 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +16 | 72% | 3.08 | sub.shime | evasive +21<br>stage.open +11 | stage.corridor -8<br>frame.S -6 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +16 | 77% | 6.98 | legs.booster | stage.factory +7<br>frame.L +6 | melee -10<br>stage.corridor -6 |
| far>finish | 敵が射程外 | 締めの一発 | +15 | 72% | 2.36 | sub.shime | evasive +18<br>stage.open +16 | melee -15<br>stage.factory -7 |
| wall>finish | 自分が壁際 | 締めの一発 | +15 | 89% | 2.88 | sub.shime | stage.blocks +9<br>melee +8 | stage.corridor -13<br>frame.S -7 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +15 | 96% | 8.22 | legs.booster | stage.factory +8<br>evasive +5 | stage.blocks -9 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +15 | 98% | 8.18 | legs.booster | stage.factory +12 | stage.blocks -6 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +14 | 83% | 3.26 |  | frame.M +9<br>guard +9 | treads -11<br>frame.L -11 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +14 | 100% | 3.65 | device.mine | melee +9<br>stage.open +9 | stage.blocks -9<br>frame.S -8 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +14 | 90% | 7.74 | legs.booster | stage.factory +5 | stage.corridor -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +14 | 39% | 3.83 | legs.booster | guard +14<br>frame.M +12 | treads -14<br>frame.S -14 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +14 | 100% | 6.18 | sub.net legs.booster | melee +19<br>frame.M +14 | treads -24<br>frame.L -24 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +14 | 100% | 7.48 | sub.wire legs.booster | melee +22<br>stage.blocks +13 | frame.S -16<br>stage.corridor -11 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +13 | 100% | 6.96 |  | evasive +12<br>frame.M +7 | treads -17<br>frame.L -17 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +13 | 86% | 4.14 |  | frame.M +11<br>guard +11 | treads -13<br>frame.S -13 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +13 | 77% | 1.94 | sub.shime | evasive +10<br>melee +6 | device -7 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +13 | 73% | 2.64 | device.mine | evasive +24<br>stage.corridor +10 | stage.blocks -11<br>armor -9 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +13 | 77% | 2.92 | device.mine | evasive +19<br>guard +8 | armor -9<br>treads -8 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +13 | 83% | 6.01 | legs.booster |  | stage.corridor -8<br>melee -6 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +13 | 49% | 3.26 | legs.booster | melee +15<br>frame.M +10 | treads -12<br>frame.L -12 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +12 | 99% | 4.59 |  | guard +13<br>frame.M +11 | treads -17<br>frame.L -17 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +12 | 88% | 5.06 |  | stage.blocks +9<br>frame.M +5 | treads -10<br>frame.L -10 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +12 | 92% | 2.9 | device.mine | stage.corridor +9<br>evasive +8 | stage.blocks -10<br>treads -7 |
| far>retreat | 敵が射程外 | 距離をとる | +11 | 100% | 2.96 |  | evasive +12<br>frame.M +7 | treads -20<br>frame.L -20 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +11 | 96% | 1.05 |  |  | melee -11<br>frame.S -6 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +11 | 92% | 2.13 | sub.shime | evasive +16<br>stage.blocks +7 | stage.corridor -7<br>device -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +11 | 96% | 3.13 | device.mine | melee +6<br>guard +5 | frame.S -7 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +11 | 75% | 6.09 | legs.booster | frame.L +6<br>treads +6 | melee -11<br>stage.corridor -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +10 | 100% | 31.28 |  | evasive +5<br>stage.open +5 | melee -8<br>frame.S -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +10 | 75% | 8.01 |  | frame.L +8<br>treads +8 | melee -8 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +9 | 65% | 7.67 |  | stage.corridor +5 | stage.open -9<br>treads -7 |
| far>lunge | 敵が射程外 | 踏み込み | +9 | 99% | 5.67 | main.hammer |  |  |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +9 | 59% | 1.91 |  | guard +8<br>frame.M +7 | frame.S -9<br>treads -7 |
| wall>place | 自分が壁際 | 設置物を置く | +9 | 96% | 3.31 | device.mine | melee +16<br>frame.M +5 | treads -7<br>frame.L -7 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +8 | 99% | 5.89 | sub.net | stage.open +11<br>frame.L +6 | stage.blocks -10<br>melee -7 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +8 | 56% | 6.73 |  | stage.factory +7<br>frame.L +6 | stage.open -8 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +8 | 99% | 3.34 | sub.net | stage.open +10<br>guard +5 |  |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +8 | 69% | 2.07 |  | guard +7<br>frame.M +6 | treads -10<br>frame.L -10 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +8 | 66% | 2.53 |  | guard +7<br>melee +7 | treads -9<br>frame.L -9 |
| emelee>place | 敵が近接武器 | 設置物を置く | +8 | 25% | 1.57 | device.mine | melee +23<br>frame.M +5 | ranged -8<br>frame.S -8 |
| far>place | 敵が射程外 | 設置物を置く | +8 | 100% | 2.65 | device.mine | evasive +24<br>stage.factory +8 | stage.blocks -18<br>treads -12 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +8 | 65% | 1.97 | device.mine | evasive +12<br>stage.factory +9 | treads -8<br>stage.open -8 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +8 | 65% | 7.94 |  | stage.blocks +7<br>frame.M +5 | treads -10<br>frame.L -10 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +8 | 77% | 10.29 |  | evasive +24 | treads -11<br>frame.L -11 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +8 | 39% | 3.04 | legs.booster | guard +8<br>frame.M +7 | treads -8<br>frame.S -8 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +7 | 40% | 5.86 |  | guard +7<br>evasive +6 | treads -7<br>frame.S -7 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +7 | 91% | 0.99 |  | stage.corridor +8<br>frame.L +6 | stage.factory -9<br>frame.S -9 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +7 | 65% | 7.3 |  | stage.factory +10 | stage.open -7<br>melee -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +7 | 96% | 3.92 |  | evasive +5 | melee -7<br>stage.blocks -5 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +7 | 42% | 2.09 | main.hammer | guard +7 | treads -7<br>frame.L -7 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +7 | 71% | 2.05 |  | melee +12<br>frame.M +6 | evasive -8<br>treads -7 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +7 | 71% | 2.97 | sub.net | melee +10<br>stage.open +8 | evasive -12<br>stage.corridor -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.5 | sub.shime | melee +21<br>armor +13 | ranged -7<br>frame.S -7 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +7 | 56% | 1.68 | sub.shime device.spring | melee +14<br>armor +7 | evasive -7<br>ranged -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +7 | 38% | 1.63 | device.mine | melee +20 | ranged -7<br>frame.S -7 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +6 | 79% | 2.14 |  | guard +5 | treads -8<br>frame.L -8 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +6 | 38% | 1.47 | sub.shime | melee +19<br>armor +10 | ranged -6<br>frame.S -6 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +6 | 84% | 2.3 | device.mine | evasive +9<br>melee +7 | stage.blocks -6<br>frame.S -6 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +6 | 39% | 1.53 | device.mine | guard +6<br>melee +6 | treads -6<br>frame.S -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +6 | 25% | 3.4 | legs.booster | melee +17<br>frame.M +6 | treads -9<br>frame.L -9 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +5 | 75% | 8.43 |  | evasive +12 |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +5 | 77% | 9.05 |  | evasive +5 | frame.S -7<br>device -7 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +5 | 77% | 8.21 |  | frame.L +5<br>stage.blocks +5 | stage.corridor -5<br>frame.S -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +5 | 40% | 4.87 |  | guard +5 | treads -5<br>frame.S -5 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +5 | 30% | 4.66 |  | evasive +5<br>frame.M +5 | treads -5<br>stage.open -5 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +5 | 65% | 2.94 |  | stage.blocks +8 | treads -5<br>stage.open -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +5 | 100% | 4.69 |  | evasive +5 | melee -12<br>armor -5 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +5 | 99% | 3.92 |  |  | melee -11<br>stage.factory -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 36% | 1.76 |  | melee +14 | treads -5<br>ranged -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 39% | 1.47 | device.mine | frame.M +5<br>guard +5 | treads -5<br>frame.S -5 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +5 | 20% | 0.76 | device.mine | evasive +20<br>stage.factory +5 | treads -5<br>melee -5 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +5 | 100% | 6.91 | legs.booster | stage.factory +7<br>frame.L +5 | melee -14<br>stage.corridor -8 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +4 | 96% | 1.04 |  | stage.corridor +8<br>evasive +6 | treads -9<br>stage.factory -9 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +4 | 40% | 4.83 |  | evasive +6 |  |
| wall>strafe | 自分が壁際 | 横に回り込む | +4 | 95% | 8.51 |  | evasive +8<br>frame.M +6 | treads -14<br>frame.L -14 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +4 | 20% | 1.58 |  | evasive +14 |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +4 | 40% | 4.99 |  | evasive +8 |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +4 | 100% | 25.62 |  | frame.M +5 | frame.S -10<br>evasive -6 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +4 | 65% | 6.97 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +4 | 57% | 7.06 |  | stage.blocks +5 | melee -8<br>device -5 |
| always>focus | 常に | 集中射撃 | +4 | 100% | 6.89 |  | guard +5 | melee -6<br>armor -6 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +4 | 91% | 3.64 |  | stage.open +6 | melee -7 |
| far>focus | 敵が射程外 | 集中射撃 | +4 | 100% | 4.06 |  | frame.M +5 | frame.S -6<br>treads -5 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +4 | 77% | 3.82 |  | evasive +6 |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +4 | 64% | 1.53 | device.spring | evasive +9<br>melee +5 |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +4 | 25% | 1.91 |  | melee +11 | treads -6<br>frame.L -6 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +4 | 20% | 1.61 |  | evasive +14 |  |
| eguard>approach | 敵がシールド中 | 接近する | +3 | 40% | 4.77 |  | evasive +5 |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +3 | 91% | 1.01 |  | stage.corridor +11<br>evasive +9 | treads -13<br>frame.L -13 |
| eguard>retreat | 敵がシールド中 | 距離をとる | +3 | 40% | 5.44 |  |  |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 49% | 1.29 |  | melee +5 |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +3 | 65% | 4.28 |  | stage.factory +9<br>frame.S +5 | treads -8<br>frame.L -8 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +3 | 20% | 1.66 |  | evasive +12 |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | +3 | 25% | 0.25 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | +3 | 40% | 4.65 |  | stage.corridor +5 |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +3 | 99% | 5.78 | sub.net |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +3 | 30% | 4.31 |  |  |  |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +3 | 74% | 4.05 |  | guard +7<br>stage.corridor +7 | treads -16<br>frame.L -16 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +3 | 73% | 3.18 |  | stage.open +11<br>evasive +7 | frame.S -7<br>stage.factory -5 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +3 | 85% | 3.69 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +3 | 65% | 1.43 | main.hammer device.spring |  |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +3 | 31% | 1.06 |  |  | evasive -6 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +3 | 31% | 1.19 |  |  | evasive -8<br>stage.corridor -5 |
| far>guard | 敵が射程外 | 盾を構える | +3 | 100% | 10.98 |  |  | stage.blocks -7<br>evasive -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +3 | 64% | 2 | device.spring legs.booster | melee +5 | evasive -8<br>stage.factory -7 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +2 | 20% | 1.54 |  | evasive +6 |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | +2 | 40% | 4.85 |  | evasive +6<br>stage.factory +5 |  |
| wall>retreat | 自分が壁際 | 距離をとる | +2 | 95% | 2.55 |  | stage.factory +6 | armor -9<br>treads -7 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +2 | 82% | 0.88 |  | frame.L +10<br>treads +10 | evasive -5 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +2 | 25% | 0.25 |  |  | treads -7<br>frame.L -7 |
| always>keep | 常に | 射程ギリギリを保つ | +2 | 100% | 1.21 |  | armor +8<br>frame.L +5 | evasive -8 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +2 | 20% | 1.64 |  | evasive +8 |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +2 | 75% | 15.28 |  | evasive +6<br>guard +6 | treads -12<br>frame.L -12 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +2 | 15% | 1.18 |  | evasive +6 |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | +2 | 40% | 1.69 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 20% | 0.94 |  | evasive +8 |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | +2 | 40% | 1.78 |  | stage.factory +5 |  |
| always>lunge | 常に | 踏み込み | +2 | 99% | 6.4 | main.hammer | frame.S +9<br>stage.factory +6 | melee -9<br>device -5 |
| wall>lunge | 自分が壁際 | 踏み込み | +2 | 85% | 2.81 | main.hammer | frame.S +5 |  |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | +2 | 77% | 2.42 | main.hammer |  |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +2 | 21% | 0.99 | main.hammer | evasive +6 |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +2 | 43% | 2.49 | main.hammer |  |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +2 | 52% | 0.93 |  | melee +7 | evasive -8 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +2 | 57% | 1.49 |  |  | evasive -6 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 18% | 0.63 |  | evasive +8 |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 20% | 1.73 | legs.booster | evasive +7<br>melee +7 |  |
| eguard>hold | 敵がシールド中 | その場に留まる | +1 | 40% | 4.8 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | +1 | 40% | 4.69 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 82% | 0.86 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +1 | 99% | 6.2 | sub.net | stage.open +8<br>guard +5 | frame.S -6<br>stage.blocks -5 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +1 | 65% | 2.11 | device.spring | evasive +6 | armor -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +1 | 65% | 1.91 |  | frame.M +7<br>guard +6 | treads -11<br>frame.L -11 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | +1 | 99% | 2.92 | main.hammer | frame.S +5 |  |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | +1 | 58% | 1.47 | main.hammer | stage.factory +6 |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +1 | 30% | 0.48 | main.hammer |  |  |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | +1 | 99% | 5.49 | main.hammer sub.wire |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | 0 | 75% | 7.41 |  |  | treads -10<br>frame.L -10 |
| nolos>approach | 敵が障害物で見えない | 接近する | 0 | 65% | 18.06 |  |  | treads -5<br>frame.L -5 |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 25% | 0.25 |  | frame.M +6<br>evasive +5 | treads -17<br>frame.L -17 |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 65% | 2.12 | device.spring |  | treads -5<br>frame.L -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | 0 | 100% | 4.32 |  | stage.blocks +6 | evasive -8<br>stage.factory -6 |
| always>hide | 常に | 障害物に隠れる | 0 | 75% | 0.79 |  | frame.M +9<br>guard +9 | melee -26<br>treads -23 |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 71% | 20.04 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 36% | 1.43 |  |  |  |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | 0 | 98% | 4.35 | main.hammer sub.net |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 5% | 0.06 | main.hammer |  |  |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | 0 | 40% | 5.1 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 49% | 3.9 |  |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | 0 | 99% | 8.09 |  |  | treads -7<br>melee -7 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | 0 | 63% | 4.77 | legs.booster | stage.corridor +8 | melee -8<br>evasive -8 |
| far>approach | 敵が射程外 | 接近する | -1 | 100% | 38.43 |  |  | stage.factory -5 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -1 | 20% | 1.48 |  |  |  |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -1 | 82% | 0.89 |  | frame.L +9<br>treads +9 | stage.corridor -7<br>frame.S -7 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 49% | 1.22 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 75% | 7.91 |  | frame.L +6<br>treads +6 | frame.S -10<br>evasive -9 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -1 | 99% | 2.8 |  | frame.L +9<br>treads +9 | evasive -10<br>stage.factory -5 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -1 | 60% | 0.63 |  | frame.S +5<br>stage.corridor +5 | melee -8 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 74% | 4.3 | sub.net |  | melee -12 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -1 | 75% | 6.45 |  | guard +10<br>frame.M +9 | treads -27<br>frame.L -27 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -1 | 82% | 2.63 |  |  | stage.corridor -6<br>frame.S -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -1 | 25% | 1.55 |  |  |  |
| wall>focus | 自分が壁際 | 集中射撃 | -1 | 95% | 3.87 |  | stage.blocks +5 | stage.corridor -5<br>melee -5 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | -1 | 100% | 3.57 | sub.wire | evasive +11<br>frame.M +6 | treads -12<br>melee -12 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -1 | 94% | 1.55 | main.hammer | frame.S +5 |  |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -1 | 65% | 1.34 | main.hammer | melee +5<br>stage.factory +5 | frame.S -6 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | -1 | 2% | 0.03 | device.mine |  |  |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -1 | 82% | 7.4 |  |  | evasive -7 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | -1 | 75% | 8.02 |  | stage.factory +5 | evasive -6 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -1 | 40% | 7.92 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -2 | 99% | 5.44 | sub.net | stage.open +6<br>guard +5 | stage.blocks -8<br>melee -8 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -2 | 100% | 6.4 | sub.wire | evasive +7 | treads -10<br>frame.L -10 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -2 | 49% | 1.21 |  |  | stage.corridor -7<br>melee -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -2 | 96% | 1.08 |  | frame.L +9<br>treads +9 |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -2 | 91% | 1.02 |  | frame.L +9<br>treads +9 |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -2 | 95% | 8.52 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -2 | 100% | 6.49 | sub.wire |  | treads -6<br>frame.L -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -2 | 71% | 0.73 |  | frame.M +5<br>guard +5 | treads -11<br>frame.L -11 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 38% | 0.83 |  | stage.blocks +7 | treads -10<br>frame.L -10 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -2 | 49% | 1.67 | device.spring |  | melee -7<br>armor -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -2 | 25% | 1.5 | main.hammer |  | melee -5 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -2 | 98% | 4.55 | main.hammer |  | melee -5 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -2 | 50% | 1.65 | device.spring | guard +6<br>evasive +5 | melee -12<br>armor -12 |
| far>hold | 敵が射程外 | その場に留まる | -3 | 100% | 5.94 |  | frame.M +10<br>guard +9 | treads -12<br>frame.L -12 |
| wall>approach | 自分が壁際 | 接近する | -3 | 95% | 19.53 |  |  | melee -13<br>treads -12 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -3 | 100% | 6.3 | sub.wire | stage.corridor +12<br>evasive +8 | treads -12<br>frame.L -12 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | -3 | 65% | 2.17 | device.spring | evasive +5<br>frame.S +5 | melee -12<br>armor -6 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -3 | 77% | 7.69 |  |  | evasive -6 |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 4.68 |  |  | treads -13<br>frame.L -13 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -3 | 65% | 2.34 | device.spring | stage.corridor +5 | stage.blocks -5<br>melee -5 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 69% | 0.72 |  |  | treads -16<br>frame.L -16 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -4 | 90% | 10.83 |  |  | treads -6<br>frame.L -6 |
| near>hold | 敵が近い（120以内） | その場に留まる | -5 | 49% | 0.84 |  | evasive +15<br>frame.S +10 | treads -35<br>frame.L -35 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -5 | 75% | 7.55 |  |  | evasive -10<br>treads -5 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -5 | 19% | 0.19 |  | evasive +10<br>guard +7 | treads -21<br>melee -21 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -5 | 75% | 4.82 | sub.wire | evasive +5<br>frame.M +5 | treads -7<br>frame.L -7 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -5 | 96% | 11.61 |  | frame.S +7 | evasive -8 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -5 | 100% | 13.9 |  |  | treads -15<br>frame.L -15 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -6 | 82% | 0.89 |  |  |  |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -6 | 77% | 7.8 |  |  | evasive -17<br>frame.S -7 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -6 | 100% | 6.28 | sub.wire | evasive +6<br>frame.M +6 | treads -14<br>frame.L -14 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -6 | 65% | 2.08 | device.spring | frame.L +8<br>treads +8 | melee -19<br>frame.M -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -6 | 82% | 0.87 |  | stage.blocks +6 | stage.corridor -5<br>melee -5 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -6 | 99% | 6.37 | sub.net | stage.open +8 | melee -9<br>stage.blocks -5 |
| emelee>hold | 敵が近接武器 | その場に留まる | -7 | 25% | 0.25 |  | evasive +12<br>frame.M +10 | treads -33<br>frame.L -33 |
| wall>guard | 自分が壁際 | 盾を構える | -7 | 95% | 10.92 |  | stage.open +8<br>frame.S +7 | melee -10<br>treads -8 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -7 | 100% | 6.47 | sub.wire | stage.corridor +7<br>frame.M +6 | treads -13<br>frame.L -13 |
| emelee>approach | 敵が近接武器 | 接近する | -8 | 25% | 0.25 |  | evasive +13<br>frame.M +9 | treads -32<br>frame.L -32 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -8 | 99% | 5.23 | sub.net | guard +9<br>ranged +8 | melee -23<br>treads -20 |
| near>approach | 敵が近い（120以内） | 接近する | -9 | 49% | 0.69 |  | frame.S +9<br>ranged +9 | treads -31<br>frame.L -31 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -9 | 77% | 7.49 |  | frame.M +5<br>guard +5 | treads -16<br>frame.L -16 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -9 | 100% | 6.42 | sub.wire | frame.M +8<br>guard +8 | treads -13<br>frame.L -13 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -11 | 96% | 1.06 |  | frame.M +6<br>guard +5 | treads -16<br>frame.L -16 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -11 | 65% | 2.02 | device.spring | ranged +10<br>frame.S +9 | melee -30<br>stage.blocks -7 |
| always>guard | 常に | 盾を構える | -11 | 100% | 22.38 |  | frame.S +5 | evasive -13<br>treads -11 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -12 | 99% | 3.53 |  | frame.S +10<br>frame.M +8 | treads -33<br>frame.L -33 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -12 | 96% | 1.04 |  | frame.M +6<br>stage.factory +6 | treads -13<br>frame.L -13 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -14 | 100% | 5.18 |  | frame.M +9<br>frame.S +8 | treads -33<br>frame.L -33 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -14 | 99% | 4.4 |  | frame.M +9<br>guard +8 | treads -29<br>frame.L -29 |
| wall>hold | 自分が壁際 | その場に留まる | -15 | 95% | 1.29 |  | frame.M +9<br>guard +8 | treads -25<br>frame.L -25 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -16 | 91% | 1.03 |  | frame.M +11<br>guard +10 | treads -29<br>frame.L -29 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -16 | 91% | 0.99 |  | frame.M +8<br>guard +8 | treads -24<br>frame.L -24 |
| always>hold | 常に | その場に留まる | -18 | 100% | 1.2 |  | frame.M +13<br>guard +10 | treads -29<br>frame.L -29 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -19 | 100% | 6.56 |  | frame.M +9<br>guard +8 | treads -28<br>frame.L -28 |
| always>approach | 常に | 接近する | -21 | 100% | 1.09 |  | frame.M +12<br>guard +12 | treads -22<br>frame.L -22 |
