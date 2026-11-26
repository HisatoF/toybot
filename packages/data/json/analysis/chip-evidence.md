# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.22.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +43 | 100% | 4.83 | sub.shime | guard +10<br>stage.blocks +9 | device -12<br>frame.S -11 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +40 | 95% | 3.42 | sub.shime | frame.L +17<br>treads +17 | frame.S -17<br>device -15 |
| always>finish | 常に | 締めの一発 | +38 | 100% | 6.32 | sub.shime | armor +8<br>guard +8 | frame.S -19<br>device -12 |
| always>dodge | 常に | 回避ダッシュ | +28 | 100% | 14.67 | legs.booster | melee +21<br>armor +12 | frame.S -22<br>ranged -7 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +25 | 100% | 9.78 | legs.booster | melee +24<br>armor +17 | frame.S -29<br>evasive -18 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +24 | 100% | 7.59 |  | guard +11<br>frame.M +9 | frame.S -18<br>stage.corridor -13 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +24 | 99% | 4 | sub.net device.mine | melee +40<br>evasive +21 | ranged -13<br>frame.S -11 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +23 | 99% | 3.48 | sub.shime | evasive +12<br>stage.open +6 | device -10<br>treads -5 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +23 | 100% | 6.42 | sub.net legs.booster | melee +50<br>armor +11 | frame.S -23<br>ranged -17 |
| always>strafe | 常に | 横に回り込む | +22 | 100% | 1.2 |  | stage.factory +12<br>evasive +8 | melee -24<br>frame.S -13 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +21 | 100% | 3.04 |  | stage.factory +10<br>frame.L +7 | melee -22<br>frame.S -17 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +21 | 90% | 3.73 |  | stage.factory +10<br>guard +9 | melee -11<br>frame.S -11 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +21 | 77% | 3.92 |  | guard +10<br>frame.M +7 | frame.S -17<br>stage.corridor -11 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +21 | 100% | 4.96 | sub.wire | frame.S +10<br>guard +10 | armor -17<br>treads -16 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +21 | 100% | 4.35 | device.mine | melee +26<br>evasive +16 | frame.S -11<br>ranged -9 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +20 | 76% | 6.86 | legs.booster | melee +14<br>frame.L +11 | frame.S -20<br>stage.corridor -9 |
| wall>finish | 自分が壁際 | 締めの一発 | +19 | 92% | 3.28 | sub.shime | melee +14<br>armor +10 | device -7<br>stage.corridor -5 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +19 | 72% | 3.26 | sub.shime | frame.L +21<br>treads +21 | frame.S -9<br>stage.corridor -7 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +19 | 100% | 4.2 | sub.wire device.mine | guard +13<br>melee +8 | treads -18<br>frame.L -18 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +19 | 95% | 7.72 | legs.booster | melee +30<br>armor +11 | frame.S -17<br>evasive -12 |
| always>retreat | 常に | 距離をとる | +18 | 100% | 1.12 |  | evasive +20<br>frame.M +8 | treads -19<br>frame.L -19 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +18 | 100% | 4.99 |  | evasive +10<br>ranged +9 | melee -26<br>stage.corridor -10 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +18 | 94% | 3.78 |  | melee +9<br>stage.open +8 | frame.S -12<br>stage.corridor -8 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +18 | 73% | 3.19 |  | stage.factory +9<br>evasive +7 | frame.S -14<br>melee -10 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +18 | 100% | 5.52 |  | frame.M +5<br>guard +5 | frame.S -8<br>device -6 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +18 | 99% | 3.63 | device.mine | melee +22<br>evasive +17 | frame.S -12<br>ranged -7 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +18 | 73% | 5.85 | legs.booster | frame.L +15<br>treads +15 | frame.S -10 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +18 | 99% | 7.74 | legs.booster | frame.M +13<br>guard +10 | frame.S -22<br>evasive -13 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +17 | 66% | 2.56 | sub.shime | evasive +21<br>stage.open +5 | melee -10<br>frame.S -6 |
| always>place | 常に | 設置物を置く | +17 | 100% | 4.85 | device.mine | melee +31<br>evasive +10 | ranged -10<br>frame.S -8 |
| far>finish | 敵が射程外 | 締めの一発 | +16 | 78% | 2.81 | sub.shime | evasive +14<br>guard +8 | melee -12<br>stage.corridor -8 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +16 | 97% | 8.9 | legs.booster | melee +12<br>frame.M +6 | evasive -15<br>frame.S -12 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +15 | 100% | 3.69 |  | stage.blocks +9<br>evasive +5 | stage.corridor -14<br>melee -11 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +15 | 100% | 4.31 |  | stage.factory +17<br>frame.M +11 | frame.S -15<br>treads -10 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +15 | 73% | 1.8 | sub.shime | evasive +10<br>guard +5 | armor -6<br>treads -5 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +15 | 49% | 3.68 | legs.booster | melee +38<br>armor +11 | frame.S -17<br>evasive -17 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +14 | 99% | 4.29 |  | stage.factory +18<br>guard +9 | stage.corridor -11<br>frame.S -10 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +14 | 99% | 3.33 | device.mine | melee +18<br>stage.blocks +10 | stage.corridor -10<br>frame.S -8 |
| wall>place | 自分が壁際 | 設置物を置く | +14 | 96% | 3.29 | device.mine | melee +27<br>armor +9 | frame.S -12<br>ranged -9 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +14 | 76% | 2.9 | device.mine | melee +17<br>evasive +8 | frame.S -10<br>stage.corridor -6 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +14 | 92% | 7.67 | legs.booster | stage.open +9<br>melee +8 | frame.S -12<br>evasive -9 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +14 | 100% | 7.5 | sub.wire legs.booster | evasive +8<br>melee +5 | stage.corridor -8<br>device -5 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +13 | 99% | 4.38 | sub.net | melee +22<br>stage.factory +8 | frame.S -9<br>stage.blocks -7 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +13 | 25% | 3.54 | legs.booster | melee +36<br>armor +9 | frame.S -13<br>ranged -12 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +12 | 87% | 2.86 |  | guard +8<br>frame.M +7 | treads -10<br>frame.L -10 |
| emelee>place | 敵が近接武器 | 設置物を置く | +12 | 25% | 1.67 | device.mine | melee +36<br>frame.L +13 | ranged -12<br>frame.S -12 |
| far>retreat | 敵が射程外 | 距離をとる | +11 | 100% | 1.77 |  | evasive +16<br>frame.M +11 | treads -27<br>frame.L -27 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +11 | 100% | 7.28 |  | evasive +9<br>guard +8 | treads -10<br>frame.L -10 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +11 | 89% | 0.97 |  | evasive +10<br>stage.factory +7 | melee -14<br>stage.corridor -11 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +11 | 97% | 2.27 | sub.shime | stage.open +7<br>evasive +5 | stage.factory -7<br>device -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +11 | 73% | 2.54 | device.mine | evasive +17<br>melee +16 | stage.open -11<br>ranged -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +10 | 100% | 6.45 |  | evasive +15<br>stage.factory +6 | melee -15<br>stage.corridor -9 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +10 | 77% | 7.96 |  | evasive +10<br>stage.blocks +5 | stage.corridor -8 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +10 | 38% | 1.88 |  | guard +10<br>frame.M +9 | treads -10<br>frame.S -10 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +10 | 90% | 2.88 | device.mine | evasive +12<br>melee +11 | frame.S -10<br>device -8 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +10 | 88% | 6.27 | legs.booster | stage.open +7<br>armor +5 | evasive -10<br>stage.blocks -8 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +10 | 100% | 7.02 | legs.booster | stage.open +9 | melee -11<br>stage.corridor -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +10 | 40% | 3.89 | legs.booster | guard +10<br>frame.M +8 | treads -10<br>frame.S -10 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +9 | 99% | 1.09 |  | stage.factory +8<br>evasive +7 | melee -19<br>frame.S -9 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +9 | 88% | 2.47 | device.mine | melee +10<br>stage.open +5 | stage.corridor -8<br>frame.S -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +9 | 41% | 1.86 | device.mine | melee +26<br>frame.L +11 | ranged -9<br>frame.S -9 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +9 | 64% | 2.29 | device.spring legs.booster | melee +19<br>armor +7 | frame.S -7<br>ranged -6 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +8 | 75% | 8.18 |  | evasive +14<br>ranged +7 | melee -21<br>frame.S -6 |
| far>hide | 敵が射程外 | 障害物に隠れる | +8 | 75% | 4.1 |  | evasive +12<br>stage.blocks +7 | treads -10<br>frame.L -10 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +8 | 25% | 1.54 | sub.shime | melee +25<br>armor +17 | ranged -8<br>frame.S -8 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 41% | 1.71 | sub.shime | melee +21<br>armor +12 | evasive -8<br>ranged -7 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +8 | 61% | 1.92 | sub.shime device.spring | melee +21<br>stage.factory +5 | stage.blocks -10<br>ranged -7 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +8 | 77% | 10.01 |  | evasive +29<br>frame.S +8 | treads -23<br>frame.L -23 |
| wall>retreat | 自分が壁際 | 距離をとる | +7 | 95% | 2.46 |  | evasive +10<br>melee +5 | frame.S -7 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +7 | 100% | 4.49 |  | evasive +11 | device -7 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +7 | 90% | 0.99 |  | evasive +8<br>stage.factory +6 | melee -15<br>stage.corridor -13 |
| far>focus | 敵が射程外 | 集中射撃 | +7 | 100% | 4.08 |  | evasive +8 | device -7<br>stage.corridor -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +7 | 73% | 2.95 |  | evasive +8<br>stage.factory +8 | stage.corridor -9<br>melee -7 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +7 | 37% | 1.66 |  | guard +7<br>frame.M +6 | treads -7<br>frame.S -7 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +7 | 64% | 2.7 |  | stage.blocks +8<br>frame.L +6 | stage.open -7<br>stage.corridor -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +7 | 40% | 2.93 | legs.booster | guard +7<br>frame.M +6 | treads -7<br>frame.S -7 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +6 | 64% | 7.42 |  | stage.blocks +12<br>evasive +7 | melee -8<br>stage.corridor -6 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +6 | 56% | 6.55 |  | stage.factory +11<br>evasive +9 | stage.corridor -14<br>melee -6 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +6 | 100% | 4.59 |  | evasive +11<br>stage.factory +7 | stage.corridor -14<br>melee -10 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +6 | 100% | 3.93 |  | evasive +13<br>guard +7 | melee -19<br>armor -14 |
| eguard>place | 敵がシールド中 | 設置物を置く | +6 | 41% | 1.46 | device.mine | guard +6<br>frame.M +5 | treads -6<br>frame.S -6 |
| far>place | 敵が射程外 | 設置物を置く | +6 | 100% | 2.6 | device.mine | evasive +26<br>stage.factory +7 | treads -11<br>frame.L -11 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +6 | 64% | 6.97 |  | stage.blocks +11<br>frame.S +7 | stage.open -6 |
| wall>strafe | 自分が壁際 | 横に回り込む | +5 | 95% | 6.07 |  | evasive +12<br>stage.open +8 | stage.corridor -10<br>treads -5 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +5 | 100% | 5.74 | sub.net | evasive +8<br>frame.S +8 |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +5 | 99% | 3.96 |  | evasive +10<br>stage.factory +5 | stage.corridor -11<br>melee -8 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +5 | 77% | 3.79 |  | evasive +8 | melee -5<br>frame.S -5 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +5 | 25% | 2.03 |  | melee +14 | stage.factory -5<br>ranged -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 40% | 2.2 |  | melee +14 | ranged -5<br>frame.S -5 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +5 | 20% | 0.78 | device.mine | evasive +20<br>frame.S +5 | treads -5<br>stage.corridor -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 41% | 1.51 | device.mine | guard +5 | treads -5<br>frame.S -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +4 | 99% | 1.07 |  | evasive +21<br>stage.factory +6 | treads -17<br>frame.L -17 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +4 | 90% | 0.96 |  | evasive +13<br>guard +6 | treads -12<br>frame.L -12 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +4 | 48% | 1.2 |  | evasive +5 | stage.corridor -5 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +4 | 64% | 4.13 |  | frame.M +5 | frame.S -9 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | +4 | 64% | 7.59 |  | evasive +9<br>stage.factory +7 | stage.corridor -8 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +4 | 57% | 6.7 |  | stage.blocks +9<br>evasive +7 | melee -12<br>treads -9 |
| always>focus | 常に | 集中射撃 | +4 | 100% | 6.96 |  | evasive +11<br>stage.open +5 | melee -12<br>device -7 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +4 | 100% | 3.37 | sub.net | evasive +6 | treads -8<br>frame.L -8 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +4 | 100% | 3.63 | sub.wire | stage.open +5 | stage.blocks -6 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +4 | 42% | 2.11 | main.hammer |  | evasive -6 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +4 | 20% | 1.02 | main.hammer | evasive +16 |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +4 | 20% | 0.89 |  | evasive +14 |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +4 | 64% | 1.92 | device.mine | stage.blocks +8<br>evasive +6 | treads -7<br>frame.L -7 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +4 | 20% | 1.67 |  | evasive +14 |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +3 | 25% | 0.25 |  |  | treads -7<br>frame.L -7 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +3 | 75% | 8.35 |  | evasive +10<br>stage.blocks +9 | stage.corridor -11<br>treads -6 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 65% | 2.21 | device.spring | evasive +9<br>stage.open +7 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +3 | 20% | 1.57 |  | evasive +10<br>guard +5 | frame.S -7 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 38% | 4.74 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +3 | 20% | 1.54 |  | evasive +10 | stage.corridor -5<br>frame.S -5 |
| always>hide | 常に | 障害物に隠れる | +3 | 75% | 0.79 |  | evasive +9<br>frame.M +7 | melee -19<br>armor -14 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +3 | 85% | 3.83 | main.hammer | evasive +7 | melee -7<br>stage.factory -5 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +3 | 60% | 1.56 | main.hammer device.spring | melee +5 |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +3 | 59% | 2.13 | sub.shime |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +2 | 20% | 1.77 |  | evasive +9 |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +2 | 77% | 9.04 |  | frame.M +6<br>guard +6 | frame.S -10<br>device -8 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 38% | 5.56 |  | evasive +5 |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +2 | 100% | 6.6 | sub.wire | evasive +6<br>stage.factory +5 | stage.blocks -6 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +2 | 64% | 6.6 |  | frame.L +8<br>treads +8 |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +2 | 65% | 2.33 | device.spring |  | stage.factory -5 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +2 | 100% | 3.91 |  | armor +13<br>frame.L +13 | frame.S -12<br>stage.corridor -10 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +2 | 64% | 1.47 |  | frame.M +6<br>guard +5 | frame.S -14<br>melee -7 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +2 | 15% | 1.31 |  | evasive +7 |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 28% | 4.54 |  | evasive +8 |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +2 | 75% | 6.32 |  | evasive +11<br>guard +11 | treads -24<br>frame.L -24 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +2 | 75% | 4.08 |  | evasive +14<br>guard +9 | treads -19<br>frame.L -19 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +2 | 90% | 3.49 |  | evasive +7 | armor -10<br>treads -9 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +2 | 64% | 2.9 |  | stage.blocks +5 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 20% | 0.87 |  | evasive +6<br>stage.factory +5 |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 65% | 1.7 | device.spring | evasive +5<br>melee +5 |  |
| always>lunge | 常に | 踏み込み | +2 | 99% | 6.46 | main.hammer | evasive +10<br>frame.S +8 | melee -13<br>treads -5 |
| far>lunge | 敵が射程外 | 踏み込み | +2 | 99% | 6.39 | main.hammer | evasive +10<br>frame.S +8 | melee -13<br>treads -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +2 | 61% | 1.32 | main.hammer |  |  |
| far>guard | 敵が射程外 | 盾を構える | +2 | 100% | 9.51 |  | frame.L +15<br>treads +15 | stage.corridor -8<br>evasive -8 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +1 | 20% | 1.61 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | +1 | 38% | 4.82 |  | evasive +6<br>stage.open +5 |  |
| far>approach | 敵が射程外 | 接近する | +1 | 100% | 8.63 |  | frame.L +9<br>treads +9 | frame.S -7<br>stage.corridor -5 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | +1 | 20% | 1.46 |  | evasive +5 |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 89% | 0.94 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 25% | 0.25 |  | frame.M +5 | treads -13<br>frame.L -13 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 38% | 4.83 |  | evasive +7 |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 100% | 6.44 | sub.wire |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 65% | 2.22 | device.spring |  | stage.factory -7<br>melee -5 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | +1 | 28% | 3.95 |  | evasive +9 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +1 | 70% | 11.84 |  | evasive +8 | stage.corridor -6 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 75% | 4.85 | sub.wire |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 38% | 1.57 |  | evasive +8 |  |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +1 | 98% | 4.4 | main.hammer sub.net |  | melee -5 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +1 | 100% | 6.35 | sub.wire |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 38% | 4.75 |  | evasive +7 |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | 0 | 100% | 6.29 | sub.wire |  | treads -5<br>frame.L -5 |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 38% | 5.13 |  | evasive +5 |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | 0 | 100% | 6.39 | sub.wire |  | stage.blocks -6 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | 0 | 75% | 7.78 |  | stage.factory +5 | stage.open -6<br>evasive -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | 0 | 77% | 7.68 |  |  | stage.corridor -6<br>melee -6 |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | 0 | 100% | 5.65 | sub.net |  |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | 0 | 75% | 4.13 | sub.net |  | treads -10<br>frame.L -10 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | 0 | 88% | 2.66 |  | evasive +5 | treads -7<br>frame.L -7 |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 40% | 1.72 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 38% | 1.75 |  | evasive +5 |  |
| wall>lunge | 自分が壁際 | 踏み込み | 0 | 83% | 2.77 | main.hammer | stage.blocks +6 |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | 0 | 43% | 2.47 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.05 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | 0 | 3% | 0.06 | device.mine |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 48% | 4.41 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 64% | 2.48 | device.spring |  |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 38% | 4.67 |  | evasive +6 |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 38% | 4.79 |  | evasive +6 |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | -1 | 38% | 4.97 |  | evasive +6 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 48% | 0.99 |  | evasive +13<br>guard +8 | treads -22<br>frame.L -22 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 25% | 0.25 |  | evasive +6<br>frame.M +5 | treads -14<br>frame.L -14 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 48% | 1.11 |  | evasive +9 | treads -11<br>frame.L -11 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 38% | 4.56 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -1 | 47% | 1.67 | device.spring | evasive +8<br>ranged +5 | melee -15 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -1 | 91% | 1.57 | main.hammer |  | melee -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | -1 | 29% | 0.45 | main.hammer |  |  |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -1 | 99% | 5.54 | main.hammer sub.wire | frame.S +5<br>stage.blocks +5 | stage.open -8 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -1 | 64% | 2.06 | device.spring | guard +5<br>stage.open +5 | armor -7<br>melee -5 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | -1 | 75% | 7.88 |  | stage.blocks +11 | stage.corridor -14<br>treads -6 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -1 | 38% | 7.86 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | -1 | 64% | 4.65 | legs.booster | frame.L +5<br>treads +5 |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | -1 | 20% | 1.67 | legs.booster | melee +7<br>stage.blocks +5 | stage.corridor -6 |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 64% | 17.33 |  | evasive +9 |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -2 | 100% | 6.27 | sub.net | melee +7 | frame.S -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -2 | 74% | 0.77 |  | stage.factory +5 | stage.corridor -12<br>treads -8 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -2 | 25% | 1.62 |  |  | melee -6<br>armor -6 |
| wall>focus | 自分が壁際 | 集中射撃 | -2 | 95% | 3.74 |  | evasive +6<br>stage.factory +6 | stage.corridor -8<br>melee -6 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -2 | 89% | 7.65 |  | frame.S +9 | stage.corridor -6 |
| near>hold | 敵が近い（120以内） | その場に留まる | -3 | 48% | 0.78 |  | evasive +13<br>frame.S +8 | treads -24<br>frame.L -24 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -3 | 100% | 6.36 | sub.wire | guard +5 | frame.S -7 |
| always>keep | 常に | 射程ギリギリを保つ | -3 | 100% | 1.22 |  | stage.factory +7 | stage.corridor -7<br>melee -5 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -3 | 90% | 1 |  | stage.blocks +5<br>stage.factory +5 | stage.corridor -11<br>melee -7 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 3.05 |  | stage.blocks +5<br>stage.factory +5 | stage.corridor -12<br>evasive -5 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 66% | 0.69 |  | evasive +6<br>stage.open +5 | treads -9<br>frame.L -9 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -3 | 19% | 0.19 |  | evasive +8<br>guard +5 | treads -13<br>melee -13 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -3 | 37% | 0.62 |  | evasive +8<br>guard +5 | treads -14<br>melee -14 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -3 | 99% | 2.96 | main.hammer |  | melee -6 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -3 | 57% | 1.47 | main.hammer | frame.S +5 | melee -7 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -3 | 25% | 1.55 | main.hammer |  | melee -8 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -3 | 77% | 2.43 | main.hammer | frame.S +9<br>evasive +8 | melee -6<br>treads -5 |
| eguard>guard | 敵がシールド中 | 盾を構える | -3 | 37% | 4.91 |  |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | -4 | 25% | 0.25 |  | evasive +9<br>frame.M +7 | treads -24<br>frame.L -24 |
| near>approach | 敵が近い（120以内） | 接近する | -4 | 48% | 0.63 |  | evasive +11<br>frame.M +6 | treads -24<br>frame.L -24 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -4 | 99% | 1.11 |  | stage.blocks +8 | stage.corridor -13<br>melee -7 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -4 | 89% | 0.98 |  | stage.blocks +6 | stage.corridor -11<br>melee -7 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -4 | 95% | 5.72 |  | evasive +7<br>stage.blocks +7 | stage.corridor -10<br>treads -8 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -4 | 100% | 4.81 |  | stage.blocks +8 | stage.corridor -11<br>melee -7 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 67% | 0.7 |  | stage.open +6<br>frame.M +5 | treads -14<br>frame.L -14 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -5 | 100% | 5.3 | sub.net |  | treads -11<br>frame.L -11 |
| emelee>approach | 敵が近接武器 | 接近する | -5 | 25% | 0.25 |  | evasive +10<br>frame.M +7 | treads -23<br>frame.L -23 |
| wall>approach | 自分が壁際 | 接近する | -5 | 95% | 15.05 |  | evasive +8<br>frame.S +8 | treads -12<br>frame.L -12 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -5 | 75% | 7.23 |  | frame.M +8<br>guard +8 | treads -19<br>frame.L -19 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -5 | 97% | 4.73 | main.hammer | frame.S +5 | melee -8 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -5 | 100% | 7.59 |  | frame.S +7<br>stage.factory +7 | treads -10<br>frame.L -10 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -6 | 75% | 7.69 |  | frame.M +7<br>guard +7 | treads -19<br>frame.L -19 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -6 | 77% | 7.79 |  | guard +9<br>frame.M +8 | treads -27<br>frame.L -27 |
| emelee>guard | 敵が近接武器 | 盾を構える | -6 | 25% | 4.26 |  | evasive +6<br>frame.M +6 | treads -22<br>frame.L -22 |
| wall>guard | 自分が壁際 | 盾を構える | -6 | 94% | 9.96 |  | frame.S +8<br>stage.open +5 | treads -7<br>stage.corridor -7 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -6 | 100% | 6.2 | sub.net |  | frame.S -9<br>stage.open -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -7 | 89% | 0.97 |  | stage.factory +7 | treads -8<br>frame.L -8 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -8 | 89% | 0.95 |  |  | treads -7<br>melee -7 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -8 | 65% | 2.24 | device.spring | frame.S +10<br>ranged +8 | melee -25<br>armor -9 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -8 | 77% | 7.51 |  | stage.blocks +10<br>frame.M +7 | treads -22<br>frame.L -22 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -8 | 99% | 11.75 |  | frame.S +8<br>stage.factory +7 | treads -12<br>frame.L -12 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -8 | 89% | 10.32 |  | frame.S +10<br>stage.factory +9 | treads -12<br>frame.L -12 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -9 | 100% | 5.37 | sub.net | evasive +9<br>frame.M +6 | treads -8<br>frame.L -8 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -9 | 65% | 2.1 | device.spring | ranged +9<br>frame.S +7 | melee -27<br>armor -8 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -9 | 100% | 4.43 |  | stage.factory +7<br>frame.M +5 | treads -18<br>frame.L -18 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -9 | 100% | 13.29 |  | stage.factory +14<br>frame.S +10 | treads -21<br>frame.L -21 |
| wall>hold | 自分が壁際 | その場に留まる | -11 | 95% | 1.21 |  | frame.S +5<br>ranged +5 | treads -14<br>melee -14 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -12 | 99% | 1.08 |  | frame.M +8<br>guard +8 | treads -15<br>frame.L -15 |
| far>hold | 敵が射程外 | その場に留まる | -12 | 100% | 1.84 |  | melee +10<br>stage.blocks +8 | frame.S -11<br>stage.corridor -9 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -12 | 100% | 5.22 |  | stage.factory +8<br>frame.M +7 | treads -23<br>frame.L -23 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -13 | 100% | 3.42 |  | frame.M +7<br>guard +6 | treads -22<br>frame.L -22 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -13 | 99% | 1.06 |  | frame.M +5 | treads -12<br>frame.L -12 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -14 | 90% | 0.97 |  | frame.M +8<br>guard +8 | treads -21<br>frame.L -21 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -14 | 100% | 6.98 |  | stage.factory +8<br>stage.blocks +5 | treads -16<br>frame.L -16 |
| always>guard | 常に | 盾を構える | -15 | 100% | 21.91 |  | stage.factory +7<br>frame.M +5 | treads -20<br>frame.L -20 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -16 | 90% | 0.99 |  | stage.factory +10<br>frame.M +5 | treads -12<br>frame.L -12 |
| always>hold | 常に | その場に留まる | -17 | 100% | 1.17 |  | frame.M +10<br>guard +6 | treads -18<br>frame.L -18 |
| always>approach | 常に | 接近する | -20 | 100% | 1.1 |  | frame.M +11<br>guard +10 | frame.S -15<br>treads -10 |
