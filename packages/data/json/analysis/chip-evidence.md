# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.63.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| always>retreat | 常に | 距離をとる | +22 | 100% | 1.05 |  | frame.S +12<br>stage.open +7 | melee -20<br>evasive -12 |
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +22 | 99% | 3.91 | sub.shime | stage.blocks +8<br>guard +7 | stage.town -8<br>treads -6 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +22 | 78% | 2.09 | sub.shime | stage.open +6<br>stage.blocks +5 | melee -9<br>device -7 |
| always>place | 常に | 設置物を置く | +19 | 100% | 4.53 | device.mine | frame.S +18<br>stage.desk +7 | treads -13<br>frame.L -13 |
| always>approach | 常に | 接近する | +16 | 100% | 1.09 |  | guard +8<br>stage.factory +8 | treads -19<br>frame.L -19 |
| always>finish | 常に | 締めの一発 | +16 | 100% | 7.14 | sub.shime | stage.open +11<br>evasive +7 | stage.town -10<br>treads -9 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +14 | 100% | 6.91 |  | stage.desk +10<br>stage.factory +9 | melee -10<br>stage.blocks -8 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +14 | 98% | 3.49 | device.mine | frame.S +10 | guard -5 |
| late>place | 試合の後半（12秒から） | 設置物を置く | +14 | 98% | 3.48 | device.mine | frame.S +11<br>stage.blocks +8 | treads -9<br>frame.L -9 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +14 | 54% | 6.72 |  | evasive +14<br>stage.corridor +7 | melee -14<br>stage.factory -7 |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +13 | 98% | 4.81 | sub.shime | stage.open +10 | melee -6<br>stage.desk -5 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +13 | 87% | 2.79 | device.mine | frame.S +12<br>stage.factory +6 | stage.town -6<br>evasive -6 |
| always>hold | 常に | その場に留まる | +12 | 100% | 1.12 |  | frame.S +24 | treads -10<br>melee -10 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +12 | 99% | 3.38 | sub.wire device.mine | evasive +8<br>guard +7 | treads -9<br>frame.L -9 |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +11 | 98% | 3.18 | device.mine | frame.S +11<br>evasive +5 | treads -6<br>frame.L -6 |
| wall>place | 自分が壁際 | 設置物を置く | +11 | 95% | 3.09 | device.mine | frame.S +9<br>stage.factory +6 | treads -8<br>frame.L -8 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +11 | 78% | 2.76 | device.mine | frame.S +6<br>evasive +5 | treads -6<br>frame.L -6 |
| always>guard | 常に | 盾を構える | +11 | 100% | 18.33 |  |  | melee -11 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +11 | 54% | 4.41 | legs.booster | frame.L +11<br>treads +11 | melee -11<br>frame.S -11 |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +10 | 92% | 3.72 | sub.shime | stage.open +8<br>frame.S +6 | treads -10<br>frame.L -10 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +10 | 89% | 2.43 | device.mine | frame.S +7<br>stage.factory +5 | treads -8<br>frame.L -8 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +9 | 98% | 4.12 | sub.shime | stage.open +9 | melee -5 |
| wall>finish | 自分が壁際 | 締めの一発 | +9 | 94% | 4.02 | sub.shime |  |  |
| far>place | 敵が射程外 | 設置物を置く | +9 | 100% | 2.79 | device.mine | frame.S +12 | evasive -9<br>melee -8 |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +9 | 96% | 3.06 | sub.net device.mine | evasive +5 | treads -6<br>frame.L -6 |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +9 | 90% | 2.98 | device.mine | frame.S +10<br>stage.open +6 | melee -9<br>treads -6 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +9 | 82% | 8.28 |  | evasive +12<br>frame.S +5 | melee -9 |
| far>retreat | 敵が射程外 | 距離をとる | +8 | 100% | 3.16 |  | frame.S +6 | stage.blocks -6<br>melee -6 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +8 | 98% | 1.01 |  | stage.town +8 | melee -7 |
| always>sub | 常に | サブ武器を撃つ | +8 | 100% | 11.27 |  | stage.corridor +9<br>stage.desk +7 | stage.factory -6<br>stage.blocks -6 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +8 | 87% | 3.49 |  | stage.factory +8 | stage.corridor -7 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +8 | 79% | 3.62 |  | stage.corridor +7<br>frame.L +5 | stage.blocks -8<br>melee -8 |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +8 | 99% | 4.06 |  | armor +8<br>frame.L +6 | stage.blocks -7<br>guard -5 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +8 | 96% | 4.49 |  | stage.town +8<br>armor +5 | stage.open -8<br>evasive -7 |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +8 | 52% | 2.93 | sub.shime | evasive +13 | melee -8 |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +8 | 73% | 3.63 | sub.shime | evasive +8<br>stage.desk +6 | melee -8<br>stage.town -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +8 | 62% | 1.76 | device.mine | melee +6<br>frame.S +5 |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +8 | 73% | 1.98 | device.mine | frame.S +10<br>stage.desk +5 | stage.open -8<br>stage.corridor -7 |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +8 | 81% | 6.08 | legs.booster | evasive +10<br>guard +5 | melee -8<br>frame.S -5 |
| late>approach | 試合の後半（12秒から） | 接近する | +7 | 98% | 1.04 |  | stage.factory +8<br>guard +6 | treads -14<br>frame.L -14 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +7 | 54% | 3.15 |  | stage.factory +8<br>frame.L +7 | melee -7<br>stage.blocks -6 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +7 | 41% | 1.19 | sub.shime |  |  |
| always>dodge | 常に | 回避ダッシュ | +7 | 100% | 13.49 | legs.booster | stage.town +5 | melee -7 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +7 | 100% | 7.22 | legs.booster | armor +7<br>evasive +5 | stage.corridor -9<br>frame.S -7 |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +7 | 91% | 3.89 | legs.booster | evasive +5<br>frame.M +5 | frame.S -9 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +6 | 96% | 3.35 | sub.net | stage.desk +9<br>stage.factory +5 | stage.corridor -11 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +6 | 96% | 3.16 | sub.shime | evasive +5 | stage.desk -6 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +6 | 43% | 4.47 | legs.booster | guard +6 | treads -6<br>stage.corridor -6 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +6 | 95% | 8.76 | legs.booster | stage.blocks +5 | stage.corridor -8<br>frame.S -7 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +5 | 99% | 1 |  | stage.desk +8<br>stage.open +5 | stage.factory -7<br>stage.corridor -5 |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +5 | 99% | 3.78 |  | armor +8<br>frame.L +8 | stage.blocks -8 |
| far>finish | 敵が射程外 | 締めの一発 | +5 | 77% | 3.69 | sub.shime |  | melee -5 |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +5 | 96% | 4.47 | sub.shime |  |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +5 | 95% | 2.49 | device.mine |  |  |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +5 | 57% | 1.43 | device.mine | frame.S +7 | stage.corridor -5 |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 42% | 1.62 | device.mine | guard +6 | evasive -12<br>treads -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +5 | 54% | 2.28 | device.mine |  | stage.corridor -5 |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 42% | 1.73 | device.mine | guard +6 | treads -5<br>frame.L -5 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | +4 | 88% | 2.93 |  | stage.desk +7<br>stage.factory +7 | stage.open -6<br>stage.corridor -6 |
| wall>retreat | 自分が壁際 | 距離をとる | +4 | 95% | 1.55 |  |  |  |
| eguard>lunge | 敵がシールド中 | 踏み込み | +4 | 43% | 2.01 | main.hammer | melee +11<br>device +6 | evasive -19<br>stage.factory -5 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +4 | 99% | 3.75 | main.hammer sub.net | frame.L +9<br>treads +9 | frame.S -11<br>melee -8 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +4 | 98% | 3.59 | sub.wire | guard +5 | device -6<br>stage.corridor -5 |
| near>finish | 敵が近い（120以内） | 締めの一発 | +4 | 59% | 1.77 | sub.shime | melee +7 |  |
| emelee>place | 敵が近接武器 | 設置物を置く | +4 | 23% | 1.08 | device.mine | melee +14<br>evasive +6 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +4 | 25% | 0.71 | device.mine |  |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +4 | 99% | 8.1 |  | evasive +7 | stage.blocks -7<br>frame.S -6 |
| late>guard | 試合の後半（12秒から） | 盾を構える | +4 | 98% | 11.41 |  | guard +6<br>stage.town +6 | stage.open -7<br>frame.S -5 |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +4 | 98% | 7.65 | legs.booster | stage.desk +5<br>stage.factory +5 |  |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +4 | 43% | 3.87 | legs.booster |  |  |
| hp50>approach | 自分の耐久が半分以下 | 接近する | +3 | 99% | 1.02 |  | guard +6 | treads -13<br>frame.L -13 |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | +3 | 91% | 1.46 |  | frame.S +8<br>stage.factory +7 | treads -9<br>frame.L -9 |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | +3 | 76% | 2.51 | device.spring |  |  |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +3 | 91% | 1.34 |  | frame.L +7<br>treads +7 | evasive -5 |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | +3 | 98% | 5.72 |  | stage.corridor +6 |  |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | +3 | 99% | 8.05 |  | stage.corridor +12 | stage.town -8<br>stage.blocks -5 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +3 | 100% | 3.34 |  | frame.S +5 | stage.corridor -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +3 | 62% | 1.99 |  | armor +7<br>frame.L +5 |  |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +3 | 94% | 3.59 |  | stage.factory +11 | stage.corridor -6<br>stage.blocks -5 |
| emelee>finish | 敵が近接武器 | 締めの一発 | +3 | 23% | 1.17 | sub.shime | melee +8 |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +3 | 59% | 1.92 | sub.shime |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +3 | 16% | 0.54 | device.mine | stage.factory +15 |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | +3 | 88% | 8.33 |  | stage.factory +9<br>stage.town +5 | stage.corridor -7<br>stage.blocks -7 |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +3 | 60% | 3.44 | legs.booster | stage.factory +6 |  |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +3 | 91% | 5.42 | legs.booster | stage.town +5 | frame.S -5 |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +3 | 99% | 4.74 | sub.wire legs.booster | stage.factory +8<br>evasive +7 | stage.desk -5 |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +3 | 89% | 7.51 | legs.booster |  | stage.corridor -6 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | +2 | 88% | 2.71 |  | stage.factory +9 | stage.open -8<br>evasive -5 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +2 | 99% | 5.04 | sub.wire |  |  |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | +2 | 99% | 3.95 |  |  | stage.blocks -5 |
| late>hold | 試合の後半（12秒から） | その場に留まる | +2 | 98% | 1.06 |  | stage.town +8<br>evasive +6 | stage.open -9<br>treads -8 |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | +2 | 99% | 4.8 |  | stage.desk +8<br>frame.M +6 | frame.S -9<br>stage.blocks -7 |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | +2 | 99% | 4.71 | sub.wire |  |  |
| always>hide | 常に | 障害物に隠れる | +2 | 83% | 0.86 |  | stage.desk +9<br>stage.factory +8 | stage.town -11<br>treads -10 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | +2 | 68% | 1.37 | main.hammer | stage.corridor +6<br>guard +5 | evasive -8<br>frame.S -5 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +2 | 67% | 1.73 | main.hammer device.spring | melee +5 | stage.corridor -7 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +2 | 56% | 1.58 |  | stage.factory +7<br>stage.town +5 | stage.blocks -9<br>stage.corridor -5 |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +2 | 17% | 0.72 |  | evasive +11 |  |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +2 | 89% | 2.37 |  | stage.desk +8<br>stage.factory +6 | stage.town -5<br>stage.open -5 |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | +2 | 44% | 1.52 | sub.shime |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +2 | 17% | 0.65 | device.mine | evasive +8 |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +2 | 28% | 0.54 | device.mine |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | +2 | 42% | 5.63 |  |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +2 | 99% | 4.91 | sub.wire |  |  |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | +2 | 78% | 4.13 | legs.booster |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +2 | 71% | 2.72 | legs.booster | stage.town +5 | stage.corridor -5 |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +2 | 75% | 2.31 | device.spring legs.booster | stage.blocks +6<br>armor +5 |  |
| emelee>hold | 敵が近接武器 | その場に留まる | +1 | 23% | 0.23 |  |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | +1 | 78% | 1.72 |  | stage.corridor +6 | stage.blocks -8 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +1 | 73% | 2.98 |  | evasive +8 | treads -6<br>frame.L -6 |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | +1 | 33% | 1.02 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | +1 | 98% | 3.84 | sub.net |  |  |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | +1 | 90% | 1.94 |  |  |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | +1 | 16% | 0.16 |  | stage.factory +6 |  |
| emelee>approach | 敵が近接武器 | 接近する | +1 | 23% | 0.23 |  |  |  |
| near>approach | 敵が近い（120以内） | 接近する | +1 | 78% | 1.39 |  | stage.corridor +7 |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | +1 | 42% | 4.17 |  |  |  |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | +1 | 33% | 1 |  |  |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | +1 | 16% | 0.17 |  | stage.factory +6 |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +1 | 56% | 0.58 |  |  | evasive -6 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +1 | 88% | 3.86 |  | stage.town +6<br>frame.L +5 | evasive -5 |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 54% | 6.32 |  | armor +5<br>frame.L +5 | stage.blocks -5 |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | +1 | 42% | 4.88 |  |  | evasive -7 |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | +1 | 33% | 0.93 |  | stage.factory +5 |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 99% | 4.62 | sub.wire |  |  |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +1 | 99% | 5.48 |  | armor +6<br>frame.L +6 | evasive -7 |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +1 | 90% | 2.76 |  | frame.L +7<br>treads +7 | evasive -7 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 16% | 0.16 |  | stage.factory +5 |  |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | +1 | 12% | 0.16 |  | frame.L +5<br>treads +5 |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | +1 | 76% | 2.39 | device.spring |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | +1 | 78% | 1.85 |  |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 83% | 3.8 | sub.wire |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 56% | 1.6 |  | stage.desk +6 | stage.open -6 |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | +1 | 28% | 0.47 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +1 | 98% | 2.99 | sub.wire | evasive +6 |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +1 | 99% | 3.73 |  |  |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | +1 | 91% | 3.79 |  | armor +5 |  |
| far>sub | 敵が射程外 | サブ武器を撃つ | +1 | 73% | 5.32 |  | stage.corridor +7 | stage.blocks -6 |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | +1 | 3% | 0.04 | main.hammer |  |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +1 | 23% | 1.3 |  |  |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +1 | 42% | 2.24 |  |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | +1 | 76% | 2.28 | device.spring | evasive +5 | treads -7<br>frame.L -7 |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 15% | 0.63 |  | stage.factory +5 |  |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | +1 | 91% | 3.94 |  |  |  |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | +1 | 10% | 0.28 |  |  |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | +1 | 73% | 1.85 | sub.shime device.spring | stage.factory +5 |  |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +1 | 16% | 0.75 | sub.shime | stage.factory +7 |  |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | +1 | 45% | 1.11 | device.mine |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | +1 | 97% | 4.31 | sub.net |  | stage.corridor -7 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +1 | 95% | 5.47 | legs.booster |  |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | +1 | 100% | 5.92 | legs.booster |  |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +1 | 17% | 1.16 | legs.booster |  |  |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +1 | 98% | 4.31 | sub.net legs.booster | evasive +8<br>stage.factory +6 |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | +1 | 12% | 0.59 | legs.booster |  |  |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | 0 | 99% | 1.01 |  | stage.factory +13 | stage.blocks -9<br>stage.open -5 |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | 0 | 76% | 2.42 | device.spring |  |  |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | 0 | 12% | 0.15 |  |  |  |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | 0 | 12% | 0.15 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 96% | 0.96 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | 0 | 42% | 4.66 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 23% | 0.23 |  |  |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | 0 | 78% | 1.96 |  |  |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | 0 | 46% | 0.8 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | 0 | 23% | 0.23 |  |  |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | 0 | 78% | 1.89 |  | armor +6<br>frame.L +6 | frame.S -6 |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 73% | 3.07 |  |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 17% | 1.01 |  | stage.town +5 |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | 0 | 99% | 4.63 | sub.wire | frame.S +5 |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | 0 | 16% | 0.16 |  |  |  |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | 0 | 12% | 0.15 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 23% | 0.23 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 17% | 1.01 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | 0 | 33% | 0.96 |  |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 16% | 0.16 |  |  |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | 0 | 12% | 0.17 |  |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 19% | 0.19 |  |  |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | 0 | 28% | 0.8 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | 0 | 64% | 2.08 | device.spring | evasive +5 | treads -5<br>frame.L -5 |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | 0 | 16% | 0.16 |  |  |  |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | 0 | 9% | 0.14 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | 0 | 99% | 3.52 |  |  | stage.blocks -6 |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 41% | 2.14 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 23% | 1.01 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | 0 | 62% | 1.51 |  |  |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | 0 | 87% | 2.94 |  | stage.factory +5 | stage.blocks -5 |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | 0 | 54% | 2.53 |  | frame.L +6<br>treads +6 | evasive -5 |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 42% | 2.16 |  |  |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | 0 | 96% | 2.76 | sub.net |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | 0 | 76% | 1.73 | device.spring |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 15% | 0.49 |  |  |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | 0 | 46% | 1.32 |  |  |  |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | 0 | 98% | 6.65 |  | frame.S +5<br>stage.corridor +5 | evasive -8<br>stage.town -5 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | 0 | 96% | 6.4 |  | stage.corridor +8<br>frame.S +7 | stage.blocks -7 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | 0 | 90% | 2.51 | main.hammer | guard +7<br>stage.town +5 | evasive -14<br>armor -9 |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | 0 | 52% | 1.76 | main.hammer |  | treads -7<br>frame.L -7 |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | 0 | 41% | 2.15 |  |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | 0 | 72% | 2.06 |  |  | stage.blocks -7 |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | 0 | 28% | 0.49 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 3% | 0.04 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 1% | 0.01 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 3% | 0.05 | sub.shime |  |  |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | 0 | 22% | 0.54 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | 0 | 1% | 0.02 | sub.shime |  |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | 0 | 11% | 0.25 | device.mine |  | treads -6<br>frame.L -6 |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | 0 | 98% | 9.28 |  | evasive +7 |  |
| emelee>guard | 敵が近接武器 | 盾を構える | 0 | 23% | 2.44 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 78% | 4.49 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | 0 | 73% | 5.5 |  |  | stage.blocks -5 |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | 0 | 17% | 1.09 |  |  |  |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | 0 | 33% | 1.17 |  |  |  |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | 0 | 16% | 1.49 |  |  |  |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | 0 | 11% | 0.68 |  |  |  |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | 0 | 23% | 2.53 | legs.booster |  |  |
| wall>dodge | 自分が壁際 | 回避ダッシュ | 0 | 94% | 6.46 | legs.booster |  | stage.corridor -9 |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | 0 | 32% | 0.79 | legs.booster |  |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | 0 | 15% | 1.2 | legs.booster |  |  |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | 0 | 45% | 1.86 | legs.booster |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 42% | 4.02 |  |  |  |
| far>hold | 敵が射程外 | その場に留まる | -1 | 100% | 2.38 |  | stage.factory +11 | stage.blocks -5 |
| wall>hold | 自分が壁際 | その場に留まる | -1 | 95% | 1.06 |  | frame.S +7<br>stage.factory +6 | treads -7<br>frame.L -7 |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | -1 | 17% | 1.02 |  |  | evasive -6 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | -1 | 82% | 6.32 |  |  | stage.blocks -6 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 42% | 4.19 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -1 | 98% | 3.89 | sub.net |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | -1 | 99% | 4.64 | sub.wire |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 73% | 2.94 |  | stage.town +6 | evasive -7<br>stage.blocks -5 |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | -1 | 17% | 1.09 |  |  |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | -1 | 82% | 7.42 |  |  | evasive -6 |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | -1 | 33% | 0.97 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -1 | 98% | 3.81 | sub.net |  | stage.corridor -5 |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -1 | 42% | 4.06 |  |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | -1 | 76% | 2.34 | device.spring | stage.town +5 |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | -1 | 66% | 1.51 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -1 | 73% | 2.57 |  | stage.desk +7 | treads -5<br>frame.L -5 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | -1 | 46% | 5.15 |  |  | stage.blocks -5 |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | -1 | 14% | 0.92 |  |  |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | -1 | 36% | 3.94 |  |  |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -1 | 81% | 3.05 | sub.net |  |  |
| always>focus | 常に | 集中射撃 | -1 | 100% | 6.28 |  | armor +5<br>device +5 | evasive -5 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | -1 | 95% | 2.63 |  | stage.town +5 |  |
| wall>focus | 自分が壁際 | 集中射撃 | -1 | 94% | 3.49 |  | stage.town +6 | stage.open -6 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | -1 | 72% | 2.27 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | -1 | 17% | 0.71 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | -1 | 79% | 3.42 |  |  | evasive -5 |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | -1 | 11% | 0.18 |  |  |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | -1 | 96% | 4.18 |  |  |  |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -1 | 96% | 4.88 |  | stage.corridor +6 | stage.blocks -6<br>evasive -5 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -1 | 91% | 5.29 |  | frame.S +8<br>stage.factory +6 |  |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -1 | 78% | 2.86 |  | stage.open +9<br>armor +5 | evasive -6<br>frame.S -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -1 | 23% | 1.17 | main.hammer | guard +6<br>stage.factory +6 | stage.town -8<br>evasive -7 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | -1 | 16% | 0.73 | main.hammer |  |  |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -1 | 87% | 3.79 | main.hammer | stage.town +7<br>device +5 | evasive -11<br>treads -6 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 43% | 2.17 | main.hammer |  | evasive -15 |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | -1 | 95% | 2.46 |  |  |  |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | -1 | 46% | 1.04 |  |  | stage.corridor -5 |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -1 | 76% | 2.72 | device.spring | stage.town +5 |  |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | -2 | 56% | 0.59 |  |  | stage.open -8 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | -2 | 54% | 5.44 |  |  | stage.open -5 |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | -2 | 91% | 1.3 |  | stage.factory +5 | stage.open -5 |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -2 | 56% | 0.59 |  | stage.desk +5 | treads -8<br>frame.L -8 |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 42% | 3.8 |  |  |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -2 | 73% | 4.06 |  |  | stage.corridor -5 |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -2 | 54% | 5.66 |  |  | stage.blocks -6 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | -2 | 17% | 1.05 |  |  | evasive -7 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | -2 | 82% | 6.32 |  | stage.factory +6 | stage.blocks -6<br>treads -5 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -2 | 76% | 2.37 | device.spring |  |  |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -2 | 90% | 2.21 |  | stage.factory +6 | stage.blocks -6 |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -2 | 98% | 3.99 | sub.net |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | -2 | 42% | 3.89 |  |  |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | -2 | 88% | 2.94 |  | stage.desk +6 |  |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | -2 | 54% | 5.64 |  |  |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | -2 | 42% | 4.09 |  |  |  |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | -2 | 99% | 4.59 |  | stage.factory +7<br>stage.desk +6 |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -2 | 42% | 4.06 |  |  | evasive -5 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -2 | 73% | 3.59 |  |  | stage.blocks -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | -2 | 82% | 6.35 |  | stage.corridor +5 | stage.blocks -5 |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -2 | 98% | 3.79 | sub.net |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -2 | 36% | 3.6 |  |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -2 | 74% | 2.98 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | -2 | 69% | 5.87 |  |  | evasive -5 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 74% | 2 |  |  |  |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -2 | 76% | 0.92 |  | stage.factory +8 |  |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -2 | 37% | 0.79 |  |  | stage.corridor -7<br>treads -5 |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | -2 | 81% | 0.83 |  |  | treads -5<br>frame.L -5 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | -2 | 89% | 2.33 |  |  |  |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -2 | 43% | 1.96 |  |  | stage.blocks -5 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -2 | 0% | 0 | sub.net | stage.desk +5 | stage.corridor -5 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | -2 | 0% | 0 | sub.wire | armor +5<br>frame.L +5 |  |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -2 | 87% | 2.79 | main.hammer | stage.desk +9<br>device +7 | evasive -25<br>frame.S -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | -2 | 38% | 0.55 | main.hammer |  |  |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -2 | 48% | 1.4 | main.hammer |  | evasive -8<br>treads -6 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -2 | 98% | 4.19 | main.hammer sub.wire | armor +13<br>frame.L +13 | evasive -13<br>frame.S -12 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -2 | 49% | 0.71 | main.hammer | stage.corridor +5 |  |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -2 | 15% | 0.55 | main.hammer |  | stage.factory -11 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -2 | 96% | 3.38 | main.hammer | stage.open +6 | evasive -16 |
| eguard>guard | 敵がシールド中 | 盾を構える | -2 | 41% | 6.48 |  |  |  |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | -2 | 91% | 10.48 |  | stage.factory +6 | stage.open -5 |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -3 | 46% | 0.64 |  |  |  |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -3 | 96% | 0.97 |  | stage.factory +5 | treads -8<br>frame.L -8 |
| wall>approach | 自分が壁際 | 接近する | -3 | 95% | 3.96 |  | stage.factory +13<br>melee +5 | stage.open -7<br>treads -5 |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | -3 | 46% | 1.15 |  |  | stage.corridor -6<br>treads -5 |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | -3 | 91% | 1.18 |  |  |  |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | -3 | 46% | 1.15 |  |  | stage.corridor -7 |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | -3 | 98% | 1.04 |  | melee +8<br>stage.desk +5 | treads -5<br>stage.corridor -5 |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -3 | 88% | 2.72 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -3 | 54% | 5.58 |  |  |  |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -3 | 91% | 1.19 |  |  |  |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | -3 | 46% | 0.94 |  |  |  |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -3 | 82% | 0.82 |  |  | treads -6<br>frame.L -6 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -3 | 79% | 0.79 |  |  | stage.corridor -5 |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -3 | 83% | 4.43 |  |  |  |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -3 | 73% | 5.04 |  | armor +6<br>frame.L +6 | frame.S -7 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -3 | 83% | 3.36 | main.hammer | stage.corridor +11<br>stage.town +5 | evasive -14<br>stage.factory -9 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -3 | 59% | 2.34 | main.hammer | stage.corridor +6<br>stage.town +5 | stage.factory -9<br>treads -6 |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -3 | 56% | 3.37 |  |  |  |
| wall>guard | 自分が壁際 | 盾を構える | -3 | 94% | 8.57 |  | stage.factory +9 | stage.blocks -7 |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -3 | 90% | 3.45 |  | stage.factory +5 |  |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | -4 | 96% | 0.97 |  | stage.factory +6<br>melee +5 | stage.corridor -5 |
| far>strafe | 敵が射程外 | 横に回り込む | -4 | 100% | 5.06 |  | stage.factory +8<br>melee +5 | stage.open -7<br>evasive -6 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | -4 | 82% | 6.48 |  | melee +5 | stage.open -6<br>evasive -6 |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | -4 | 90% | 2.32 |  | stage.open +9 | stage.corridor -6<br>stage.blocks -5 |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -4 | 99% | 4.44 |  |  |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -4 | 90% | 2.37 |  |  |  |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -4 | 46% | 0.46 |  |  | treads -5<br>frame.L -5 |
| far>hide | 敵が射程外 | 障害物に隠れる | -4 | 83% | 3.65 |  | stage.corridor +5 |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | -4 | 79% | 4.82 |  |  |  |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -4 | 96% | 6.94 |  | stage.corridor +8<br>armor +7 | stage.blocks -6 |
| always>lunge | 常に | 踏み込み | -4 | 100% | 6.48 | main.hammer | device +7<br>guard +7 | evasive -25<br>frame.S -6 |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -4 | 64% | 2.32 | main.hammer | stage.open +8 | evasive -15 |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -4 | 45% | 2.42 |  |  | treads -5<br>frame.L -5 |
| far>approach | 敵が射程外 | 接近する | -5 | 100% | 5.52 |  | melee +5<br>stage.factory +5 | stage.open -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | -5 | 99% | 1.02 |  | melee +8 | treads -6<br>frame.L -6 |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -5 | 95% | 2.89 |  | melee +5<br>stage.desk +5 | stage.open -5 |
| far>focus | 敵が射程外 | 集中射撃 | -5 | 100% | 3.86 |  | melee +5 | evasive -5 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -5 | 52% | 4.57 |  | melee +6<br>evasive +5 | stage.town -5<br>frame.S -5 |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -5 | 46% | 2.15 |  | melee +5<br>stage.desk +5 | stage.blocks -7 |
| far>lunge | 敵が射程外 | 踏み込み | -5 | 100% | 6.48 | main.hammer | guard +7<br>device +6 | evasive -26<br>frame.S -6 |
| wall>lunge | 自分が壁際 | 踏み込み | -5 | 84% | 3.15 | main.hammer | stage.corridor +7<br>stage.open +5 | evasive -11<br>stage.factory -8 |
| always>strafe | 常に | 横に回り込む | -6 | 100% | 1.07 |  | melee +7<br>evasive +5 | treads -7<br>frame.L -7 |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -6 | 96% | 0.98 |  | melee +7 |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -6 | 56% | 0.59 |  | melee +7<br>stage.factory +5 | stage.blocks -6<br>treads -5 |
| wall>strafe | 自分が壁際 | 横に回り込む | -6 | 95% | 3.79 |  | melee +6 |  |
| always>keep | 常に | 射程ギリギリを保つ | -6 | 100% | 1.09 |  | stage.factory +9<br>melee +6 | stage.blocks -5 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -6 | 99% | 1.02 |  | melee +6 | stage.open -6 |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -6 | 96% | 0.97 |  | melee +6 |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -6 | 100% | 3.83 |  | stage.factory +8<br>melee +7 |  |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -6 | 98% | 1.05 |  | melee +6 | stage.open -7 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -6 | 58% | 2.71 |  | melee +8<br>stage.factory +8 | stage.blocks -8 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -6 | 72% | 2 | device.spring | melee +6<br>stage.factory +5 | stage.open -8<br>treads -6 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -6 | 16% | 1.12 |  | stage.factory +13<br>melee +8 | stage.blocks -7 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -6 | 96% | 5.83 |  | stage.factory +7<br>melee +6 | stage.open -7<br>treads -5 |
| far>guard | 敵が射程外 | 盾を構える | -6 | 100% | 6.41 |  | stage.factory +7<br>melee +6 | stage.open -6<br>stage.blocks -6 |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -7 | 56% | 0.59 |  | melee +7 | stage.open -7 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -7 | 19% | 0.5 |  | melee +7<br>stage.factory +6 | stage.blocks -5<br>evasive -5 |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | -7 | 100% | 5.29 | main.hammer | stage.desk +7<br>device +6 | evasive -25<br>stage.blocks -8 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -8 | 2% | 0.06 |  | melee +8<br>device +6 | stage.blocks -5 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -8 | 23% | 1.94 |  | melee +11<br>device +6 | stage.blocks -6 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -8 | 0% | 0 |  | melee +8<br>device +6 | stage.blocks -5 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -8 | 0% | 0.01 |  | melee +8<br>device +6 | stage.blocks -5 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -8 | 2% | 0.07 |  | melee +8<br>device +6 | stage.blocks -5 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -9 | 1% | 0.05 |  | melee +9<br>device +6 |  |
| near>lunge | 敵が近い（120以内） | 踏み込み | -12 | 100% | 4.95 | main.hammer | stage.corridor +9 | evasive -22<br>stage.factory -6 |
