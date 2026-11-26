# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.20.1）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +43 | 100% | 4.77 | sub.shime | guard +12<br>stage.blocks +7 | device -13<br>frame.S -10 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +40 | 95% | 3.41 | sub.shime | armor +12<br>frame.L +12 | frame.S -15<br>device -14 |
| always>finish | 常に | 締めの一発 | +37 | 100% | 5.79 | sub.shime | stage.open +9<br>guard +8 | frame.S -16<br>device -15 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +27 | 100% | 9.94 | legs.booster | melee +24<br>armor +17 | frame.S -27<br>evasive -14 |
| always>dodge | 常に | 回避ダッシュ | +26 | 100% | 14.91 | legs.booster | melee +17<br>armor +11 | frame.S -21<br>ranged -6 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +23 | 76% | 6.89 | legs.booster | frame.L +11<br>melee +11 | frame.S -17<br>stage.corridor -7 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +22 | 99% | 4.07 | sub.net device.mine | melee +42<br>evasive +13 | ranged -14<br>frame.S -11 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +22 | 100% | 4.34 | device.mine | melee +24<br>evasive +20 | ranged -8<br>frame.S -8 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +22 | 100% | 6.48 | sub.net legs.booster | melee +53<br>armor +13 | frame.S -26<br>ranged -18 |
| always>strafe | 常に | 横に回り込む | +21 | 100% | 1.2 |  | stage.factory +12<br>frame.M +8 | melee -23<br>frame.S -15 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +21 | 100% | 3.05 |  | stage.factory +10<br>frame.L +8 | melee -22<br>frame.S -19 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +21 | 100% | 6.85 |  | frame.M +7<br>guard +7 | frame.S -15<br>stage.corridor -11 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +20 | 72% | 3.19 | sub.shime | frame.L +20<br>treads +20 | frame.S -9<br>stage.corridor -7 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +20 | 95% | 7.81 | legs.booster | melee +29<br>armor +11 | frame.S -13<br>ranged -10 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +19 | 99% | 3.1 | sub.shime | evasive +11<br>stage.open +10 | device -9 |
| wall>finish | 自分が壁際 | 締めの一発 | +19 | 91% | 3.18 | sub.shime | melee +13<br>armor +8 | device -7<br>stage.corridor -6 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +19 | 75% | 6.09 | legs.booster | frame.L +17<br>treads +17 | frame.S -11 |
| always>retreat | 常に | 距離をとる | +18 | 100% | 1.12 |  | evasive +20<br>frame.M +8 | treads -19<br>frame.L -19 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +18 | 100% | 5.01 | sub.wire | guard +11<br>frame.S +9 | evasive -18<br>treads -16 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +18 | 100% | 5.44 |  | guard +10<br>frame.M +8 | frame.S -20<br>stage.corridor -10 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +18 | 97% | 8.92 | legs.booster | melee +12<br>stage.factory +10 | stage.blocks -12<br>evasive -12 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +18 | 99% | 7.78 | legs.booster | frame.M +12<br>guard +9 | frame.S -22<br>evasive -10 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +17 | 100% | 4.99 |  | ranged +8<br>stage.factory +8 | melee -25<br>stage.corridor -11 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +17 | 66% | 2.55 | sub.shime | evasive +20<br>stage.open +5 | melee -11<br>frame.S -7 |
| always>place | 常に | 設置物を置く | +17 | 100% | 4.83 | device.mine | melee +31<br>evasive +12 | ranged -10<br>frame.S -7 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +17 | 100% | 4.23 | sub.wire device.mine | melee +12<br>guard +9 | treads -16<br>frame.L -16 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +17 | 99% | 3.63 | device.mine | melee +22<br>evasive +15 | frame.S -13<br>ranged -7 |
| far>finish | 敵が射程外 | 締めの一発 | +16 | 75% | 2.71 | sub.shime | evasive +12<br>guard +7 | melee -9<br>frame.S -9 |
| wall>place | 自分が壁際 | 設置物を置く | +16 | 96% | 3.31 | device.mine | melee +26<br>armor +7 | ranged -9<br>frame.S -8 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +15 | 99% | 4.19 |  | frame.M +6<br>guard +6 | frame.S -13<br>evasive -8 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +15 | 72% | 1.75 | sub.shime | evasive +10<br>guard +5 | armor -6<br>treads -5 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +15 | 76% | 2.94 | device.mine | melee +17<br>evasive +10 | frame.S -8<br>stage.corridor -6 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +15 | 92% | 7.75 | legs.booster | melee +8<br>stage.open +8 | frame.S -13<br>evasive -10 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +15 | 48% | 3.68 | legs.booster | melee +38<br>armor +11 | frame.S -17<br>evasive -17 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +14 | 70% | 2.56 |  | evasive +11<br>stage.factory +11 | stage.corridor -11<br>frame.S -11 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +14 | 99% | 3.31 | device.mine | melee +18<br>stage.blocks +10 | stage.corridor -10<br>frame.S -10 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +14 | 100% | 7.1 | legs.booster | stage.open +10<br>frame.L +7 | stage.corridor -7 |
| far>retreat | 敵が射程外 | 距離をとる | +13 | 100% | 1.71 |  | evasive +21<br>frame.M +10 | treads -29<br>frame.L -29 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +13 | 77% | 3.34 |  | stage.blocks +12<br>guard +10 | frame.S -20<br>stage.corridor -6 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +13 | 100% | 7.52 | sub.wire legs.booster | evasive +9<br>stage.factory +5 | stage.corridor -7 |
| emelee>place | 敵が近接武器 | 設置物を置く | +12 | 25% | 1.67 | device.mine | melee +36<br>frame.L +13 | ranged -12<br>frame.S -12 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +11 | 100% | 7.31 |  | frame.M +8<br>guard +8 | treads -10<br>frame.L -10 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +11 | 97% | 2.2 | sub.shime | stage.open +7 | stage.factory -7<br>device -6 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +11 | 73% | 2.54 | device.mine | evasive +19<br>melee +16 | stage.open -11<br>ranged -5 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +11 | 88% | 6.34 | legs.booster | stage.open +8<br>armor +7 | stage.blocks -7<br>evasive -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +11 | 25% | 3.65 | legs.booster | melee +32<br>frame.M +8 | ranged -11<br>frame.S -11 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +10 | 89% | 0.97 |  | evasive +8<br>stage.factory +8 | stage.corridor -13<br>melee -12 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +10 | 88% | 2.46 | device.mine | melee +9<br>evasive +5 | stage.corridor -7 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +10 | 40% | 3.9 | legs.booster | guard +10<br>frame.M +8 | treads -10<br>frame.S -10 |
| far>strafe | 敵が射程外 | 横に回り込む | +9 | 100% | 6.46 |  | evasive +11<br>stage.factory +8 | melee -13<br>stage.corridor -10 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +9 | 77% | 7.97 |  | evasive +8<br>stage.blocks +5 | stage.corridor -9 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +9 | 99% | 3 |  | stage.factory +17<br>evasive +6 | stage.corridor -9<br>stage.blocks -5 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +9 | 82% | 2.41 |  | stage.factory +9<br>evasive +8 | stage.corridor -9<br>frame.S -9 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +9 | 69% | 2.16 |  | melee +18<br>stage.open +5 | frame.S -7<br>ranged -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +9 | 90% | 2.85 | device.mine | melee +12<br>evasive +10 | frame.S -11<br>stage.corridor -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +9 | 41% | 1.86 | device.mine | melee +26<br>frame.L +11 | ranged -9<br>frame.S -9 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +9 | 63% | 2.21 | device.spring legs.booster | melee +19<br>armor +7 | frame.S -7<br>ranged -6 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +8 | 99% | 1.09 |  | stage.factory +8<br>guard +6 | melee -19<br>frame.S -10 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +8 | 75% | 8.17 |  | evasive +12<br>ranged +7 | melee -20<br>frame.S -8 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +8 | 37% | 1.59 |  | guard +8<br>frame.M +7 | treads -8<br>frame.S -8 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +8 | 25% | 1.55 | sub.shime | melee +25<br>armor +17 | ranged -8<br>frame.S -8 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 41% | 1.71 | sub.shime | melee +21<br>armor +12 | evasive -8<br>ranged -7 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +8 | 59% | 1.9 | sub.shime device.spring | melee +21<br>stage.factory +5 | stage.blocks -10<br>ranged -7 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +8 | 77% | 9.98 |  | evasive +29<br>frame.S +8 | treads -23<br>frame.L -23 |
| wall>retreat | 自分が壁際 | 距離をとる | +7 | 95% | 2.46 |  | evasive +10<br>melee +5 | frame.S -7 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +7 | 100% | 4.51 |  | evasive +11 | device -7 |
| far>hide | 敵が射程外 | 障害物に隠れる | +7 | 75% | 4.1 |  | evasive +10<br>stage.blocks +8 | treads -10<br>frame.L -10 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +7 | 73% | 2.95 |  | evasive +8<br>stage.factory +8 | stage.corridor -9<br>melee -7 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +7 | 100% | 4.61 |  | evasive +14<br>stage.factory +6 | stage.corridor -15<br>melee -11 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +7 | 96% | 4 | sub.net | melee +28<br>frame.L +7 | frame.S -11<br>evasive -10 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +6 | 64% | 7.4 |  | stage.blocks +12<br>evasive +7 | stage.corridor -8<br>melee -8 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +6 | 90% | 0.99 |  | evasive +6<br>stage.factory +6 | stage.corridor -15<br>melee -15 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +6 | 56% | 6.44 |  | stage.factory +11<br>evasive +9 | stage.corridor -14<br>melee -6 |
| far>focus | 敵が射程外 | 集中射撃 | +6 | 100% | 4.09 |  | evasive +7 | stage.corridor -7<br>device -7 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +6 | 100% | 3.93 |  | evasive +11<br>guard +8 | melee -18<br>armor -13 |
| eguard>place | 敵がシールド中 | 設置物を置く | +6 | 41% | 1.47 | device.mine | guard +6<br>frame.M +5 | treads -6<br>frame.S -6 |
| far>place | 敵が射程外 | 設置物を置く | +6 | 100% | 2.59 | device.mine | evasive +24<br>stage.factory +8 | treads -11<br>frame.L -11 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +6 | 40% | 2.94 | legs.booster | melee +7<br>guard +6 | treads -6<br>stage.blocks -6 |
| wall>strafe | 自分が壁際 | 横に回り込む | +5 | 95% | 6.03 |  | evasive +10<br>stage.open +9 | stage.corridor -12<br>treads -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +5 | 99% | 3.96 |  | evasive +8<br>stage.factory +5 | stage.corridor -12<br>melee -7 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +5 | 36% | 1.36 |  | guard +5 | treads -5<br>frame.S -5 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +5 | 25% | 2.04 |  | melee +16 | treads -5<br>stage.corridor -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 40% | 2.2 |  | melee +14 | ranged -5<br>frame.S -5 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +5 | 55% | 1.56 |  |  | stage.open -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 41% | 1.51 | device.mine | guard +5 | treads -5<br>frame.S -5 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +5 | 64% | 7.12 |  | stage.blocks +13<br>frame.S +7 | stage.corridor -7<br>stage.open -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +4 | 99% | 1.07 |  | evasive +21<br>stage.factory +6 | treads -17<br>frame.L -17 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +4 | 90% | 0.96 |  | evasive +12<br>guard +7 | treads -11<br>frame.L -11 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +4 | 47% | 1.15 |  | melee +5<br>stage.open +5 | stage.corridor -7 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +4 | 64% | 4.23 |  | frame.M +5<br>stage.factory +5 | frame.S -9<br>stage.corridor -7 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +4 | 75% | 8.26 |  | evasive +11<br>stage.blocks +9 | stage.corridor -12<br>treads -6 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +4 | 100% | 5.75 | sub.net | evasive +8<br>frame.S +8 |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +4 | 77% | 3.81 |  | evasive +6 | frame.S -7 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +4 | 100% | 3.61 | sub.wire | stage.open +5 | stage.blocks -6 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +4 | 42% | 2.11 | main.hammer |  | evasive -6 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +4 | 20% | 0.98 | main.hammer | evasive +16 |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +4 | 64% | 1.91 | device.mine | evasive +8<br>frame.S +8 | treads -7<br>frame.L -7 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +4 | 20% | 0.74 | device.mine | evasive +16 | stage.corridor -6 |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  |  | treads -7<br>frame.L -7 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +3 | 38% | 5.57 |  | evasive +5 |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 64% | 2.15 | device.spring | evasive +9<br>stage.open +5 |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 38% | 4.72 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +3 | 64% | 7.5 |  | evasive +7<br>stage.factory +7 | stage.corridor -9<br>frame.S -5 |
| always>hide | 常に | 障害物に隠れる | +3 | 75% | 0.79 |  | frame.M +8<br>guard +8 | melee -18<br>treads -13 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +3 | 57% | 6.66 |  | stage.blocks +9<br>guard +8 | melee -12<br>stage.corridor -11 |
| always>focus | 常に | 集中射撃 | +3 | 100% | 6.94 |  | evasive +7<br>stage.open +6 | melee -11<br>stage.corridor -7 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +3 | 100% | 3.37 | sub.net | evasive +7<br>frame.S +5 | treads -7<br>frame.L -7 |
| always>lunge | 常に | 踏み込み | +3 | 99% | 6.42 | main.hammer | evasive +10<br>frame.S +8 | melee -13<br>device -5 |
| far>lunge | 敵が射程外 | 踏み込み | +3 | 99% | 6.35 | main.hammer | evasive +10<br>frame.S +8 | melee -13<br>device -5 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +3 | 85% | 3.8 | main.hammer | evasive +7 | melee -7 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | +3 | 99% | 5.47 | main.hammer sub.wire | evasive +13<br>stage.blocks +7 | stage.open -10<br>melee -8 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +3 | 64% | 1.47 | main.hammer device.spring | melee +5 |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +3 | 69% | 1.3 |  | evasive +7<br>stage.factory +7 | treads -8<br>stage.corridor -8 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 20% | 1.65 |  | evasive +12 |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +2 | 20% | 1.73 |  | evasive +7 |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +2 | 77% | 9.03 |  | frame.M +6<br>guard +6 | frame.S -10<br>device -8 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +2 | 100% | 6.58 | sub.wire | evasive +6<br>stage.factory +5 | stage.blocks -6 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +2 | 20% | 1.54 |  | evasive +8<br>frame.M +5 | frame.S -8 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +2 | 64% | 2.17 | device.spring |  | stage.factory -5 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +2 | 20% | 1.5 |  | evasive +8 | stage.corridor -6<br>frame.S -6 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +2 | 28% | 3.96 |  | evasive +8 |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +2 | 64% | 1.52 |  | frame.M +6<br>guard +5 | frame.S -14<br>melee -7 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +2 | 15% | 1.29 |  | evasive +6 |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 28% | 4.53 |  | evasive +8 |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +2 | 75% | 6.32 |  | evasive +11<br>guard +11 | treads -25<br>frame.L -25 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 64% | 1.63 | device.spring | evasive +5<br>melee +5 |  |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +2 | 98% | 4.45 | main.hammer sub.net | frame.L +5<br>treads +5 | melee -6 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 20% | 0.73 |  | evasive +8 |  |
| eguard>hold | 敵がシールド中 | その場に留まる | +1 | 38% | 4.78 |  | evasive +7 |  |
| eguard>approach | 敵がシールド中 | 接近する | +1 | 38% | 4.82 |  | evasive +6<br>stage.open +5 |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | +1 | 20% | 1.42 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 89% | 0.94 |  |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 38% | 4.96 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 25% | 0.25 |  | frame.M +5 | treads -13<br>frame.L -13 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +1 | 64% | 6.61 |  | frame.L +9<br>treads +9 |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 38% | 4.83 |  | evasive +7 |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +1 | 100% | 3.85 |  | frame.L +14<br>treads +14 | frame.S -14<br>stage.corridor -12 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 100% | 6.46 | sub.wire |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 64% | 2.15 | device.spring |  | stage.factory -7<br>melee -5 |
| wall>hide | 自分が壁際 | 障害物に隠れる | +1 | 70% | 11.88 |  | evasive +6<br>stage.factory +5 | stage.corridor -8 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 75% | 4.85 | sub.wire |  |  |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +1 | 75% | 4.08 |  | evasive +10<br>guard +10 | treads -18<br>frame.L -18 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 90% | 3.51 |  | evasive +5 | armor -10<br>treads -9 |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 38% | 1.57 |  | evasive +8 |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +1 | 64% | 2.9 |  |  | stage.corridor -5 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 20% | 0.85 |  | stage.factory +5 | stage.corridor -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +1 | 63% | 1.39 | main.hammer |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +1 | 2% | 0.03 | device.mine |  |  |
| far>guard | 敵が射程外 | 盾を構える | +1 | 100% | 9.68 |  | frame.L +16<br>treads +16 | evasive -9<br>stage.corridor -7 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +1 | 100% | 6.34 | sub.wire |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +1 | 64% | 2.38 | device.spring |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +1 | 64% | 4.75 | legs.booster | frame.L +5<br>treads +5 |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 20% | 1.6 |  |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | 0 | 100% | 6.28 | sub.wire |  | treads -5<br>frame.L -5 |
| far>approach | 敵が射程外 | 接近する | 0 | 100% | 8.64 |  | frame.L +10<br>treads +10 | frame.S -9<br>stage.corridor -7 |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 38% | 5.13 |  | evasive +5 |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | 0 | 100% | 6.39 | sub.wire |  | stage.blocks -6 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | 0 | 75% | 4.15 | sub.net |  | treads -10<br>frame.L -10 |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 40% | 1.72 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 38% | 1.76 |  | evasive +5 |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | 0 | 43% | 2.47 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.05 | main.hammer |  |  |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 47% | 4.36 |  |  |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | 0 | 19% | 1.65 | legs.booster | melee +6 |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 38% | 4.69 |  | evasive +6 |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 38% | 4.79 |  | evasive +6 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 47% | 0.96 |  | evasive +11<br>guard +8 | treads -21<br>frame.L -21 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 25% | 0.25 |  | evasive +6<br>frame.M +5 | treads -14<br>frame.L -14 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 47% | 1.05 |  | evasive +9 | treads -11<br>frame.L -11 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 75% | 7.7 |  | stage.factory +6<br>stage.blocks +5 | evasive -7<br>stage.open -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 77% | 7.68 |  | stage.blocks +5 | stage.corridor -8<br>melee -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 38% | 4.56 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -1 | 100% | 5.64 | sub.net | melee +5 |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -1 | 47% | 1.61 | device.spring | evasive +8<br>ranged +5 | melee -15 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -1 | 88% | 2.67 |  |  | treads -7<br>stage.corridor -7 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -1 | 89% | 1.51 | main.hammer |  | melee -6 |
| wall>lunge | 自分が壁際 | 踏み込み | -1 | 85% | 2.82 | main.hammer | stage.blocks +5 | stage.factory -6 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | -1 | 29% | 0.46 | main.hammer |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -1 | 51% | 1.81 | device.spring | stage.open +5 | armor -7<br>stage.factory -6 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | -1 | 75% | 7.82 |  | stage.blocks +9<br>stage.factory +6 | stage.corridor -16<br>treads -5 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -1 | 38% | 7.87 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | -2 | 25% | 1.62 |  |  | melee -6<br>armor -6 |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 37% | 4.97 |  |  |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -3 | 64% | 17.58 |  | evasive +8<br>stage.open +5 | stage.corridor -7 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -3 | 100% | 6.32 | sub.wire | guard +5 | frame.S -7 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -3 | 100% | 6.26 | sub.net | melee +7<br>stage.corridor +5 | stage.blocks -5<br>frame.S -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 3.06 |  | stage.blocks +5<br>stage.factory +5 | stage.corridor -13<br>evasive -7 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -3 | 74% | 0.77 |  | stage.factory +6<br>stage.open +5 | stage.corridor -14<br>treads -7 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -3 | 19% | 0.19 |  | evasive +8<br>guard +5 | treads -13<br>melee -13 |
| wall>focus | 自分が壁際 | 集中射撃 | -3 | 95% | 3.77 |  | stage.factory +7<br>stage.open +7 | stage.corridor -10<br>melee -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -3 | 99% | 2.96 | main.hammer |  | melee -6 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -3 | 25% | 1.51 | main.hammer |  | melee -8 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -3 | 77% | 2.39 | main.hammer | frame.S +9<br>evasive +8 | melee -6<br>treads -5 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -3 | 89% | 7.67 |  | frame.S +7<br>stage.blocks +5 | stage.corridor -8 |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  | evasive +9<br>frame.M +7 | treads -24<br>frame.L -24 |
| near>hold | 敵が近い（120以内） | その場に留まる | -4 | 47% | 0.76 |  | evasive +11<br>frame.M +6 | treads -24<br>frame.L -24 |
| near>approach | 敵が近い（120以内） | 接近する | -4 | 47% | 0.6 |  | evasive +11<br>frame.M +6 | treads -24<br>frame.L -24 |
| always>keep | 常に | 射程ギリギリを保つ | -4 | 100% | 1.22 |  | stage.factory +8<br>frame.M +5 | stage.corridor -9<br>frame.S -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -4 | 99% | 1.11 |  | stage.blocks +9 | stage.corridor -14<br>melee -6 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -4 | 89% | 0.98 |  | stage.blocks +7 | stage.corridor -12<br>melee -6 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -4 | 90% | 1 |  | stage.blocks +7<br>stage.factory +7 | stage.corridor -14<br>melee -6 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -4 | 100% | 4.82 |  | stage.blocks +9 | stage.corridor -12<br>melee -6 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -4 | 66% | 0.69 |  | stage.open +6 | treads -9<br>frame.L -9 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 67% | 0.7 |  | stage.open +7<br>frame.M +6 | treads -13<br>frame.L -13 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -4 | 36% | 0.59 |  | evasive +6<br>guard +6 | treads -14<br>frame.L -14 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -4 | 57% | 1.43 | main.hammer | frame.S +6 | melee -7 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -5 | 100% | 5.3 | sub.net |  | treads -11<br>frame.L -11 |
| emelee>approach | 敵が近接武器 | 接近する | -5 | 25% | 0.25 |  | evasive +10<br>frame.M +7 | treads -23<br>frame.L -23 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 95% | 5.71 |  | stage.blocks +7<br>evasive +5 | stage.corridor -12<br>treads -8 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -5 | 96% | 4.67 | main.hammer | frame.S +5 | melee -7 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -5 | 100% | 7.63 |  | stage.factory +7<br>frame.S +5 | treads -10<br>frame.L -10 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -6 | 77% | 7.83 |  | guard +9<br>frame.M +8 | treads -27<br>frame.L -27 |
| wall>approach | 自分が壁際 | 接近する | -6 | 95% | 15.14 |  | evasive +6<br>frame.S +6 | treads -12<br>frame.L -12 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -6 | 75% | 7.21 |  | frame.M +8<br>guard +8 | treads -18<br>frame.L -18 |
| emelee>guard | 敵が近接武器 | 盾を構える | -6 | 25% | 4.26 |  | evasive +6<br>frame.M +6 | treads -22<br>frame.L -22 |
| wall>guard | 自分が壁際 | 盾を構える | -6 | 94% | 9.96 |  | stage.open +7<br>frame.S +6 | stage.corridor -9<br>treads -7 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -6 | 100% | 6.2 | sub.net |  | frame.S -9<br>stage.open -5 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -7 | 75% | 7.65 |  | frame.M +8<br>guard +8 | treads -18<br>frame.L -18 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -7 | 64% | 2.09 | device.spring | frame.S +11<br>ranged +8 | melee -25<br>armor -10 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -7 | 89% | 0.97 |  | stage.factory +7 | treads -8<br>frame.L -8 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -8 | 89% | 0.95 |  |  | treads -7<br>stage.corridor -7 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -8 | 89% | 10.35 |  | stage.factory +10<br>frame.S +8 | treads -12<br>frame.L -12 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -9 | 77% | 7.51 |  | stage.blocks +11<br>frame.M +7 | treads -21<br>frame.L -21 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -9 | 100% | 5.34 | sub.net | evasive +9<br>frame.M +5 | treads -7<br>stage.open -7 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -9 | 64% | 1.98 | device.spring | frame.S +9<br>ranged +9 | melee -28<br>armor -8 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -9 | 99% | 11.77 |  | frame.S +9<br>stage.factory +8 | treads -11<br>frame.L -11 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -9 | 100% | 13.33 |  | stage.factory +14<br>frame.S +8 | treads -21<br>frame.L -21 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -10 | 100% | 4.43 |  | stage.factory +8<br>frame.M +5 | treads -18<br>frame.L -18 |
| wall>hold | 自分が壁際 | その場に留まる | -12 | 95% | 1.21 |  | stage.factory +6 | treads -13<br>melee -13 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -12 | 100% | 5.23 |  | frame.M +8<br>stage.factory +8 | treads -23<br>frame.L -23 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -13 | 99% | 1.08 |  | frame.M +8<br>guard +8 | treads -15<br>frame.L -15 |
| far>hold | 敵が射程外 | その場に留まる | -13 | 100% | 1.83 |  | melee +11<br>stage.blocks +9 | frame.S -12<br>stage.corridor -10 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -13 | 100% | 3.42 |  | frame.M +7<br>guard +7 | treads -22<br>frame.L -22 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -13 | 99% | 1.06 |  | frame.M +5<br>stage.factory +5 | treads -12<br>frame.L -12 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -15 | 90% | 0.97 |  | frame.M +9<br>guard +8 | treads -20<br>frame.L -20 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -15 | 100% | 6.99 |  | stage.factory +9<br>frame.M +5 | treads -15<br>frame.L -15 |
| always>guard | 常に | 盾を構える | -15 | 100% | 21.95 |  | stage.factory +7<br>frame.M +6 | treads -20<br>frame.L -20 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -16 | 90% | 0.99 |  | stage.factory +10<br>frame.M +5 | treads -11<br>frame.L -11 |
| always>hold | 常に | その場に留まる | -17 | 100% | 1.17 |  | frame.M +10<br>guard +7 | treads -18<br>frame.L -18 |
| always>approach | 常に | 接近する | -21 | 100% | 1.1 |  | frame.M +11<br>guard +10 | frame.S -17<br>treads -9 |
