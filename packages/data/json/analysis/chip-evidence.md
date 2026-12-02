# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.34.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +46 | 100% | 4.28 | sub.shime | guard +10<br>stage.corridor +8 | stage.blocks -12<br>stage.desk -11 |
| always>finish | 常に | 締めの一発 | +44 | 100% | 5.85 | sub.shime | guard +9<br>frame.L +6 | melee -17<br>frame.S -12 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +41 | 93% | 3.01 | sub.shime | guard +8<br>ranged +6 | melee -17<br>frame.S -11 |
| always>dodge | 常に | 回避ダッシュ | +31 | 100% | 13.45 | legs.booster | armor +22<br>frame.L +17 | stage.factory -12<br>evasive -9 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +27 | 100% | 3.89 | sub.wire device.mine | melee +15<br>evasive +9 | armor -15<br>treads -13 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +26 | 100% | 9 | legs.booster | armor +22<br>frame.L +22 | frame.S -15<br>stage.factory -10 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +24 | 99% | 3.5 | sub.shime | stage.open +10<br>guard +8 | melee -14<br>stage.desk -9 |
| always>place | 常に | 設置物を置く | +24 | 100% | 4.42 | device.mine | melee +34<br>evasive +18 | treads -11<br>ranged -11 |
| wall>finish | 自分が壁際 | 締めの一発 | +23 | 93% | 3.18 | sub.shime | stage.factory +13<br>guard +7 | device -8<br>treads -6 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +23 | 73% | 3.05 | sub.shime | frame.L +17<br>treads +17 | frame.S -13<br>melee -9 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +23 | 100% | 4.06 | device.mine | melee +34<br>frame.M +6 | ranged -11<br>frame.S -11 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +23 | 75% | 6.34 | legs.booster | frame.L +31<br>treads +31 | stage.corridor -11<br>stage.factory -9 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +22 | 98% | 7.64 | legs.booster | melee +23<br>armor +13 | frame.S -9<br>evasive -9 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +20 | 85% | 3.14 | sub.shime | stage.factory +20 | stage.desk -7<br>stage.blocks -7 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +20 | 98% | 3.58 | sub.net device.mine | melee +43<br>evasive +8 | frame.S -20<br>ranged -14 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +20 | 99% | 7.84 | legs.booster | armor +10<br>melee +9 | stage.factory -9<br>evasive -8 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +20 | 73% | 4.93 | legs.booster | frame.L +26<br>treads +26 | frame.S -10<br>stage.factory -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +19 | 99% | 3.98 |  | frame.L +27<br>treads +27 | stage.factory -8<br>frame.S -7 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +19 | 90% | 5.61 | legs.booster | melee +26<br>armor +19 | evasive -11<br>ranged -9 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +18 | 66% | 2.38 | sub.shime | evasive +19<br>stage.open +10 | melee -12<br>frame.S -11 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +17 | 100% | 6.83 |  | frame.L +27<br>treads +27 | stage.factory -12<br>evasive -11 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +17 | 84% | 5.58 | legs.booster | frame.L +13<br>treads +13 | stage.factory -10<br>evasive -5 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +17 | 51% | 3.61 | legs.booster | melee +41<br>armor +18 | frame.S -19<br>ranged -14 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +16 | 78% | 3.7 |  | frame.L +30<br>treads +30 | frame.S -8<br>frame.M -8 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +16 | 100% | 5.17 |  | frame.L +20<br>treads +20 | evasive -14<br>stage.factory -8 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +16 | 99% | 3.35 | device.mine | melee +13<br>stage.corridor +7 | stage.factory -10<br>evasive -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +16 | 99% | 6.54 | legs.booster | frame.L +18<br>treads +18 | stage.factory -12<br>frame.S -8 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +15 | 73% | 2.96 |  | frame.L +31<br>treads +31 | frame.M -9<br>evasive -9 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +15 | 87% | 2.97 | device.mine | melee +22 | evasive -8<br>ranged -7 |
| always>strafe | 常に | 横に回り込む | +14 | 100% | 1.18 |  | evasive +13<br>ranged +7 | melee -20<br>stage.factory -14 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +14 | 85% | 2.98 |  | frame.L +14<br>treads +14 | evasive -8<br>stage.factory -7 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +14 | 87% | 3.47 |  | frame.L +16<br>treads +16 | device -6<br>stage.factory -5 |
| far>finish | 敵が射程外 | 締めの一発 | +14 | 75% | 2.35 | sub.shime | stage.open +13<br>evasive +10 | melee -14<br>stage.factory -12 |
| emelee>place | 敵が近接武器 | 設置物を置く | +14 | 25% | 1.38 | device.mine | melee +43<br>frame.M +7 | ranged -14<br>frame.S -14 |
| wall>place | 自分が壁際 | 設置物を置く | +14 | 97% | 3.27 | device.mine | melee +16<br>stage.blocks +9 | ranged -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +14 | 78% | 8.66 |  | evasive +30 | stage.factory -10<br>melee -10 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +14 | 99% | 5.73 | sub.net legs.booster | melee +27<br>stage.open +13 | ranged -9<br>treads -8 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +13 | 97% | 2.42 | sub.shime | stage.factory +6<br>stage.open +6 | stage.desk -9<br>melee -8 |
| near>place | 敵が近い（120以内） | 設置物を置く | +13 | 41% | 1.65 | device.mine | melee +28<br>frame.M +8 | frame.S -17<br>evasive -11 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +13 | 92% | 5.76 | legs.booster | armor +15<br>stage.open +12 | stage.factory -11<br>frame.S -9 |
| always>retreat | 常に | 距離をとる | +12 | 100% | 1.12 |  | evasive +19<br>stage.blocks +7 | stage.factory -10<br>melee -7 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +12 | 99% | 4.13 |  | frame.L +18<br>treads +18 | evasive -12<br>stage.factory -10 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +12 | 58% | 1.54 | sub.shime | stage.corridor +6 | stage.blocks -10<br>melee -9 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +12 | 25% | 3.2 | legs.booster | melee +35<br>armor +18 | ranged -12<br>frame.S -12 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +11 | 100% | 4.57 |  | evasive +5<br>ranged +5 | melee -15<br>stage.factory -7 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +11 | 99% | 3.92 |  | frame.L +17<br>treads +17 | stage.factory -10<br>stage.corridor -9 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +11 | 40% | 3.66 | legs.booster | guard +11<br>frame.M +7 | treads -11<br>frame.L -11 |
| far>retreat | 敵が射程外 | 距離をとる | +10 | 100% | 1.6 |  | evasive +19<br>stage.corridor +9 | stage.factory -10<br>melee -8 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +10 | 100% | 3.14 |  | frame.L +14<br>treads +14 | melee -15<br>stage.factory -12 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 73% | 2.48 | device.mine | melee +12<br>stage.blocks +5 | stage.open -8<br>frame.S -5 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +10 | 77% | 2.81 | device.mine | melee +15 | ranged -5 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +10 | 100% | 5.68 | legs.booster | evasive +6<br>frame.L +6 | stage.factory -10<br>device -6 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +9 | 98% | 4.11 | sub.net | frame.S +8<br>stage.desk +6 |  |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +9 | 100% | 4.65 | sub.wire | stage.desk +8<br>frame.S +6 | evasive -15<br>treads -8 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +9 | 98% | 3.18 | device.mine | melee +11 | evasive -6 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +9 | 100% | 6.6 | sub.wire legs.booster | evasive +7<br>stage.open +6 | stage.factory -7<br>treads -5 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +8 | 99% | 1.04 |  | stage.corridor +9<br>armor +6 | stage.desk -12 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +8 | 89% | 3.4 |  | evasive +11<br>stage.blocks +5 | melee -8<br>stage.factory -5 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +8 | 91% | 2.81 |  | frame.L +13<br>treads +13 | stage.factory -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +8 | 44% | 2.26 |  | melee +21<br>frame.L +11 | ranged -7<br>frame.S -6 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 42% | 1.55 | sub.shime | melee +12<br>stage.factory +6 | evasive -6<br>device -6 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +7 | 100% | 6.42 |  | stage.blocks +9<br>evasive +7 | stage.factory -13 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +7 | 99% | 2.85 |  | evasive +14<br>stage.desk +6 | melee -12<br>stage.factory -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +7 | 25% | 1.35 | sub.shime | melee +20<br>armor +13 | stage.desk -7<br>ranged -7 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +7 | 20% | 0.85 | sub.shime | stage.factory +28 | stage.open -7<br>stage.desk -7 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +7 | 84% | 2.4 | device.mine | stage.factory +8<br>melee +6 | stage.corridor -6 |
| far>strafe | 敵が射程外 | 横に回り込む | +6 | 100% | 5.71 |  | stage.open +17<br>evasive +12 | stage.factory -10<br>melee -5 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +6 | 76% | 7.23 |  | evasive +14<br>frame.L +10 | stage.factory -9<br>melee -6 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +6 | 25% | 1.84 |  | melee +19<br>frame.L +16 | ranged -6<br>frame.S -6 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +6 | 64% | 2.34 | sub.shime | frame.S +9<br>stage.factory +8 | evasive -8<br>stage.open -6 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +6 | 91% | 2.42 | device.mine |  |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +6 | 65% | 2.22 | device.spring legs.booster | melee +14<br>armor +7 | ranged -5 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +5 | 99% | 4.04 |  | evasive +11<br>guard +5 | stage.factory -10<br>frame.S -6 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +5 | 99% | 1.07 |  | evasive +13 | stage.factory -9<br>melee -8 |
| wall>strafe | 自分が壁際 | 横に回り込む | +5 | 99% | 6.76 |  | evasive +15 | stage.factory -9 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +5 | 100% | 4.36 |  | frame.L +7<br>stage.open +7 | stage.corridor -5 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +5 | 100% | 7.2 |  | stage.blocks +7<br>armor +5 | stage.desk -8<br>frame.S -8 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +5 | 40% | 2.79 | legs.booster | melee +6<br>guard +5 | treads -5<br>frame.L -5 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +4 | 85% | 0.88 |  | evasive +8 | device -6<br>treads -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +4 | 78% | 6.91 |  | evasive +14<br>stage.corridor +5 | treads -10<br>frame.L -10 |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +4 | 99% | 5.07 | sub.net | frame.S +6<br>stage.factory +5 | stage.corridor -6 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +4 | 63% | 6.84 |  | evasive +8<br>stage.blocks +8 | stage.factory -8<br>treads -6 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +4 | 80% | 6.35 |  | stage.desk +15<br>evasive +6 | stage.factory -16<br>treads -10 |
| always>sub | 常に | サブ武器を撃つ | +4 | 100% | 9.98 |  | armor +6<br>stage.blocks +6 | stage.factory -10 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 40% | 1.72 |  |  |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +4 | 55% | 1.72 | sub.shime device.spring | melee +8<br>stage.open +5 |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +4 | 20% | 1.4 |  | evasive +14<br>frame.S +5 |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +3 | 66% | 7.23 |  | stage.corridor +10<br>stage.blocks +6 | stage.desk -8<br>frame.S -8 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +3 | 78% | 7.8 |  | evasive +5 | frame.S -6 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +3 | 99% | 5.34 | sub.net |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +3 | 20% | 1.37 |  | evasive +13 | stage.factory -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +3 | 40% | 4.32 |  |  | stage.factory -5 |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +3 | 65% | 2.15 | device.spring | melee +12<br>stage.open +10 | stage.desk -7<br>evasive -5 |
| always>hide | 常に | 障害物に隠れる | +3 | 80% | 0.84 |  | evasive +6<br>stage.desk +5 | melee -10<br>stage.factory -7 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +3 | 61% | 6.37 |  | evasive +11<br>stage.desk +7 | melee -8 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +3 | 16% | 1.18 |  | evasive +13<br>stage.blocks +5 |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +3 | 99% | 3.74 |  |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +3 | 64% | 1.61 | device.spring | melee +13 |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +3 | 21% | 0.85 | main.hammer | evasive +9 |  |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | +3 | 99% | 5.04 | main.hammer sub.wire | stage.factory +8 | treads -5<br>frame.L -5 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +3 | 66% | 2.33 |  | evasive +5<br>stage.corridor +5 | stage.factory -7 |
| eguard>place | 敵がシールド中 | 設置物を置く | +3 | 40% | 1.38 | device.mine | stage.blocks +5 | evasive -5 |
| far>place | 敵が射程外 | 設置物を置く | +3 | 100% | 2.48 | device.mine | guard +5 | treads -12<br>frame.L -12 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +3 | 67% | 1.79 | device.mine |  | melee -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +3 | 40% | 1.47 | device.mine |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +3 | 20% | 0.63 | device.mine | stage.factory +13 |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | +3 | 99% | 11.35 |  | evasive +8 |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | +2 | 20% | 1.38 |  | evasive +9 |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +2 | 51% | 1.13 |  | armor +5 |  |
| wall>retreat | 自分が壁際 | 距離をとる | +2 | 99% | 2.34 |  | evasive +6<br>melee +5 | stage.factory -7 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 40% | 4.8 |  |  |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +2 | 85% | 0.9 |  | evasive +14 | stage.factory -6<br>melee -6 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +2 | 32% | 4.59 |  | stage.desk +7 |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +2 | 66% | 2.45 |  | melee +5<br>stage.corridor +5 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +2 | 20% | 0.77 |  | evasive +6<br>stage.blocks +5 |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +2 | 99% | 3.08 | sub.net | frame.S +7 | treads -5<br>stage.open -5 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +2 | 39% | 1.48 |  | stage.open +6 | stage.factory -6 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 20% | 0.75 |  | evasive +8 | stage.factory -6 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +2 | 20% | 0.72 | device.mine | stage.desk +8<br>evasive +7 |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | +2 | 85% | 8.84 |  | evasive +12 |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +2 | 100% | 12.06 |  | evasive +10<br>stage.blocks +7 | melee -10<br>stage.desk -5 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 20% | 1.38 | legs.booster | evasive +6<br>stage.desk +5 |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +2 | 20% | 1.4 | legs.booster | stage.factory +7<br>frame.L +6 |  |
| eguard>approach | 敵がシールド中 | 接近する | +1 | 40% | 4.26 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | +1 | 20% | 1.17 |  | evasive +5 |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +1 | 25% | 0.25 |  | frame.L +7<br>treads +7 |  |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +1 | 89% | 4.79 |  | stage.open +12<br>evasive +8 | stage.factory -7<br>stage.corridor -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 76% | 7.15 |  | evasive +9<br>stage.blocks +7 | stage.factory -10<br>melee -6 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 20% | 1.4 |  |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +1 | 65% | 2.07 | device.spring | melee +11<br>armor +9 | evasive -10<br>stage.desk -5 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 20% | 0.2 |  |  |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +1 | 92% | 0.97 |  | armor +8<br>frame.L +7 |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 40% | 4.14 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +1 | 20% | 1.25 |  | evasive +5 |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +1 | 99% | 5.16 | sub.net | stage.desk +5 | stage.corridor -5 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +1 | 66% | 1.85 |  | evasive +10<br>stage.corridor +6 | stage.factory -9 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 79% | 3.89 | sub.net | stage.factory +8 | treads -5<br>stage.corridor -5 |
| far>focus | 敵が射程外 | 集中射撃 | +1 | 100% | 3.14 |  | evasive +5<br>frame.L +5 | stage.factory -7<br>frame.S -6 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +1 | 87% | 3.13 |  | stage.blocks +8<br>frame.S +6 | stage.factory -13<br>melee -9 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +1 | 100% | 3.39 | sub.wire | stage.desk +5 | frame.S -6<br>stage.factory -5 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +1 | 99% | 3.5 |  | evasive +11<br>stage.blocks +6 | melee -12<br>stage.factory -10 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +1 | 42% | 1.88 | main.hammer | frame.S +5 | melee -6<br>stage.desk -5 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +1 | 97% | 4.15 | main.hammer sub.net | stage.desk +5 | melee -9<br>stage.blocks -5 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +1 | 58% | 1.3 | main.hammer device.spring | melee +8 | stage.corridor -5 |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 20% | 0.93 |  | stage.factory +5 | evasive -5 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +1 | 3% | 0.07 | device.mine |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +1 | 64% | 2.32 | device.spring | stage.open +11 | stage.corridor -8 |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 40% | 4.06 |  | stage.blocks +5 |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | 0 | 100% | 5.83 | sub.wire |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 92% | 0.95 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | 0 | 66% | 3.89 |  | stage.blocks +6<br>stage.corridor +5 | stage.factory -11<br>frame.S -8 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | 0 | 100% | 5.7 | sub.wire | stage.open +7 | frame.S -10<br>stage.desk -5 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | 0 | 40% | 4.37 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 25% | 0.25 |  |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 65% | 2.12 | device.spring |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 79% | 11.89 |  | stage.blocks +8<br>armor +6 | stage.corridor -9<br>stage.factory -5 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | 0 | 72% | 3.69 |  | stage.desk +8 | stage.factory -8 |
| wall>focus | 自分が壁際 | 集中射撃 | 0 | 99% | 3.8 |  | evasive +10 | melee -10<br>stage.factory -6 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | 0 | 73% | 2.83 |  | frame.S +5 | stage.factory -11 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | 0 | 78% | 3.3 |  |  |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 35% | 0.7 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 6% | 0.07 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 7.58 |  | evasive +10<br>stage.blocks +9 | stage.factory -12<br>stage.desk -10 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 51% | 4.2 |  |  |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | 0 | 89% | 9.33 |  | stage.blocks +11<br>evasive +6 | stage.corridor -6 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | 0 | 76% | 6.66 |  | frame.L +7<br>treads +7 |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | 0 | 66% | 3.94 | legs.booster | stage.corridor +5 | stage.blocks -6 |
| near>hold | 敵が近い（120以内） | その場に留まる | -1 | 51% | 0.84 |  | evasive +7 | melee -7<br>stage.corridor -6 |
| eguard>retreat | 敵がシールド中 | 距離をとる | -1 | 40% | 4.46 |  | evasive +5 |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | -1 | 25% | 0.25 |  |  | melee -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -1 | 66% | 5.39 |  | evasive +8 | stage.factory -5 |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -1 | 100% | 5.81 | sub.wire | stage.open +6 |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | -1 | 51% | 1.05 |  |  | treads -7<br>frame.L -7 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 78% | 6.69 |  |  | treads -5<br>frame.L -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 40% | 4.01 |  | evasive +5 |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -1 | 100% | 4.55 |  | evasive +11 |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | -1 | 20% | 0.21 |  |  | stage.factory -9 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -1 | 32% | 3.9 |  | evasive +5 |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -1 | 20% | 0.2 |  | stage.desk +5 | stage.corridor -7<br>melee -5 |
| far>hide | 敵が射程外 | 障害物に隠れる | -1 | 80% | 3.77 |  | evasive +13<br>stage.blocks +12 | stage.factory -13 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -1 | 80% | 4.6 | sub.wire |  | frame.S -8<br>stage.blocks -5 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -1 | 50% | 1.67 | device.spring | stage.blocks +5 | stage.corridor -7 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | -1 | 20% | 0.2 |  |  | stage.factory -9 |
| always>focus | 常に | 集中射撃 | -1 | 100% | 6.05 |  | evasive +11 | melee -12 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -1 | 91% | 2.73 |  |  | stage.factory -6 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | -1 | 85% | 2.87 |  | stage.blocks +9<br>evasive +5 | melee -9<br>stage.factory -7 |
| eguard>focus | 敵がシールド中 | 集中射撃 | -1 | 40% | 1.49 |  | evasive +7 |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | -1 | 20% | 0.73 |  |  | stage.factory -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -1 | 92% | 4.91 |  | armor +8<br>stage.corridor +7 | frame.S -9<br>stage.factory -7 |
| wall>lunge | 自分が壁際 | 踏み込み | -1 | 88% | 2.73 | main.hammer | frame.S +8<br>stage.desk +5 | stage.factory -9<br>melee -9 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -1 | 88% | 3.19 | main.hammer | frame.S +11<br>stage.desk +5 | melee -12<br>stage.factory -8 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -1 | 19% | 0.77 | main.hammer |  | stage.factory -5 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -1 | 64% | 2 | device.spring | melee +9<br>stage.open +5 | evasive -5 |
| nolos>guard | 敵が障害物で見えない | 盾を構える | -1 | 66% | 6.8 |  | melee +7<br>stage.blocks +6 | stage.factory -6<br>stage.desk -6 |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -1 | 40% | 7.41 |  |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | -1 | 100% | 5.79 | sub.wire |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | -2 | 25% | 0.25 |  |  | melee -8 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 76% | 6.53 |  | stage.blocks +6 | stage.open -5<br>stage.factory -5 |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -2 | 20% | 0.21 |  |  | stage.factory -11 |
| far>approach | 敵が射程外 | 接近する | -2 | 100% | 7.93 |  | evasive +6 | stage.corridor -5 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 40% | 4.17 |  |  | stage.factory -6 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -2 | 51% | 0.95 |  | evasive +8 | stage.corridor -5<br>melee -5 |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | -2 | 20% | 0.21 |  |  | stage.factory -11 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -2 | 76% | 6.71 |  |  | treads -8<br>frame.L -8 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -2 | 100% | 5.79 | sub.wire |  | frame.S -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -2 | 99% | 2.72 |  | melee +5 | stage.factory -5 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 43% | 0.72 |  | evasive +8 | melee -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 79% | 3.83 |  | evasive +8<br>stage.desk +8 | treads -6<br>stage.factory -6 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -2 | 40% | 1.61 |  |  |  |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -2 | 0% | 0 | sub.wire |  | evasive -6 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -2 | 84% | 3.4 | main.hammer | frame.S +10<br>stage.desk +10 | melee -13<br>stage.factory -6 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -2 | 53% | 0.93 | main.hammer | evasive +8<br>stage.open +5 | melee -8<br>armor -6 |
| always>guard | 常に | 盾を構える | -2 | 100% | 20.36 |  | evasive +16<br>frame.S +5 | melee -8<br>treads -6 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -2 | 91% | 8.15 |  | evasive +6<br>stage.desk +6 | stage.factory -9 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | -2 | 20% | 2.32 |  |  | stage.factory -8 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -3 | 40% | 4 |  | evasive +5 |  |
| emelee>approach | 敵が近接武器 | 接近する | -3 | 25% | 0.25 |  | evasive +5 | melee -9<br>stage.corridor -6 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -3 | 76% | 6.54 |  | stage.blocks +7 | stage.factory -6<br>treads -5 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -3 | 100% | 5.9 | sub.wire |  | frame.S -10 |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | -3 | 20% | 0.2 |  | stage.corridor +5<br>stage.desk +5 | stage.factory -14 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -3 | 100% | 3.02 |  | melee +10<br>armor +8 | frame.S -7 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -3 | 67% | 0.68 |  |  | stage.factory -5 |
| emelee>focus | 敵が近接武器 | 集中射撃 | -3 | 25% | 1.37 |  | stage.blocks +8 | melee -10<br>stage.corridor -7 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -3 | 0% | 0 | sub.net | stage.desk +5 | frame.S -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -3 | 86% | 1.56 | main.hammer | frame.S +6 | melee -7 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -3 | 43% | 2.13 | main.hammer | frame.S +13 | melee -10<br>frame.M -7 |
| eguard>guard | 敵がシールド中 | 盾を構える | -3 | 38% | 3.98 |  | stage.blocks +5 |  |
| emelee>guard | 敵が近接武器 | 盾を構える | -3 | 25% | 3.52 |  | stage.blocks +5 | melee -7 |
| wall>guard | 自分が壁際 | 盾を構える | -3 | 98% | 10.74 |  | evasive +13<br>stage.open +9 | stage.factory -6 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -3 | 99% | 5.48 | sub.net |  | frame.S -9 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -3 | 99% | 6.43 |  | evasive +11<br>stage.open +7 | stage.desk -5 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -4 | 99% | 4.75 | sub.net | guard +5 | frame.S -6 |
| near>approach | 敵が近い（120以内） | 接近する | -4 | 51% | 0.67 |  | evasive +7<br>stage.desk +6 | stage.factory -6<br>frame.S -5 |
| wall>approach | 自分が壁際 | 接近する | -4 | 99% | 13.48 |  | evasive +11<br>stage.open +6 | stage.factory -7<br>treads -6 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -4 | 78% | 6.6 |  | stage.desk +6 | melee -7<br>stage.factory -6 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -4 | 99% | 4.68 | sub.net | guard +6<br>stage.factory +6 | frame.S -7 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -4 | 66% | 6.8 |  | evasive +6<br>melee +5 | stage.factory -9 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -4 | 73% | 0.75 |  |  | frame.S -6 |
| near>focus | 敵が近い（120以内） | 集中射撃 | -4 | 44% | 1.63 |  | evasive +6 | melee -13 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -4 | 98% | 5.54 |  | melee +11<br>armor +8 | guard -8 |
| always>lunge | 常に | 踏み込み | -4 | 99% | 5.89 | main.hammer | frame.S +16<br>ranged +6 | melee -19<br>stage.factory -9 |
| far>lunge | 敵が射程外 | 踏み込み | -4 | 99% | 5.88 | main.hammer | frame.S +16<br>ranged +6 | melee -19<br>stage.factory -9 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -5 | 78% | 6.58 |  | frame.S +5 | treads -9<br>frame.L -9 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -5 | 65% | 2.04 | device.spring | stage.blocks +8<br>frame.S +5 | melee -16<br>stage.corridor -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -5 | 99% | 1.09 |  | stage.desk +5 | stage.factory -5<br>frame.S -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 92% | 0.99 |  | armor +5<br>evasive +5 | frame.S -7 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -5 | 85% | 0.92 |  | stage.desk +7<br>armor +5 | frame.S -6<br>stage.factory -5 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -5 | 89% | 3.09 |  | evasive +9<br>stage.desk +5 | stage.factory -7 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -5 | 79% | 0.81 |  | stage.open +5 | stage.factory -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -5 | 95% | 2.73 | main.hammer | frame.S +15 | melee -13<br>frame.M -8 |
| nolos>approach | 敵が障害物で見えない | 接近する | -6 | 66% | 16.43 |  | evasive +8<br>melee +7 | stage.factory -7 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -6 | 99% | 6.21 |  |  | stage.corridor -5 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -6 | 57% | 1.6 | main.hammer | frame.S +11<br>ranged +5 | melee -14<br>frame.M -6 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -6 | 25% | 1.4 | main.hammer | frame.S +6<br>ranged +6 | melee -17<br>stage.corridor -5 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -6 | 76% | 2.14 | main.hammer | frame.S +6 | melee -7 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -7 | 92% | 0.99 |  |  | stage.corridor -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -7 | 92% | 0.98 |  | stage.desk +9 | frame.S -7 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -8 | 99% | 1.1 |  |  |  |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -8 | 85% | 0.93 |  | frame.M +5 | frame.S -7<br>treads -6 |
| far>hold | 敵が射程外 | その場に留まる | -8 | 100% | 1.67 |  | melee +6 | frame.S -6 |
| wall>hold | 自分が壁際 | その場に留まる | -8 | 99% | 1.23 |  | evasive +6 |  |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -8 | 89% | 2.98 |  |  | frame.S -9<br>stage.factory -5 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -8 | 89% | 3.7 |  | armor +8<br>stage.blocks +8 | frame.S -10<br>stage.factory -6 |
| always>keep | 常に | 射程ギリギリを保つ | -8 | 100% | 1.17 |  | evasive +8<br>melee +6 | stage.factory -7<br>stage.desk -5 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -9 | 99% | 3.19 |  | evasive +7<br>stage.blocks +5 | treads -5<br>stage.factory -5 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -9 | 85% | 0.9 |  | stage.open +7<br>frame.M +5 | frame.S -13<br>device -8 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -9 | 98% | 5.62 |  | evasive +14<br>stage.blocks +9 | stage.factory -12<br>guard -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -9 | 85% | 4.61 |  | stage.desk +6<br>melee +5 | stage.corridor -6 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -9 | 98% | 4.16 | main.hammer | frame.S +21<br>ranged +8 | melee -24<br>armor -9 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -10 | 99% | 1.07 |  | stage.blocks +6<br>armor +5 | frame.S -12<br>device -6 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -10 | 65% | 1.88 | device.spring | ranged +8<br>frame.S +7 | melee -23<br>armor -8 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -10 | 99% | 3.9 |  | stage.open +10 | stage.factory -9<br>frame.S -7 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -10 | 57% | 2.2 |  | evasive +16<br>frame.S +7 | guard -8<br>stage.factory -7 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -11 | 100% | 5.08 |  | stage.blocks +5 | treads -5<br>frame.L -5 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -11 | 65% | 4.05 |  | evasive +23<br>frame.L +11 | frame.S -13<br>stage.factory -12 |
| always>hold | 常に | その場に留まる | -12 | 100% | 1.2 |  | frame.M +5 | stage.factory -7<br>frame.S -7 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -12 | 100% | 6.51 |  | evasive +6<br>stage.desk +5 | frame.S -8<br>device -6 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -12 | 97% | 3.9 |  | evasive +17<br>frame.S +11 | stage.factory -15<br>guard -10 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -12 | 72% | 5.16 |  | evasive +18<br>frame.L +12 | frame.S -13<br>stage.factory -11 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -13 | 71% | 3.76 |  | evasive +17<br>stage.open +13 | stage.factory -15<br>melee -7 |
| always>approach | 常に | 接近する | -15 | 100% | 1.13 |  | armor +11<br>frame.L +7 | frame.S -19<br>device -9 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -15 | 40% | 2.56 |  | melee +20<br>armor +13 | frame.S -13<br>ranged -7 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -16 | 25% | 2.25 |  | melee +24<br>armor +19 | frame.S -18<br>stage.factory -11 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -16 | 57% | 1.83 | device.spring | melee +20<br>evasive +10 | frame.S -14<br>ranged -7 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -19 | 20% | 1.1 |  | armor +7<br>frame.L +7 | stage.corridor -6<br>guard -6 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -22 | 0% | 0.03 |  | armor +9<br>evasive +9 | frame.S -11<br>stage.factory -7 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -23 | 0% | 0 |  | armor +10<br>frame.L +9 | frame.S -10<br>stage.factory -8 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -23 | 0% | 0 |  | armor +10<br>frame.L +9 | frame.S -10<br>stage.factory -8 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -23 | 0% | 0 |  | armor +10<br>frame.L +9 | frame.S -10<br>stage.factory -8 |
