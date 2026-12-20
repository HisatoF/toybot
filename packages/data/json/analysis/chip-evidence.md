# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.80.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| always>retreat | 常に | 距離をとる | +15 | 100% | 3.01 |  |  |  |
| always>jump | 常に | ジャンプ（着地で押しのける） | +15 | 100% | 6.65 |  |  | stage.town -7 |
| always>hold | 常に | その場に留まる | +14 | 100% | 1.76 |  |  | stage.town -6 |
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +14 | 99% | 3.63 | sub.shime |  |  |
| always>place | 常に | 設置物を置く | +14 | 100% | 4.63 | device.mine | frame.S +13<br>melee +5 | treads -12<br>frame.L -12 |
| always>approach | 常に | 接近する | +12 | 100% | 1.05 |  |  | stage.town -10<br>armor -6 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +11 | 99% | 3.59 | device.mine | melee +5<br>stage.desk +5 | stage.town -5 |
| late>hold | 試合の後半（12秒から） | その場に留まる | +10 | 98% | 1.38 |  |  |  |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +10 | 73% | 1.82 | sub.shime |  |  |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +9 | 98% | 4.02 |  |  |  |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +9 | 99% | 3.34 | sub.wire device.mine |  |  |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +8 | 88% | 3.4 |  |  | stage.blocks -8 |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +8 | 97% | 3.65 | sub.wire |  |  |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +8 | 98% | 4.41 |  |  | stage.blocks -6 |
| always>finish | 常に | 締めの一発 | +8 | 100% | 6.51 | sub.shime |  |  |
| late>place | 試合の後半（12秒から） | 設置物を置く | +8 | 98% | 3.36 | device.mine | frame.S +6 | treads -10<br>frame.L -10 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +8 | 61% | 6.49 |  |  |  |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +8 | 61% | 5.04 | legs.booster | frame.L +13<br>treads +13 | melee -5 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +7 | 98% | 2.34 |  |  | stage.town -7<br>stage.blocks -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +7 | 83% | 3.64 |  |  | stage.town -7 |
| near>place | 敵が近い（120以内） | 設置物を置く | +7 | 80% | 2.41 | device.mine | melee +6 |  |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | +6 | 99% | 4.41 |  |  | stage.blocks -6 |
| late>approach | 試合の後半（12秒から） | 接近する | +6 | 98% | 1.01 |  |  | stage.blocks -7 |
| far>retreat | 敵が射程外 | 距離をとる | +6 | 100% | 3.62 |  |  |  |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +6 | 98% | 3.75 |  |  | stage.town -8 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +6 | 85% | 2.08 |  |  |  |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +6 | 88% | 2.72 | device.mine | frame.S +9 | treads -9<br>frame.L -9 |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +6 | 83% | 2.81 | device.mine | stage.desk +5 |  |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +6 | 96% | 3.01 | sub.net device.mine | melee +5 |  |
| always>guard | 常に | 盾を構える | +6 | 100% | 17.43 |  |  |  |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +6 | 87% | 8.08 |  |  |  |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +6 | 87% | 6.48 | legs.booster | stage.open +8 | stage.corridor -6<br>melee -6 |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | +5 | 99% | 1.27 |  |  | stage.town -9 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | +5 | 51% | 0.6 |  |  |  |
| near>hold | 敵が近い（120以内） | その場に留まる | +5 | 91% | 2.7 |  |  | stage.town -6 |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 82% | 2.84 |  |  |  |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +5 | 99% | 3.79 | sub.shime |  |  |
| far>finish | 敵が射程外 | 締めの一発 | +5 | 72% | 3.53 | sub.shime |  |  |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +5 | 86% | 3.18 | sub.shime |  |  |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +5 | 97% | 4.53 | sub.shime |  |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +5 | 42% | 1.55 | device.mine |  | treads -5<br>frame.L -5 |
| far>place | 敵が射程外 | 設置物を置く | +5 | 100% | 2.59 | device.mine | frame.S +7<br>stage.desk +6 | armor -5 |
| wall>hold | 自分が壁際 | その場に留まる | +4 | 94% | 1.51 |  |  | stage.blocks -6 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | +4 | 90% | 3.17 |  |  | stage.town -6 |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +4 | 99% | 2.08 |  |  | stage.town -8 |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +4 | 50% | 1.42 |  |  |  |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +4 | 100% | 3.05 |  |  | stage.town -6 |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +4 | 59% | 3.05 |  |  | stage.town -5 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +4 | 96% | 3.29 | sub.net |  |  |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +4 | 97% | 2.81 | sub.shime |  |  |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +4 | 32% | 0.91 | sub.shime |  |  |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +4 | 81% | 3.54 | sub.shime |  |  |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +4 | 98% | 3.09 | device.mine |  |  |
| emelee>place | 敵が近接武器 | 設置物を置く | +4 | 23% | 1.15 | device.mine | melee +10 |  |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +4 | 59% | 2.31 | device.mine |  |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +4 | 41% | 1.56 | device.mine |  |  |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +4 | 98% | 7.99 | legs.booster |  |  |
| far>dodge | 敵が射程外 | 回避ダッシュ | +4 | 100% | 5.2 | legs.booster |  |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | +4 | 77% | 2.84 | device.spring legs.booster | frame.S +6 |  |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +4 | 98% | 6.63 | legs.booster |  |  |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | +3 | 97% | 1.11 |  |  |  |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | +3 | 90% | 2.99 |  |  | stage.blocks -6 |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | +3 | 87% | 6.35 |  |  |  |
| hp50>approach | 自分の耐久が半分以下 | 接近する | +3 | 99% | 1.02 |  |  |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +3 | 87% | 7.26 |  |  |  |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | +3 | 81% | 2.14 |  |  |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | +3 | 41% | 1.92 |  |  |  |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +3 | 93% | 3.31 |  |  |  |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +3 | 83% | 2.26 |  |  | stage.town -6<br>stage.blocks -6 |
| wall>place | 自分が壁際 | 設置物を置く | +3 | 94% | 2.86 | device.mine |  | stage.blocks -5 |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +3 | 83% | 2.08 | device.mine |  | stage.town -7 |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +3 | 26% | 0.73 | device.mine |  |  |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +3 | 86% | 2.17 | device.mine |  |  |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +3 | 92% | 3.21 | device.mine | stage.desk +8 | stage.open -5<br>stage.blocks -5 |
| late>guard | 試合の後半（12秒から） | 盾を構える | +3 | 98% | 10.86 |  |  |  |
| always>dodge | 常に | 回避ダッシュ | +3 | 100% | 14.01 | legs.booster | stage.open +9 | stage.corridor -8 |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | +3 | 98% | 4.01 | sub.net legs.booster |  |  |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +3 | 98% | 4.84 | sub.wire legs.booster |  |  |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +3 | 86% | 3.21 | legs.booster |  | stage.corridor -5 |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +3 | 96% | 8.99 | legs.booster |  |  |
| far>hold | 敵が射程外 | その場に留まる | +2 | 100% | 3.03 |  |  | stage.town -7<br>stage.blocks -7 |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | +2 | 42% | 3.28 |  |  |  |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | +2 | 86% | 1.76 |  |  | stage.blocks -5 |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +2 | 51% | 0.89 |  |  |  |
| near>retreat | 敵が近い（120以内） | 距離をとる | +2 | 91% | 3.04 |  |  | stage.town -5 |
| wall>retreat | 自分が壁際 | 距離をとる | +2 | 94% | 2.38 |  |  | stage.town -5 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +2 | 90% | 3.87 |  |  | stage.blocks -5 |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +2 | 99% | 5.43 |  |  | stage.blocks -6 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +2 | 87% | 6.43 |  |  | stage.town -5 |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | +2 | 91% | 2.81 |  |  |  |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | +2 | 9% | 0.19 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +2 | 50% | 1.42 |  |  | stage.town -5 |
| wall>focus | 自分が壁際 | 集中射撃 | +2 | 93% | 3.14 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +2 | 83% | 3.03 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +2 | 97% | 2.79 | sub.wire |  |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +2 | 98% | 3.53 |  |  | stage.blocks -5 |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | +2 | 85% | 2.06 |  |  | stage.blocks -7 |
| always>sub | 常に | サブ武器を撃つ | +2 | 99% | 10.76 |  |  |  |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | +2 | 52% | 1.53 | main.hammer | stage.open +7 |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +2 | 95% | 2.52 |  |  | stage.blocks -7 |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | +2 | 41% | 1.86 |  |  |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +2 | 15% | 0.71 |  |  |  |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | +2 | 91% | 3.92 |  |  |  |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | +2 | 11% | 0.38 |  |  |  |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | +2 | 36% | 0.71 |  |  |  |
| near>finish | 敵が近い（120以内） | 締めの一発 | +2 | 75% | 2.32 | sub.shime |  |  |
| wall>finish | 自分が壁際 | 締めの一発 | +2 | 93% | 3.61 | sub.shime |  |  |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +2 | 56% | 2.77 | sub.shime |  |  |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +2 | 97% | 4.49 | sub.shime |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +2 | 15% | 0.53 | device.mine | stage.factory +5 |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | +2 | 89% | 7.59 |  |  | stage.blocks -9 |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | +2 | 12% | 0.68 |  |  |  |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +2 | 91% | 5.43 | legs.booster |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +2 | 83% | 2.89 | legs.booster |  |  |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +2 | 43% | 3.52 | legs.booster |  |  |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | +2 | 34% | 0.89 | legs.booster |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | +1 | 23% | 0.29 |  |  |  |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +1 | 83% | 3.17 |  |  | stage.town -6 |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | +1 | 61% | 5.45 |  |  |  |
| jread>hold | 自分がジャスト防御した直後 | その場に留まる | +1 | 28% | 0.41 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | +1 | 98% | 3.74 | sub.net |  |  |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +1 | 99% | 4.44 | sub.wire |  |  |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | +1 | 15% | 0.2 |  |  |  |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | +1 | 12% | 0.18 |  |  |  |
| hp30>approach | 自分の耐久が3割以下 | 接近する | +1 | 97% | 0.99 |  |  |  |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | +1 | 51% | 0.51 |  |  |  |
| nolos>approach | 敵が障害物で見えない | 接近する | +1 | 83% | 3.69 |  |  | stage.blocks -7 |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | +1 | 87% | 6.3 |  |  |  |
| jread>approach | 自分がジャスト防御した直後 | 接近する | +1 | 29% | 0.43 |  |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | +1 | 99% | 4.25 | sub.wire |  |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | +1 | 15% | 0.16 |  |  |  |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | +1 | 92% | 1.34 |  |  |  |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | +1 | 12% | 0.16 |  |  |  |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | +1 | 36% | 0.74 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | +1 | 23% | 0.37 |  |  |  |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 61% | 6.14 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | +1 | 98% | 3.74 | sub.net |  |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +1 | 86% | 2.3 |  |  |  |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +1 | 92% | 2.28 |  |  |  |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | +1 | 12% | 0.25 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 23% | 0.23 |  |  |  |
| near>strafe | 敵が近い（120以内） | 横に回り込む | +1 | 91% | 2.84 |  |  |  |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | +1 | 61% | 5.69 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +1 | 99% | 4.39 | sub.wire |  |  |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | +1 | 12% | 0.16 |  |  |  |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | +1 | 87% | 6.29 |  |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | +1 | 79% | 2.97 | device.spring |  |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | +1 | 12% | 0.19 |  |  |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | +1 | 79% | 2.46 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +1 | 73% | 5.99 |  |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | +1 | 82% | 3.38 | sub.wire |  |  |
| always>focus | 常に | 集中射撃 | +1 | 100% | 6.01 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +1 | 98% | 3.32 |  |  |  |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | +1 | 95% | 2.45 |  |  |  |
| far>focus | 敵が射程外 | 集中射撃 | +1 | 100% | 3.37 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +1 | 82% | 2.14 |  |  |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +1 | 97% | 2.59 | sub.net |  |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | +1 | 91% | 3.48 |  |  |  |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | +1 | 11% | 0.25 |  |  |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | +1 | 36% | 0.66 |  |  |  |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | +1 | 96% | 7.25 |  |  | stage.town -8<br>stage.blocks -6 |
| far>lunge | 敵が射程外 | 踏み込み | +1 | 100% | 5.14 | main.hammer | stage.desk +6<br>frame.L +5 | evasive -13<br>melee -8 |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | +1 | 57% | 2.02 | main.hammer |  |  |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +1 | 23% | 1.13 |  |  |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +1 | 14% | 0.56 |  |  |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +1 | 65% | 2.15 | sub.shime |  |  |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +1 | 16% | 0.64 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | +1 | 3% | 0.08 | sub.shime |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +1 | 14% | 0.51 | device.mine |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | +1 | 41% | 3.44 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +1 | 83% | 4.31 |  |  |  |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +1 | 99% | 4.45 | sub.wire |  |  |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +1 | 99% | 7.41 |  |  | stage.town -6 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +1 | 96% | 5.64 | legs.booster |  |  |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | +1 | 50% | 3.24 | legs.booster |  |  |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +1 | 42% | 3.05 | legs.booster |  |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +1 | 92% | 7.99 | legs.booster |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | 0 | 41% | 3.23 |  |  |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 14% | 0.77 |  |  |  |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | 0 | 79% | 2.89 | device.spring |  |  |
| edev>hold | 敵が自分の装置の近く | その場に留まる | 0 | 0% | 0 |  |  |  |
| mydev>hold | 自分の装置が場にある | その場に留まる | 0 | 0% | 0 |  |  |  |
| charged>hold | ため撃ちが満タン | その場に留まる | 0 | 0% | 0 |  |  |  |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | 0 | 92% | 1.62 |  |  |  |
| emelee>approach | 敵が近接武器 | 接近する | 0 | 23% | 0.23 |  |  |  |
| near>approach | 敵が近い（120以内） | 接近する | 0 | 91% | 1.94 |  |  | stage.town -7 |
| wall>approach | 自分が壁際 | 接近する | 0 | 94% | 3.14 |  |  | stage.blocks -7 |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 14% | 0.76 |  |  |  |
| edev>approach | 敵が自分の装置の近く | 接近する | 0 | 0% | 0 |  |  |  |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | 0 | 99% | 4.87 |  |  |  |
| mydev>approach | 自分の装置が場にある | 接近する | 0 | 0% | 0 |  |  |  |
| charged>approach | ため撃ちが満タン | 接近する | 0 | 0% | 0 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 97% | 1.59 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | 0 | 14% | 0.78 |  |  |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | 0 | 42% | 3.49 |  |  |  |
| jread>retreat | 自分がジャスト防御した直後 | 距離をとる | 0 | 28% | 0.43 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | 0 | 99% | 4.36 | sub.wire |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | 0 | 79% | 2.93 | device.spring |  |  |
| edev>retreat | 敵が自分の装置の近く | 距離をとる | 0 | 0% | 0 |  |  |  |
| mydev>retreat | 自分の装置が場にある | 距離をとる | 0 | 0% | 0 |  |  |  |
| charged>retreat | ため撃ちが満タン | 距離をとる | 0 | 0% | 0 |  |  |  |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | 0 | 15% | 0.24 |  |  |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | 0 | 35% | 0.65 |  |  |  |
| far>strafe | 敵が射程外 | 横に回り込む | 0 | 100% | 4.52 |  |  |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | 0 | 83% | 3.7 |  |  | stage.blocks -5 |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 14% | 0.69 |  |  |  |
| jread>strafe | 自分がジャスト防御した直後 | 横に回り込む | 0 | 29% | 0.42 |  |  |  |
| edev>strafe | 敵が自分の装置の近く | 横に回り込む | 0 | 0% | 0 |  |  |  |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | 0 | 86% | 2.06 |  |  |  |
| mydev>strafe | 自分の装置が場にある | 横に回り込む | 0 | 0% | 0 |  |  |  |
| charged>strafe | ため撃ちが満タン | 横に回り込む | 0 | 0% | 0 |  |  |  |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | 0 | 92% | 1.18 |  |  |  |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | 0 | 36% | 0.74 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 23% | 0.23 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | 0 | 61% | 5.63 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 14% | 0.72 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | 0 | 42% | 3.24 |  |  |  |
| jread>keep | 自分がジャスト防御した直後 | 射程ギリギリを保つ | 0 | 29% | 0.43 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | 0 | 99% | 4.46 | sub.wire |  |  |
| edev>keep | 敵が自分の装置の近く | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | 0 | 86% | 1.98 |  |  | stage.blocks -5 |
| mydev>keep | 自分の装置が場にある | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| charged>keep | ため撃ちが満タン | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | 0 | 15% | 0.16 |  |  |  |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | 0 | 36% | 0.71 |  |  |  |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | 0 | 82% | 1.79 |  |  | stage.blocks -6<br>stage.town -5 |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | 0 | 80% | 1.41 |  |  |  |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | 0 | 41% | 0.77 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | 0 | 35% | 2.87 |  |  |  |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 19% | 0.29 |  |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | 0 | 83% | 3.62 |  |  | stage.blocks -5 |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | 0 | 51% | 5.22 |  |  |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 12% | 0.81 |  |  |  |
| jread>hide | 自分がジャスト防御した直後 | 障害物に隠れる | 0 | 24% | 0.34 |  |  |  |
| edev>hide | 敵が自分の装置の近く | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| mydev>hide | 自分の装置が場にある | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| charged>hide | ため撃ちが満タン | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | 0 | 15% | 0.3 |  |  |  |
| eguard>focus | 敵がシールド中 | 集中射撃 | 0 | 41% | 1.73 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 23% | 0.99 |  |  |  |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | 0 | 83% | 2.43 |  |  |  |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | 0 | 59% | 2.36 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | 0 | 14% | 0.46 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | 0 | 41% | 1.7 |  |  |  |
| jread>focus | 自分がジャスト防御した直後 | 集中射撃 | 0 | 6% | 0.06 |  |  |  |
| edev>focus | 敵が自分の装置の近く | 集中射撃 | 0 | 0% | 0 |  |  |  |
| mydev>focus | 自分の装置が場にある | 集中射撃 | 0 | 0% | 0 |  |  |  |
| charged>focus | ため撃ちが満タン | 集中射撃 | 0 | 0% | 0 |  |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 15% | 0.54 |  |  |  |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | 0 | 98% | 5.9 |  |  | stage.blocks -6 |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | 0 | 0% | 0 | sub.wire |  |  |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | 0 | 97% | 5.23 |  |  | stage.town -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | 0 | 76% | 1.69 | main.hammer | stage.desk +5<br>stage.open +5 | evasive -6<br>stage.town -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | 0 | 71% | 1.06 | main.hammer | stage.corridor +5 | stage.town -8<br>melee -6 |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | 0 | 14% | 0.63 | main.hammer |  |  |
| jread>lunge | 自分がジャスト防御した直後 | 踏み込み | 0 | 7% | 0.11 | main.hammer |  |  |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | 0 | 73% | 2.17 | main.hammer device.spring |  | stage.factory -7 |
| edev>lunge | 敵が自分の装置の近く | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 1% | 0.02 | main.hammer |  |  |
| mydev>lunge | 自分の装置が場にある | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| charged>lunge | ため撃ちが満タン | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| jread>jump | 自分がジャスト防御した直後 | ジャンプ（着地で押しのける） | 0 | 6% | 0.07 |  |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 77% | 2.55 | device.spring |  | stage.desk -7<br>frame.S -5 |
| edev>jump | 敵が自分の装置の近く | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| mydev>jump | 自分の装置が場にある | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| charged>jump | ため撃ちが満タン | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 11% | 0.38 | sub.shime |  |  |
| emelee>finish | 敵が近接武器 | 締めの一発 | 0 | 23% | 1.01 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 1% | 0.04 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 9% | 0.33 | sub.shime |  |  |
| jread>finish | 自分がジャスト防御した直後 | 締めの一発 | 0 | 5% | 0.06 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| edev>finish | 敵が自分の装置の近く | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| mydev>finish | 自分の装置が場にある | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| charged>finish | ため撃ちが満タン | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | 0 | 34% | 0.77 | sub.shime |  |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | 0 | 95% | 2.32 | device.mine |  |  |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | 0 | 48% | 1.25 | device.mine |  |  |
| jread>place | 自分がジャスト防御した直後 | 設置物を置く | 0 | 5% | 0.05 | device.mine |  |  |
| edev>place | 敵が自分の装置の近く | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| mydev>place | 自分の装置が場にある | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| charged>place | ため撃ちが満タン | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | 0 | 11% | 0.28 | device.mine |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | 0 | 99% | 8.49 |  |  |  |
| emelee>guard | 敵が近接武器 | 盾を構える | 0 | 23% | 2.48 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 91% | 6.42 |  |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | 0 | 15% | 0.79 |  |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | 0 | 42% | 4.19 |  |  |  |
| jread>guard | 自分がジャスト防御した直後 | 盾を構える | 0 | 29% | 0.4 |  |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | 0 | 97% | 3.95 | sub.net |  |  |
| edev>guard | 敵が自分の装置の近く | 盾を構える | 0 | 0% | 0 |  |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | 0 | 85% | 2.86 |  |  | stage.blocks -5 |
| mydev>guard | 自分の装置が場にある | 盾を構える | 0 | 0% | 0 |  |  |  |
| charged>guard | ため撃ちが満タン | 盾を構える | 0 | 0% | 0 |  |  |  |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | 0 | 15% | 1.51 |  |  |  |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | 0 | 92% | 9.62 |  |  |  |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | 0 | 35% | 0.96 |  |  |  |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | 0 | 23% | 2.37 | legs.booster |  |  |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | 0 | 91% | 4.81 | legs.booster |  | stage.corridor -5 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | 0 | 94% | 5.98 | legs.booster |  |  |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | 0 | 15% | 0.92 | legs.booster |  |  |
| jread>dodge | 自分がジャスト防御した直後 | 回避ダッシュ | 0 | 25% | 0.37 | legs.booster |  |  |
| edev>dodge | 敵が自分の装置の近く | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| mydev>dodge | 自分の装置が場にある | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| charged>dodge | ため撃ちが満タン | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | 0 | 16% | 1.22 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | 0 | 11% | 0.61 | legs.booster |  |  |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -1 | 35% | 0.7 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | -1 | 41% | 3.21 |  |  |  |
| far>approach | 敵が射程外 | 接近する | -1 | 100% | 4.69 |  |  |  |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | -1 | 61% | 5.77 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 42% | 3.28 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | -1 | 98% | 3.61 | sub.net |  |  |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -1 | 86% | 2 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | -1 | 41% | 3.46 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | -1 | 83% | 3.22 |  |  |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -1 | 97% | 0.99 |  |  |  |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -1 | 51% | 0.51 |  |  | stage.blocks -6 |
| eguard>strafe | 敵がシールド中 | 横に回り込む | -1 | 41% | 3.04 |  |  |  |
| wall>strafe | 自分が壁際 | 横に回り込む | -1 | 94% | 3.07 |  |  |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | -1 | 90% | 3.01 |  |  |  |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | -1 | 42% | 3.26 |  |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -1 | 98% | 3.61 | sub.net |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | -1 | 15% | 0.16 |  |  |  |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | -1 | 98% | 1.02 |  |  | stage.blocks -7 |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -1 | 41% | 3.22 |  |  |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -1 | 94% | 2.55 |  |  |  |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -1 | 90% | 2.77 |  |  | stage.blocks -6 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -1 | 83% | 3.76 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -1 | 98% | 3.73 | sub.net |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -1 | 99% | 4.61 |  |  |  |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -1 | 92% | 1.14 |  |  |  |
| always>hide | 常に | 障害物に隠れる | -1 | 83% | 2.84 |  |  | stage.town -8 |
| wall>hide | 自分が壁際 | 障害物に隠れる | -1 | 78% | 3.35 |  |  |  |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | -1 | 75% | 3.35 |  |  |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | -1 | 35% | 2.83 |  |  |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -1 | 83% | 4.44 |  |  | stage.town -6 |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -1 | 70% | 1.83 |  |  |  |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -1 | 77% | 2.11 |  |  |  |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -1 | 28% | 0.51 |  |  |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | -1 | 88% | 2.82 |  |  |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | -1 | 98% | 3.95 |  |  | stage.blocks -6 |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -1 | 0% | 0 | sub.net |  |  |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -1 | 76% | 2.43 |  |  | stage.blocks -6 |
| charged>sub | ため撃ちが満タン | サブ武器を撃つ | -1 | 79% | 2.03 |  |  | stage.blocks -6 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -1 | 78% | 3.11 | main.hammer |  | stage.open -5<br>evasive -5 |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | -1 | 34% | 0.43 | main.hammer | frame.L +7<br>treads +7 | melee -7<br>stage.blocks -6 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -1 | 15% | 0.58 | main.hammer | frame.L +6<br>treads +6 |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | -1 | 71% | 1.81 | sub.shime device.spring |  |  |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | -1 | 33% | 0.67 | device.mine |  |  |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -1 | 96% | 5.41 |  |  |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -1 | 49% | 3.28 |  |  | stage.town -6 |
| far>guard | 敵が射程外 | 盾を構える | -1 | 100% | 5.86 |  |  | stage.town -5 |
| wall>guard | 自分が壁際 | 盾を構える | -1 | 93% | 7.71 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -1 | 79% | 3.33 | device.spring |  |  |
| always>strafe | 常に | 横に回り込む | -2 | 100% | 1.08 |  |  |  |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | -2 | 99% | 1.02 |  |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | -2 | 79% | 2.92 | device.spring |  | stage.desk -5 |
| always>keep | 常に | 射程ギリギリを保つ | -2 | 100% | 1.1 |  |  |  |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -2 | 99% | 1.02 |  |  |  |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -2 | 97% | 0.99 |  |  |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -2 | 51% | 0.51 |  |  |  |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -2 | 98% | 1.03 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | -2 | 83% | 3.19 |  |  | stage.blocks -7<br>stage.town -5 |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -2 | 81% | 2.88 | sub.net |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -2 | 66% | 2.47 | device.spring |  | frame.S -6 |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | -2 | 77% | 1.96 | device.spring |  |  |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -2 | 96% | 4.41 |  |  | stage.town -5 |
| far>sub | 敵が射程外 | サブ武器を撃つ | -2 | 66% | 4.48 |  |  | stage.blocks -6 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -2 | 74% | 3.3 |  |  |  |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -2 | 93% | 5.37 |  |  | stage.town -8 |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -2 | 85% | 4.42 |  |  |  |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -2 | 39% | 1.48 | main.hammer | stage.desk +7 | stage.open -6<br>evasive -6 |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | -2 | 98% | 3.62 | main.hammer sub.net | stage.corridor +14<br>evasive +6 | melee -9<br>stage.factory -8 |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -2 | 55% | 1.93 | main.hammer | stage.desk +7<br>frame.L +6 | evasive -10<br>stage.town -6 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -3 | 79% | 2.92 | device.spring |  |  |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | -3 | 99% | 4.79 |  |  | stage.blocks -6 |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -3 | 100% | 3.81 |  |  | stage.blocks -6 |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -3 | 32% | 1.38 |  |  | treads -6<br>frame.L -6 |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -3 | 81% | 4.79 |  |  | stage.blocks -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -3 | 88% | 2.83 | main.hammer | stage.desk +11 | melee -7<br>stage.town -6 |
| wall>lunge | 自分が壁際 | 踏み込み | -3 | 81% | 2.76 | main.hammer | frame.L +9<br>treads +9 | stage.factory -9<br>evasive -9 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -3 | 62% | 2.65 | main.hammer | frame.S +5 | stage.town -5 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -3 | 89% | 3.6 | main.hammer | stage.corridor +8<br>frame.L +6 | evasive -12<br>melee -10 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -4 | 16% | 0.99 |  |  | stage.blocks -6<br>treads -5 |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -4 | 98% | 7.17 |  |  | stage.blocks -6 |
| eguard>lunge | 敵がシールド中 | 踏み込み | -4 | 42% | 1.83 | main.hammer | stage.desk +7<br>device +5 | evasive -16<br>stage.blocks -5 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -4 | 23% | 1.33 | main.hammer |  | melee -15<br>evasive -6 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -4 | 98% | 4.12 | main.hammer sub.wire | stage.desk +9<br>stage.town +7 | stage.factory -11<br>evasive -8 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -4 | 98% | 3.7 | main.hammer | frame.S +6<br>stage.desk +6 | evasive -17<br>stage.factory -9 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -5 | 11% | 0.44 |  |  | treads -6<br>frame.L -6 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -5 | 23% | 1.78 |  |  | stage.blocks -5 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -5 | 0% | 0 |  |  | treads -6<br>frame.L -6 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -5 | 56% | 4.01 |  |  | stage.blocks -5 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -5 | 1% | 0.03 |  |  | treads -6<br>frame.L -6 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -5 | 9% | 0.42 |  |  | treads -6<br>frame.L -6 |
| jread>sub | 自分がジャスト防御した直後 | サブ武器を撃つ | -5 | 4% | 0.04 |  |  | treads -6<br>frame.L -6 |
| edev>sub | 敵が自分の装置の近く | サブ武器を撃つ | -5 | 0% | 0 |  |  | treads -6<br>frame.L -6 |
| mydev>sub | 自分の装置が場にある | サブ武器を撃つ | -5 | 0% | 0 |  |  | treads -6<br>frame.L -6 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -5 | 2% | 0.06 |  |  | treads -6<br>frame.L -6 |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -5 | 31% | 0.74 |  |  | treads -5<br>stage.blocks -5 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -6 | 71% | 2.06 | device.spring |  | stage.open -9<br>treads -5 |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -6 | 81% | 2.78 | main.hammer | stage.desk +13<br>frame.L +8 | evasive -15<br>stage.factory -11 |
| always>lunge | 常に | 踏み込み | -8 | 100% | 6.6 | main.hammer | frame.L +11<br>treads +11 | evasive -19<br>melee -11 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -12 | 98% | 5.14 | main.hammer | frame.L +11<br>treads +11 | evasive -25<br>stage.factory -9 |
