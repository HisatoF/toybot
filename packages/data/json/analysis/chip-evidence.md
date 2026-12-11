# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.64.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +23 | 99% | 3.99 | sub.shime |  |  |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +22 | 80% | 2.14 | sub.shime |  |  |
| always>place | 常に | 設置物を置く | +20 | 100% | 4.52 | device.mine |  | treads -8<br>frame.L -8 |
| always>retreat | 常に | 距離をとる | +19 | 100% | 1.05 |  | frame.S +14<br>ranged +6 | evasive -9<br>frame.M -7 |
| always>finish | 常に | 締めの一発 | +18 | 100% | 7.21 | sub.shime |  |  |
| always>approach | 常に | 接近する | +15 | 100% | 1.09 |  | guard +10<br>frame.S +8 | treads -23<br>frame.L -23 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +15 | 98% | 3.54 | device.mine | armor +6 | guard -6 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +14 | 100% | 6.94 |  | armor +9<br>frame.L +9 | stage.open -14<br>guard -6 |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +14 | 99% | 5 | sub.shime |  |  |
| late>place | 試合の後半（12秒から） | 設置物を置く | +14 | 98% | 3.51 | device.mine | stage.blocks +9 | treads -10<br>frame.L -10 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +14 | 57% | 7.06 |  | evasive +14<br>stage.blocks +6 | stage.open -6 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +13 | 98% | 3.18 | device.mine |  |  |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +13 | 88% | 2.86 | device.mine |  | stage.corridor -7<br>evasive -6 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +13 | 99% | 3.42 | sub.wire device.mine |  |  |
| always>hold | 常に | その場に留まる | +12 | 100% | 1.12 |  | frame.S +23<br>stage.desk +7 | treads -12<br>frame.L -12 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +11 | 99% | 4.06 | sub.shime |  |  |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +11 | 92% | 3.77 | sub.shime |  |  |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +11 | 55% | 3.04 | sub.shime |  |  |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +11 | 81% | 2.84 | device.mine | evasive +6 | stage.corridor -9<br>treads -6 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +11 | 88% | 2.42 | device.mine |  |  |
| wall>finish | 自分が壁際 | 締めの一発 | +10 | 96% | 4.16 | sub.shime |  |  |
| wall>place | 自分が壁際 | 設置物を置く | +10 | 96% | 3.08 | device.mine |  | treads -10<br>frame.L -10 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +10 | 96% | 3.11 | sub.net device.mine | melee +5 |  |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +10 | 89% | 2.88 | device.mine | stage.open +7 | armor -6<br>treads -5 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +10 | 57% | 4.71 | legs.booster | frame.L +11<br>treads +11 | frame.S -10<br>stage.open -5 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +9 | 98% | 1.01 |  | stage.town +12<br>guard +5 | armor -6<br>treads -5 |
| always>sub | 常に | サブ武器を撃つ | +9 | 100% | 11.42 |  | stage.corridor +9<br>armor +6 | stage.town -6 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +9 | 76% | 3.74 | sub.shime |  |  |
| far>place | 敵が射程外 | 設置物を置く | +9 | 100% | 2.75 | device.mine |  | evasive -9 |
| near>place | 敵が近い（120以内） | 設置物を置く | +9 | 66% | 1.88 | device.mine | melee +6 |  |
| always>guard | 常に | 盾を構える | +9 | 100% | 18.29 |  | evasive +7<br>guard +5 | armor -6 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +8 | 89% | 3.62 |  |  | stage.corridor -9 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +8 | 57% | 3.26 |  | frame.L +10<br>treads +10 | frame.S -6<br>stage.blocks -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +8 | 81% | 3.64 |  | stage.corridor +6<br>frame.L +5 | stage.blocks -5 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +8 | 99% | 4.21 |  | armor +7<br>frame.L +7 | stage.open -6<br>frame.M -5 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +8 | 97% | 4.62 |  | armor +6<br>frame.L +6 | stage.open -9<br>evasive -7 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +8 | 42% | 1.23 | sub.shime |  |  |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +8 | 85% | 8.46 |  | evasive +12<br>frame.S +5 |  |
| always>dodge | 常に | 回避ダッシュ | +8 | 100% | 13.48 | legs.booster | frame.L +5<br>treads +5 | stage.corridor -6<br>frame.S -5 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +8 | 84% | 6.16 | legs.booster | evasive +11 | treads -7<br>frame.L -7 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +8 | 100% | 7.39 | legs.booster |  | frame.S -7<br>stage.corridor -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +8 | 92% | 4.07 | legs.booster |  | frame.S -10<br>stage.blocks -5 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +7 | 72% | 1.98 | device.mine |  | stage.open -7<br>stage.corridor -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +7 | 57% | 2.43 | device.mine |  | treads -5<br>frame.L -5 |
| late>approach | 試合の後半（12秒から） | 接近する | +6 | 98% | 1.04 |  | guard +7<br>frame.S +6 | treads -14<br>frame.L -14 |
| far>retreat | 敵が射程外 | 距離をとる | +6 | 100% | 3.19 |  | frame.S +7<br>stage.corridor +5 | stage.desk -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +6 | 99% | 3.83 | main.hammer sub.net | frame.L +8<br>treads +8 | frame.S -13<br>melee -12 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +6 | 99% | 3.78 | sub.wire |  |  |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +6 | 96% | 3.1 | sub.shime |  |  |
| far>finish | 敵が射程外 | 締めの一発 | +6 | 78% | 3.74 | sub.shime |  |  |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 59% | 1.52 | device.mine |  | treads -6<br>stage.open -6 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +6 | 95% | 8.85 | legs.booster | stage.blocks +5 | frame.S -7<br>stage.corridor -6 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | +5 | 98% | 1.01 |  | guard +6<br>frame.M +5 | treads -14<br>frame.L -14 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +5 | 98% | 0.99 |  | stage.desk +7 |  |
| wall>retreat | 自分が壁際 | 距離をとる | +5 | 95% | 1.63 |  | stage.desk +5 |  |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +5 | 98% | 3.83 |  | armor +9<br>stage.desk +9 | stage.corridor -5 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +5 | 97% | 3.4 | sub.net |  | stage.blocks -5 |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +5 | 97% | 4.51 | sub.shime |  |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +5 | 95% | 2.47 | device.mine |  |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 42% | 1.61 | device.mine | guard +6 | evasive -12<br>treads -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 42% | 1.69 | device.mine | guard +5 | treads -5<br>frame.L -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +5 | 43% | 4.44 | legs.booster |  | stage.corridor -7<br>treads -5 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +5 | 99% | 4.81 | sub.wire legs.booster |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +4 | 99% | 5.15 | sub.wire |  |  |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | +4 | 99% | 4.2 |  |  | stage.open -6 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +4 | 60% | 1.83 | sub.shime |  |  |
| emelee>place | 敵が近接武器 | 設置物を置く | +4 | 23% | 1.09 | device.mine | melee +8<br>armor +6 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +4 | 25% | 0.73 | device.mine |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +4 | 15% | 0.56 | device.mine | stage.factory +6 |  |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +4 | 97% | 7.49 | legs.booster |  |  |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +4 | 60% | 3.56 | legs.booster |  |  |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +4 | 93% | 5.69 | legs.booster |  | stage.corridor -7<br>stage.factory -6 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +4 | 71% | 2.76 | legs.booster |  | stage.corridor -9 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | +3 | 90% | 2.08 |  | stage.desk +5 | stage.blocks -5 |
| late>hold | 試合の後半（12秒から） | その場に留まる | +3 | 98% | 1.06 |  | stage.town +9<br>evasive +6 | stage.open -6<br>armor -6 |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | +3 | 89% | 1.4 |  | frame.S +7 | treads -8<br>frame.L -8 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 75% | 2.51 | device.spring | stage.desk +6 |  |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +3 | 99% | 5.88 |  | stage.open +6 |  |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | +3 | 99% | 8.29 |  | stage.corridor +8 | stage.town -10 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | +3 | 66% | 1.37 | main.hammer | guard +5 | evasive -9<br>frame.S -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +3 | 95% | 3.66 |  | armor +6<br>stage.desk +6 | stage.open -8<br>stage.corridor -6 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +3 | 23% | 1.15 | sub.shime | melee +5 |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +3 | 61% | 2.03 | sub.shime |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +3 | 99% | 5.13 | sub.wire |  |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +3 | 99% | 8.45 |  | evasive +9<br>stage.desk +7 | stage.blocks -7<br>stage.open -5 |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +3 | 43% | 3.88 | legs.booster |  | stage.corridor -5 |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +3 | 80% | 4.25 | legs.booster |  | stage.corridor -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +3 | 74% | 2.37 | device.spring legs.booster | stage.blocks +6<br>armor +5 |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +3 | 88% | 7.2 | legs.booster |  | stage.corridor -6<br>evasive -6 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | +2 | 90% | 2.81 |  | stage.blocks +5<br>stage.town +5 | stage.open -12<br>evasive -6 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | +2 | 90% | 3.03 |  |  | stage.open -7<br>stage.corridor -5 |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | +2 | 15% | 0.16 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +2 | 99% | 4.93 | sub.wire |  |  |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | +2 | 91% | 2.52 | main.hammer | guard +7 | evasive -14<br>armor -8 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +2 | 68% | 1.79 | main.hammer device.spring | melee +6<br>stage.open +6 | stage.town -5<br>stage.corridor -5 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +2 | 58% | 1.68 |  | stage.town +7 | stage.open -5<br>stage.corridor -5 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +2 | 100% | 3.37 |  | stage.desk +10<br>frame.S +7 | stage.corridor -7<br>stage.open -5 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +2 | 65% | 2.09 |  | armor +6<br>stage.corridor +5 | stage.blocks -5 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 17% | 0.73 |  | evasive +11 |  |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +2 | 89% | 2.51 |  | stage.desk +8<br>frame.L +6 | stage.open -5 |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | +2 | 89% | 3.79 |  | stage.desk +5 | stage.corridor -7 |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +2 | 72% | 1.87 | sub.shime device.spring |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +2 | 17% | 0.64 | device.mine | evasive +8 |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +2 | 26% | 0.54 | device.mine |  |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | +2 | 89% | 8.55 |  |  | stage.corridor -6 |
| late>guard | 試合の後半（12秒から） | 盾を構える | +2 | 98% | 11.8 |  | guard +7<br>evasive +6 | treads -8<br>frame.L -8 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +2 | 94% | 5.33 | legs.booster |  |  |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +2 | 95% | 6.69 | legs.booster | frame.L +6<br>treads +6 | stage.corridor -10<br>stage.open -5 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +2 | 98% | 4.56 | sub.net legs.booster |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | +1 | 33% | 1.02 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | +1 | 97% | 4 | sub.net |  | stage.blocks -8 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | +1 | 75% | 2.43 | device.spring |  |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | +1 | 15% | 0.16 |  |  |  |
| emelee>approach | 敵が近接武器 | 接近する | +1 | 23% | 0.23 |  |  |  |
| near>approach | 敵が近い（120以内） | 接近する | +1 | 81% | 1.46 |  | stage.corridor +7 | treads -5<br>frame.L -5 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | +1 | 42% | 4.27 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 58% | 0.59 |  | stage.desk +5 | evasive -6 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +1 | 90% | 4.03 |  | stage.town +6 | evasive -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 57% | 6.79 |  | frame.L +7<br>treads +7 |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +1 | 42% | 4.88 |  |  | evasive -6 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 99% | 4.76 | sub.wire |  |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +1 | 90% | 2.94 |  | frame.L +5<br>treads +5 | evasive -6 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 15% | 0.15 |  |  |  |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +1 | 89% | 1.27 |  | stage.town +6 | stage.corridor -5 |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | +1 | 14% | 0.17 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +1 | 99% | 4.83 | sub.wire |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | +1 | 81% | 1.91 |  |  |  |
| always>hide | 常に | 障害物に隠れる | +1 | 83% | 0.86 |  | stage.desk +9<br>frame.S +8 | treads -13<br>frame.L -13 |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 83% | 3.96 | sub.wire |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +1 | 98% | 3.53 |  | stage.desk +5 |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 58% | 1.75 |  | stage.desk +6 | stage.open -9 |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +1 | 99% | 3.11 | sub.wire |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +1 | 75% | 1.76 | device.spring |  | stage.corridor -6 |
| far>sub | 敵が射程外 | サブ武器を撃つ | +1 | 73% | 5.38 |  | stage.corridor +7 | melee -5 |
| eguard>lunge | 敵がシールド中 | 踏み込み | +1 | 43% | 1.99 | main.hammer | melee +11<br>device +5 | evasive -17 |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | +1 | 50% | 1.73 | main.hammer |  |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +1 | 23% | 1.35 |  |  |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +1 | 42% | 2.29 |  |  |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 14% | 0.67 |  |  |  |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +1 | 22% | 0.54 | sub.shime |  |  |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +1 | 16% | 0.78 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | +1 | 2% | 0.03 | sub.shime |  |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | +1 | 44% | 1.51 | sub.shime |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +1 | 42% | 5.34 |  |  |  |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | +1 | 13% | 0.74 |  |  |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | +1 | 100% | 5.89 | legs.booster | frame.S +5 | stage.corridor -6 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +1 | 17% | 1.19 | legs.booster |  |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +1 | 14% | 1.2 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | +1 | 14% | 0.72 | legs.booster |  |  |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | 0 | 98% | 1.01 |  |  | stage.blocks -7<br>evasive -5 |
| emelee>hold | 敵が近接武器 | その場に留まる | 0 | 23% | 0.23 |  |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | 0 | 81% | 1.78 |  | stage.corridor +8<br>stage.desk +5 | stage.blocks -7<br>stage.open -5 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | 0 | 72% | 3.06 |  | evasive +9 | treads -9<br>frame.L -9 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | 0 | 85% | 6.58 |  |  | stage.blocks -5 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | 0 | 42% | 4.41 |  |  |  |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | 0 | 14% | 0.18 |  |  |  |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | 0 | 33% | 1.04 |  |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | 0 | 99% | 4.82 | sub.wire |  |  |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | 0 | 99% | 4.99 |  | guard +6<br>frame.M +5 | frame.S -7<br>armor -5 |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | 0 | 14% | 0.17 |  |  | stage.blocks -5 |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 95% | 0.95 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 23% | 0.23 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | 0 | 33% | 0.97 |  |  |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | 0 | 45% | 0.8 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 23% | 0.23 |  |  |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 72% | 3.05 |  | stage.desk +8 | stage.corridor -5 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 17% | 1.04 |  | stage.town +5 |  |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | 0 | 33% | 1.05 |  |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | 0 | 75% | 2.47 | device.spring |  | treads -5<br>stage.corridor -5 |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | 0 | 14% | 0.17 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 17% | 1.03 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | 0 | 33% | 1.03 |  |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 15% | 0.15 |  |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 19% | 0.19 |  |  |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | 0 | 36% | 4.1 |  |  |  |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | 0 | 15% | 0.16 |  |  |  |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | 0 | 11% | 0.16 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 23% | 1.03 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 65% | 1.55 |  | stage.desk +5 |  |
| wall>focus | 自分が壁際 | 集中射撃 | 0 | 95% | 3.54 |  | stage.corridor +5 | stage.open -8 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | 0 | 28% | 0.46 |  |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 14% | 0.52 |  |  |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | 0 | 89% | 3.66 |  |  |  |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | 0 | 13% | 0.22 |  |  |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | 0 | 45% | 1.23 |  |  |  |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | 0 | 98% | 6.7 |  | frame.S +5 | evasive -7 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | 0 | 96% | 6.5 |  | stage.corridor +8<br>frame.S +7 | stage.blocks -7<br>treads -5 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 3% | 0.03 | main.hammer |  |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | 0 | 95% | 2.47 |  |  | stage.corridor -6 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | 0 | 42% | 2.15 |  |  |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | 0 | 28% | 0.52 |  |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 75% | 2.34 | device.spring |  | treads -7<br>frame.L -7 |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | 0 | 12% | 0.34 |  |  |  |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | 0 | 45% | 1.06 |  |  | stage.corridor -7 |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 3% | 0.06 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 1% | 0.01 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 3% | 0.06 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | 0 | 15% | 0.31 | device.mine |  | treads -6<br>frame.L -6 |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | 0 | 45% | 1.12 | device.mine |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 81% | 4.63 |  |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | 0 | 17% | 1.07 |  |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | 0 | 97% | 4.47 | sub.net |  | stage.blocks -5 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | 0 | 15% | 1.57 |  |  |  |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | 0 | 23% | 2.49 | legs.booster |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | 0 | 32% | 0.82 | legs.booster |  |  |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | 0 | 45% | 1.8 | legs.booster |  |  |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -1 | 58% | 0.61 |  |  | stage.open -9 |
| wall>hold | 自分が壁際 | その場に留まる | -1 | 95% | 1.14 |  | frame.S +7 | stage.open -7<br>treads -6 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | -1 | 17% | 1.01 |  |  | evasive -6 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -1 | 58% | 0.61 |  |  | treads -9<br>frame.L -9 |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -1 | 97% | 4.01 | sub.net |  | stage.blocks -5 |
| eguard>retreat | 敵がシールド中 | 距離をとる | -1 | 42% | 4.69 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 72% | 3 |  |  | evasive -7 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | -1 | 17% | 1.09 |  |  |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | -1 | 85% | 7.55 |  | stage.open +6 | evasive -6 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | -1 | 99% | 5.76 |  |  | evasive -6 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -1 | 81% | 1.95 |  | frame.L +6<br>treads +6 | frame.S -5 |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | -1 | 57% | 5.97 |  | stage.town +5 |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | -1 | 15% | 0.16 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 23% | 0.23 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 42% | 4.19 |  |  |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | -1 | 14% | 0.19 |  |  |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -1 | 70% | 1.53 |  |  | frame.S -5 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | -1 | 48% | 5.56 |  | stage.desk +6 |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | -1 | 14% | 0.94 |  |  |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | -1 | 29% | 0.89 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -1 | 63% | 2.1 | device.spring |  |  |
| always>focus | 常に | 集中射撃 | -1 | 100% | 6.43 |  | stage.desk +9 | evasive -5 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -1 | 95% | 2.62 |  | stage.town +6 |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | -1 | 42% | 2.19 |  |  |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 72% | 2.25 |  |  |  |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | -1 | 57% | 2.71 |  | frame.L +5<br>treads +5 | stage.open -6 |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | -1 | 17% | 0.7 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | -1 | 81% | 3.45 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -1 | 42% | 2.19 |  |  |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | -1 | 97% | 2.89 | sub.net |  | stage.blocks -8 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | -1 | 99% | 3.83 |  |  |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | -1 | 97% | 4.27 |  |  | frame.S -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -1 | 91% | 5.55 |  | frame.S +8<br>stage.desk +5 | stage.open -5 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -1 | 0% | 0 | sub.wire |  |  |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -1 | 80% | 3.32 | main.hammer | stage.town +7 | evasive -17<br>stage.factory -7 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | -1 | 16% | 0.7 | main.hammer |  | evasive -6 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 43% | 2.17 | main.hammer |  | evasive -15 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -1 | 50% | 0.73 | main.hammer | stage.blocks +5 |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | -1 | 72% | 2.06 |  |  |  |
| emelee>guard | 敵が近接武器 | 盾を構える | -1 | 23% | 2.54 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | -1 | 72% | 5.63 |  | stage.desk +5 |  |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -1 | 33% | 1.27 |  |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -2 | 42% | 4.07 |  |  |  |
| far>hold | 敵が射程外 | その場に留まる | -2 | 100% | 2.52 |  | frame.S +5 |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 57% | 5.93 |  |  |  |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | -2 | 89% | 1.26 |  |  | treads -5<br>stage.corridor -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -2 | 95% | 0.96 |  |  | treads -7<br>frame.L -7 |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 42% | 3.87 |  |  |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 72% | 4.19 |  | stage.desk +5 | stage.corridor -6 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -2 | 57% | 6.16 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -2 | 17% | 1.05 |  |  | evasive -7 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -2 | 85% | 6.46 |  |  | stage.open -5<br>evasive -5 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -2 | 75% | 2.37 | device.spring |  | stage.open -5 |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -2 | 90% | 2.34 |  |  | stage.open -7 |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | -2 | 45% | 1.15 |  |  | stage.corridor -9 |
| near>retreat | 敵が近い（120以内） | 距離をとる | -2 | 81% | 2.02 |  | stage.corridor +7 | stage.open -5 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -2 | 97% | 4.17 | sub.net |  | stage.blocks -6 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | -2 | 42% | 4.04 |  |  |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | -2 | 42% | 4.34 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -2 | 97% | 3.93 | sub.net |  |  |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | -2 | 45% | 1.11 |  |  | stage.corridor -8 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -2 | 42% | 4.1 |  |  |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -2 | 85% | 6.59 |  | stage.corridor +5 |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -2 | 97% | 3.86 | sub.net |  | stage.blocks -5 |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | -2 | 75% | 2.44 | device.spring |  |  |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -2 | 89% | 1.14 |  |  |  |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | -2 | 45% | 0.91 |  |  | stage.corridor -5 |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -2 | 36% | 3.72 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -2 | 72% | 2.54 |  | stage.desk +7 | treads -8<br>frame.L -8 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -2 | 81% | 3.15 | sub.net |  | stage.blocks -8 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 74% | 2.2 |  |  | stage.town -5 |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -2 | 75% | 0.92 |  |  | stage.corridor -6 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | -2 | 89% | 3.09 |  |  |  |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -2 | 96% | 4.83 |  | stage.corridor +5 | evasive -5 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -2 | 46% | 2.14 |  | stage.desk +5 | stage.blocks -5 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net |  | stage.blocks -6 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | -2 | 38% | 0.56 | main.hammer |  | stage.desk -7 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -2 | 89% | 3.89 | main.hammer | stage.blocks +5 | stage.desk -8<br>evasive -8 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -2 | 15% | 0.56 | main.hammer |  | stage.factory -8 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -2 | 97% | 3.48 | main.hammer | device +5 | evasive -23<br>melee -9 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -2 | 98% | 9.17 |  | evasive +8 | stage.open -7 |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 42% | 6.62 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -2 | 76% | 2.79 | device.spring |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -2 | 90% | 3.67 |  |  |  |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | -2 | 89% | 9.87 |  |  |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | -3 | 90% | 2.96 |  | stage.desk +7 |  |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | -3 | 85% | 6.76 |  | stage.desk +5 | stage.open -7<br>evasive -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | -3 | 99% | 4.84 |  | stage.desk +7<br>evasive +6 | treads -5<br>stage.open -5 |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | -3 | 89% | 1.16 |  |  | stage.corridor -5 |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | -3 | 98% | 1.04 |  | stage.desk +5 | treads -6<br>frame.L -6 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -3 | 90% | 2.84 |  |  |  |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -3 | 72% | 3.53 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -3 | 57% | 6.09 |  |  | stage.open -5 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 79% | 0.79 |  |  | stage.corridor -5 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -3 | 76% | 3.09 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | -3 | 71% | 6.18 |  |  |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -3 | 83% | 4.7 |  |  | stage.town -5 |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -3 | 37% | 0.79 |  |  | stage.corridor -8<br>treads -7 |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | -3 | 81% | 0.83 |  |  | treads -7<br>frame.L -7 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | -3 | 90% | 2.47 |  |  |  |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -3 | 77% | 2.96 |  | stage.desk +5 |  |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -3 | 86% | 2.83 | main.hammer | frame.L +9<br>stage.desk +9 | evasive -23<br>melee -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -3 | 23% | 1.25 | main.hammer | guard +6 | evasive -11<br>melee -9 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -4 | 95% | 0.97 |  |  | stage.corridor -6 |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -4 | 45% | 0.66 |  |  | treads -5<br>frame.L -5 |
| wall>approach | 自分が壁際 | 接近する | -4 | 95% | 3.92 |  |  | stage.open -8<br>treads -6 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | -4 | 90% | 2.48 |  |  | stage.corridor -5 |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -4 | 90% | 2.49 |  |  | stage.corridor -6 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -4 | 82% | 0.82 |  |  | treads -8<br>frame.L -8 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -4 | 77% | 5.26 |  | frame.L +6<br>treads +6 | frame.S -6 |
| wall>lunge | 自分が壁際 | 踏み込み | -4 | 81% | 3.12 | main.hammer |  | evasive -12<br>stage.factory -6 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -4 | 48% | 1.38 | main.hammer |  | treads -7<br>frame.L -7 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -4 | 99% | 4.29 | main.hammer sub.wire | armor +12<br>melee +11 | evasive -14<br>stage.town -11 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -4 | 57% | 3.61 |  | evasive +5 | treads -5<br>frame.L -5 |
| wall>guard | 自分が壁際 | 盾を構える | -4 | 95% | 8.9 |  |  | stage.blocks -6 |
| far>approach | 敵が射程外 | 接近する | -5 | 100% | 5.65 |  |  | stage.open -5<br>stage.corridor -5 |
| far>strafe | 敵が射程外 | 横に回り込む | -5 | 100% | 5.18 |  | stage.desk +5 | stage.open -8<br>evasive -5 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 95% | 0.96 |  |  |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 95% | 3.04 |  | stage.desk +5 | stage.open -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -5 | 99% | 4.75 |  |  | stage.open -7 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -5 | 47% | 0.48 |  | stage.open +5 | treads -6<br>frame.L -6 |
| far>hide | 敵が射程外 | 障害物に隠れる | -5 | 83% | 3.76 |  | evasive +5<br>stage.corridor +5 | treads -5<br>frame.L -5 |
| wall>hide | 自分が壁際 | 障害物に隠れる | -5 | 79% | 5.06 |  | stage.open +5 | stage.corridor -5 |
| far>focus | 敵が射程外 | 集中射撃 | -5 | 100% | 3.88 |  |  | stage.open -7<br>evasive -5 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -5 | 55% | 4.75 |  | evasive +6 | stage.town -6 |
| always>lunge | 常に | 踏み込み | -5 | 100% | 6.56 | main.hammer | device +8<br>guard +8 | evasive -30<br>melee -7 |
| far>lunge | 敵が射程外 | 踏み込み | -5 | 100% | 6.53 | main.hammer | guard +8<br>device +7 | evasive -31<br>melee -8 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -5 | 61% | 2.51 | main.hammer | stage.town +5 |  |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -5 | 64% | 2.41 | main.hammer | stage.open +6 | evasive -9<br>stage.factory -5 |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -5 | 45% | 2.23 |  | stage.town +5 | treads -6<br>frame.L -6 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 98% | 1.01 |  | stage.town +5 | stage.open -7<br>treads -6 |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -6 | 98% | 1.05 |  |  | stage.open -7 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -6 | 61% | 2.88 |  |  | stage.blocks -5 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -6 | 70% | 2.01 | device.spring |  | stage.open -7<br>treads -6 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -6 | 95% | 5.89 |  |  | stage.open -7<br>treads -6 |
| always>strafe | 常に | 横に回り込む | -7 | 100% | 1.07 |  | evasive +6 | treads -8<br>frame.L -8 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | -7 | 98% | 1.02 |  | evasive +6 | treads -10<br>frame.L -10 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -7 | 95% | 0.97 |  |  |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -7 | 58% | 0.6 |  | stage.town +5 | treads -8<br>frame.L -8 |
| wall>strafe | 自分が壁際 | 横に回り込む | -7 | 95% | 3.88 |  |  |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -7 | 58% | 0.61 |  |  | stage.open -8<br>treads -5 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -7 | 100% | 3.93 |  |  |  |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -7 | 96% | 6.85 |  | stage.corridor +5 |  |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -7 | 45% | 2.01 |  | stage.desk +5 | treads -6<br>frame.L -6 |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | -7 | 100% | 5.29 | main.hammer | stage.factory +7<br>device +6 | evasive -26<br>stage.corridor -6 |
| always>keep | 常に | 射程ギリギリを保つ | -8 | 100% | 1.09 |  |  | treads -6<br>frame.L -6 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -8 | 23% | 1.94 |  | melee +5<br>stage.desk +5 | treads -6<br>frame.L -6 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -8 | 22% | 0.55 |  | stage.desk +5 |  |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -8 | 16% | 1.2 |  | stage.factory +5 | stage.open -6 |
| far>guard | 敵が射程外 | 盾を構える | -8 | 100% | 6.62 |  |  | stage.open -6<br>treads -5 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -10 | 3% | 0.09 |  | stage.desk +5 |  |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -10 | 0% | 0 |  | stage.desk +5 |  |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -10 | 0% | 0.01 |  | stage.desk +5 |  |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -10 | 3% | 0.09 |  | stage.desk +5 |  |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -10 | 3% | 0.1 |  |  |  |
| near>lunge | 敵が近い（120以内） | 踏み込み | -12 | 100% | 5.02 | main.hammer |  | evasive -24<br>stage.factory -5 |
