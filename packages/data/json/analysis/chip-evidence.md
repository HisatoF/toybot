# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.31.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +42 | 100% | 4.5 | sub.shime | stage.factory +15<br>guard +13 | frame.S -27<br>melee -10 |
| always>finish | 常に | 締めの一発 | +36 | 100% | 5.9 | sub.shime | stage.open +14<br>guard +11 | frame.S -21<br>melee -20 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +36 | 94% | 3.19 | sub.shime | guard +12<br>evasive +10 | melee -21<br>frame.S -17 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +30 | 100% | 9.26 | legs.booster | armor +19<br>melee +19 | frame.S -16<br>evasive -12 |
| always>dodge | 常に | 回避ダッシュ | +28 | 100% | 12.01 | legs.booster | armor +22<br>frame.L +20 | frame.S -17<br>evasive -16 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +25 | 99% | 3.21 | sub.shime | stage.open +12<br>evasive +11 | stage.desk -15<br>melee -14 |
| wall>finish | 自分が壁際 | 締めの一発 | +23 | 99% | 3.68 | sub.shime | evasive +17<br>frame.M +7 | frame.S -10<br>device -9 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +23 | 96% | 3.91 | sub.shime | evasive +15<br>stage.factory +10 | stage.desk -15<br>treads -11 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +22 | 76% | 5 | legs.booster | frame.L +24<br>treads +24 | melee -15<br>frame.S -13 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +21 | 75% | 3.1 | sub.shime | evasive +17<br>ranged +7 | melee -21<br>frame.S -11 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +21 | 100% | 7.18 | legs.booster | melee +21<br>armor +11 | evasive -11<br>stage.factory -9 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +21 | 97% | 7.15 | legs.booster | melee +17<br>armor +11 | evasive -13<br>frame.S -12 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +21 | 79% | 6.24 | legs.booster | frame.L +17<br>treads +17 | stage.blocks -7<br>frame.S -6 |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +19 | 80% | 2.88 | sub.shime | stage.corridor +9<br>evasive +8 | stage.desk -19<br>treads -11 |
| always>place | 常に | 設置物を置く | +19 | 100% | 4.47 | device.mine | melee +30<br>stage.blocks +10 | ranged -10<br>frame.S -10 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +18 | 67% | 2.41 | sub.shime | evasive +30<br>stage.open +7 | melee -18<br>stage.desk -6 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +18 | 100% | 6.91 | legs.booster | stage.desk +8<br>armor +7 | stage.factory -9<br>device -7 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +17 | 97% | 6.2 | legs.booster | frame.L +15<br>treads +15 | frame.S -8<br>evasive -7 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +16 | 74% | 3.04 |  | frame.L +29<br>treads +29 | frame.M -9<br>guard -8 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +16 | 100% | 5.41 |  | frame.L +10<br>treads +10 | frame.S -12<br>evasive -11 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +16 | 100% | 4.14 | device.mine | melee +17<br>stage.desk +9 | frame.S -11<br>stage.open -6 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +16 | 61% | 4.01 | legs.booster | melee +34<br>armor +11 | frame.S -16<br>evasive -12 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +15 | 100% | 6.84 |  | frame.L +17<br>treads +17 | evasive -9<br>melee -8 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +15 | 100% | 4.09 | sub.wire device.mine | evasive +15<br>guard +10 | treads -13<br>frame.L -13 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +15 | 79% | 8.46 |  | evasive +19<br>stage.corridor +6 | melee -15<br>stage.factory -7 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +14 | 97% | 4.53 |  | frame.L +10<br>treads +10 | stage.desk -6<br>frame.S -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +13 | 99% | 4.4 |  | frame.L +15<br>treads +15 | frame.S -11<br>evasive -9 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +13 | 100% | 4.56 | sub.wire | frame.S +11<br>stage.factory +6 | melee -9<br>armor -9 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +13 | 95% | 2.23 | sub.shime | evasive +11<br>stage.factory +6 | stage.desk -7<br>melee -6 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +13 | 63% | 1.62 | sub.shime | evasive +15<br>stage.open +8 | treads -9<br>stage.blocks -9 |
| wall>place | 自分が壁際 | 設置物を置く | +13 | 99% | 3.42 | device.mine | melee +12<br>stage.blocks +7 | stage.open -5 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +12 | 98% | 3.78 |  | evasive +8<br>ranged +5 | melee -15<br>frame.S -7 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +12 | 97% | 3.78 |  | frame.L +10<br>treads +10 | melee -8<br>frame.S -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +12 | 78% | 3.81 |  | frame.L +17<br>treads +17 | evasive -12<br>frame.S -7 |
| emelee>place | 敵が近接武器 | 設置物を置く | +12 | 25% | 1.43 | device.mine | melee +36<br>armor +11 | ranged -12<br>frame.S -12 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +12 | 96% | 3.41 | device.mine | melee +13<br>stage.desk +6 | frame.S -9<br>stage.open -8 |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +12 | 80% | 4.98 | legs.booster | frame.L +18<br>treads +18 | stage.desk -12<br>evasive -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +11 | 100% | 4.64 |  | frame.L +5<br>ranged +5 | melee -14<br>stage.factory -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +11 | 50% | 1.9 | device.mine | melee +18<br>guard +6 | frame.S -11<br>evasive -7 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +11 | 25% | 3.02 | legs.booster | melee +33<br>armor +9 | ranged -11<br>frame.S -11 |
| always>strafe | 常に | 横に回り込む | +10 | 100% | 1.16 |  | stage.blocks +8<br>ranged +5 | melee -14<br>stage.factory -10 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +10 | 100% | 2.91 |  | evasive +6<br>frame.L +6 | melee -15<br>frame.S -6 |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +10 | 80% | 3.38 |  | frame.L +10<br>treads +10 | stage.desk -10<br>melee -8 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 75% | 2.41 | device.mine | melee +5<br>stage.factory +5 | frame.S -7 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +10 | 89% | 4.5 | legs.booster | frame.L +8<br>treads +8 | evasive -6<br>stage.factory -5 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +9 | 100% | 4.01 |  | frame.L +17<br>treads +17 | evasive -15<br>frame.S -9 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +9 | 99% | 3.59 | sub.net device.mine | melee +19<br>guard +7 | frame.S -9<br>ranged -6 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +9 | 100% | 3.46 | device.mine | stage.desk +8<br>frame.L +5 | stage.open -9<br>frame.S -9 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +9 | 88% | 3.95 | legs.booster | stage.open +12<br>frame.L +5 | stage.factory -7<br>stage.blocks -7 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +8 | 77% | 7.04 |  | evasive +11<br>frame.L +9 | melee -9 |
| always>lunge | 常に | 踏み込み | +8 | 100% | 6.46 | main.hammer | frame.S +14<br>evasive +6 | melee -14<br>armor -9 |
| far>lunge | 敵が射程外 | 踏み込み | +8 | 100% | 6.49 | main.hammer | frame.S +14<br>evasive +6 | melee -14<br>armor -9 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +8 | 84% | 2.75 |  | frame.L +10<br>treads +10 |  |
| far>finish | 敵が射程外 | 締めの一発 | +8 | 70% | 1.61 | sub.shime | stage.open +15<br>evasive +14 | stage.corridor -12<br>melee -8 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +8 | 100% | 3.23 | legs.booster | stage.desk +5 | melee -11<br>armor -8 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +8 | 40% | 3.5 | legs.booster | guard +8<br>frame.M +6 | treads -8<br>frame.L -8 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | +7 | 95% | 4.32 | main.hammer | frame.S +13<br>evasive +11 | melee -12<br>stage.corridor -7 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +7 | 97% | 4.03 | sub.net | stage.desk +8 | frame.S -7<br>stage.corridor -5 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +7 | 68% | 1.72 | device.mine | stage.blocks +6<br>evasive +5 | treads -7<br>stage.open -7 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +7 | 78% | 2.84 | device.mine | melee +13<br>guard +5 | frame.S -7 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +6 | 65% | 2.41 | sub.shime | stage.blocks +8<br>stage.factory +7 | stage.open -6<br>stage.corridor -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +6 | 98% | 2.97 | device.mine | stage.factory +6<br>melee +5 | frame.S -5 |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +6 | 80% | 2.44 | device.mine | stage.factory +7 | stage.open -6<br>stage.desk -6 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +6 | 40% | 2.8 | legs.booster | guard +6<br>stage.corridor +5 | treads -6<br>stage.open -6 |
| always>retreat | 常に | 距離をとる | +5 | 100% | 1.1 |  | evasive +17<br>stage.blocks +9 | melee -12<br>armor -7 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +5 | 80% | 0.85 |  | evasive +11<br>stage.factory +6 | stage.open -7<br>treads -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +5 | 97% | 1.02 |  | evasive +6<br>frame.L +5 | stage.factory -9<br>melee -9 |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | +5 | 80% | 0.85 |  | evasive +11 | melee -7<br>stage.factory -5 |
| always>sub | 常に | サブ武器を撃つ | +5 | 100% | 9.72 |  | stage.blocks +5 | stage.desk -5<br>frame.S -5 |
| wall>lunge | 自分が壁際 | 踏み込み | +5 | 95% | 3.87 | main.hammer | frame.S +15<br>evasive +9 | treads -9<br>melee -9 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +5 | 21% | 0.98 | main.hammer | evasive +17<br>guard +5 | treads -5<br>melee -5 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +5 | 88% | 2.47 |  | frame.L +11<br>treads +11 | evasive -7<br>stage.open -5 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +5 | 69% | 2.4 |  | stage.blocks +14<br>frame.L +5 | stage.open -5<br>stage.corridor -5 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +5 | 49% | 1.75 | sub.shime | melee +8 | treads -5<br>frame.L -5 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +5 | 88% | 2.11 | device.mine | stage.desk +8<br>evasive +5 |  |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +5 | 87% | 2.32 | device.mine | stage.desk +5 | stage.open -5<br>evasive -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 42% | 1.5 | device.mine | evasive +5<br>guard +5 | treads -5<br>stage.corridor -5 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +5 | 98% | 5.75 | sub.net legs.booster | melee +15<br>stage.desk +7 | frame.S -14<br>stage.corridor -7 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +4 | 71% | 6.65 |  | stage.blocks +10 | stage.desk -6 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +4 | 100% | 6.3 |  | stage.blocks +9<br>frame.M +5 | stage.factory -10<br>frame.S -7 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +4 | 98% | 2.91 | sub.net | evasive +12<br>frame.S +6 |  |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | +4 | 86% | 1.99 | main.hammer | frame.S +9 | melee -7<br>armor -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +4 | 85% | 3.81 | main.hammer | evasive +18<br>frame.S +8 | melee -12<br>armor -11 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +4 | 50% | 2.29 |  | melee +10<br>stage.factory +7 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 42% | 1.95 |  |  | stage.desk -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +4 | 25% | 1.25 | sub.shime | melee +12<br>armor +6 |  |
| far>place | 敵が射程外 | 設置物を置く | +4 | 100% | 2.04 | device.mine | stage.desk +8 |  |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +4 | 100% | 6.48 | sub.wire legs.booster | evasive +7 |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 59% | 1.67 | device.spring |  | stage.factory -5 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +3 | 88% | 0.91 |  |  |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +3 | 84% | 0.88 |  |  | melee -6 |
| far>strafe | 敵が射程外 | 横に回り込む | +3 | 100% | 3.36 |  | stage.blocks +8 | stage.corridor -7 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +3 | 63% | 6.62 |  |  | frame.S -8 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +3 | 97% | 3.1 |  | evasive +5 | frame.S -6 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +3 | 58% | 1.42 | device.spring | evasive +7 |  |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | +3 | 0% | 0 | sub.wire | frame.S +17<br>stage.factory +5 | guard -7<br>evasive -7 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +3 | 100% | 7.53 |  | stage.blocks +10 | stage.desk -9 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +3 | 43% | 2.05 | main.hammer | evasive +5<br>stage.factory +5 | stage.corridor -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +3 | 42% | 1.48 | device.mine |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +3 | 19% | 1.26 |  | evasive +11<br>frame.S +5 |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +3 | 41% | 7.5 |  | stage.blocks +5 | stage.desk -5 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | +3 | 100% | 6.72 |  | stage.corridor +7<br>evasive +6 | stage.factory -5<br>stage.desk -5 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +3 | 69% | 2.96 | legs.booster |  | evasive -5 |
| eguard>retreat | 敵がシールド中 | 距離をとる | +2 | 42% | 4.49 |  | stage.blocks +5 | stage.desk -6 |
| far>retreat | 敵が射程外 | 距離をとる | +2 | 100% | 1.31 |  | evasive +12<br>stage.blocks +9 | melee -9<br>armor -8 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 42% | 4.71 |  | stage.blocks +5 |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +2 | 98% | 5.17 | sub.net |  |  |
| wall>strafe | 自分が壁際 | 横に回り込む | +2 | 99% | 4.75 |  | stage.blocks +11 | melee -7 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +2 | 79% | 7.01 |  | evasive +9 |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +2 | 98% | 5 | sub.net |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +2 | 100% | 6.08 | sub.wire |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +2 | 59% | 1.71 | device.spring | stage.blocks +6 |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | +2 | 19% | 1.16 |  | evasive +6<br>stage.open +5 | stage.factory -6 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | +2 | 51% | 0.89 |  | stage.blocks +7<br>evasive +6 |  |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +2 | 62% | 6.27 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +2 | 48% | 1.45 | device.spring |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +2 | 100% | 3.48 | sub.wire | stage.corridor +6 | stage.blocks -6 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +2 | 43% | 2.4 | main.hammer | evasive +6<br>stage.desk +5 | melee -7<br>stage.corridor -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +2 | 99% | 4.4 | main.hammer sub.net | frame.S +8<br>evasive +7 | melee -12<br>stage.corridor -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +2 | 61% | 1.02 | main.hammer | stage.factory +8<br>evasive +6 | stage.corridor -6 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +2 | 41% | 1.58 |  | stage.corridor +6 | stage.desk -5 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +2 | 25% | 1.76 |  | frame.L +6<br>treads +6 |  |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +2 | 100% | 2.06 |  | frame.L +8<br>treads +8 | stage.corridor -8<br>melee -8 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 19% | 0.75 |  | evasive +8 |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +2 | 58% | 1.59 | device.spring | melee +5<br>stage.blocks +5 | stage.open -6 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +2 | 5% | 0.11 | device.mine |  |  |
| always>guard | 常に | 盾を構える | +2 | 100% | 19.27 |  | evasive +16 | melee -10<br>stage.factory -8 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 20% | 1.2 | legs.booster | evasive +7<br>stage.corridor +6 |  |
| near>hold | 敵が近い（120以内） | その場に留まる | +1 | 60% | 1.08 |  | evasive +5 |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +1 | 97% | 1.01 |  | evasive +8<br>stage.blocks +6 | stage.open -5 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 84% | 0.88 |  |  |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +1 | 60% | 1.29 |  |  |  |
| wall>retreat | 自分が壁際 | 距離をとる | +1 | 99% | 2.4 |  | frame.L +5<br>stage.blocks +5 | stage.open -8<br>frame.S -6 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +1 | 98% | 5.06 |  | stage.blocks +9<br>evasive +5 | stage.open -5<br>frame.S -5 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 71% | 4.26 |  | stage.blocks +9 |  |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 77% | 7.05 |  | stage.blocks +6<br>stage.corridor +5 | stage.factory -5 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 19% | 1.25 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 100% | 6.12 | sub.wire |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 100% | 6.07 | sub.wire |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 59% | 1.76 | device.spring |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +1 | 80% | 2.41 |  | stage.blocks +8 |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +1 | 71% | 2.54 |  |  | frame.S -7 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +1 | 15% | 1.03 |  | evasive +5 | frame.S -6 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +1 | 33% | 4.47 |  | stage.desk +7<br>evasive +5 | stage.factory -5 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 80% | 4.8 | sub.wire | stage.corridor +8 | stage.blocks -7 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | +1 | 80% | 6.15 |  | evasive +9<br>stage.desk +5 | stage.factory -8<br>melee -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +1 | 74% | 2.62 |  | evasive +7 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 19% | 0.65 |  | evasive +5 | stage.factory -5 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +1 | 100% | 4.47 |  | stage.open +5 | stage.factory -6<br>stage.desk -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | +1 | 97% | 3.32 | main.hammer | frame.S +17<br>stage.desk +5 | melee -13<br>frame.M -7 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +1 | 48% | 1.2 | main.hammer | stage.factory +5 | stage.corridor -7 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | +1 | 79% | 3 | main.hammer | frame.S +13<br>stage.factory +6 | melee -11<br>stage.corridor -9 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +1 | 49% | 1.36 | sub.shime device.spring | melee +5 |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +1 | 20% | 0.67 | device.mine | evasive +5<br>stage.desk +5 | stage.factory -5 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +1 | 76% | 6.51 |  | frame.L +9<br>treads +9 | frame.S -6<br>stage.blocks -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +1 | 55% | 1.63 | device.spring legs.booster | stage.open +7 | stage.desk -7 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 19% | 1.24 |  | stage.open +5 | frame.S -5 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | 0 | 98% | 4.73 | sub.net |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | 0 | 100% | 6.03 | sub.wire | stage.corridor +6 | stage.desk -5 |
| eguard>approach | 敵がシールド中 | 接近する | 0 | 42% | 4.4 |  |  |  |
| far>approach | 敵が射程外 | 接近する | 0 | 100% | 4.91 |  |  |  |
| near>approach | 敵が近い（120以内） | 接近する | 0 | 60% | 0.7 |  |  | stage.factory -6 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 19% | 1.18 |  |  | stage.factory -6 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | 0 | 98% | 4.97 | sub.net |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | 0 | 100% | 6.02 | sub.wire | stage.factory +6 | stage.desk -8 |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 88% | 0.9 |  |  |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | 0 | 79% | 7.44 |  |  | frame.S -8 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | 0 | 100% | 3.91 |  | stage.blocks +8 | stage.open -5<br>frame.S -5 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | 0 | 42% | 4.22 |  | evasive +6 | stage.desk -5 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 60% | 1.15 |  | stage.blocks +6 | stage.factory -7 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 71% | 5.77 |  | stage.blocks +7 | evasive -6<br>frame.S -5 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 19% | 1.23 |  |  | stage.factory -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | 0 | 42% | 4.28 |  | stage.blocks +6 | stage.factory -6 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | 0 | 42% | 4.24 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 25% | 0.25 |  |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | 0 | 60% | 1.15 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | 0 | 71% | 7.54 |  | stage.blocks +6 | stage.factory -8 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | 0 | 77% | 6.69 |  | evasive +5 | stage.desk -5 |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | 0 | 98% | 5.04 | sub.net |  |  |
| always>hide | 常に | 障害物に隠れる | 0 | 80% | 0.85 |  | frame.L +6<br>treads +6 | frame.S -8<br>evasive -5 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 33% | 4.04 |  |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | 0 | 79% | 7.53 |  |  | frame.S -7 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | 0 | 78% | 3.83 | sub.net |  |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | 0 | 88% | 2.01 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 42% | 1.52 |  |  |  |
| far>focus | 敵が射程外 | 集中射撃 | 0 | 100% | 2.19 |  | stage.desk +7 |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | 0 | 97% | 3.64 |  | evasive +10 | melee -12 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | 0 | 69% | 2.3 |  |  |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | 0 | 100% | 3.51 |  | evasive +6 | melee -11<br>stage.factory -9 |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 80% | 2.57 |  | evasive +8 | melee -7 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | 0 | 70% | 2.08 | main.hammer | evasive +8<br>frame.S +8 | melee -12<br>stage.corridor -9 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.04 | main.hammer |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 2% | 0.08 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 3% | 0.07 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | 0 | 88% | 5.9 |  |  | stage.factory -5 |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 4.22 |  | evasive +12<br>frame.S +7 | melee -5<br>frame.M -5 |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 60% | 4.4 |  |  |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | 0 | 98% | 12.62 |  | stage.corridor +8 |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 71% | 7.19 |  | stage.blocks +6 | stage.desk -6 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | 0 | 98% | 5.4 | sub.net |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | 0 | 100% | 5.93 | sub.wire | stage.open +6 | stage.blocks -5 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 59% | 1.87 | device.spring |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 42% | 4.25 |  |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -1 | 77% | 6.52 |  | evasive +5 | stage.factory -5 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -1 | 59% | 1.63 | device.spring | stage.blocks +8<br>evasive +7 | melee -7<br>stage.open -5 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 42% | 4.66 |  |  | stage.factory -5 |
| emelee>strafe | 敵が近接武器 | 横に回り込む | -1 | 25% | 0.25 |  |  |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -1 | 100% | 2.22 |  | stage.blocks +6 | stage.desk -7<br>frame.S -7 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -1 | 99% | 4.79 |  | stage.blocks +6 |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -1 | 79% | 6.67 |  | stage.corridor +5 |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 42% | 4.1 |  |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -1 | 100% | 4.64 |  | stage.corridor +11<br>evasive +7 | stage.desk -7 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -1 | 100% | 2.75 |  | evasive +8<br>stage.corridor +5 | stage.open -5 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -1 | 71% | 0.72 |  |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -1 | 20% | 0.2 |  |  |  |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -1 | 80% | 3.71 |  | stage.blocks +10<br>stage.desk +5 | stage.factory -11<br>stage.corridor -5 |
| always>focus | 常に | 集中射撃 | -1 | 100% | 5.63 |  | frame.L +7<br>treads +7 | melee -9<br>stage.factory -7 |
| near>focus | 敵が近い（120以内） | 集中射撃 | -1 | 50% | 1.68 |  | evasive +7 | melee -9 |
| wall>focus | 自分が壁際 | 集中射撃 | -1 | 99% | 3.55 |  | stage.corridor +5 | melee -8<br>stage.factory -5 |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | -1 | 78% | 3.25 |  |  | stage.factory -5<br>evasive -5 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -1 | 42% | 1.65 |  | evasive +7 | stage.desk -5 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -1 | 75% | 2.46 | main.hammer | evasive +7<br>stage.open +5 | stage.corridor -6<br>treads -5 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -1 | 100% | 5.35 | main.hammer sub.wire | evasive +5<br>frame.S +5 | stage.corridor -7 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | -1 | 61% | 1.38 | main.hammer device.spring | stage.open +5 |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -1 | 97% | 9.35 |  | evasive +5<br>stage.desk +5 | stage.blocks -5 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -1 | 83% | 7.38 |  | evasive +6 |  |
| wall>guard | 自分が壁際 | 盾を構える | -1 | 99% | 10.88 |  | evasive +7<br>stage.blocks +5 | stage.open -5<br>stage.factory -5 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -1 | 100% | 12.24 |  | evasive +13 | melee -8<br>armor -6 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | -1 | 80% | 7.93 |  | stage.corridor +5 | stage.factory -5 |
| emelee>hold | 敵が近接武器 | その場に留まる | -2 | 25% | 0.25 |  |  | melee -5 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -2 | 79% | 6.67 |  | stage.factory +5 | stage.open -6 |
| emelee>approach | 敵が近接武器 | 接近する | -2 | 25% | 0.25 |  |  | melee -8 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -2 | 77% | 6.49 |  | stage.blocks +8 | stage.open -5 |
| emelee>retreat | 敵が近接武器 | 距離をとる | -2 | 25% | 0.25 |  |  | melee -5 |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | -2 | 80% | 0.87 |  | stage.corridor +5 | stage.factory -6 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -2 | 66% | 0.67 |  |  | evasive -7 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -2 | 78% | 3.8 |  |  | frame.S -6<br>stage.factory -5 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | -2 | 60% | 0.63 |  |  | evasive -6 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | -2 | 84% | 2.33 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | -2 | 25% | 1.28 |  |  | melee -8 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -2 | 25% | 1.27 | main.hammer |  | melee -5 |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 40% | 3.88 |  | evasive +6 | stage.factory -5 |
| emelee>guard | 敵が近接武器 | 盾を構える | -2 | 25% | 3.31 |  |  | melee -7 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -3 | 42% | 4.13 |  | stage.blocks +5 |  |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -3 | 79% | 6.85 |  |  | evasive -11<br>frame.S -7 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -3 | 59% | 1.65 | device.spring | evasive +5 | melee -8 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -3 | 97% | 1.03 |  | armor +7<br>frame.L +7 | stage.factory -5 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -3 | 0% | 0 | sub.net |  | frame.S -9 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -3 | 94% | 5.18 |  | armor +8<br>frame.L +7 | frame.S -9<br>stage.desk -5 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -4 | 88% | 0.9 |  | armor +6<br>frame.L +6 | stage.desk -7<br>frame.S -6 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -4 | 84% | 0.88 |  | stage.blocks +9 |  |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -4 | 98% | 3.36 |  | stage.blocks +6 | frame.S -9<br>stage.desk -6 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -4 | 88% | 0.9 |  |  | evasive -7 |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | -4 | 80% | 0.83 |  | armor +6<br>frame.L +6 | stage.factory -8<br>evasive -6 |
| always>keep | 常に | 射程ギリギリを保つ | -4 | 100% | 1.16 |  | stage.blocks +6 | stage.desk -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -4 | 88% | 0.92 |  | frame.L +8<br>treads +8 |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -4 | 84% | 0.89 |  | frame.L +7<br>treads +7 | stage.factory -7<br>frame.S -5 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -4 | 98% | 3.73 |  | frame.L +6<br>stage.corridor +6 | stage.factory -7 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -4 | 65% | 3.84 |  | evasive +17<br>frame.S +7 | melee -8<br>guard -6 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -4 | 100% | 4.63 | main.hammer | frame.S +14<br>stage.open +8 | melee -13<br>stage.corridor -11 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -5 | 97% | 1.02 |  | stage.blocks +7<br>armor +5 | frame.S -6<br>stage.open -5 |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | -5 | 80% | 0.85 |  | stage.blocks +5<br>stage.desk +5 | stage.open -6 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -5 | 97% | 1 |  | stage.blocks +5 | stage.desk -7 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -5 | 98% | 4.07 |  | armor +5<br>frame.L +5 | stage.factory -6<br>evasive -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | -5 | 71% | 17.65 |  | melee +6<br>armor +5 | stage.factory -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -5 | 78% | 0.8 |  | armor +5<br>frame.L +5 |  |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -5 | 100% | 5.72 |  | melee +8<br>stage.blocks +7 | frame.S -6<br>stage.open -5 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -5 | 74% | 4.95 |  | stage.blocks +12<br>frame.L +11 | stage.open -7<br>guard -6 |
| wall>hold | 自分が壁際 | その場に留まる | -6 | 99% | 1.21 |  | stage.blocks +6 | frame.S -8<br>stage.factory -5 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -6 | 100% | 3.2 |  | stage.blocks +12 | frame.S -8<br>stage.open -6 |
| wall>approach | 自分が壁際 | 接近する | -6 | 99% | 16.92 |  |  | stage.factory -7<br>evasive -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -6 | 96% | 6.09 |  | stage.blocks +10 | stage.open -5<br>stage.desk -5 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -7 | 84% | 0.86 |  | frame.L +13<br>treads +13 | frame.S -12<br>stage.factory -8 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -7 | 100% | 6.89 |  | frame.L +13<br>treads +13 | frame.S -9<br>evasive -7 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -7 | 100% | 4.19 |  | frame.L +9<br>treads +9 | frame.S -11<br>stage.factory -5 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -9 | 100% | 5.13 |  | stage.blocks +11<br>frame.L +7 | frame.S -10<br>stage.open -8 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -9 | 99% | 4.82 |  | frame.L +13<br>treads +13 | stage.open -10<br>guard -6 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -9 | 80% | 4.27 |  | stage.blocks +9<br>frame.L +7 | evasive -7<br>stage.open -5 |
| far>hold | 敵が射程外 | その場に留まる | -10 | 100% | 1.35 |  | stage.blocks +14<br>stage.corridor +8 | frame.S -12<br>stage.factory -9 |
| always>hold | 常に | その場に留まる | -11 | 100% | 1.16 |  | stage.blocks +13<br>frame.L +9 | frame.S -14<br>evasive -9 |
| always>approach | 常に | 接近する | -11 | 100% | 1.1 |  | frame.L +15<br>treads +15 | frame.S -13<br>evasive -13 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -11 | 61% | 2.16 |  | frame.L +9<br>treads +9 | stage.open -6 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -11 | 25% | 2.16 |  | melee +18<br>armor +12 | evasive -13<br>ranged -6 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -11 | 47% | 2.67 |  | melee +16<br>frame.L +13 | evasive -13<br>ranged -5 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -11 | 49% | 1.45 | device.spring | melee +14<br>frame.L +9 | stage.open -10<br>guard -7 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -12 | 94% | 2.93 |  | frame.L +12<br>treads +12 | guard -8<br>frame.M -7 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -12 | 63% | 2.23 |  | frame.L +8<br>treads +8 | stage.factory -7<br>guard -5 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -15 | 3% | 0.12 |  | frame.L +11<br>treads +11 | evasive -7<br>guard -6 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -16 | 2% | 0.05 |  | frame.L +12<br>treads +12 | evasive -8<br>guard -7 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -16 | 0% | 0 |  | frame.L +12<br>treads +12 | evasive -8<br>guard -7 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -16 | 0% | 0 |  | frame.L +12<br>treads +12 | evasive -8<br>guard -7 |
