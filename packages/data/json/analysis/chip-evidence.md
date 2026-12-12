# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.65.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +24 | 99% | 3.97 | sub.shime |  | frame.S -5 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +21 | 80% | 2.09 | sub.shime |  |  |
| always>retreat | 常に | 距離をとる | +19 | 100% | 1.05 |  | frame.S +16<br>ranged +6 | evasive -9<br>stage.factory -8 |
| always>place | 常に | 設置物を置く | +19 | 100% | 4.51 | device.mine |  | treads -10<br>frame.L -10 |
| always>finish | 常に | 締めの一発 | +18 | 100% | 7.13 | sub.shime |  |  |
| always>approach | 常に | 接近する | +15 | 100% | 1.09 |  | stage.factory +11<br>guard +10 | treads -22<br>frame.L -22 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +15 | 98% | 3.52 | device.mine | armor +6 | guard -6 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +14 | 100% | 6.94 |  | armor +11<br>frame.L +11 | stage.open -11<br>frame.M -7 |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +14 | 99% | 4.88 | sub.shime |  |  |
| late>place | 試合の後半（12秒から） | 設置物を置く | +14 | 98% | 3.49 | device.mine | stage.blocks +8 | treads -13<br>frame.L -13 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +14 | 57% | 7.06 |  | evasive +14<br>stage.corridor +7 | stage.factory -8<br>stage.open -5 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +13 | 98% | 3.18 | device.mine |  | stage.open -8<br>treads -5 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +13 | 89% | 2.9 | device.mine |  | stage.corridor -8<br>evasive -7 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +13 | 99% | 3.41 | sub.wire device.mine |  |  |
| always>hold | 常に | その場に留まる | +12 | 100% | 1.12 |  | frame.S +25<br>stage.desk +7 | treads -12<br>frame.L -12 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +11 | 93% | 3.83 | sub.shime |  |  |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +11 | 55% | 3.01 | sub.shime |  |  |
| wall>place | 自分が壁際 | 設置物を置く | +11 | 96% | 3.08 | device.mine | stage.corridor +5 | treads -10<br>frame.L -10 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +11 | 81% | 2.82 | device.mine | evasive +7 | stage.corridor -8<br>treads -7 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +11 | 88% | 2.41 | device.mine |  | treads -5<br>frame.L -5 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +11 | 57% | 4.71 | legs.booster | frame.L +13<br>treads +13 | frame.S -11<br>stage.open -6 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +10 | 99% | 3.99 | sub.shime |  |  |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +10 | 96% | 3.1 | sub.net device.mine | melee +5 |  |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +10 | 89% | 2.88 | device.mine | stage.open +5 | armor -6<br>treads -5 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +10 | 100% | 7.32 | legs.booster | armor +9<br>frame.L +8 | frame.S -9 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +9 | 98% | 1.01 |  | stage.town +12<br>guard +5 | stage.factory -8<br>armor -6 |
| wall>finish | 自分が壁際 | 締めの一発 | +9 | 95% | 4.08 | sub.shime |  |  |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +9 | 76% | 3.7 | sub.shime |  |  |
| always>sub | 常に | サブ武器を撃つ | +8 | 100% | 11.3 |  | stage.corridor +10<br>stage.desk +7 | stage.factory -9<br>stage.town -6 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +8 | 81% | 3.63 |  | frame.L +7<br>stage.corridor +7 |  |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +8 | 99% | 4.2 |  | armor +7<br>frame.L +7 | stage.open -8<br>guard -5 |
| far>place | 敵が射程外 | 設置物を置く | +8 | 100% | 2.73 | device.mine |  | evasive -8<br>treads -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +8 | 67% | 1.88 | device.mine | melee +6 | treads -5<br>stage.open -5 |
| always>guard | 常に | 盾を構える | +8 | 100% | 18.26 |  | evasive +7<br>guard +6 | armor -8<br>treads -6 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +8 | 85% | 8.39 |  | evasive +12<br>frame.S +5 | stage.factory -6 |
| always>dodge | 常に | 回避ダッシュ | +8 | 100% | 13.37 | legs.booster | frame.L +7<br>treads +7 | stage.corridor -7<br>frame.S -5 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +8 | 92% | 4.02 | legs.booster | stage.open +5 | frame.S -10<br>stage.blocks -7 |
| far>retreat | 敵が射程外 | 距離をとる | +7 | 100% | 3.18 |  | stage.corridor +8<br>frame.S +6 | stage.desk -8 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +7 | 90% | 3.63 |  | stage.factory +5 | stage.corridor -6 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +7 | 57% | 3.23 |  | frame.L +7<br>treads +7 | frame.S -5 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +7 | 97% | 4.6 |  | stage.town +6<br>frame.S +5 | stage.open -8<br>evasive -6 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +7 | 40% | 1.16 | sub.shime |  |  |
| far>finish | 敵が射程外 | 締めの一発 | +7 | 78% | 3.71 | sub.shime |  |  |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +7 | 57% | 2.42 | device.mine |  |  |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +7 | 84% | 6.16 | legs.booster | evasive +11 | treads -6<br>frame.L -6 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +7 | 95% | 8.74 | legs.booster |  | frame.S -8<br>stage.corridor -7 |
| late>approach | 試合の後半（12秒から） | 接近する | +6 | 98% | 1.05 |  | frame.S +6<br>guard +6 | treads -14<br>frame.L -14 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +6 | 97% | 3.4 | sub.net |  | stage.blocks -6 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +6 | 99% | 3.79 | sub.wire |  |  |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +6 | 95% | 3.06 | sub.shime |  |  |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 58% | 1.5 | device.mine |  | stage.open -6<br>treads -5 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +6 | 72% | 1.96 | device.mine |  | stage.open -6<br>stage.blocks -5 |
| hp50>approach | 自分の耐久が半分以下 | 接近する | +5 | 99% | 1.02 |  | guard +5 | treads -11<br>frame.L -11 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +5 | 99% | 3.85 | main.hammer sub.net | guard +9<br>frame.L +5 | frame.S -12<br>melee -11 |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +5 | 97% | 4.45 | sub.shime |  |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +5 | 95% | 2.46 | device.mine |  | treads -5<br>frame.L -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 42% | 1.61 | device.mine | guard +6 | evasive -12<br>treads -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 42% | 1.69 | device.mine | guard +5 | treads -5<br>frame.L -5 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +5 | 97% | 7.39 | legs.booster |  | stage.open -5<br>frame.S -5 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +5 | 94% | 5.84 | legs.booster | frame.L +7<br>treads +7 | stage.corridor -5<br>frame.S -5 |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +5 | 71% | 2.76 | legs.booster |  | stage.corridor -8<br>stage.open -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +5 | 43% | 4.44 | legs.booster |  | stage.corridor -7<br>treads -5 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +5 | 99% | 4.8 | sub.wire legs.booster |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +4 | 99% | 5.15 | sub.wire |  |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +4 | 99% | 1 |  | stage.desk +6 | stage.factory -9 |
| wall>retreat | 自分が壁際 | 距離をとる | +4 | 95% | 1.64 |  | stage.desk +6 |  |
| near>finish | 敵が近い（120以内） | 締めの一発 | +4 | 60% | 1.81 | sub.shime |  |  |
| emelee>place | 敵が近接武器 | 設置物を置く | +4 | 23% | 1.09 | device.mine | melee +8<br>armor +6 |  |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +4 | 59% | 3.58 | legs.booster | frame.L +6<br>treads +6 |  |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +4 | 80% | 4.23 | legs.booster | armor +6<br>frame.L +5 |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +4 | 88% | 7.06 | legs.booster |  | evasive -7<br>stage.corridor -6 |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | +3 | 99% | 4.21 |  | stage.corridor +5 | stage.open -5 |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | +3 | 90% | 2.08 |  |  | stage.blocks -5 |
| late>hold | 試合の後半（12秒から） | その場に留まる | +3 | 98% | 1.06 |  | stage.town +9<br>evasive +5 | stage.open -5<br>armor -5 |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | +3 | 89% | 1.41 |  | frame.S +7 | treads -8<br>frame.L -8 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 75% | 2.51 | device.spring |  |  |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +3 | 99% | 5.85 |  | stage.open +6 |  |
| charged>sub | ため撃ちが満タン | サブ武器を撃つ | +3 | 100% | 5.86 |  | stage.corridor +7 | evasive -7<br>frame.S -6 |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | +3 | 99% | 8.16 |  | stage.corridor +12 | stage.town -12 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | +3 | 91% | 2.55 | main.hammer | guard +7 | evasive -15<br>armor -7 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | +3 | 66% | 1.36 | main.hammer | guard +5 | evasive -9<br>stage.corridor -6 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +3 | 99% | 3.8 |  | stage.desk +8<br>armor +5 |  |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +3 | 95% | 3.63 |  | stage.factory +11<br>armor +6 | stage.open -6<br>stage.town -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +3 | 23% | 1.15 | sub.shime | melee +5 |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +3 | 61% | 2.02 | sub.shime |  |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +3 | 25% | 0.74 | device.mine |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +3 | 15% | 0.56 | device.mine | stage.factory +5 |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +3 | 99% | 5.08 | sub.wire |  |  |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +3 | 43% | 3.88 | legs.booster |  | stage.corridor -5 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | +3 | 96% | 6.63 | legs.booster | frame.L +7<br>treads +7 | stage.corridor -8 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +3 | 74% | 2.38 | device.spring legs.booster | armor +6<br>frame.L +6 | stage.open -5 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | +2 | 75% | 2.44 | device.spring |  | stage.corridor -5 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | +2 | 90% | 3.04 |  |  | stage.open -7 |
| always>hide | 常に | 障害物に隠れる | +2 | 83% | 0.86 |  | stage.desk +8<br>frame.S +7 | stage.town -12<br>treads -10 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +2 | 68% | 1.79 | main.hammer device.spring | stage.open +8<br>melee +7 | stage.corridor -7<br>stage.town -6 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +2 | 100% | 3.37 |  | stage.desk +10<br>frame.S +7 | stage.town -5<br>stage.corridor -5 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 17% | 0.73 |  | evasive +11 |  |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +2 | 89% | 2.5 |  | stage.desk +8<br>frame.L +6 | stage.open -5 |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | +2 | 89% | 3.78 |  |  |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +2 | 72% | 1.89 | sub.shime device.spring |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +2 | 17% | 0.64 | device.mine | evasive +8 |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | +2 | 89% | 8.71 |  | stage.factory +7 |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +2 | 99% | 8.38 |  | evasive +11<br>stage.desk +6 | stage.blocks -9 |
| late>guard | 試合の後半（12秒から） | 盾を構える | +2 | 98% | 11.76 |  | guard +7<br>evasive +6 | treads -8<br>frame.L -8 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +2 | 94% | 5.29 | legs.booster |  | stage.corridor -6 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +2 | 98% | 4.59 | sub.net legs.booster |  |  |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | +1 | 90% | 2.81 |  | stage.factory +7 | stage.open -9<br>stage.corridor -6 |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | +1 | 97% | 3.94 | sub.net |  | stage.blocks -7 |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | +1 | 15% | 0.16 |  |  |  |
| emelee>approach | 敵が近接武器 | 接近する | +1 | 23% | 0.23 |  |  |  |
| near>approach | 敵が近い（120以内） | 接近する | +1 | 82% | 1.48 |  | stage.corridor +7 | treads -5<br>frame.L -5 |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | +1 | 42% | 4.27 |  |  |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | +1 | 15% | 0.16 |  | stage.factory +6 |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 56% | 0.58 |  | stage.desk +6 | evasive -6 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +1 | 42% | 4.88 |  |  | evasive -6 |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 99% | 4.74 | sub.wire |  |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 15% | 0.15 |  |  |  |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +1 | 89% | 1.27 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +1 | 99% | 4.81 | sub.wire |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +1 | 99% | 4.91 | sub.wire |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 83% | 3.95 | sub.wire |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +1 | 99% | 3.1 | sub.wire |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | +1 | 75% | 1.74 | device.spring |  |  |
| eguard>lunge | 敵がシールド中 | 踏み込み | +1 | 43% | 1.99 | main.hammer | melee +11<br>device +5 | evasive -17 |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | +1 | 51% | 1.74 | main.hammer |  |  |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +1 | 56% | 1.63 |  | stage.town +6 |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +1 | 23% | 1.35 |  |  |  |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +1 | 64% | 2.08 |  |  |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +1 | 42% | 2.29 |  |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +1 | 75% | 2.35 | device.spring |  | treads -6<br>frame.L -6 |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | +1 | 21% | 0.52 | sub.shime |  |  |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +1 | 16% | 0.75 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | +1 | 2% | 0.04 | sub.shime |  |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | +1 | 43% | 1.48 | sub.shime |  |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +1 | 27% | 0.53 | device.mine |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +1 | 42% | 5.34 |  |  |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | +1 | 100% | 5.99 | legs.booster |  | stage.corridor -6<br>stage.blocks -5 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +1 | 17% | 1.19 | legs.booster |  |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | +1 | 14% | 1.18 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | +1 | 13% | 0.69 | legs.booster |  |  |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | +1 | 45% | 1.79 | legs.booster |  |  |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | 0 | 99% | 1.01 |  | stage.factory +7 | stage.blocks -8<br>evasive -5 |
| emelee>hold | 敵が近接武器 | その場に留まる | 0 | 23% | 0.23 |  |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | 0 | 82% | 1.79 |  | stage.corridor +10<br>stage.desk +5 | stage.blocks -7<br>stage.open -5 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | 0 | 85% | 6.51 |  |  |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | 0 | 42% | 4.41 |  |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | 0 | 33% | 1.01 |  |  |  |
| edev>hold | 敵が自分の装置の近く | その場に留まる | 0 | 0% | 0 |  |  |  |
| mydev>hold | 自分の装置が場にある | その場に留まる | 0 | 0% | 0 |  |  |  |
| charged>hold | ため撃ちが満タン | その場に留まる | 0 | 0% | 0 |  |  |  |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | 0 | 14% | 0.18 |  |  |  |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | 0 | 56% | 0.59 |  |  | treads -6<br>stage.open -6 |
| epulled>approach | 敵を引き寄せた直後 | 接近する | 0 | 99% | 4.8 | sub.wire |  |  |
| edev>approach | 敵が自分の装置の近く | 接近する | 0 | 0% | 0 |  |  |  |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | 0 | 99% | 4.96 |  | guard +7<br>frame.M +6 | treads -7<br>frame.L -7 |
| mydev>approach | 自分の装置が場にある | 接近する | 0 | 0% | 0 |  |  |  |
| charged>approach | ため撃ちが満タン | 接近する | 0 | 0% | 0 |  |  |  |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | 0 | 14% | 0.17 |  |  | stage.blocks -5 |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 96% | 0.96 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 23% | 0.23 |  |  |  |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | 0 | 90% | 4.07 |  | stage.town +5 | stage.factory -7 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | 0 | 57% | 6.77 |  | frame.L +5<br>treads +5 |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | 0 | 33% | 0.96 |  |  |  |
| edev>retreat | 敵が自分の装置の近く | 距離をとる | 0 | 0% | 0 |  |  |  |
| mydev>retreat | 自分の装置が場にある | 距離をとる | 0 | 0% | 0 |  |  |  |
| charged>retreat | ため撃ちが満タン | 距離をとる | 0 | 0% | 0 |  |  |  |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | 0 | 14% | 0.17 |  |  |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | 0 | 45% | 0.77 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 23% | 0.23 |  |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 17% | 1.04 |  | stage.town +5 |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | 0 | 75% | 2.49 | device.spring |  | treads -6<br>frame.L -6 |
| edev>strafe | 敵が自分の装置の近く | 横に回り込む | 0 | 0% | 0 |  |  |  |
| mydev>strafe | 自分の装置が場にある | 横に回り込む | 0 | 0% | 0 |  |  |  |
| charged>strafe | ため撃ちが満タン | 横に回り込む | 0 | 0% | 0 |  |  |  |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | 0 | 14% | 0.18 |  |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | 0 | 82% | 1.91 |  |  | stage.factory -6 |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 17% | 1.03 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | 0 | 33% | 1.01 |  |  |  |
| edev>keep | 敵が自分の装置の近く | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| mydev>keep | 自分の装置が場にある | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| charged>keep | ため撃ちが満タン | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 19% | 0.19 |  |  |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | 0 | 70% | 1.54 |  |  | frame.S -5 |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | 0 | 36% | 4.1 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 63% | 2.11 | device.spring |  |  |
| edev>hide | 敵が自分の装置の近く | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| mydev>hide | 自分の装置が場にある | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| charged>hide | ため撃ちが満タン | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | 0 | 12% | 0.16 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | 0 | 99% | 3.49 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | 0 | 56% | 1.67 |  | stage.blocks +5<br>stage.desk +5 | stage.open -8 |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 23% | 1.03 |  |  |  |
| wall>focus | 自分が壁際 | 集中射撃 | 0 | 95% | 3.51 |  | stage.corridor +5 | stage.open -7 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | 0 | 28% | 0.46 |  |  |  |
| edev>focus | 敵が自分の装置の近く | 集中射撃 | 0 | 0% | 0 |  |  |  |
| mydev>focus | 自分の装置が場にある | 集中射撃 | 0 | 0% | 0 |  |  |  |
| charged>focus | ため撃ちが満タン | 集中射撃 | 0 | 0% | 0 |  |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 14% | 0.53 |  |  |  |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | 0 | 14% | 0.24 |  |  |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | 0 | 45% | 1.17 |  |  |  |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | 0 | 98% | 6.62 |  | frame.S +7 | evasive -7 |
| far>sub | 敵が射程外 | サブ武器を撃つ | 0 | 72% | 5.3 |  | stage.corridor +8 | melee -5 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | 0 | 96% | 6.46 |  | stage.corridor +10<br>frame.S +8 | stage.blocks -7<br>treads -6 |
| edev>lunge | 敵が自分の装置の近く | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 3% | 0.03 | main.hammer |  |  |
| mydev>lunge | 自分の装置が場にある | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| charged>lunge | ため撃ちが満タン | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | 0 | 96% | 2.49 |  |  |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | 0 | 42% | 2.15 |  |  |  |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | 0 | 28% | 0.52 |  |  |  |
| edev>jump | 敵が自分の装置の近く | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| mydev>jump | 自分の装置が場にある | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| charged>jump | ため撃ちが満タン | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | 0 | 14% | 0.65 |  |  |  |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | 0 | 13% | 0.33 |  | stage.corridor +5 |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 3% | 0.06 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 1% | 0.01 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 3% | 0.06 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| edev>finish | 敵が自分の装置の近く | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| mydev>finish | 自分の装置が場にある | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| charged>finish | ため撃ちが満タン | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| edev>place | 敵が自分の装置の近く | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| mydev>place | 自分の装置が場にある | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| charged>place | ため撃ちが満タン | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | 0 | 15% | 0.31 | device.mine |  | treads -5<br>frame.L -5 |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | 0 | 45% | 1.11 | device.mine |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 82% | 4.62 |  |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | 0 | 17% | 1.07 |  |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | 0 | 97% | 4.44 | sub.net |  | stage.blocks -5 |
| edev>guard | 敵が自分の装置の近く | 盾を構える | 0 | 0% | 0 |  |  |  |
| mydev>guard | 自分の装置が場にある | 盾を構える | 0 | 0% | 0 |  |  |  |
| charged>guard | ため撃ちが満タン | 盾を構える | 0 | 0% | 0 |  |  |  |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | 0 | 15% | 1.54 |  |  |  |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | 0 | 14% | 0.76 |  | stage.corridor +5 |  |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | 0 | 23% | 2.49 | legs.booster |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | 0 | 32% | 0.79 | legs.booster |  |  |
| edev>dodge | 敵が自分の装置の近く | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| mydev>dodge | 自分の装置が場にある | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| charged>dodge | ため撃ちが満タン | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -1 | 56% | 0.59 |  |  | stage.open -9<br>treads -5 |
| wall>hold | 自分が壁際 | その場に留まる | -1 | 95% | 1.14 |  | frame.S +6<br>stage.factory +6 | stage.open -7<br>treads -5 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | -1 | 72% | 2.99 |  | evasive +10<br>frame.M +5 | treads -12<br>frame.L -12 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | -1 | 17% | 1.01 |  |  | evasive -6 |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | -1 | 33% | 1.03 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -1 | 97% | 3.99 | sub.net |  | stage.blocks -5 |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | -1 | 45% | 1.13 |  |  | stage.corridor -7 |
| eguard>retreat | 敵がシールド中 | 距離をとる | -1 | 42% | 4.69 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | -1 | 17% | 1.09 |  |  |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | -1 | 90% | 2.86 |  |  | stage.factory -7<br>evasive -5 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | -1 | 72% | 3.05 |  | stage.desk +8 | stage.town -6 |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | -1 | 33% | 1.03 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | -1 | 23% | 0.23 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 42% | 4.19 |  |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | -1 | 75% | 2.45 | device.spring |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | -1 | 15% | 0.15 |  |  | stage.factory -5 |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | -1 | 14% | 0.2 |  |  |  |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | -1 | 45% | 0.9 |  |  |  |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | -1 | 48% | 5.53 |  |  | stage.blocks -5 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | -1 | 14% | 0.94 |  |  |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | -1 | 28% | 0.88 |  |  | treads -5<br>frame.L -5 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | -1 | 15% | 0.16 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | -1 | 42% | 2.19 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | -1 | 64% | 1.55 |  |  |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 72% | 2.21 |  | frame.S +5 |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | -1 | 17% | 0.7 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -1 | 42% | 2.19 |  |  |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | -1 | 97% | 2.86 | sub.net |  | stage.blocks -7 |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | -1 | 99% | 3.84 |  |  |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | -1 | 89% | 3.64 |  |  |  |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -1 | 80% | 3.37 | main.hammer | stage.town +9<br>stage.open +6 | evasive -17<br>stage.desk -7 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | -1 | 16% | 0.7 | main.hammer |  | evasive -6 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 43% | 2.17 | main.hammer |  | evasive -15 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -1 | 51% | 0.74 | main.hammer |  | stage.desk -6 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | -1 | 72% | 2.02 |  |  |  |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | -1 | 45% | 1.06 |  |  | stage.corridor -5 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | -1 | 98% | 9.18 |  | evasive +8<br>stage.desk +5 | stage.open -5 |
| emelee>guard | 敵が近接武器 | 盾を構える | -1 | 23% | 2.54 |  |  |  |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | -1 | 33% | 1.26 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -1 | 76% | 2.8 | device.spring |  |  |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | -1 | 89% | 9.87 |  |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -2 | 42% | 4.07 |  |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 57% | 5.82 |  |  |  |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | -2 | 89% | 1.25 |  |  | treads -5<br>frame.L -5 |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -2 | 96% | 0.97 |  |  | treads -5<br>frame.L -5 |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 42% | 3.87 |  |  |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 72% | 4.13 |  | stage.desk +5 | stage.corridor -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -2 | 57% | 6.11 |  | stage.corridor +6 |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -2 | 17% | 1.05 |  |  | evasive -7 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -2 | 85% | 6.46 |  |  | evasive -5 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -2 | 75% | 2.36 | device.spring |  |  |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -2 | 90% | 2.35 |  |  | stage.open -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | -2 | 82% | 2.04 |  | stage.corridor +7 | stage.open -5 |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -2 | 72% | 2.93 |  | stage.town +5 | evasive -7 |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | -2 | 85% | 7.43 |  | stage.open +7 | stage.factory -6<br>evasive -5 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -2 | 97% | 4.13 | sub.net |  | stage.blocks -6 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | -2 | 99% | 5.72 |  |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | -2 | 42% | 4.04 |  |  |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | -2 | 82% | 1.92 |  |  |  |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | -2 | 57% | 5.95 |  |  |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | -2 | 42% | 4.34 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -2 | 97% | 3.86 | sub.net |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | -2 | 15% | 0.16 |  |  | stage.factory -8 |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | -2 | 45% | 1.07 |  |  |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -2 | 42% | 4.1 |  |  |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -2 | 85% | 6.58 |  | stage.corridor +5 |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -2 | 97% | 3.81 | sub.net |  | stage.blocks -5 |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -2 | 89% | 1.13 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -2 | 36% | 3.72 |  |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -2 | 76% | 3.1 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -2 | 72% | 2.57 |  | stage.desk +6 | treads -9<br>frame.L -9 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -2 | 81% | 3.09 | sub.net |  | stage.blocks -8 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 74% | 2.18 |  |  |  |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -2 | 75% | 0.91 |  | stage.factory +5 |  |
| always>focus | 常に | 集中射撃 | -2 | 100% | 6.38 |  | stage.desk +10 | stage.blocks -5 |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | -2 | 90% | 3.14 |  |  |  |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | -2 | 57% | 2.67 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | -2 | 81% | 3.41 |  |  |  |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -2 | 96% | 4.77 |  | stage.corridor +7 |  |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -2 | 46% | 2.1 |  | stage.corridor +5 |  |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -2 | 92% | 5.61 |  | frame.S +10<br>stage.desk +5 | treads -6<br>stage.open -6 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net |  | stage.blocks -6 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -2 | 0% | 0 | sub.wire |  |  |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | -2 | 38% | 0.56 | main.hammer |  | stage.desk -7 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -2 | 15% | 0.57 | main.hammer |  | stage.factory -8 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -2 | 97% | 3.49 | main.hammer | device +5 | evasive -22<br>melee -9 |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 42% | 6.62 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | -2 | 72% | 5.54 |  | stage.desk +5 | treads -6<br>frame.L -6 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -2 | 90% | 3.64 |  |  |  |
| far>hold | 敵が射程外 | その場に留まる | -3 | 100% | 2.54 |  | frame.S +6 | treads -5<br>stage.blocks -5 |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -3 | 45% | 0.66 |  |  |  |
| wall>approach | 自分が壁際 | 接近する | -3 | 95% | 3.94 |  | stage.factory +8 | stage.open -7<br>treads -5 |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | -3 | 90% | 2.98 |  | stage.desk +6<br>stage.town +5 | stage.factory -6 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | -3 | 85% | 6.68 |  | stage.desk +5 | evasive -6 |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | -3 | 99% | 4.84 |  | evasive +6 |  |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | -3 | 89% | 1.16 |  |  |  |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | -3 | 98% | 1.04 |  | stage.desk +5 | treads -6<br>frame.L -6 |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -3 | 57% | 6.05 |  |  |  |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 79% | 0.79 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | -3 | 71% | 6.19 |  | frame.S +5 |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -3 | 83% | 4.68 |  |  | stage.town -6 |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -3 | 37% | 0.78 |  |  | stage.corridor -7<br>treads -6 |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | -3 | 81% | 0.84 |  |  | treads -8<br>frame.L -8 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -3 | 96% | 2.56 |  |  |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | -3 | 90% | 2.46 |  |  |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | -3 | 97% | 4.2 |  |  |  |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -3 | 86% | 2.84 | main.hammer | device +7<br>frame.L +6 | evasive -22 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -3 | 23% | 1.25 | main.hammer | guard +6 | evasive -11<br>melee -9 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -3 | 89% | 3.91 | main.hammer | stage.blocks +6 | stage.desk -7<br>melee -7 |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -4 | 96% | 0.97 |  |  |  |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -4 | 90% | 2.84 |  |  | treads -6<br>frame.L -6 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -4 | 72% | 3.51 |  |  |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -4 | 90% | 2.46 |  |  |  |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -4 | 82% | 0.82 |  |  | treads -8<br>frame.L -8 |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 46% | 0.47 |  |  | treads -5<br>frame.L -5 |
| far>focus | 敵が射程外 | 集中射撃 | -4 | 100% | 3.84 |  | frame.L +5<br>treads +5 | stage.open -6<br>evasive -6 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -4 | 77% | 5.23 |  | frame.L +7<br>treads +7 | frame.S -6 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -4 | 76% | 2.89 |  | stage.desk +6 |  |
| wall>lunge | 自分が壁際 | 踏み込み | -4 | 81% | 3.1 | main.hammer | stage.open +7<br>armor +6 | evasive -13<br>stage.factory -8 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -4 | 61% | 2.53 | main.hammer | stage.blocks +6<br>stage.town +6 | stage.desk -8 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -4 | 99% | 4.29 | main.hammer sub.wire | armor +12<br>melee +11 | evasive -14<br>stage.town -10 |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -4 | 64% | 2.41 | main.hammer | device +5<br>stage.blocks +5 | evasive -10<br>stage.factory -8 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -4 | 56% | 3.44 |  | evasive +5 | treads -5<br>frame.L -5 |
| wall>guard | 自分が壁際 | 盾を構える | -4 | 95% | 8.95 |  | stage.factory +8 | stage.blocks -6 |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -4 | 45% | 2.18 |  |  |  |
| far>approach | 敵が射程外 | 接近する | -5 | 100% | 5.64 |  |  |  |
| far>strafe | 敵が射程外 | 横に回り込む | -5 | 100% | 5.16 |  | stage.desk +5 | stage.open -8<br>evasive -5 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | -5 | 90% | 2.46 |  |  |  |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -5 | 96% | 0.97 |  |  |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 95% | 2.98 |  |  | stage.open -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -5 | 99% | 4.73 |  |  | stage.open -6 |
| far>hide | 敵が射程外 | 障害物に隠れる | -5 | 83% | 3.74 |  | evasive +5<br>stage.corridor +5 | stage.desk -5 |
| wall>hide | 自分が壁際 | 障害物に隠れる | -5 | 79% | 4.94 |  | stage.open +5 |  |
| always>lunge | 常に | 踏み込み | -5 | 100% | 6.51 | main.hammer | stage.town +12<br>device +8 | evasive -30<br>melee -7 |
| far>lunge | 敵が射程外 | 踏み込み | -5 | 100% | 6.48 | main.hammer | stage.town +8<br>device +7 | evasive -32<br>melee -8 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -5 | 48% | 1.4 | main.hammer | frame.S +5<br>stage.town +5 | treads -10<br>frame.L -10 |
| always>strafe | 常に | 横に回り込む | -6 | 100% | 1.07 |  | evasive +5 | treads -7<br>frame.L -7 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 99% | 1.02 |  |  | stage.open -6<br>treads -5 |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -6 | 98% | 1.05 |  |  | stage.open -6 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -6 | 55% | 4.71 |  | evasive +6<br>stage.corridor +6 | stage.town -6 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -6 | 69% | 2.01 | device.spring |  |  |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | -6 | 100% | 5.31 | main.hammer | stage.open +8<br>device +6 | evasive -27<br>stage.corridor -10 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -6 | 96% | 5.9 |  | stage.factory +5 | stage.open -6 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | -7 | 99% | 1.02 |  | evasive +6 | treads -9<br>frame.L -9 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -7 | 96% | 0.98 |  |  |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -7 | 56% | 0.59 |  | stage.town +5 | treads -7<br>frame.L -7 |
| wall>strafe | 自分が壁際 | 横に回り込む | -7 | 95% | 3.81 |  |  |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -7 | 56% | 0.59 |  |  | stage.open -6 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -7 | 100% | 3.93 |  | stage.factory +8 |  |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -7 | 61% | 2.88 |  |  | treads -6<br>frame.L -6 |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -7 | 96% | 6.77 |  |  |  |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -7 | 45% | 1.96 |  | stage.corridor +6 | treads -7<br>frame.L -7 |
| always>keep | 常に | 射程ギリギリを保つ | -8 | 100% | 1.09 |  | stage.factory +10 |  |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -8 | 21% | 0.54 |  |  |  |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -8 | 16% | 1.17 |  | stage.factory +11 | treads -5<br>stage.open -5 |
| far>guard | 敵が射程外 | 盾を構える | -8 | 100% | 6.73 |  | stage.corridor +6 | treads -5<br>frame.L -5 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -9 | 23% | 1.94 |  | melee +5 | treads -7<br>frame.L -7 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -10 | 3% | 0.09 |  |  | treads -5<br>frame.L -5 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -10 | 0% | 0 |  |  | treads -5<br>frame.L -5 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -10 | 0% | 0.01 |  |  | treads -5<br>frame.L -5 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -10 | 3% | 0.09 |  |  | treads -5<br>frame.L -5 |
| edev>sub | 敵が自分の装置の近く | サブ武器を撃つ | -10 | 0% | 0 |  |  | treads -5<br>frame.L -5 |
| mydev>sub | 自分の装置が場にある | サブ武器を撃つ | -10 | 0% | 0 |  |  | treads -5<br>frame.L -5 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -10 | 3% | 0.08 |  |  |  |
| near>lunge | 敵が近い（120以内） | 踏み込み | -11 | 100% | 5.04 | main.hammer | stage.open +6<br>stage.town +6 | evasive -26<br>stage.factory -6 |
