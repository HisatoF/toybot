# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.33.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| always>finish | 常に | 締めの一発 | +48 | 100% | 5.8 | sub.shime | guard +11<br>ranged +10 | melee -31<br>stage.desk -12 |
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +48 | 100% | 4.35 | sub.shime | guard +11<br>stage.factory +7 | melee -14<br>stage.desk -10 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +44 | 93% | 3.03 | sub.shime | stage.corridor +12<br>guard +10 | melee -28<br>device -11 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +31 | 99% | 3.5 | sub.shime | stage.open +13<br>guard +8 | melee -21<br>stage.desk -14 |
| wall>finish | 自分が壁際 | 締めの一発 | +29 | 98% | 3.67 | sub.shime | stage.factory +11<br>guard +6 | melee -14<br>treads -12 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +29 | 96% | 3.99 | sub.shime | stage.factory +17<br>frame.S +9 | stage.desk -17<br>treads -15 |
| always>dodge | 常に | 回避ダッシュ | +28 | 100% | 12.38 | legs.booster | armor +21<br>frame.L +21 | frame.S -19<br>evasive -14 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +27 | 100% | 9.25 | legs.booster | frame.L +24<br>treads +24 | frame.S -16<br>evasive -13 |
| shrink>finish | 場が縮み始めた（15秒から） | 締めの一発 | +26 | 80% | 2.92 | sub.shime | stage.corridor +13<br>stage.factory +8 | stage.desk -26<br>melee -12 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +26 | 100% | 3.95 | sub.wire device.mine | stage.blocks +14<br>evasive +9 | armor -18<br>treads -17 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +22 | 73% | 3.04 | sub.shime | evasive +12<br>stage.open +9 | melee -20<br>frame.S -12 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +21 | 100% | 6.75 |  | frame.L +21<br>treads +21 | evasive -21<br>stage.open -10 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +21 | 100% | 7.3 | legs.booster | melee +19<br>frame.L +17 | frame.S -14<br>evasive -8 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +21 | 79% | 6.09 | legs.booster | frame.L +19<br>treads +19 | stage.blocks -8<br>frame.S -8 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +20 | 99% | 4.44 |  | frame.L +28<br>treads +28 | evasive -18<br>frame.M -8 |
| always>place | 常に | 設置物を置く | +20 | 100% | 4.3 | device.mine | melee +43<br>stage.desk +15 | frame.S -15<br>stage.factory -14 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +20 | 100% | 4.07 | device.mine | melee +37<br>armor +10 | frame.S -20<br>ranged -12 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +19 | 100% | 5.39 |  | frame.L +23<br>treads +23 | evasive -19<br>frame.M -8 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +19 | 60% | 1.52 | sub.shime | frame.S +13<br>evasive +5 | treads -15<br>frame.L -15 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +18 | 96% | 4.47 |  | frame.L +12<br>treads +12 | evasive -8<br>device -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +18 | 79% | 3.76 |  | frame.L +31<br>treads +31 | evasive -12<br>frame.M -9 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +18 | 99% | 6.76 | legs.booster | frame.L +17<br>treads +17 | frame.S -12<br>stage.blocks -9 |
| always>strafe | 常に | 横に回り込む | +17 | 100% | 1.14 |  | stage.blocks +8<br>ranged +5 | melee -15<br>stage.factory -11 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +17 | 98% | 2.48 | sub.shime | frame.S +8<br>stage.factory +8 | melee -11<br>stage.desk -9 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +17 | 66% | 2.33 | sub.shime | evasive +21<br>stage.open +8 | melee -17<br>frame.S -14 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +17 | 75% | 5.03 | legs.booster | frame.L +33<br>treads +33 | frame.S -17<br>melee -9 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +16 | 99% | 3.93 |  | frame.L +20<br>treads +20 | evasive -20<br>frame.M -9 |
| emelee>place | 敵が近接武器 | 設置物を置く | +16 | 25% | 1.4 | device.mine | melee +48<br>armor +9 | ranged -16<br>frame.S -16 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +16 | 99% | 6.52 | legs.booster | stage.desk +13<br>frame.L +12 | stage.open -10<br>evasive -10 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +16 | 62% | 4.19 | legs.booster | melee +41<br>armor +19 | frame.S -18<br>ranged -14 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +16 | 98% | 7.23 | legs.booster | frame.L +18<br>treads +18 | frame.S -11<br>evasive -10 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +15 | 75% | 3.03 |  | frame.L +29<br>treads +29 | frame.S -13<br>stage.blocks -9 |
| near>place | 敵が近い（120以内） | 設置物を置く | +15 | 52% | 1.93 | device.mine | melee +32<br>frame.M +7 | frame.S -15<br>ranged -11 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +15 | 97% | 3.46 | device.mine | melee +22<br>stage.desk +8 | evasive -15<br>frame.S -10 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +15 | 80% | 8.5 |  | evasive +23<br>stage.corridor +6 | melee -15<br>stage.desk -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +14 | 100% | 4.83 |  | ranged +5 | melee -15 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +14 | 85% | 2.75 |  | frame.L +20<br>treads +20 | evasive -18<br>frame.M -6 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +14 | 100% | 4.62 | sub.wire | frame.S +16 | evasive -14<br>armor -13 |
| wall>place | 自分が壁際 | 設置物を置く | +14 | 99% | 3.44 | device.mine | melee +21<br>stage.blocks +8 | frame.S -9<br>evasive -8 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +13 | 98% | 4.11 | sub.net | frame.S +10<br>stage.desk +10 | stage.corridor -7<br>evasive -7 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +12 | 99% | 3.97 |  | stage.corridor +11<br>frame.L +9 | evasive -21<br>stage.blocks -8 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +12 | 99% | 3.65 | sub.net device.mine | melee +19<br>stage.factory +10 | frame.S -7<br>ranged -6 |
| always>retreat | 常に | 距離をとる | +11 | 100% | 1.11 |  | evasive +13<br>frame.S +8 | melee -9<br>treads -8 |
| shrink>jump | 場が縮み始めた（15秒から） | ジャンプ（着地で押しのける） | +11 | 80% | 3.34 |  | frame.L +9<br>treads +9 | evasive -12<br>stage.desk -11 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +11 | 87% | 4.47 | legs.booster | frame.L +16<br>treads +16 | frame.S -13<br>evasive -7 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +11 | 25% | 3.33 | legs.booster | melee +33<br>armor +13 | ranged -11<br>frame.S -11 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +10 | 100% | 6.4 |  | stage.blocks +10 | stage.desk -5 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +10 | 97% | 3.7 |  | frame.L +6<br>treads +6 | melee -5 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +10 | 99% | 2.97 |  | stage.corridor +5 | melee -7<br>stage.blocks -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +10 | 99% | 3.14 | device.mine | melee +10<br>stage.desk +5 | evasive -8 |
| shrink>dodge | 場が縮み始めた（15秒から） | 回避ダッシュ | +10 | 80% | 5.13 | legs.booster | frame.L +24<br>treads +24 | frame.S -13<br>stage.desk -10 |
| far>retreat | 敵が射程外 | 距離をとる | +9 | 100% | 1.34 |  | evasive +11<br>frame.S +11 | treads -11<br>frame.L -11 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +9 | 78% | 7.03 |  | frame.L +13<br>treads +13 | melee -7 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +9 | 97% | 2.77 |  | frame.L +15<br>treads +15 | evasive -11<br>frame.M -5 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +9 | 66% | 2.42 | sub.shime | stage.blocks +14<br>frame.S +6 | stage.open -9<br>stage.corridor -9 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +9 | 99% | 3.41 | device.mine | melee +10<br>stage.desk +9 | stage.open -5<br>frame.S -5 |
| shrink>place | 場が縮み始めた（15秒から） | 設置物を置く | +9 | 80% | 2.47 | device.mine | melee +10<br>frame.L +7 | stage.desk -9<br>frame.S -5 |
| far>finish | 敵が射程外 | 締めの一発 | +8 | 71% | 1.68 | sub.shime | frame.L +9<br>stage.open +9 | melee -8<br>frame.S -8 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 48% | 1.69 | sub.shime | stage.factory +6<br>melee +5 | treads -8<br>frame.L -8 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +8 | 41% | 3.67 | legs.booster | guard +8<br>evasive +5 | treads -8<br>frame.L -8 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +8 | 100% | 6.5 | sub.wire legs.booster |  | device -5 |
| always>sub | 常に | サブ武器を撃つ | +7 | 100% | 9.55 |  | stage.blocks +11<br>stage.factory +6 | stage.desk -11<br>evasive -8 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +7 | 100% | 2.06 |  | stage.desk +8<br>frame.L +7 | melee -7<br>stage.open -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +7 | 53% | 2.47 |  | melee +16<br>stage.factory +5 | evasive -9<br>ranged -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +7 | 75% | 2.41 | device.mine | melee +9 | stage.open -9 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +7 | 79% | 2.75 | device.mine | melee +13<br>guard +5 | frame.S -6<br>stage.factory -5 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +7 | 94% | 4.16 | legs.booster | frame.L +17<br>treads +17 | frame.S -12<br>stage.factory -9 |
| wall>retreat | 自分が壁際 | 距離をとる | +6 | 99% | 2.46 |  |  |  |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +6 | 99% | 1.05 |  | frame.L +7<br>treads +7 | melee -6 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +6 | 100% | 4.39 |  | stage.factory +8<br>frame.S +5 | stage.desk -6 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +6 | 100% | 7.38 |  | armor +11<br>frame.L +8 | frame.S -8<br>stage.desk -6 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 1.85 |  | melee +18<br>frame.L +10 | ranged -6<br>frame.S -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 84% | 2.25 | device.mine | melee +7<br>stage.factory +6 | evasive -14<br>stage.open -6 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +6 | 100% | 12.2 |  |  | armor -6<br>stage.open -5 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +6 | 97% | 5.63 | sub.net legs.booster | melee +7<br>stage.desk +6 | stage.corridor -6<br>frame.S -5 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +5 | 97% | 5.56 |  | stage.blocks +6 | stage.corridor -5 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +5 | 80% | 7.26 |  |  | stage.open -5 |
| shrink>retreat | 場が縮み始めた（15秒から） | 距離をとる | +5 | 80% | 0.84 |  | stage.blocks +7<br>stage.factory +5 | stage.open -6 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +5 | 85% | 0.88 |  | armor +5<br>frame.L +5 |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +5 | 64% | 6.47 |  | stage.desk +6<br>evasive +5 | stage.open -7 |
| far>focus | 敵が射程外 | 集中射撃 | +5 | 100% | 2.15 |  | frame.L +5<br>treads +5 | evasive -11 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +5 | 99% | 2.9 | sub.net | frame.S +10<br>stage.blocks +5 | treads -5<br>melee -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | +5 | 93% | 5.08 |  | stage.open +7<br>frame.S +5 | evasive -5 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +5 | 43% | 2.03 | main.hammer | stage.blocks +7<br>guard +5 | melee -8<br>treads -5 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +5 | 21% | 0.88 | main.hammer | evasive +21<br>guard +6 | melee -7<br>treads -5 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +5 | 40% | 1.64 |  | guard +5 | stage.desk -7<br>treads -5 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +5 | 68% | 2.19 |  | stage.blocks +8<br>frame.S +6 | stage.open -5<br>stage.desk -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 41% | 1.43 | device.mine | guard +5 | treads -5<br>stage.factory -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +5 | 41% | 2.73 | legs.booster | guard +5<br>melee +5 | treads -5<br>frame.L -5 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +4 | 70% | 6.53 |  | stage.blocks +9 | stage.open -6<br>stage.desk -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +4 | 99% | 1.06 |  | frame.S +7<br>stage.factory +6 |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +4 | 99% | 5.15 | sub.net | frame.S +6<br>stage.blocks +5 |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +4 | 99% | 3.83 |  | evasive +6<br>guard +6 | stage.desk -10<br>armor -9 |
| wall>strafe | 自分が壁際 | 横に回り込む | +4 | 99% | 5.63 |  | stage.blocks +6 | stage.open -7 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +4 | 80% | 6.81 |  | evasive +6 | stage.open -6 |
| shrink>strafe | 場が縮み始めた（15秒から） | 横に回り込む | +4 | 80% | 0.86 |  | stage.blocks +6 | stage.factory -6 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +4 | 80% | 6.05 |  | stage.desk +15 | stage.open -6<br>stage.corridor -6 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | +4 | 79% | 3.71 |  | stage.blocks +5 | stage.open -6 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +4 | 79% | 3.22 |  | frame.S +5 |  |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +4 | 85% | 3.56 | main.hammer | stage.desk +13<br>evasive +12 | melee -14<br>stage.factory -8 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +4 | 60% | 1.35 | main.hammer device.spring | melee +10 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 41% | 1.87 |  |  |  |
| emelee>finish | 敵が近接武器 | 締めの一発 | +4 | 25% | 1.26 | sub.shime | melee +12<br>armor +6 |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +4 | 48% | 1.41 | sub.shime device.spring | melee +11<br>stage.desk +6 |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +4 | 94% | 2.21 | device.mine | frame.S +6<br>stage.desk +5 | stage.open -6<br>evasive -6 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +4 | 68% | 1.75 | device.mine | stage.corridor +7 | stage.factory -6<br>evasive -6 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +4 | 100% | 3.15 | legs.booster | stage.desk +8 | frame.S -6 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +3 | 97% | 1 |  | stage.corridor +6<br>frame.L +5 | stage.factory -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +3 | 100% | 3.44 |  | frame.S +5 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | +3 | 62% | 1.22 |  |  | stage.factory -7<br>treads -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 41% | 4.32 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +3 | 99% | 4.95 | sub.net |  |  |
| always>hide | 常に | 障害物に隠れる | +3 | 80% | 0.84 |  | stage.desk +8 | stage.blocks -6<br>stage.open -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +3 | 70% | 2.31 |  | stage.corridor +6 | stage.factory -6<br>stage.open -5 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +3 | 63% | 6.11 |  | stage.factory +7<br>evasive +5 | stage.open -5 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +3 | 16% | 1 |  | evasive +10 | stage.open -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +3 | 99% | 3.28 |  | stage.corridor +5<br>stage.factory +5 | stage.blocks -9<br>stage.desk -5 |
| wall>focus | 自分が壁際 | 集中射撃 | +3 | 99% | 3.64 |  |  | melee -9 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +3 | 100% | 3.35 | sub.wire | stage.desk +8 | stage.corridor -5 |
| shrink>focus | 場が縮み始めた（15秒から） | 集中射撃 | +3 | 80% | 2.6 |  |  |  |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +3 | 57% | 0.99 | main.hammer | evasive +9<br>stage.desk +5 | treads -5<br>stage.open -5 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +3 | 56% | 1.6 | device.spring | melee +12<br>stage.corridor +5 | stage.open -5<br>frame.S -5 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +3 | 41% | 7.26 |  |  | stage.desk -5<br>melee -5 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +3 | 55% | 1.84 | device.spring | evasive +5 | treads -5<br>frame.L -5 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +3 | 99% | 6.53 |  |  | stage.desk -8<br>melee -5 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | +2 | 20% | 1.14 |  | evasive +6 |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | +2 | 41% | 4.43 |  |  |  |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +2 | 78% | 6.79 |  | frame.L +7<br>treads +7 |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 41% | 4.65 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +2 | 100% | 5.89 | sub.wire |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | +2 | 62% | 1.18 |  |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +2 | 80% | 2.34 |  | frame.S +8<br>evasive +7 | melee -6<br>armor -6 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | +2 | 51% | 0.9 |  |  | armor -5 |
| wall>hide | 自分が壁際 | 障害物に隠れる | +2 | 79% | 9.26 |  |  |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 33% | 4.5 |  | stage.desk +8 |  |
| always>focus | 常に | 集中射撃 | +2 | 100% | 5.64 |  | frame.S +7 | melee -8 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +2 | 96% | 3.65 |  |  | melee -7 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +2 | 68% | 2.21 |  | frame.S +8 | treads -6<br>frame.L -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +2 | 75% | 2.62 |  | stage.open +7 | stage.factory -6 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 99% | 3.5 |  | frame.S +5 | melee -7 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +2 | 46% | 1.14 | main.hammer |  |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 20% | 0.71 |  | evasive +8 |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +2 | 41% | 1.46 | device.mine | stage.blocks +5 |  |
| always>guard | 常に | 盾を構える | +2 | 100% | 19.45 |  | frame.S +5 |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +1 | 100% | 5.75 | sub.wire |  | evasive -5 |
| far>approach | 敵が射程外 | 接近する | +1 | 100% | 4.76 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 85% | 0.88 |  | stage.factory +5 |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +1 | 62% | 1.43 |  | melee +5<br>stage.desk +5 | stage.blocks -6 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 70% | 3.85 |  | stage.blocks +7 | frame.S -5 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 41% | 4.12 |  |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +1 | 56% | 1.65 | device.spring | stage.factory +5 |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | +1 | 25% | 0.25 |  | melee +5 |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | +1 | 100% | 2.2 |  | melee +7<br>stage.factory +6 | stage.desk -8<br>stage.blocks -7 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +1 | 20% | 1.11 |  | evasive +5<br>stage.corridor +5 |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 100% | 5.81 | sub.wire |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | +1 | 100% | 4.75 |  | stage.corridor +6 |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 79% | 3.79 | sub.net | stage.factory +5 | stage.corridor -5 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +1 | 45% | 1.45 | device.spring |  |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 97% | 2.31 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 85% | 2.39 |  |  | evasive -5 |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 41% | 1.5 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 53% | 1.79 |  |  | melee -6 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 20% | 0.63 |  | evasive +5 |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +1 | 56% | 1.36 | device.spring | stage.factory +6 | stage.open -9 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | +1 | 95% | 4.35 | main.hammer | evasive +11<br>frame.S +10 | melee -16<br>treads -11 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +1 | 43% | 2.4 | main.hammer | frame.S +7 | melee -10 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +1 | 99% | 10.48 |  | frame.L +5<br>treads +5 |  |
| wall>guard | 自分が壁際 | 盾を構える | +1 | 99% | 11.19 |  | frame.S +6 |  |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +1 | 77% | 6.2 |  | frame.L +10<br>treads +10 | evasive -13<br>frame.S -6 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +1 | 20% | 1.22 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +1 | 70% | 3.02 | legs.booster | frame.L +7<br>treads +7 | frame.S -5<br>evasive -5 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +1 | 20% | 1.18 | legs.booster | evasive +6<br>stage.desk +5 |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +1 | 56% | 1.8 | device.spring legs.booster | stage.corridor +5 | treads -5<br>frame.L -5 |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 41% | 4.08 |  |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | 0 | 62% | 1.02 |  |  |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 20% | 1.19 |  |  | stage.open -5<br>frame.S -5 |
| eguard>approach | 敵がシールド中 | 接近する | 0 | 41% | 4.48 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 97% | 0.99 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 25% | 0.25 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | 0 | 20% | 1.19 |  |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | 0 | 56% | 1.72 | device.spring |  | stage.open -5 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 25% | 0.25 |  |  |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 70% | 5.4 |  |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 20% | 1.21 |  |  |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | 0 | 85% | 0.9 |  | frame.L +8<br>treads +8 | stage.factory -6<br>evasive -6 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | 0 | 41% | 4.28 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | 0 | 78% | 6.61 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | 0 | 99% | 4.9 | sub.net |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 56% | 1.68 | device.spring | evasive +6 | stage.open -5<br>melee -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | 0 | 99% | 2.84 |  |  | stage.factory -5 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 33% | 3.93 |  |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 20% | 0.2 |  | stage.desk +7 |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 80% | 4.61 | sub.wire |  | evasive -6 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 41% | 1.66 |  |  |  |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | 0 | 97% | 5.89 |  | stage.blocks +12<br>armor +9 | stage.desk -8<br>stage.open -5 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | 0 | 0% | 0 | sub.wire | frame.S +5 | evasive -8 |
| always>lunge | 常に | 踏み込み | 0 | 100% | 6.43 | main.hammer | frame.S +13<br>stage.desk +10 | melee -15<br>treads -8 |
| far>lunge | 敵が射程外 | 踏み込み | 0 | 100% | 6.41 | main.hammer | frame.S +13<br>stage.desk +10 | melee -15<br>treads -8 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | 0 | 99% | 4.38 | main.hammer sub.net | evasive +6 | melee -5 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | 0 | 100% | 5.15 | main.hammer sub.wire |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 3% | 0.03 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 2% | 0.07 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 3% | 0.06 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | 0 | 19% | 0.67 | device.mine |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | 0 | 4% | 0.09 | device.mine |  |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | 0 | 85% | 7.63 |  |  |  |
| emelee>guard | 敵が近接武器 | 盾を構える | 0 | 25% | 3.34 |  |  |  |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 4.22 |  | stage.blocks +8<br>frame.S +5 | stage.desk -10 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 63% | 4.71 |  |  |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | 0 | 97% | 12.25 |  |  | evasive -8 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 70% | 6.97 |  | stage.blocks +9 | stage.desk -9 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | 0 | 100% | 5.81 | sub.wire |  |  |
| shrink>guard | 場が縮み始めた（15秒から） | 盾を構える | 0 | 80% | 8.2 |  |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | -1 | 25% | 0.25 |  |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -1 | 78% | 6.34 |  | evasive +5<br>stage.corridor +5 | frame.S -7 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -1 | 80% | 6.42 |  |  | stage.desk -5 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 41% | 4.08 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -1 | 99% | 4.7 | sub.net | stage.factory +5 |  |
| near>approach | 敵が近い（120以内） | 接近する | -1 | 62% | 0.74 |  |  |  |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -1 | 78% | 6.29 |  |  | evasive -5 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -1 | 80% | 6.73 |  |  | evasive -13 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -1 | 100% | 5.83 | sub.wire |  | evasive -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -1 | 99% | 1.08 |  | frame.L +7<br>treads +7 | stage.factory -7<br>evasive -7 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -1 | 99% | 5.05 |  | frame.L +5<br>stage.corridor +5 | evasive -9<br>stage.factory -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 41% | 4.14 |  |  |  |
| shrink>keep | 場が縮み始めた（15秒から） | 射程ギリギリを保つ | -1 | 80% | 0.87 |  | frame.L +5<br>treads +5 | stage.factory -7<br>evasive -5 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -1 | 79% | 0.82 |  | armor +6<br>melee +6 | evasive -5 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -1 | 67% | 0.68 |  | stage.corridor +5 | evasive -5 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -1 | 78% | 3.98 |  | stage.desk +7 |  |
| shrink>hide | 場が縮み始めた（15秒から） | 障害物に隠れる | -1 | 60% | 0.63 |  |  |  |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -1 | 100% | 5.67 |  | melee +11<br>armor +8 | evasive -7<br>stage.desk -5 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -1 | 97% | 3.28 | main.hammer | stage.desk +7<br>frame.S +6 | melee -7<br>stage.blocks -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -1 | 90% | 2.05 | main.hammer | frame.S +5 | melee -10 |
| wall>lunge | 自分が壁際 | 踏み込み | -1 | 96% | 3.85 | main.hammer | evasive +11<br>frame.S +9 | melee -14<br>treads -8 |
| far>place | 敵が射程外 | 設置物を置く | -1 | 100% | 2.06 | device.mine | stage.desk +8<br>guard +5 | stage.factory -6<br>frame.S -6 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -1 | 97% | 6.96 |  | stage.desk +7 | stage.factory -7 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -2 | 56% | 1.63 | device.spring | stage.factory +6 | melee -10<br>stage.open -6 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -2 | 99% | 3.22 |  | stage.factory +8 | stage.desk -12 |
| emelee>approach | 敵が近接武器 | 接近する | -2 | 25% | 0.25 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 41% | 4.49 |  | frame.S +8 | stage.factory -5 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -2 | 99% | 4.82 | sub.net | stage.factory +7 | frame.S -6 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -2 | 99% | 4.08 |  | stage.corridor +6 | device -5 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -2 | 100% | 5.75 | sub.wire |  |  |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -2 | 97% | 1.02 |  | frame.L +8<br>treads +8 | stage.factory -5 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -2 | 97% | 3.86 |  | frame.L +6<br>treads +6 |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -2 | 70% | 6.48 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | -2 | 25% | 1.35 |  |  | melee -5 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net |  | frame.S -7 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -2 | 64% | 1.98 | main.hammer | frame.S +8 | melee -13 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -2 | 76% | 2.39 | main.hammer | evasive +8<br>stage.desk +6 | stage.open -5<br>melee -5 |
| shrink>lunge | 場が縮み始めた（15秒から） | 踏み込み | -2 | 78% | 2.83 | main.hammer | frame.S +10<br>ranged +5 | melee -15<br>armor -5 |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 40% | 3.96 |  |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -2 | 99% | 5.35 | sub.net |  | frame.S -7 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -3 | 99% | 1.08 |  | melee +5 | evasive -11 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -3 | 97% | 1.01 |  |  | evasive -5 |
| wall>hold | 自分が壁際 | その場に留まる | -3 | 99% | 1.2 |  | melee +5<br>stage.corridor +5 | evasive -7<br>frame.S -5 |
| wall>approach | 自分が壁際 | 接近する | -3 | 99% | 19.55 |  |  |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -3 | 70% | 17.95 |  | frame.S +6<br>melee +5 |  |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 78% | 0.8 |  |  |  |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -4 | 85% | 0.89 |  | stage.blocks +5 | evasive -8<br>frame.S -6 |
| far>hold | 敵が射程外 | その場に留まる | -4 | 100% | 1.39 |  | stage.factory +6 | stage.desk -8<br>frame.S -6 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -4 | 97% | 3.42 |  | armor +6<br>melee +6 | frame.S -11<br>evasive -10 |
| shrink>hold | 場が縮み始めた（15秒から） | その場に留まる | -4 | 80% | 0.86 |  | stage.desk +6 | frame.S -6<br>stage.factory -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -4 | 97% | 0.99 |  | frame.L +10<br>treads +10 | stage.open -7<br>frame.S -7 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -4 | 56% | 1.65 | device.spring | frame.S +5 | melee -11 |
| shrink>approach | 場が縮み始めた（15秒から） | 接近する | -4 | 80% | 0.82 |  | armor +10<br>frame.L +10 | frame.S -10<br>evasive -6 |
| always>keep | 常に | 射程ギリギリを保つ | -4 | 100% | 1.17 |  | melee +10<br>armor +9 | frame.S -9<br>stage.desk -6 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -4 | 80% | 6.53 |  | stage.corridor +6 | evasive -8<br>stage.desk -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 25% | 1.4 | main.hammer |  | melee -11 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -5 | 85% | 0.87 |  | armor +8<br>frame.L +7 | frame.S -10<br>evasive -9 |
| always>hold | 常に | その場に留まる | -6 | 100% | 1.16 |  | stage.blocks +7<br>melee +5 | frame.S -7<br>stage.open -5 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -6 | 99% | 1.04 |  | armor +8<br>melee +8 | evasive -12<br>frame.S -8 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -6 | 100% | 6.77 |  | frame.L +10<br>treads +10 | frame.S -10<br>device -6 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -6 | 99% | 5.2 |  | frame.S +11<br>stage.corridor +6 | guard -6<br>frame.M -6 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -8 | 100% | 5.19 |  | stage.blocks +6 | frame.S -8<br>stage.open -6 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -8 | 55% | 1.83 |  | frame.L +10<br>treads +10 | guard -6<br>frame.M -5 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -8 | 73% | 4.86 |  | frame.L +12<br>treads +12 | frame.S -8<br>stage.open -7 |
| shrink>sub | 場が縮み始めた（15秒から） | サブ武器を撃つ | -8 | 80% | 4.13 |  | stage.blocks +13<br>frame.L +12 | stage.desk -11<br>guard -5 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -8 | 98% | 4.42 | main.hammer | frame.S +8<br>evasive +6 | melee -15<br>stage.factory -6 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -9 | 46% | 2.74 |  | melee +17<br>armor +10 | evasive -9<br>stage.desk -6 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -10 | 97% | 4.17 |  | armor +10<br>frame.L +10 | frame.S -17<br>evasive -8 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -10 | 66% | 3.83 |  | evasive +15<br>frame.L +14 | frame.S -15 |
| always>approach | 常に | 接近する | -12 | 100% | 1.1 |  | frame.L +18<br>treads +18 | frame.S -22<br>evasive -8 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -12 | 98% | 3.39 |  | frame.L +10<br>treads +10 | guard -6<br>frame.M -6 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -12 | 48% | 1.47 | device.spring | melee +20<br>evasive +16 | frame.S -15<br>ranged -7 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -15 | 25% | 2.16 |  | melee +22<br>armor +17 | frame.S -17<br>ranged -7 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -15 | 65% | 2.36 |  | frame.L +11<br>treads +11 | frame.S -6<br>guard -5 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -18 | 3% | 0.1 |  | frame.L +14<br>treads +14 | frame.S -13 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -19 | 2% | 0.03 |  | frame.L +15<br>treads +15 | frame.S -13<br>guard -5 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -19 | 0% | 0 |  | frame.L +15<br>treads +15 | frame.S -13<br>guard -5 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -19 | 0% | 0 |  | frame.L +15<br>treads +15 | frame.S -13<br>guard -5 |
