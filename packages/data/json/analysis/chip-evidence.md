# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.18.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 3。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +41 | 100% | 4.77 | sub.shime | armor +10<br>frame.L +10 | frame.S -24<br>device -12 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +38 | 97% | 3.52 | sub.shime | armor +11<br>frame.L +11 | frame.S -23<br>device -12 |
| always>finish | 常に | 締めの一発 | +35 | 100% | 5.66 | sub.shime | armor +11<br>frame.L +11 | frame.S -21<br>device -12 |
| always>dodge | 常に | 回避ダッシュ | +29 | 100% | 14.86 | legs.booster | frame.M +7<br>stage.open +7 | frame.S -14<br>stage.corridor -9 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +26 | 100% | 9.84 | legs.booster | frame.M +10<br>stage.open +7 | frame.S -19<br>stage.corridor -6 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +23 | 99% | 3.02 | sub.shime | evasive +9<br>melee +7 | device -11<br>frame.S -9 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +19 | 72% | 3.08 | sub.shime | evasive +18<br>frame.L +14 | frame.S -14<br>device -6 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +19 | 76% | 6.93 | legs.booster | evasive +21 | stage.corridor -7<br>melee -5 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +18 | 64% | 2.53 | sub.shime | evasive +22<br>frame.L +13 | frame.S -11<br>device -6 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +18 | 96% | 8.38 | legs.booster | stage.open +11<br>frame.M +7 | frame.S -11<br>treads -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +18 | 99% | 7.79 | legs.booster | frame.M +10<br>guard +7 | frame.S -14<br>treads -8 |
| wall>finish | 自分が壁際 | 締めの一発 | +17 | 88% | 3.06 | sub.shime | melee +18<br>armor +10 | frame.S -11<br>device -9 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +17 | 99% | 7.96 | legs.booster | stage.open +11<br>melee +9 | frame.S -8<br>stage.blocks -7 |
| always>strafe | 常に | 横に回り込む | +16 | 100% | 1.18 |  | ranged +6<br>evasive +5 | melee -18<br>frame.S -7 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +16 | 75% | 1.87 | sub.shime | melee +9<br>armor +5 | device -7<br>frame.S -5 |
| far>finish | 敵が射程外 | 締めの一発 | +16 | 69% | 2.25 | sub.shime | evasive +14<br>stage.open +8 | melee -12<br>frame.S -8 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +16 | 74% | 6.12 | legs.booster | evasive +9<br>frame.L +6 | melee -13<br>frame.S -9 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | +15 | 99% | 2.89 |  | frame.M +5<br>guard +5 | frame.S -14<br>melee -12 |
| always>place | 常に | 設置物を置く | +15 | 100% | 4.67 | device.mine | evasive +15<br>melee +12 | treads -10<br>frame.L -10 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +15 | 92% | 7.65 | legs.booster |  | frame.S -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +14 | 100% | 4.36 |  | frame.L +13<br>treads +13 | melee -13<br>frame.S -13 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +14 | 91% | 2.05 | sub.shime | evasive +10<br>stage.open +6 | device -6<br>frame.S -5 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +14 | 100% | 4.26 | device.mine | melee +14<br>evasive +10 | treads -12<br>frame.L -12 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +13 | 47% | 3.16 | legs.booster | melee +22<br>frame.M +9 | treads -12<br>frame.L -12 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +12 | 81% | 5.88 | legs.booster | evasive +6<br>stage.open +6 | stage.corridor -6<br>treads -5 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +11 | 86% | 4.22 |  | melee +7<br>frame.M +5 | evasive -9<br>stage.open -7 |
| wall>place | 自分が壁際 | 設置物を置く | +11 | 97% | 3.33 | device.mine | melee +11 | treads -6<br>frame.L -6 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +11 | 73% | 2.59 | device.mine | evasive +17<br>guard +7 | treads -11<br>frame.L -11 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +11 | 76% | 2.9 | device.mine | evasive +15<br>guard +6 | armor -11<br>treads -10 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +11 | 99% | 3.61 | device.mine | melee +11<br>evasive +6 | treads -8<br>frame.L -8 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +11 | 39% | 4 | legs.booster | guard +11<br>frame.M +9 | treads -11<br>frame.S -11 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +10 | 88% | 5.19 |  | melee +5 | treads -7<br>frame.L -7 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +10 | 25% | 1.45 | sub.shime | melee +30<br>armor +21 | ranged -10<br>frame.S -10 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +10 | 95% | 3.06 | device.mine | melee +10<br>frame.M +6 | treads -9<br>frame.L -9 |
| always>retreat | 常に | 距離をとる | +9 | 100% | 1.14 |  | evasive +13<br>frame.M +6 | treads -18<br>frame.L -18 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +9 | 75% | 8.15 |  | frame.L +14<br>treads +14 | melee -6 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +9 | 58% | 1.95 |  | stage.corridor +5 | stage.open -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +9 | 65% | 2.56 |  | melee +7 | frame.S -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | +8 | 95% | 1.06 |  | frame.L +11<br>treads +11 | melee -10<br>frame.S -6 |
| far>lunge | 敵が射程外 | 踏み込み | +8 | 100% | 5.69 | main.hammer | frame.S +14 | melee -12<br>treads -7 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +8 | 37% | 1.46 | sub.shime | melee +19<br>armor +11 | evasive -8<br>ranged -6 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +8 | 91% | 2.85 | device.mine | melee +9<br>frame.M +5 | frame.S -6<br>treads -5 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | +7 | 91% | 1.01 |  | frame.L +12<br>treads +12 | melee -8 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +7 | 43% | 2.08 | main.hammer | guard +7<br>frame.S +6 | treads -7<br>frame.L -7 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +7 | 68% | 2.12 |  | melee +13 | evasive -9<br>frame.S -5 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +7 | 85% | 3.3 |  | melee +9 | evasive -8<br>treads -6 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +7 | 83% | 2.31 | device.mine | melee +8 |  |
| emelee>place | 敵が近接武器 | 設置物を置く | +7 | 25% | 1.57 | device.mine | melee +20 | ranged -7<br>frame.S -7 |
| far>place | 敵が射程外 | 設置物を置く | +7 | 100% | 2.59 | device.mine | evasive +20 | treads -10<br>frame.L -10 |
| near>place | 敵が近い（120以内） | 設置物を置く | +7 | 36% | 1.57 | device.mine | melee +15 | frame.S -7<br>evasive -7 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +7 | 39% | 3.1 | legs.booster | guard +7<br>frame.M +6 | treads -7<br>frame.S -7 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +7 | 25% | 3.4 | legs.booster | melee +22<br>frame.M +7 | treads -9<br>frame.L -9 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +7 | 100% | 7.07 | legs.booster | evasive +8<br>stage.open +7 | melee -10<br>stage.corridor -5 |
| far>strafe | 敵が射程外 | 横に回り込む | +6 | 100% | 30.4 |  | frame.L +9<br>treads +9 |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +6 | 100% | 4.71 |  | stage.corridor +5 | melee -6<br>frame.S -5 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +6 | 78% | 2.18 |  | melee +5 |  |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +6 | 35% | 1.82 |  | melee +15 | frame.S -6<br>evasive -6 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +6 | 65% | 1.87 | device.mine | evasive +13 | treads -7<br>frame.L -7 |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +6 | 19% | 0.73 | device.mine | evasive +23 | treads -6<br>melee -6 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +5 | 100% | 7.01 |  | guard +7<br>evasive +6 | treads -13<br>frame.L -13 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +5 | 99% | 4.47 |  | guard +9<br>frame.M +8 | treads -11<br>frame.L -11 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | +5 | 83% | 0.91 |  | frame.L +13<br>treads +13 | melee -5<br>frame.S -5 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +5 | 71% | 2.06 |  | melee +6 |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 39% | 1.41 | device.mine | guard +5 | treads -5<br>frame.S -5 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +4 | 65% | 7.34 |  | stage.blocks +5 | stage.factory -5 |
| wall>retreat | 自分が壁際 | 距離をとる | +4 | 97% | 2.56 |  |  |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 76% | 9.03 |  |  | frame.S -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +4 | 76% | 8.03 |  |  |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +4 | 39% | 4.84 |  |  | melee -6 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +4 | 56% | 6.58 |  | frame.L +5<br>treads +5 |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +4 | 25% | 1.92 |  | melee +11 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +4 | 31% | 1.26 |  |  |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +4 | 39% | 1.46 | device.mine | melee +5 |  |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +4 | 76% | 10.16 |  | evasive +13 | treads -9<br>frame.L -9 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +4 | 20% | 1.63 | legs.booster | evasive +15 |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +3 | 95% | 1.02 |  | evasive +6<br>frame.S +5 | treads -13<br>frame.L -13 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +3 | 39% | 5.77 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +3 | 57% | 6.98 |  |  | frame.S -5 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 30% | 4.55 |  |  | melee -5 |
| eguard>focus | 敵がシールド中 | 集中射撃 | +3 | 39% | 1.64 |  |  |  |
| always>lunge | 常に | 踏み込み | +3 | 100% | 6.42 | main.hammer | frame.S +23<br>ranged +5 | melee -15<br>frame.M -10 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +3 | 55% | 1.02 |  | melee +6 |  |
| far>retreat | 敵が射程外 | 距離をとる | +2 | 100% | 3.04 |  | evasive +15<br>frame.S +11 | treads -15<br>frame.L -15 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +2 | 47% | 1.23 |  |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | +2 | 19% | 1.55 |  | evasive +6 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | +2 | 72% | 18.62 |  |  |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 99% | 3.95 |  |  | melee -6 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | +2 | 85% | 3.67 | main.hammer | frame.S +5 | melee -6 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +2 | 43% | 2.52 | main.hammer | frame.S +11 | melee -6<br>device -5 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +2 | 31% | 1.1 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +2 | 64% | 4.82 | legs.booster |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | +1 | 0% | 0 |  |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +1 | 0% | 0 |  |  |  |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | +1 | 1% | 0.02 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | +1 | 0% | 0 |  |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | +1 | 0% | 0 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 83% | 0.88 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 91% | 0.97 |  | evasive +9 | treads -12<br>frame.L -12 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 65% | 4.49 |  | stage.corridor +8 | stage.factory -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 75% | 8.36 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 19% | 1.71 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +1 | 0% | 0 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 0% | 0 |  |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | +1 | 39% | 4.92 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | +1 | 0% | 0 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +1 | 0% | 0 |  |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +1 | 1% | 0.02 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | +1 | 25% | 0.25 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | +1 | 0% | 0 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 0% | 0 |  |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 1% | 0.02 |  |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | +1 | 75% | 14.71 |  | stage.blocks +5 | treads -6<br>frame.L -6 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | +1 | 0% | 0 |  |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 0% | 0 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | +1 | 1% | 0.02 |  |  |  |
| always>focus | 常に | 集中射撃 | +1 | 100% | 6.98 |  |  | frame.S -6<br>melee -5 |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +1 | 95% | 3.82 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 91% | 3.61 |  |  |  |
| far>focus | 敵が射程外 | 集中射撃 | +1 | 100% | 4.08 |  |  | evasive -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | +1 | 73% | 3.11 |  | stage.corridor +6 |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +1 | 76% | 3.76 |  |  | frame.S -5 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | +1 | 99% | 2.88 | main.hammer | frame.S +13 | melee -10<br>frame.M -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +1 | 30% | 0.48 | main.hammer |  |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +1 | 21% | 0.97 | main.hammer |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +1 | 54% | 1.61 |  |  |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +1 | 17% | 0.58 |  |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +1 | 1% | 0.02 | device.mine |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +1 | 19% | 1.61 |  |  |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 19% | 1.56 |  |  |  |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | 0 | 1% | 0.02 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 25% | 0.25 |  |  | treads -6<br>frame.L -6 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | 0 | 1% | 0.02 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 25% | 0.25 |  |  |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 47% | 1.18 |  | evasive +6 | treads -7<br>frame.L -7 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 65% | 7.19 |  |  | treads -5<br>frame.L -5 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | 0 | 39% | 4.92 |  |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | 0 | 47% | 1.21 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | 0 | 39% | 4.72 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 30% | 4.38 |  |  |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 15% | 1.23 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 39% | 1.81 |  |  |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | 0 | 0% | 0 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | 0 | 0% | 0 |  |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | 0 | 1% | 0.02 |  |  |  |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | 0 | 94% | 1.56 | main.hammer | frame.S +8 | melee -8 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | 0 | 10% | 0.19 | main.hammer |  |  |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | 0 | 60% | 1.25 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 4% | 0.04 | main.hammer |  |  |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 1% | 0.02 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| far>guard | 敵が射程外 | 盾を構える | 0 | 100% | 10.6 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 47% | 3.94 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 65% | 7.71 |  |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | 0 | 0% | 0 |  |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | 0 | 0% | 0 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | 0 | 1% | 0.01 |  |  |  |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | 0 | 1% | 0.02 | legs.booster |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 39% | 5.17 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | -1 | 39% | 4.8 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | -1 | 39% | 5.4 |  |  |  |
| wall>strafe | 自分が壁際 | 横に回り込む | -1 | 97% | 8.1 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -1 | 65% | 7.47 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | -1 | 19% | 1.57 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | -1 | 25% | 1.55 |  |  |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 64% | 3 |  |  | evasive -7 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | -1 | 19% | 0.96 |  |  |  |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -1 | 57% | 1.39 | main.hammer | frame.S +10 | melee -10<br>frame.M -5 |
| wall>lunge | 自分が壁際 | 踏み込み | -1 | 83% | 2.79 | main.hammer | frame.S +5 |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | -1 | 39% | 7.81 |  |  |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -2 | 39% | 4.89 |  |  |  |
| far>approach | 敵が射程外 | 接近する | -2 | 100% | 34.05 |  | frame.L +8<br>treads +8 | evasive -6 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -2 | 19% | 1.46 |  |  | evasive -8 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 39% | 4.81 |  |  |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -2 | 36% | 0.77 |  |  | melee -9<br>treads -7 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -2 | 65% | 1.94 |  |  | treads -7<br>frame.L -7 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -2 | 75% | 6.4 |  | evasive +12<br>guard +10 | treads -27<br>frame.L -27 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 74% | 4.03 |  | evasive +12<br>guard +7 | treads -22<br>frame.L -22 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -2 | 82% | 2.68 |  |  | evasive -5 |
| near>focus | 敵が近い（120以内） | 集中射撃 | -2 | 35% | 1.41 |  |  | melee -10 |
| wall>focus | 自分が壁際 | 集中射撃 | -2 | 96% | 3.82 |  |  |  |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -2 | 74% | 2.45 | main.hammer |  | melee -6 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -3 | 75% | 7.6 |  |  | evasive -7 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -3 | 76% | 7.6 |  |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -3 | 100% | 4.35 |  | frame.L +9<br>treads +9 | evasive -11 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -3 | 99% | 2.81 |  | frame.L +10<br>treads +10 | evasive -9 |
| always>hide | 常に | 障害物に隠れる | -3 | 75% | 0.79 |  | frame.M +8<br>guard +8 | melee -21<br>treads -20 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -3 | 25% | 1.5 | main.hammer |  | melee -9 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -3 | 98% | 4.29 | main.hammer | frame.S +11 | melee -10<br>frame.M -6 |
| eguard>guard | 敵がシールド中 | 盾を構える | -3 | 38% | 5.22 |  |  |  |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -4 | 75% | 7.41 |  |  | stage.open -6<br>evasive -6 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -4 | 100% | 24.82 |  | armor +9<br>frame.L +9 | evasive -14<br>frame.S -5 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -4 | 97% | 8.9 |  | armor +5<br>frame.L +5 | evasive -6 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -4 | 83% | 7.43 |  |  | evasive -7 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | -4 | 75% | 7.89 |  | stage.factory +6 | evasive -14 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -4 | 99% | 8.08 |  |  | evasive -5 |
| nolos>approach | 敵が障害物で見えない | 接近する | -5 | 65% | 19.82 |  | stage.open +6<br>melee +5 | stage.blocks -5 |
| always>keep | 常に | 射程ギリギリを保つ | -5 | 100% | 1.21 |  | frame.L +15<br>treads +15 | evasive -18<br>guard -5 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -5 | 95% | 1.06 |  | frame.L +12<br>treads +12 | evasive -13<br>frame.S -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 83% | 0.9 |  | frame.L +15<br>treads +15 | evasive -12<br>guard -6 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -5 | 91% | 1.02 |  | frame.L +13<br>treads +13 | evasive -14 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -5 | 70% | 0.73 |  | stage.open +6 | treads -13<br>frame.L -13 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -5 | 61% | 0.63 |  | stage.open +5 |  |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -5 | 68% | 0.71 |  | stage.open +6 | treads -13<br>frame.L -13 |
| emelee>guard | 敵が近接武器 | 盾を構える | -5 | 25% | 4.56 |  | frame.S +5<br>ranged +5 | melee -14<br>armor -10 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -6 | 75% | 7.47 |  |  | evasive -11<br>stage.open -6 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -6 | 19% | 0.19 |  | evasive +8<br>frame.S +6 | melee -19<br>treads -16 |
| far>hold | 敵が射程外 | その場に留まる | -7 | 100% | 5.44 |  | melee +12<br>frame.M +8 | frame.S -16<br>evasive -10 |
| near>hold | 敵が近い（120以内） | その場に留まる | -7 | 47% | 0.81 |  | evasive +10<br>ranged +8 | treads -27<br>frame.L -27 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -7 | 95% | 11.1 |  | frame.S +5 | evasive -11 |
| wall>guard | 自分が壁際 | 盾を構える | -7 | 96% | 11.12 |  | frame.S +10 | evasive -8<br>guard -6 |
| emelee>hold | 敵が近接武器 | その場に留まる | -8 | 25% | 0.25 |  | evasive +10<br>ranged +9 | treads -26<br>melee -26 |
| emelee>approach | 敵が近接武器 | 接近する | -8 | 25% | 0.25 |  | evasive +11<br>ranged +9 | melee -27<br>treads -26 |
| near>approach | 敵が近い（120以内） | 接近する | -8 | 47% | 0.64 |  | evasive +10<br>ranged +8 | treads -26<br>frame.L -26 |
| wall>approach | 自分が壁際 | 接近する | -8 | 97% | 19.33 |  |  | treads -8<br>melee -8 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -9 | 76% | 7.77 |  | stage.corridor +5 | evasive -10<br>treads -8 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -9 | 83% | 0.89 |  |  | evasive -10 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -10 | 91% | 10.86 |  | frame.S +7 | evasive -10 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -11 | 83% | 0.91 |  |  | evasive -13<br>stage.open -5 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -12 | 95% | 1.04 |  |  | treads -10<br>frame.L -10 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -12 | 76% | 7.41 |  |  | treads -13<br>frame.L -13 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -13 | 100% | 14.02 |  | frame.S +12 | treads -15<br>frame.L -15 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -14 | 95% | 1.07 |  | frame.M +6<br>guard +5 | treads -14<br>frame.L -14 |
| wall>hold | 自分が壁際 | その場に留まる | -16 | 97% | 1.2 |  | frame.M +7<br>guard +5 | treads -21<br>frame.L -21 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -16 | 99% | 3.49 |  | frame.S +11<br>frame.M +7 | treads -30<br>frame.L -30 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -17 | 99% | 4.37 |  | frame.S +12<br>ranged +5 | treads -23<br>frame.L -23 |
| always>guard | 常に | 盾を構える | -17 | 100% | 22.53 |  | frame.S +11<br>stage.corridor +5 | evasive -16<br>treads -9 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -18 | 91% | 1.02 |  | frame.M +10<br>guard +8 | treads -27<br>frame.L -27 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -19 | 100% | 5.41 |  | frame.M +7<br>frame.S +7 | treads -27<br>frame.L -27 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -20 | 91% | 1 |  | frame.M +7<br>guard +6 | treads -19<br>frame.L -19 |
| always>hold | 常に | その場に留まる | -22 | 100% | 1.22 |  | frame.M +12<br>guard +10 | treads -24<br>frame.L -24 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -22 | 100% | 6.58 |  | frame.M +6<br>frame.S +6 | treads -23<br>frame.L -23 |
| always>approach | 常に | 接近する | -24 | 100% | 1.14 |  | frame.M +8<br>guard +8 | treads -16<br>frame.L -16 |
