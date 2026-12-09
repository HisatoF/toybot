# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.58.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +37 | 99% | 4.53 | sub.shime | frame.M +11<br>guard +11 | frame.S -17<br>evasive -11 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +30 | 91% | 3.05 | sub.shime | guard +11<br>stage.corridor +9 | melee -14<br>frame.S -12 |
| always>finish | 常に | 締めの一発 | +28 | 100% | 6.74 | sub.shime | guard +11<br>frame.M +10 | evasive -13<br>treads -10 |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +21 | 99% | 4.69 | sub.shime | guard +8<br>frame.M +6 | treads -7<br>frame.L -7 |
| always>place | 常に | 設置物を置く | +21 | 100% | 4.46 | device.mine | evasive +14<br>melee +7 | stage.open -12<br>treads -8 |
| always>retreat | 常に | 距離をとる | +20 | 100% | 1.08 |  | stage.open +9<br>guard +8 | stage.factory -14<br>frame.S -12 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +20 | 98% | 4.23 | sub.shime | guard +10<br>frame.M +8 | treads -9<br>frame.L -9 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +17 | 99% | 3.77 | device.mine | evasive +9<br>stage.factory +6 | stage.desk -7<br>stage.open -5 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +16 | 95% | 2.98 | device.mine | evasive +8<br>frame.S +6 | stage.desk -7 |
| far>finish | 敵が射程外 | 締めの一発 | +15 | 79% | 3.23 | sub.shime | stage.open +10<br>guard +5 | melee -15<br>stage.factory -13 |
| wall>finish | 自分が壁際 | 締めの一発 | +15 | 97% | 4.27 | sub.shime | frame.M +5<br>guard +5 | evasive -11<br>frame.S -6 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +15 | 99% | 3.71 | sub.wire device.mine | guard +11<br>frame.M +7 | treads -15<br>frame.L -15 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +14 | 96% | 3.34 | sub.shime | guard +6 | melee -9<br>evasive -9 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +14 | 80% | 2.6 | device.mine | melee +10<br>evasive +9 | stage.corridor -11<br>stage.desk -7 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +13 | 97% | 3.11 | device.mine | evasive +8<br>frame.S +6 | stage.desk -8 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +13 | 97% | 3.4 | sub.net device.mine | stage.blocks +6<br>stage.corridor +6 | stage.town -8 |
| late>place | 試合の後半（12秒から） | 設置物を置く | +12 | 96% | 3.17 | device.mine | frame.S +10<br>evasive +5 | treads -8<br>stage.open -8 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +12 | 52% | 7.09 |  | evasive +24<br>stage.open +6 | melee -17 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +11 | 52% | 2.93 | sub.shime | frame.L +7<br>treads +7 | frame.S -8<br>melee -5 |
| wall>place | 自分が壁際 | 設置物を置く | +11 | 97% | 3.08 | device.mine | melee +7<br>frame.L +5 | frame.M -5 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +11 | 99% | 8.62 | legs.booster | armor +20<br>frame.L +17 | frame.S -12<br>stage.factory -8 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +10 | 81% | 3.18 | sub.shime | stage.factory +7<br>melee +5 | stage.open -5 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +10 | 76% | 3.59 | sub.shime | frame.L +5<br>stage.open +5 | stage.town -7<br>melee -6 |
| far>place | 敵が射程外 | 設置物を置く | +10 | 100% | 2.81 | device.mine | frame.S +11<br>evasive +10 | stage.desk -10<br>stage.open -8 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +10 | 53% | 2.18 | device.mine | melee +10<br>stage.corridor +10 | stage.open -11<br>frame.S -6 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +10 | 78% | 2.74 | device.mine | melee +8<br>evasive +5 | stage.desk -7 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +9 | 60% | 1.71 | sub.shime |  | treads -7<br>frame.L -7 |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +9 | 94% | 2.51 | device.mine | stage.factory +14<br>evasive +6 | armor -6<br>treads -5 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +9 | 52% | 4.59 | legs.booster | frame.L +15<br>treads +15 | stage.factory -8<br>frame.S -7 |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +8 | 91% | 3.87 | sub.shime |  | stage.factory -6 |
| always>dodge | 常に | 回避ダッシュ | +8 | 100% | 13.74 | legs.booster | armor +14<br>frame.L +13 | stage.factory -10<br>frame.S -8 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +7 | 96% | 1 |  |  |  |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +7 | 52% | 3.18 |  | frame.L +13<br>treads +13 | melee -7<br>frame.S -7 |
| emelee>place | 敵が近接武器 | 設置物を置く | +7 | 23% | 1.17 | device.mine | melee +21<br>armor +5 | ranged -7<br>frame.S -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +7 | 56% | 1.64 | device.mine | melee +21 | stage.open -6<br>ranged -6 |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +7 | 86% | 2.71 | device.mine | stage.blocks +8 | stage.open -8 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +7 | 81% | 9.05 |  | evasive +29<br>stage.desk +9 | melee -8 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +7 | 80% | 6.43 | legs.booster | frame.L +10<br>treads +10 | stage.town -10<br>stage.factory -7 |
| wall>retreat | 自分が壁際 | 距離をとる | +6 | 98% | 1.6 |  | evasive +6 | stage.town -5 |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 65% | 1.71 | device.mine | frame.S +5 | stage.desk -6 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +6 | 73% | 1.93 | device.mine | stage.factory +12<br>evasive +9 | stage.desk -8<br>stage.open -6 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +6 | 23% | 0.69 | device.mine | melee +10<br>frame.L +5 |  |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +6 | 97% | 5.86 | legs.booster | stage.open +10<br>armor +8 | frame.S -9<br>stage.factory -6 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +5 | 97% | 1.01 |  | stage.blocks +5 |  |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +5 | 52% | 7.6 |  | frame.L +6<br>treads +6 |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +5 | 96% | 4.08 |  | stage.open +7<br>frame.L +5 | stage.blocks -10 |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +5 | 98% | 3.14 | sub.net | guard +5<br>stage.town +5 | stage.factory -8<br>melee -6 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +5 | 57% | 2 | sub.shime | melee +12 | treads -5<br>frame.L -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 40% | 1.52 | device.mine | guard +6<br>stage.town +5 | treads -5<br>frame.L -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 40% | 1.49 | device.mine | stage.town +7<br>guard +6 | treads -5<br>frame.L -5 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +5 | 99% | 8.06 | legs.booster | melee +9<br>stage.open +8 | stage.town -5<br>stage.factory -5 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +5 | 97% | 8.96 | legs.booster | stage.desk +10<br>evasive +8 | stage.blocks -13<br>frame.S -10 |
| emelee>retreat | 敵が近接武器 | 距離をとる | +4 | 23% | 0.23 |  | melee +8 |  |
| far>retreat | 敵が射程外 | 距離をとる | +4 | 100% | 3.82 |  | evasive +5<br>frame.L +5 | melee -7<br>stage.blocks -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +4 | 71% | 2.4 |  | melee +12<br>frame.L +9 | frame.S -9<br>stage.town -5 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +4 | 81% | 8.31 |  | frame.L +10<br>treads +10 | frame.S -8 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +4 | 99% | 6.53 |  | frame.L +8<br>treads +8 | stage.town -6<br>frame.S -5 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +4 | 52% | 6.77 |  | frame.L +8<br>treads +8 | melee -5 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +4 | 99% | 7.37 |  | stage.factory +6<br>armor +5 | stage.corridor -6 |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | +4 | 98% | 7.98 |  | stage.factory +6<br>armor +5 | stage.town -10 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | +4 | 43% | 2.41 | main.hammer |  | evasive -10<br>stage.desk -5 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +4 | 100% | 6.81 |  | armor +18<br>frame.L +16 | stage.town -8<br>frame.S -8 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +4 | 76% | 3.62 |  | evasive +13<br>frame.L +8 | frame.S -10<br>stage.blocks -6 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +4 | 96% | 3.32 |  | frame.L +9<br>treads +9 | device -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +4 | 23% | 1.48 | sub.shime | melee +15 |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +4 | 30% | 0.7 | device.mine | melee +10 |  |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +4 | 97% | 8.31 | legs.booster | stage.corridor +9<br>armor +8 | stage.factory -9<br>stage.blocks -6 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +4 | 66% | 4.1 | legs.booster | armor +5 | stage.factory -6 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +4 | 81% | 5.32 | legs.booster | armor +7<br>melee +6 |  |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +4 | 98% | 5.56 | sub.net legs.booster | stage.open +13<br>melee +8 | stage.town -8<br>stage.factory -5 |
| always>strafe | 常に | 横に回り込む | +3 | 100% | 1.14 |  | frame.L +16<br>treads +16 | frame.S -10<br>stage.blocks -7 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | +3 | 34% | 4.78 |  | stage.desk +7 |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | +3 | 41% | 2.03 |  |  | stage.town -6 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +3 | 99% | 4.28 |  |  | stage.town -7 |
| always>sub | 常に | サブ武器を撃つ | +3 | 99% | 11.51 |  | stage.open +9<br>frame.L +8 | stage.town -7<br>frame.S -5 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | +3 | 96% | 6.61 |  | stage.open +7<br>melee +6 | stage.blocks -8<br>stage.town -7 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +3 | 43% | 2.31 | main.hammer |  | evasive -21 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +3 | 95% | 2.83 |  | evasive +6 | stage.corridor -5 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +3 | 99% | 4.67 |  | frame.L +11<br>treads +11 | stage.town -8<br>frame.S -6 |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +3 | 67% | 2.14 | sub.shime | stage.corridor +8 |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +3 | 16% | 0.56 | device.mine | evasive +14 |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +3 | 16% | 0.5 | device.mine | stage.factory +15 |  |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +3 | 95% | 6.45 | legs.booster | stage.open +7<br>evasive +5 | stage.factory -8<br>stage.blocks -5 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | +3 | 23% | 2.98 | legs.booster | armor +9<br>melee +9 |  |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | +2 | 8% | 0.15 |  | evasive +5 |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +2 | 41% | 5.39 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | +2 | 34% | 1.33 |  | melee +5 |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +2 | 69% | 2.76 | device.spring |  |  |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +2 | 83% | 1.3 |  |  |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +2 | 82% | 2.99 |  | evasive +6<br>frame.L +6 | stage.corridor -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +2 | 81% | 7.11 |  | evasive +7 | stage.corridor -6 |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | +2 | 8% | 0.13 |  | evasive +5 |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | +2 | 8% | 0.14 |  | evasive +7 |  |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | +2 | 44% | 6.72 |  | stage.desk +12<br>frame.L +6 | stage.town -6 |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | +2 | 7% | 0.11 |  | evasive +5 |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +2 | 76% | 3.44 |  | frame.L +8<br>stage.desk +8 | stage.corridor -6 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | +2 | 41% | 2.02 |  | stage.open +5 |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +2 | 67% | 1.83 | device.spring |  | treads -5<br>frame.L -5 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +2 | 23% | 1.7 |  | armor +8<br>melee +6 | stage.blocks -5 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +2 | 96% | 4.37 |  | stage.factory +10 |  |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +2 | 26% | 0.7 | sub.shime |  |  |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +2 | 16% | 0.67 | sub.shime | stage.factory +8 |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | +2 | 50% | 1.38 | sub.shime |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | +2 | 17% | 1.01 |  | evasive +9 |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +2 | 99% | 6.25 | sub.wire | evasive +7 | stage.town -5 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | +2 | 69% | 2.99 | device.spring |  |  |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +2 | 68% | 4.47 | legs.booster | armor +12<br>melee +11 | frame.S -7 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +2 | 17% | 1.02 | legs.booster | evasive +7<br>stage.blocks +5 |  |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +2 | 99% | 6.15 | sub.wire legs.booster | stage.corridor +5 |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +2 | 72% | 2.52 | device.spring legs.booster | melee +5 | evasive -5 |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | +1 | 15% | 0.16 |  | evasive +6 |  |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | +1 | 8% | 0.13 |  | evasive +6 |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | +1 | 15% | 0.16 |  | evasive +5 |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | +1 | 95% | 0.98 |  | evasive +6 |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 66% | 0.68 |  | evasive +5 | stage.blocks -5 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +1 | 82% | 3.75 |  | melee +8 | stage.blocks -5 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | +1 | 17% | 1 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +1 | 98% | 5.26 | sub.net | stage.open +8 | stage.corridor -5<br>frame.S -5 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 15% | 0.16 |  | evasive +5 |  |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | +1 | 8% | 0.11 |  | evasive +6 |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | +1 | 49% | 0.91 |  | evasive +6 |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 23% | 0.23 |  | evasive +6 | stage.blocks -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | +1 | 41% | 4.48 |  | evasive +5 |  |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | +1 | 34% | 1.26 |  | evasive +5 |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +1 | 69% | 2.61 | device.spring | evasive +7 |  |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | +1 | 99% | 4.13 |  | stage.open +11<br>frame.L +6 | stage.blocks -9<br>frame.S -8 |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | +1 | 15% | 0.17 |  | evasive +5 |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | +1 | 15% | 0.16 |  | evasive +5 |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | +1 | 14% | 0.86 |  |  |  |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | +1 | 15% | 0.16 |  | evasive +5 |  |
| always>focus | 常に | 集中射撃 | +1 | 100% | 5.91 |  | stage.open +6 |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +1 | 97% | 3.54 |  |  | melee -5 |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 66% | 1.9 |  | stage.desk +7 |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 56% | 1.42 |  |  | stage.corridor -5 |
| wall>focus | 自分が壁際 | 集中射撃 | +1 | 97% | 3.6 |  | frame.L +5<br>stage.open +5 |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +1 | 82% | 2.7 |  | stage.open +6 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | +1 | 17% | 0.6 |  |  |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +1 | 96% | 3.18 |  | stage.open +5 |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | +1 | 83% | 3.43 |  |  |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +1 | 37% | 0.64 | main.hammer | stage.factory +8 | stage.desk -7 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | +1 | 16% | 0.66 | main.hammer |  |  |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +1 | 56% | 2.27 |  | armor +7<br>frame.L +6 |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +1 | 41% | 1.88 |  |  |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | +1 | 31% | 0.77 |  | stage.open +6 |  |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +1 | 99% | 4.34 | sub.wire |  |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 15% | 0.69 |  | stage.factory +5 |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +1 | 70% | 2.05 | sub.shime device.spring |  |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | +1 | 11% | 0.2 | device.mine |  |  |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | +1 | 49% | 1.11 | device.mine |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +1 | 41% | 6.33 |  |  |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +1 | 84% | 7.76 | legs.booster | stage.corridor +5 | stage.blocks -6 |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 41% | 4.12 |  | evasive +5 | stage.town -5 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | 0 | 73% | 3.53 |  | evasive +14 | treads -5<br>frame.L -5 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 17% | 0.96 |  |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | 0 | 34% | 1.24 |  | evasive +8<br>stage.desk +5 | melee -8 |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 41% | 4.55 |  |  |  |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | 0 | 97% | 1.04 |  | stage.desk +9<br>frame.L +7 | stage.corridor -6<br>stage.blocks -5 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | 0 | 41% | 3.95 |  | evasive +5 |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 71% | 2.17 |  | evasive +5 |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 17% | 1 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | 0 | 98% | 4.78 | sub.net | stage.town +8<br>stage.open +5 | stage.corridor -7 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | 0 | 96% | 2.45 |  | frame.L +6<br>stage.desk +6 | stage.blocks -10<br>frame.S -6 |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | 0 | 96% | 1.05 |  | evasive +11<br>stage.factory +11 | stage.corridor -7<br>frame.S -7 |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 23% | 0.23 |  | evasive +7 | melee -7<br>stage.blocks -5 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | 0 | 71% | 1.96 |  | evasive +7 | stage.corridor -6 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 17% | 0.95 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | 0 | 34% | 1.28 |  | evasive +6 | treads -6<br>frame.L -6 |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 69% | 2.49 | device.spring |  |  |
| always>hide | 常に | 障害物に隠れる | 0 | 83% | 0.86 |  | evasive +10<br>stage.desk +7 | melee -10<br>frame.S -10 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 34% | 3.96 |  | evasive +6 | stage.town -5 |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | 0 | 29% | 1.15 |  | stage.desk +7<br>evasive +6 | stage.blocks -5<br>melee -5 |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 58% | 2.26 | device.spring |  |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | 0 | 95% | 2.74 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 23% | 1.14 |  |  |  |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | 0 | 52% | 2.64 |  | frame.L +7<br>treads +7 | evasive -5 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | 0 | 31% | 0.67 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | 0 | 99% | 3.38 | sub.wire |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 15% | 0.46 |  |  |  |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | 0 | 9% | 0.18 |  |  |  |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | 0 | 82% | 4.67 |  | stage.factory +5 | stage.blocks -8 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | 0 | 85% | 4.13 | main.hammer | stage.open +9 | melee -14<br>armor -6 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | 0 | 97% | 3.98 |  | stage.factory +12<br>armor +5 | stage.open -5 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | 0 | 65% | 2.02 |  | stage.desk +5 | stage.town -5 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | 0 | 41% | 1.76 |  |  |  |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | 0 | 97% | 3.74 |  | stage.desk +7<br>stage.factory +7 | stage.blocks -8 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | 0 | 81% | 3.11 |  | stage.factory +10<br>frame.L +8 | stage.corridor -7 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | 0 | 17% | 0.63 |  |  |  |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | 0 | 8% | 0.22 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 4% | 0.08 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 1% | 0.01 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 4% | 0.07 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | 0 | 5% | 0.08 | sub.shime |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 71% | 4.49 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 73% | 5.26 |  | evasive +9<br>stage.desk +6 |  |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | 0 | 15% | 1.43 |  |  |  |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | 0 | 8% | 0.46 |  |  |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | 0 | 100% | 6.26 | legs.booster | armor +8<br>frame.L +7 | stage.blocks -12<br>frame.S -8 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | 0 | 40% | 4.23 | legs.booster |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | -1 | 23% | 0.23 |  | evasive +8 | melee -8 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 41% | 3.98 |  |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | -1 | 99% | 6.04 | sub.wire | evasive +7 |  |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | -1 | 69% | 2.46 | device.spring |  |  |
| eguard>approach | 敵がシールド中 | 接近する | -1 | 41% | 3.62 |  | evasive +7 |  |
| emelee>approach | 敵が近接武器 | 接近する | -1 | 23% | 0.23 |  | evasive +8 | melee -8 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -1 | 17% | 0.94 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 73% | 3.25 |  | evasive +5<br>stage.corridor +5 | stage.town -5 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | -1 | 99% | 5.93 | sub.wire |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | -1 | 99% | 6.02 | sub.wire |  |  |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | -1 | 83% | 1.21 |  | evasive +6<br>stage.town +5 |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -1 | 41% | 3.88 |  | evasive +5 |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 41% | 3.88 |  | evasive +5 |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | -1 | 99% | 5.84 | sub.wire |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | -1 | 19% | 0.19 |  | evasive +8 | melee -9 |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -1 | 73% | 2.14 |  | evasive +12<br>stage.desk +10 | stage.blocks -8<br>frame.S -7 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 82% | 3.7 | sub.net |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | -1 | 83% | 4.8 | sub.wire |  |  |
| far>focus | 敵が射程外 | 集中射撃 | -1 | 100% | 3.75 |  | frame.L +6<br>treads +6 | frame.S -5 |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | -1 | 49% | 1.21 |  |  |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | -1 | 96% | 3.88 |  | evasive +7 | frame.S -5 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -1 | 73% | 5.27 |  | frame.L +13<br>treads +13 | frame.S -15<br>stage.town -5 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -1 | 0% | 0 | sub.wire |  | evasive -6 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -1 | 93% | 4.96 |  | armor +6<br>frame.L +5 | stage.town -6<br>frame.S -5 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | -1 | 8% | 0.08 | main.hammer |  |  |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -1 | 16% | 0.66 | main.hammer |  | stage.factory -7 |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | -1 | 69% | 3.02 | main.hammer |  | stage.desk -8 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | -1 | 73% | 2.1 |  | evasive +10 | stage.town -7<br>frame.S -5 |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | -1 | 83% | 3.73 |  |  | stage.blocks -6 |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | -1 | 49% | 1.18 |  |  |  |
| always>guard | 常に | 盾を構える | -1 | 100% | 18.99 |  | evasive +17<br>stage.desk +7 | melee -7<br>stage.town -6 |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 41% | 7.85 |  |  |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | -1 | 99% | 10.4 |  | evasive +9<br>stage.desk +6 | stage.blocks -7<br>frame.S -7 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -1 | 96% | 5.69 |  | evasive +5 | stage.town -7 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | -1 | 40% | 3.59 | legs.booster |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | -1 | 33% | 1.24 | legs.booster | stage.open +6 |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | -1 | 16% | 1.03 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | -1 | 12% | 0.48 | legs.booster |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -2 | 41% | 3.54 |  | evasive +5 |  |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -2 | 34% | 1.23 |  | evasive +8<br>stage.factory +5 | melee -8<br>stage.blocks -5 |
| wall>strafe | 自分が壁際 | 横に回り込む | -2 | 98% | 5.01 |  | stage.factory +7 | stage.town -6<br>frame.S -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -2 | 73% | 3.6 |  | evasive +8<br>stage.factory +5 | treads -6<br>frame.L -6 |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | -2 | 49% | 1.24 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -2 | 73% | 3.56 |  | evasive +8 | stage.blocks -5 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -2 | 52% | 5.59 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -2 | 98% | 4.47 | sub.net | stage.town +6 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | -2 | 81% | 6.84 |  | evasive +5 | stage.blocks -8 |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | -2 | 68% | 6.93 |  | stage.desk +5 | stage.corridor -6 |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -2 | 70% | 0.82 |  | evasive +7 | stage.blocks -6<br>treads -5 |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -2 | 98% | 7.06 |  | stage.open +6<br>armor +5 | stage.town -6<br>frame.S -5 |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -2 | 95% | 5.49 |  | stage.open +6 | stage.town -6 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net | stage.town +5 |  |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -2 | 51% | 0.73 | main.hammer | stage.factory +7 | stage.desk -5<br>evasive -5 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | -2 | 100% | 3.32 |  | stage.desk +8<br>melee +6 | stage.blocks -8 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | -2 | 97% | 3.7 | sub.net | evasive +8<br>stage.factory +7 | stage.corridor -8<br>stage.blocks -6 |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | -2 | 67% | 2.41 | device.spring |  | stage.blocks -5 |
| emelee>guard | 敵が近接武器 | 盾を構える | -2 | 23% | 2.83 |  |  | melee -6<br>stage.blocks -5 |
| far>guard | 敵が射程外 | 盾を構える | -2 | 100% | 8.36 |  | evasive +6 |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | -2 | 81% | 7.35 |  | evasive +9 | stage.town -5<br>frame.S -5 |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -2 | 35% | 1.54 |  |  |  |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -2 | 49% | 2.61 |  |  |  |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | -2 | 52% | 2.2 | legs.booster |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | -3 | 71% | 1.68 |  | evasive +8<br>stage.desk +7 | stage.corridor -5<br>melee -5 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | -3 | 98% | 4.36 | sub.net | stage.town +7 | stage.open -5 |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | -3 | 83% | 1.01 |  | evasive +6 | frame.S -5 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -3 | 66% | 0.71 |  | evasive +8<br>stage.factory +7 | stage.town -8<br>frame.S -7 |
| far>strafe | 敵が射程外 | 横に回り込む | -3 | 100% | 5.44 |  | stage.open +7<br>evasive +5 | stage.blocks -8<br>frame.S -6 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -3 | 69% | 2.96 |  | stage.desk +5 | stage.town -6 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -3 | 83% | 6.02 |  | evasive +9<br>stage.factory +6 | stage.town -10<br>melee -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -3 | 80% | 3.45 |  | evasive +6<br>stage.factory +6 | stage.corridor -7 |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -3 | 39% | 0.83 |  |  |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -3 | 73% | 2.24 |  |  | stage.town -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | -3 | 87% | 2.06 | main.hammer |  | treads -10<br>frame.L -10 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -3 | 53% | 2.16 | main.hammer | frame.S +6<br>stage.open +6 | melee -11<br>treads -7 |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -3 | 33% | 1.09 | main.hammer | stage.open +5 | stage.desk -7 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -3 | 97% | 10.6 |  | evasive +8<br>stage.desk +8 | stage.town -6<br>treads -5 |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | -3 | 84% | 10.61 |  |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | -3 | 73% | 3.19 | legs.booster | stage.corridor +5 | stage.blocks -6<br>frame.S -5 |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | -4 | 83% | 0.98 |  | evasive +8 | treads -7<br>frame.L -7 |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -4 | 49% | 0.68 |  |  | treads -5<br>frame.L -5 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -4 | 98% | 4.29 | sub.net | stage.town +5 |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -4 | 99% | 5.97 | sub.wire | stage.factory +7 | stage.open -5 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -4 | 69% | 2.41 | device.spring |  |  |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | -4 | 49% | 1.14 |  |  |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -4 | 95% | 1 |  | stage.desk +9<br>evasive +8 | stage.corridor -5<br>frame.S -5 |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -4 | 83% | 1.03 |  | evasive +7 |  |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | -4 | 49% | 0.81 |  |  | treads -6<br>frame.L -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -4 | 98% | 3.57 | main.hammer | frame.S +8<br>stage.factory +6 | evasive -14<br>melee -13 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 23% | 1.35 | main.hammer |  | melee -13<br>armor -11 |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | -4 | 98% | 5.69 | sub.net | stage.town +8 |  |
| late>guard | 試合の後半（12秒から） | 盾を構える | -4 | 96% | 11.71 |  | evasive +10<br>stage.factory +7 | frame.S -8<br>stage.blocks -5 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -5 | 52% | 5.47 |  | stage.desk +5 | treads -7<br>frame.L -7 |
| nolos>approach | 敵が障害物で見えない | 接近する | -5 | 73% | 4.7 |  | evasive +9<br>stage.open +5 | frame.S -5 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -5 | 82% | 2.63 |  | stage.factory +5 | frame.S -6 |
| far>hide | 敵が射程外 | 障害物に隠れる | -5 | 83% | 4.09 |  | evasive +10<br>stage.desk +9 | stage.blocks -11<br>frame.S -10 |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -5 | 59% | 1.76 |  | evasive +9<br>frame.M +5 | frame.S -8<br>stage.town -5 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -5 | 54% | 2.49 |  | stage.factory +8<br>melee +7 | stage.town -6<br>frame.S -6 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -5 | 67% | 2.19 | device.spring | evasive +7<br>device +6 | treads -5<br>frame.L -5 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -5 | 95% | 7.8 |  | stage.desk +7<br>evasive +6 | frame.S -6 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -5 | 66% | 5.47 |  | evasive +5 | frame.S -7 |
| wall>guard | 自分が壁際 | 盾を構える | -5 | 98% | 9.89 |  | evasive +9<br>frame.M +5 | treads -8<br>frame.L -8 |
| far>approach | 敵が射程外 | 接近する | -6 | 100% | 5.79 |  | melee +6<br>stage.factory +6 | frame.S -6<br>stage.open -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -6 | 81% | 6.26 |  | stage.desk +5 | frame.S -5 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -6 | 79% | 0.8 |  | stage.desk +6<br>stage.open +6 | stage.blocks -7<br>frame.S -7 |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | -6 | 80% | 0.83 |  | evasive +13<br>stage.factory +9 | stage.blocks -10<br>frame.S -7 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -6 | 60% | 2.84 |  | stage.factory +6 | stage.blocks -7 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -6 | 23% | 2.28 |  | melee +11<br>evasive +5 | frame.S -9 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -6 | 78% | 5.47 |  | stage.open +6<br>armor +5 | frame.S -6 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -6 | 51% | 4.59 |  | evasive +7<br>frame.M +6 | frame.S -13<br>stage.town -5 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -6 | 23% | 0.74 |  | melee +9<br>evasive +6 | frame.S -8 |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -6 | 91% | 6.64 |  | evasive +6<br>stage.open +5 | frame.S -6<br>stage.blocks -5 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -6 | 88% | 3.76 | main.hammer | frame.S +12<br>stage.blocks +11 | evasive -10<br>armor -8 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -6 | 58% | 2.62 | main.hammer | frame.S +8<br>evasive +6 | treads -13<br>frame.L -13 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -6 | 98% | 3.95 | main.hammer sub.net | stage.open +7<br>frame.S +6 | stage.factory -8<br>stage.corridor -7 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | -6 | 71% | 1.93 | main.hammer device.spring | evasive +9<br>frame.M +5 | treads -14<br>frame.L -14 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -6 | 96% | 4.32 | main.hammer | frame.S +8 | evasive -18<br>armor -10 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -7 | 81% | 6.37 |  | stage.factory +7<br>stage.desk +6 | treads -5<br>stage.corridor -5 |
| near>approach | 敵が近い（120以内） | 接近する | -7 | 71% | 1.31 |  | evasive +10<br>frame.M +6 | frame.S -11<br>stage.town -5 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | -7 | 82% | 2.71 |  | frame.M +7<br>evasive +6 | frame.S -14<br>stage.corridor -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -7 | 52% | 5.44 |  |  |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -7 | 98% | 3.13 |  | stage.factory +7<br>frame.M +6 | frame.S -9 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -7 | 99% | 3.96 |  | stage.factory +7<br>melee +6 | frame.S -6<br>stage.blocks -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -7 | 96% | 2.29 |  | melee +6<br>stage.factory +6 | frame.S -6 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -7 | 54% | 0.56 |  | evasive +7<br>stage.factory +7 | stage.blocks -9<br>stage.town -7 |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -7 | 50% | 1.84 |  | evasive +7<br>stage.factory +5 | stage.town -5<br>frame.S -5 |
| wall>lunge | 自分が壁際 | 踏み込み | -7 | 93% | 3.85 | main.hammer | frame.S +6<br>stage.blocks +5 | armor -11<br>evasive -10 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -7 | 99% | 4.69 | main.hammer sub.wire | armor +7<br>stage.open +7 | evasive -11<br>stage.corridor -6 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | -8 | 82% | 2.59 |  |  | frame.S -8 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | -8 | 99% | 4.67 |  | stage.factory +8<br>frame.M +5 | stage.blocks -8<br>treads -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -8 | 95% | 0.99 |  | stage.desk +7<br>stage.factory +7 | frame.S -8<br>stage.open -5 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -8 | 66% | 0.71 |  | frame.M +6<br>stage.desk +6 | frame.S -9<br>stage.blocks -5 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -8 | 81% | 0.84 |  | stage.factory +8<br>stage.open +8 | stage.blocks -9<br>frame.S -9 |
| far>lunge | 敵が射程外 | 踏み込み | -8 | 100% | 7.21 | main.hammer | frame.S +12<br>stage.corridor +5 | evasive -16<br>armor -15 |
| far>hold | 敵が射程外 | その場に留まる | -9 | 100% | 2.2 |  | stage.factory +10<br>evasive +7 | frame.S -10<br>stage.blocks -6 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | -9 | 96% | 2.93 |  | stage.factory +9<br>frame.M +7 | stage.blocks -8<br>frame.S -8 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -9 | 97% | 1.04 |  | stage.desk +7<br>stage.factory +7 | frame.S -8<br>stage.open -6 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -9 | 100% | 2.92 |  | melee +6<br>armor +5 | frame.S -12 |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -9 | 96% | 1.06 |  | stage.factory +9<br>stage.desk +7 | frame.S -8<br>stage.open -7 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -9 | 4% | 0.1 |  | evasive +8<br>stage.factory +8 | stage.blocks -6<br>frame.S -5 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -9 | 16% | 1.03 |  | stage.factory +11<br>evasive +6 | stage.blocks -6<br>frame.S -6 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -9 | 4% | 0.26 |  | evasive +7<br>stage.factory +7 | stage.blocks -6<br>frame.S -5 |
| always>lunge | 常に | 踏み込み | -9 | 100% | 7.25 | main.hammer | frame.S +11 | evasive -15<br>armor -15 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -9 | 69% | 2.47 | main.hammer | frame.S +8 | treads -14<br>frame.L -14 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -10 | 95% | 1 |  | stage.factory +9<br>frame.M +7 | frame.S -9<br>stage.open -8 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -10 | 66% | 0.7 |  | stage.factory +12<br>frame.M +7 | frame.S -9<br>stage.open -8 |
| late>hold | 試合の後半（12秒から） | その場に留まる | -10 | 96% | 1.04 |  | stage.factory +9<br>frame.M +7 | frame.S -11<br>stage.open -6 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -10 | 81% | 5.94 |  | frame.M +7<br>stage.factory +7 | frame.S -11<br>stage.blocks -6 |
| always>keep | 常に | 射程ギリギリを保つ | -10 | 100% | 1.16 |  | stage.factory +8<br>frame.M +5 | frame.S -10<br>stage.blocks -7 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -10 | 0% | 0 |  | evasive +8<br>stage.factory +8 | frame.S -6<br>stage.blocks -5 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -10 | 0% | 0 |  | evasive +8<br>stage.factory +8 | frame.S -6<br>stage.blocks -5 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -10 | 4% | 0.08 |  | evasive +8<br>stage.factory +8 | frame.S -6<br>stage.blocks -5 |
| always>hold | 常に | その場に留まる | -11 | 100% | 1.14 |  | evasive +9<br>stage.factory +9 | frame.S -12<br>stage.blocks -6 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | -11 | 97% | 1.04 |  | stage.factory +12<br>evasive +6 | frame.S -9<br>stage.blocks -8 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | -11 | 97% | 1.03 |  | frame.M +6<br>evasive +5 | frame.S -15 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -11 | 95% | 0.98 |  | stage.factory +10<br>frame.M +6 | frame.S -12<br>stage.open -5 |
| wall>approach | 自分が壁際 | 接近する | -11 | 98% | 5.06 |  | frame.M +7<br>evasive +6 | frame.S -12<br>stage.blocks -7 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -11 | 96% | 2.85 |  | stage.factory +8<br>frame.M +7 | frame.S -10<br>stage.blocks -6 |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | -11 | 99% | 6.06 | main.hammer | frame.S +12 | evasive -15<br>armor -12 |
| wall>hold | 自分が壁際 | その場に留まる | -12 | 98% | 1.11 |  | stage.factory +12<br>frame.M +7 | frame.S -11<br>stage.blocks -8 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | -12 | 99% | 4.78 |  | stage.factory +12<br>frame.M +7 | frame.S -16<br>stage.town -7 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -13 | 66% | 0.7 |  | frame.M +8<br>evasive +7 | frame.S -16 |
| always>approach | 常に | 接近する | -14 | 100% | 1.13 |  | evasive +9<br>frame.M +9 | frame.S -18<br>stage.blocks -6 |
| late>approach | 試合の後半（12秒から） | 接近する | -14 | 96% | 1.04 |  | stage.factory +12<br>evasive +8 | frame.S -17<br>stage.blocks -9 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -14 | 98% | 5.38 | main.hammer | frame.S +8<br>stage.open +8 | evasive -12<br>stage.desk -8 |
