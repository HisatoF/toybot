# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.33.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +46 | 100% | 4.24 | sub.shime | guard +9<br>stage.factory +9 | frame.S -17<br>stage.blocks -9 |
| always>finish | 常に | 締めの一発 | +43 | 100% | 5.79 | sub.shime | guard +10<br>frame.L +7 | melee -17<br>frame.S -15 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +41 | 93% | 3 | sub.shime | frame.L +9<br>treads +9 | frame.S -15<br>melee -12 |
| always>dodge | 常に | 回避ダッシュ | +30 | 100% | 13.51 | legs.booster | armor +20<br>frame.L +18 | evasive -14<br>frame.S -13 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +27 | 99% | 3.46 | sub.shime | stage.open +13<br>armor +5 | stage.desk -10<br>frame.S -10 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +27 | 100% | 3.86 | sub.wire device.mine | melee +12<br>evasive +9 | armor -15<br>treads -13 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +26 | 100% | 9 | legs.booster | melee +17<br>armor +13 | frame.S -13<br>evasive -10 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +24 | 100% | 4.08 | device.mine | melee +38<br>stage.corridor +8 | frame.S -15<br>ranged -13 |
| wall>finish | 自分が壁際 | 締めの一発 | +22 | 91% | 3.25 | sub.shime | stage.factory +18<br>guard +7 | frame.S -12<br>stage.blocks -9 |
| always>place | 常に | 設置物を置く | +22 | 100% | 4.37 | device.mine | melee +41<br>stage.desk +14 | stage.factory -16<br>frame.S -15 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +22 | 98% | 7.57 | legs.booster | melee +18<br>frame.M +5 | evasive -7<br>treads -6 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +21 | 100% | 6.83 |  | frame.L +17<br>treads +17 | evasive -17<br>stage.corridor -7 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +21 | 98% | 3.97 |  | frame.L +27<br>treads +27 | evasive -13<br>stage.blocks -11 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +21 | 85% | 3.11 | sub.shime | stage.factory +25 | treads -11<br>frame.L -11 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +20 | 73% | 3.05 | sub.shime | frame.L +16<br>treads +16 | frame.S -16<br>melee -11 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +20 | 98% | 3.61 | sub.net device.mine | melee +33<br>evasive +8 | ranged -11<br>stage.desk -10 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +20 | 76% | 6.27 | legs.booster | frame.L +10<br>stage.desk +10 | stage.corridor -15<br>frame.S -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +20 | 100% | 6.77 | legs.booster | armor +13<br>frame.L +12 | frame.S -14<br>evasive -10 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +18 | 100% | 5.22 |  | frame.L +8<br>treads +8 | evasive -14<br>frame.M -6 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +18 | 99% | 7.81 | legs.booster | melee +11<br>stage.desk +11 | frame.S -8<br>treads -6 |
| near>place | 敵が近い（120以内） | 設置物を置く | +17 | 43% | 1.7 | device.mine | melee +33<br>frame.M +8 | frame.S -17<br>ranged -11 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +17 | 90% | 5.65 | legs.booster | melee +23<br>armor +7 | evasive -15<br>ranged -8 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +17 | 73% | 4.97 | legs.booster | frame.L +20<br>treads +20 | frame.S -14<br>melee -10 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +16 | 66% | 2.35 | sub.shime | evasive +20<br>stage.open +11 | melee -14<br>frame.S -14 |
| emelee>place | 敵が近接武器 | 設置物を置く | +16 | 25% | 1.37 | device.mine | melee +48<br>armor +9 | ranged -16<br>frame.S -16 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +16 | 51% | 3.67 | legs.booster | melee +39<br>armor +9 | frame.S -18<br>ranged -13 |
| always>strafe | 常に | 横に回り込む | +15 | 100% | 1.18 |  | stage.open +10<br>evasive +8 | melee -22<br>armor -13 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +15 | 88% | 3.5 |  | melee +6<br>stage.factory +6 | stage.blocks -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +15 | 78% | 3.7 |  | frame.L +14<br>treads +14 | stage.blocks -8<br>frame.S -5 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +15 | 98% | 4.06 | sub.net | frame.S +10<br>stage.desk +8 | stage.corridor -10<br>evasive -9 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +15 | 97% | 2.49 | sub.shime | stage.factory +10 | stage.blocks -9<br>stage.desk -7 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +15 | 60% | 1.52 | sub.shime | frame.S +6 | melee -9<br>stage.blocks -7 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +15 | 88% | 2.98 | device.mine | melee +27<br>stage.desk +8 | evasive -14<br>frame.S -12 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +15 | 99% | 3.4 | device.mine | melee +21<br>stage.corridor +11 | frame.S -14<br>evasive -12 |
| always>retreat | 常に | 距離をとる | +14 | 100% | 1.12 |  | evasive +19<br>frame.S +10 | armor -11<br>treads -10 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +14 | 99% | 4.15 |  | frame.L +16<br>treads +16 | evasive -10<br>frame.M -9 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +14 | 85% | 2.97 |  | frame.L +10<br>treads +10 | evasive -10<br>frame.M -5 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +14 | 74% | 2.98 |  | frame.L +22<br>treads +22 | frame.S -9<br>stage.blocks -8 |
| wall>place | 自分が壁際 | 設置物を置く | +14 | 96% | 3.3 | device.mine | melee +21<br>stage.blocks +9 | stage.open -11<br>evasive -10 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +14 | 78% | 8.67 |  | evasive +28<br>frame.S +8 | melee -15<br>treads -10 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +14 | 97% | 5.8 | sub.net legs.booster | melee +38<br>frame.M +10 | frame.S -17<br>ranged -13 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +13 | 100% | 4.7 |  | evasive +6<br>guard +6 | melee -19<br>armor -11 |
| far>finish | 敵が射程外 | 締めの一発 | +13 | 78% | 2.38 | sub.shime | stage.open +14<br>evasive +11 | melee -15<br>stage.factory -9 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +12 | 99% | 3.86 |  | frame.L +8<br>treads +8 | evasive -9<br>stage.corridor -8 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +12 | 98% | 3.21 | device.mine | melee +13<br>stage.blocks +5 | evasive -7 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +12 | 85% | 5.42 | legs.booster | stage.open +9<br>melee +6 | frame.S -11<br>stage.factory -6 |
| far>retreat | 敵が射程外 | 距離をとる | +11 | 100% | 1.65 |  | evasive +21<br>frame.S +9 | treads -13<br>frame.L -13 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +11 | 95% | 2.98 |  | frame.L +21<br>treads +21 | evasive -9<br>frame.M -6 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +11 | 100% | 3.13 |  | stage.blocks +8 | melee -12<br>stage.corridor -11 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +11 | 100% | 4.62 | sub.wire | frame.S +7<br>stage.desk +5 | evasive -13<br>stage.corridor -9 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +11 | 92% | 5.57 | legs.booster | stage.open +16<br>armor +5 | stage.factory -13<br>frame.S -6 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +11 | 25% | 3.3 | legs.booster | melee +33<br>armor +11 | ranged -11<br>frame.S -11 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +10 | 99% | 2.86 |  | evasive +11 | melee -6 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 73% | 2.46 | device.mine | melee +14<br>frame.L +7 | stage.open -12<br>frame.S -8 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +10 | 40% | 3.61 | legs.booster | guard +10<br>frame.M +7 | treads -10<br>frame.L -10 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +9 | 100% | 6.5 |  | guard +7<br>stage.blocks +5 | treads -6<br>frame.L -6 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +9 | 77% | 2.72 | device.mine | melee +19<br>stage.corridor +10 | frame.S -9<br>stage.open -8 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +9 | 99% | 6.6 | sub.wire legs.booster |  | stage.factory -5<br>stage.corridor -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +8 | 100% | 5.77 |  | stage.open +15<br>evasive +8 | stage.corridor -8<br>melee -7 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +8 | 90% | 3.29 |  | evasive +11 | melee -6 |
| always>sub | 常に | サブ武器を撃つ | +8 | 100% | 10 |  | frame.S +6<br>stage.blocks +5 | stage.desk -12<br>treads -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +8 | 84% | 2.37 | device.mine | melee +13<br>frame.L +5 | evasive -11<br>stage.open -6 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +7 | 99% | 1.04 |  | evasive +9<br>frame.S +5 | stage.desk -7<br>melee -7 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +7 | 76% | 7.34 |  | evasive +13<br>frame.L +7 | melee -9<br>stage.blocks -6 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +7 | 25% | 1.85 |  | melee +20<br>frame.L +7 | ranged -7<br>frame.S -7 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.32 | sub.shime | melee +20<br>armor +13 | ranged -7<br>frame.S -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +7 | 43% | 1.57 | sub.shime | melee +8<br>stage.factory +8 | stage.desk -6<br>treads -5 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +7 | 20% | 0.85 | sub.shime | stage.factory +27 | stage.open -7<br>stage.desk -7 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +7 | 100% | 12.13 |  | evasive +11<br>frame.S +11 | melee -10<br>armor -10 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +6 | 68% | 7.3 |  | stage.corridor +9<br>evasive +6 | stage.desk -7<br>melee -7 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +6 | 78% | 7.73 |  |  | treads -6<br>frame.L -6 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +6 | 99% | 5.28 | sub.net | frame.S +6 |  |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +6 | 99% | 1.07 |  | evasive +12<br>frame.S +7 | melee -14<br>treads -10 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +6 | 99% | 5.07 | sub.net | frame.S +6 |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +6 | 99% | 3.05 | sub.net | frame.S +14 | frame.M -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +6 | 100% | 4.36 |  | stage.factory +8 | melee -8<br>stage.desk -6 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +6 | 100% | 7.27 |  |  | stage.desk -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +6 | 43% | 2.22 |  | melee +20<br>frame.L +6 | ranged -7<br>stage.corridor -6 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +6 | 93% | 2.47 | device.mine | melee +7<br>stage.corridor +7 | stage.open -9 |
| wall>retreat | 自分が壁際 | 距離をとる | +5 | 98% | 2.4 |  | melee +7<br>evasive +5 | stage.blocks -5 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +5 | 99% | 3.96 |  | evasive +15<br>guard +6 | treads -11<br>stage.desk -11 |
| wall>strafe | 自分が壁際 | 横に回り込む | +5 | 98% | 6.81 |  | evasive +13<br>stage.open +9 | stage.corridor -8<br>treads -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +5 | 78% | 6.96 |  | evasive +11<br>guard +5 | treads -9<br>frame.L -9 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +5 | 63% | 6.69 |  | evasive +13<br>frame.M +5 | treads -11<br>frame.L -11 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +5 | 80% | 6.43 |  | stage.desk +14<br>frame.S +8 | treads -19<br>frame.L -19 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +5 | 39% | 1.49 |  | guard +5 | stage.desk -7<br>treads -5 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +5 | 68% | 2.34 |  | frame.S +6<br>stage.corridor +5 | treads -7<br>frame.L -7 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +5 | 65% | 2.33 | sub.shime | stage.factory +9<br>frame.S +6 | evasive -7<br>stage.open -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +5 | 40% | 2.78 | legs.booster | melee +10<br>guard +5 | treads -5<br>frame.L -5 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +5 | 100% | 5.74 | legs.booster | evasive +7<br>guard +7 | melee -12<br>armor -12 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +4 | 52% | 1.16 |  | melee +11 | frame.S -6 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +4 | 85% | 0.91 |  | evasive +12<br>stage.open +6 | stage.corridor -7<br>melee -6 |
| always>hide | 常に | 障害物に隠れる | +4 | 80% | 0.84 |  | evasive +6<br>guard +6 | melee -13<br>armor -9 |
| far>focus | 敵が射程外 | 集中射撃 | +4 | 100% | 3.14 |  |  | stage.corridor -8 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +4 | 100% | 3.34 | sub.wire | stage.desk +7 | stage.corridor -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | +4 | 92% | 4.93 |  | armor +6 |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +4 | 21% | 0.84 | main.hammer | evasive +14 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 40% | 1.74 |  |  |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +4 | 55% | 1.7 | sub.shime device.spring | melee +6<br>stage.desk +6 | treads -6<br>stage.blocks -6 |
| eguard>place | 敵がシールド中 | 設置物を置く | +4 | 40% | 1.38 | device.mine | melee +8 | evasive -6 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +4 | 67% | 1.83 | device.mine | stage.corridor +6 | stage.factory -6 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +3 | 85% | 0.88 |  | evasive +7 | treads -8<br>frame.L -8 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +3 | 90% | 4.58 |  | melee +7<br>stage.open +7 | stage.corridor -8 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +3 | 76% | 7.06 |  | stage.open +7 | stage.factory -5 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +3 | 40% | 4.76 |  |  |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +3 | 20% | 0.2 |  | stage.factory +8 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +3 | 20% | 1.38 |  | evasive +11 |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 40% | 4.35 |  |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +3 | 65% | 2.08 | device.spring | melee +9<br>stage.open +7 | stage.blocks -9 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +3 | 61% | 6.23 |  | evasive +11<br>stage.factory +7 | melee -8<br>treads -7 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +3 | 16% | 1.15 |  | evasive +13 |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 32% | 4.65 |  | stage.desk +7 |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +3 | 99% | 3.74 |  | evasive +7<br>stage.factory +5 | melee -9<br>treads -7 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +3 | 68% | 2.51 |  | frame.S +9 | treads -7<br>frame.L -7 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +3 | 20% | 0.7 |  | evasive +10 |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +3 | 20% | 0.96 |  | stage.factory +12 | evasive -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +3 | 40% | 1.46 | device.mine |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +3 | 20% | 0.63 | device.mine | stage.factory +11<br>melee +6 |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 20% | 1.35 |  | evasive +10 |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +3 | 64% | 2.27 | device.spring | stage.open +5 | stage.corridor -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +3 | 63% | 2.15 | device.spring legs.booster | melee +8<br>stage.open +7 |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +2 | 100% | 5.68 | sub.wire |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | +2 | 20% | 1.2 |  | evasive +8 |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +2 | 25% | 0.25 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +2 | 100% | 5.73 | sub.wire | stage.open +9 | stage.factory -6 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 65% | 2.06 | device.spring | melee +10<br>armor +6 | evasive -7<br>stage.blocks -6 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +2 | 40% | 4.22 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +2 | 100% | 5.73 | sub.wire | frame.S +5 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +2 | 78% | 12 |  |  | stage.corridor -6 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | +2 | 72% | 3.91 |  | evasive +5 | stage.factory -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +2 | 79% | 3.95 | sub.net | stage.factory +5 | treads -6<br>frame.L -6 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +2 | 50% | 1.66 | device.spring |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +2 | 85% | 2.88 |  | frame.S +5 | melee -5 |
| wall>focus | 自分が壁際 | 集中射撃 | +2 | 98% | 3.84 |  | evasive +14<br>frame.S +7 | melee -10<br>treads -8 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 20% | 0.73 |  | evasive +6 |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 65% | 1.61 | device.spring | melee +13 | stage.blocks -5 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 99% | 3.5 |  | evasive +8<br>frame.S +6 | melee -10<br>armor -8 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +2 | 42% | 1.9 | main.hammer | frame.S +6 | melee -7 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +2 | 34% | 0.71 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +2 | 58% | 1.36 | main.hammer device.spring | melee +6 | treads -6<br>frame.L -6 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +2 | 54% | 0.95 | main.hammer | evasive +8<br>stage.desk +6 | treads -10<br>frame.L -10 |
| far>place | 敵が射程外 | 設置物を置く | +2 | 100% | 2.45 | device.mine | stage.corridor +9<br>guard +8 | treads -11<br>frame.L -11 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | +2 | 85% | 8.91 |  | evasive +14 | melee -7<br>treads -6 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +2 | 67% | 3.93 | legs.booster |  |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 20% | 1.35 | legs.booster | evasive +10 | stage.corridor -5 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +2 | 20% | 1.36 | legs.booster | stage.factory +7<br>frame.L +6 |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +1 | 20% | 1.35 |  | evasive +6 |  |
| eguard>approach | 敵がシールド中 | 接近する | +1 | 40% | 4.22 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 68% | 4.36 |  | stage.blocks +7<br>evasive +5 | frame.S -5 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 20% | 1.43 |  | evasive +5 |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +1 | 68% | 5.35 |  | evasive +5 | stage.desk -5 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | +1 | 40% | 4.3 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +1 | 20% | 1.23 |  | evasive +5 |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +1 | 99% | 4.99 | sub.net |  | stage.factory -5 |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 65% | 2.08 | device.spring |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | +1 | 100% | 4.6 |  | evasive +11<br>frame.S +6 |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +1 | 80% | 3.75 |  | evasive +11<br>frame.S +5 | melee -8<br>treads -7 |
| always>focus | 常に | 集中射撃 | +1 | 100% | 6.03 |  | evasive +7<br>frame.S +6 | melee -12<br>treads -6 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 95% | 2.8 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | +1 | 40% | 1.49 |  | evasive +5 |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +1 | 78% | 3.38 |  | frame.S +7 |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | +1 | 20% | 0.71 |  |  |  |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | +1 | 86% | 3.3 | main.hammer | frame.S +10<br>stage.desk +9 | melee -11<br>treads -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +1 | 84% | 3.39 | main.hammer | stage.desk +15<br>evasive +9 | melee -13<br>treads -7 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +1 | 20% | 0.73 | device.mine |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +1 | 3% | 0.07 | device.mine |  |  |
| wall>guard | 自分が壁際 | 盾を構える | +1 | 98% | 10.87 |  | evasive +13<br>stage.open +9 | stage.corridor -8<br>treads -5 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +1 | 76% | 6.62 |  | stage.factory +5 | evasive -5 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | +1 | 99% | 5.47 | sub.net |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +1 | 100% | 5.76 | sub.wire |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 40% | 4.02 |  |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | 0 | 100% | 5.74 | sub.wire |  |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | 0 | 20% | 0.2 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 95% | 0.98 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 40% | 4.42 |  |  |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | 0 | 95% | 1 |  | evasive +8<br>stage.desk +5 | melee -10<br>stage.corridor -6 |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | 0 | 20% | 0.21 |  | evasive +6 |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 25% | 0.25 |  |  | stage.corridor -7<br>treads -6 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | 0 | 76% | 6.7 |  |  | treads -6<br>frame.L -6 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | 0 | 40% | 3.97 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | 0 | 100% | 5.72 | sub.wire |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 32% | 3.92 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | 0 | 68% | 1.85 |  | evasive +9<br>stage.desk +6 | treads -6<br>frame.L -6 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | 0 | 79% | 3.94 |  | stage.desk +8<br>evasive +6 | treads -14<br>frame.L -14 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | 0 | 20% | 0.2 |  |  |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | 0 | 88% | 3.13 |  | stage.open +6 | stage.corridor -7 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | 0 | 0% | 0 | sub.wire | frame.S +5 |  |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | 0 | 97% | 4.14 | main.hammer sub.net |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 5% | 0.05 | main.hammer |  |  |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | 0 | 20% | 0.77 | main.hammer |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 65% | 1.97 | device.spring | melee +10 |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | 0 | 99% | 11.47 |  | evasive +8 | melee -5<br>frame.S -5 |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 7.75 |  | evasive +10<br>stage.open +8 | stage.desk -11 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 52% | 4.31 |  |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | 0 | 40% | 7.41 |  | frame.S +5 |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | 0 | 99% | 6.44 |  | evasive +10<br>stage.open +10 | stage.corridor -6<br>stage.desk -5 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 40% | 3.98 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -1 | 99% | 4.76 | sub.net | stage.factory +5 |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -1 | 20% | 0.21 |  |  | stage.factory -8 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -1 | 99% | 4.72 | sub.net | stage.factory +6<br>evasive +5 | stage.open -5 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | -1 | 25% | 0.25 |  | guard +5<br>stage.desk +5 | treads -11<br>frame.L -11 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 52% | 1 |  | stage.desk +5<br>stage.open +5 | treads -9<br>frame.L -9 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -1 | 100% | 2.99 |  | stage.factory +9<br>melee +6 | stage.desk -5 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 52% | 1.05 |  |  | treads -9<br>frame.L -9 |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | -1 | 20% | 0.21 |  |  | stage.factory -8 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -1 | 43% | 0.74 |  | evasive +9<br>stage.desk +5 | treads -13<br>frame.L -13 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -1 | 80% | 4.61 | sub.wire |  | frame.S -5 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -1 | 40% | 1.63 |  |  |  |
| always>lunge | 常に | 踏み込み | -1 | 99% | 5.91 | main.hammer | frame.S +15<br>stage.desk +12 | melee -15<br>treads -11 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -1 | 89% | 1.64 | main.hammer |  |  |
| far>lunge | 敵が射程外 | 踏み込み | -1 | 99% | 5.9 | main.hammer | frame.S +15<br>stage.desk +12 | melee -15<br>treads -11 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 43% | 2.17 | main.hammer | frame.S +9 | melee -7<br>stage.blocks -5 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -1 | 99% | 5.03 | main.hammer sub.wire | frame.S +6<br>evasive +5 |  |
| always>guard | 常に | 盾を構える | -1 | 100% | 20.39 |  | evasive +11<br>frame.S +10 | treads -13<br>frame.L -13 |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -1 | 89% | 9.35 |  | stage.blocks +8 | stage.corridor -5 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | -1 | 68% | 6.81 |  | frame.S +6 | stage.desk -7<br>treads -5 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | -1 | 20% | 2.31 |  |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | -2 | 52% | 0.83 |  | evasive +6<br>frame.M +5 | treads -12<br>frame.L -12 |
| far>approach | 敵が射程外 | 接近する | -2 | 100% | 7.74 |  | evasive +6 |  |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -2 | 76% | 6.5 |  |  | treads -8<br>frame.L -8 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 40% | 4.18 |  |  |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -2 | 85% | 0.93 |  |  |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -2 | 99% | 2.75 |  | evasive +6 |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -2 | 20% | 0.2 |  | stage.desk +8 | stage.corridor -9<br>melee -7 |
| near>focus | 敵が近い（120以内） | 集中射撃 | -2 | 43% | 1.65 |  |  | stage.corridor -10<br>melee -9 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | -2 | 74% | 2.8 |  | stage.open +6 | treads -6<br>frame.L -6 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net |  | frame.S -5 |
| wall>lunge | 自分が壁際 | 踏み込み | -2 | 87% | 2.78 | main.hammer | stage.desk +8 | treads -7<br>frame.L -7 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -2 | 95% | 8.31 |  | stage.desk +9<br>evasive +8 | stage.factory -5 |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 38% | 3.96 |  |  |  |
| emelee>guard | 敵が近接武器 | 盾を構える | -2 | 25% | 3.59 |  |  | stage.corridor -8<br>melee -8 |
| emelee>hold | 敵が近接武器 | その場に留まる | -3 | 25% | 0.25 |  | evasive +5<br>stage.desk +5 | treads -11<br>frame.L -11 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -3 | 76% | 6.48 |  | evasive +5<br>frame.M +5 | treads -9<br>frame.L -9 |
| wall>approach | 自分が壁際 | 接近する | -3 | 98% | 14.28 |  | evasive +8 | treads -12<br>frame.L -12 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -3 | 78% | 6.68 |  | guard +5 | treads -9<br>frame.L -9 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -3 | 99% | 1.09 |  |  | stage.factory -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -3 | 95% | 1.02 |  |  |  |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -3 | 90% | 3.27 |  | evasive +7 | treads -5<br>frame.L -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -3 | 78% | 6.66 |  |  | stage.desk -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -3 | 25% | 1.43 |  | stage.desk +5 | melee -9<br>stage.corridor -8 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -3 | 98% | 5.36 |  | frame.S +12<br>stage.factory +10 | treads -9<br>stage.blocks -9 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -3 | 96% | 2.73 | main.hammer | frame.S +8<br>stage.desk +8 | stage.open -6<br>melee -6 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -3 | 57% | 1.68 | main.hammer | frame.S +11<br>evasive +5 | melee -12<br>stage.open -7 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -3 | 75% | 2.13 | main.hammer | stage.desk +7<br>evasive +5 | stage.blocks -10<br>melee -7 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -4 | 65% | 2.01 | device.spring | stage.factory +8<br>frame.S +6 | melee -16 |
| emelee>approach | 敵が近接武器 | 接近する | -4 | 25% | 0.25 |  | evasive +6<br>stage.desk +6 | melee -13<br>treads -10 |
| near>approach | 敵が近い（120以内） | 接近する | -4 | 52% | 0.65 |  | evasive +6<br>guard +6 | treads -12<br>frame.L -12 |
| nolos>approach | 敵が障害物で見えない | 接近する | -4 | 68% | 16.83 |  | evasive +8<br>frame.S +6 | treads -6<br>frame.L -6 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -4 | 98% | 6.48 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -4 | 68% | 6.83 |  | evasive +8 |  |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -4 | 79% | 0.81 |  |  | stage.corridor -7<br>stage.blocks -5 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 68% | 0.69 |  |  | treads -7<br>frame.L -7 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 25% | 1.43 | main.hammer |  | melee -12 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -5 | 78% | 6.63 |  | stage.factory +7<br>frame.S +5 | treads -17<br>frame.L -17 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -5 | 75% | 0.78 |  | evasive +5<br>stage.open +5 | treads -9<br>frame.L -9 |
| far>hold | 敵が射程外 | その場に留まる | -6 | 100% | 1.65 |  | stage.factory +8<br>stage.open +8 | stage.blocks -7<br>stage.desk -6 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -6 | 90% | 3.17 |  | frame.M +5<br>guard +5 | treads -8<br>frame.L -8 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -6 | 99% | 3.16 |  | stage.factory +12<br>frame.S +9 | treads -16<br>frame.L -16 |
| always>keep | 常に | 射程ギリギリを保つ | -6 | 100% | 1.17 |  | melee +6 | treads -5<br>frame.L -5 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -6 | 99% | 5.75 |  | evasive +16<br>frame.S +10 | treads -9<br>frame.L -9 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -6 | 72% | 5.11 |  | evasive +18<br>frame.L +10 | frame.S -9<br>stage.blocks -8 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -7 | 99% | 1.1 |  | stage.factory +7 | treads -9<br>frame.L -9 |
| wall>hold | 自分が壁際 | その場に留まる | -7 | 98% | 1.22 |  | stage.factory +5 | treads -13<br>frame.L -13 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -8 | 95% | 1.02 |  | stage.desk +5 | stage.corridor -7<br>treads -6 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -8 | 85% | 0.94 |  | frame.M +6<br>guard +6 | treads -14<br>frame.L -14 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -8 | 95% | 1.01 |  | stage.desk +8 | stage.open -5<br>stage.corridor -5 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -8 | 85% | 0.91 |  | frame.M +8<br>guard +8 | frame.S -10<br>treads -8 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -8 | 65% | 1.94 | device.spring | frame.S +11<br>ranged +8 | melee -25<br>armor -12 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -8 | 85% | 4.59 |  | stage.factory +12<br>melee +8 | stage.corridor -5 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -9 | 99% | 1.07 |  | frame.M +5<br>stage.factory +5 | treads -7<br>frame.L -7 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -9 | 99% | 4 |  | evasive +7<br>guard +7 | treads -9<br>frame.L -9 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -10 | 90% | 4.01 |  | frame.M +6<br>guard +5 | frame.S -13<br>stage.desk -5 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -10 | 54% | 2.01 |  | evasive +18<br>frame.S +5 | stage.blocks -6 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -10 | 98% | 4.19 | main.hammer | frame.S +10<br>evasive +6 | melee -18<br>treads -8 |
| always>hold | 常に | その場に留まる | -11 | 100% | 1.2 |  | frame.M +5<br>guard +5 | treads -13<br>frame.L -13 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -11 | 100% | 5.02 |  | evasive +7<br>stage.desk +5 | treads -13<br>frame.L -13 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -11 | 65% | 4.09 |  | evasive +23<br>armor +5 | frame.S -9 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -12 | 100% | 6.43 |  | guard +7<br>stage.desk +7 | frame.S -8<br>treads -6 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -12 | 98% | 4.03 |  | evasive +16<br>frame.S +12 | treads -6<br>frame.L -6 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -12 | 72% | 3.8 |  | evasive +19<br>stage.open +10 | melee -8<br>stage.factory -6 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -12 | 41% | 2.54 |  | melee +19<br>stage.factory +8 | frame.S -8<br>ranged -6 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -14 | 25% | 2.27 |  | melee +24<br>armor +14 | frame.S -14<br>ranged -8 |
| always>approach | 常に | 接近する | -16 | 100% | 1.13 |  | guard +9<br>frame.M +7 | frame.S -16<br>stage.corridor -6 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -17 | 55% | 1.73 | device.spring | melee +16<br>evasive +15 | frame.S -13<br>stage.blocks -9 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -19 | 20% | 1.05 |  | stage.factory +13<br>evasive +7 | stage.corridor -6 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -21 | 0% | 0.03 |  | evasive +9<br>device +5 | frame.S -7 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -22 | 0% | 0 |  | evasive +8<br>device +5 | frame.S -7 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -22 | 0% | 0 |  | evasive +8<br>device +5 | frame.S -7 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -22 | 0% | 0 |  | evasive +8<br>device +5 | frame.S -7 |
