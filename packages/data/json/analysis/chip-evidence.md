# AIチップ1枚ずつの効き目（自動対戦、エンジン 0.79.0）

> 生成物。手で直さない（`npm run parts:profile`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード 1。
> 発動＝1回でも発動した試合の割合。20% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。

| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |
|---|---|---|---:|---:|---:|---|---|---|
| always>retreat | 常に | 距離をとる | +18 | 100% | 2.78 |  | frame.S +12 | melee -5 |
| always>hold | 常に | その場に留まる | +16 | 100% | 1.66 |  | frame.S +15 | guard -9 |
| always>place | 常に | 設置物を置く | +16 | 100% | 4.69 | device.mine | frame.S +13<br>stage.corridor +6 | treads -16<br>frame.L -16 |
| always>jump | 常に | ジャンプ（着地で押しのける） | +13 | 100% | 6.5 |  | frame.S +12 | guard -14 |
| epulled>place | 敵を引き寄せた直後 | 設置物を置く | +13 | 98% | 3.38 | sub.wire device.mine |  |  |
| chain3>finish | 自分が連続ヒット中（3ヒット以上） | 締めの一発 | +12 | 98% | 3.73 | sub.shime |  |  |
| always>approach | 常に | 接近する | +11 | 100% | 1.04 |  |  |  |
| ejustatk>place | 敵が攻撃を終えた直後（隙） | 設置物を置く | +10 | 84% | 2.84 | device.mine |  | stage.corridor -8 |
| chain3>place | 自分が連続ヒット中（3ヒット以上） | 設置物を置く | +10 | 99% | 3.62 | device.mine |  | stage.open -5<br>stage.blocks -5 |
| ewind>guard | 敵が溜め中（予備動作） | 盾を構える | +10 | 61% | 6.64 |  |  | melee -5 |
| late>retreat | 試合の後半（12秒から） | 距離をとる | +9 | 98% | 2.14 |  |  |  |
| chain3>jump | 自分が連続ヒット中（3ヒット以上） | ジャンプ（着地で押しのける） | +9 | 99% | 4.28 |  |  | guard -10<br>stage.town -6 |
| chain5>finish | 自分が連続ヒット中（5ヒット以上） | 締めの一発 | +9 | 72% | 1.7 | sub.shime |  |  |
| eslow>place | 敵が足止め中（ネット） | 設置物を置く | +9 | 97% | 3.12 | sub.net device.mine | melee +6 |  |
| late>hold | 試合の後半（12秒から） | その場に留まる | +8 | 98% | 1.34 |  |  | guard -7<br>stage.town -5 |
| ewall>jump | 敵が壁際（端に近い） | ジャンプ（着地で押しのける） | +8 | 87% | 3.42 |  | frame.S +8 | guard -6 |
| ewall>place | 敵が壁際（端に近い） | 設置物を置く | +8 | 87% | 2.68 | device.mine | stage.desk +9 | treads -8<br>stage.corridor -8 |
| late>place | 試合の後半（12秒から） | 設置物を置く | +8 | 99% | 3.24 | device.mine | stage.desk +6 | stage.open -8<br>treads -5 |
| ewind>dodge | 敵が溜め中（予備動作） | 回避ダッシュ | +8 | 61% | 5.03 | legs.booster | frame.L +10<br>treads +10 | stage.desk -5<br>melee -5 |
| ejustatk>jump | 敵が攻撃を終えた直後（隙） | ジャンプ（着地で押しのける） | +7 | 84% | 3.59 |  | frame.S +5 | stage.town -5<br>guard -5 |
| late>jump | 試合の後半（12秒から） | ジャンプ（着地で押しのける） | +7 | 98% | 4.38 |  | frame.S +9 | guard -8 |
| always>finish | 常に | 締めの一発 | +7 | 100% | 6.91 | sub.shime |  |  |
| hp50>place | 自分の耐久が半分以下 | 設置物を置く | +7 | 99% | 3.06 | device.mine | stage.desk +6 | stage.corridor -6<br>treads -5 |
| near>place | 敵が近い（120以内） | 設置物を置く | +7 | 80% | 2.4 | device.mine | melee +5 |  |
| chain3>hold | 自分が連続ヒット中（3ヒット以上） | その場に留まる | +6 | 99% | 4.34 |  |  | guard -5 |
| far>retreat | 敵が射程外 | 距離をとる | +6 | 100% | 3.49 |  |  |  |
| hp50>jump | 自分の耐久が半分以下 | ジャンプ（着地で押しのける） | +6 | 99% | 3.62 |  | frame.S +5 | guard -7 |
| chain5>jump | 自分が連続ヒット中（5ヒット以上） | ジャンプ（着地で押しのける） | +6 | 87% | 2.35 |  |  | guard -8<br>stage.town -6 |
| hp50>finish | 自分の耐久が半分以下 | 締めの一発 | +6 | 98% | 3.81 | sub.shime |  |  |
| ewall>finish | 敵が壁際（端に近い） | 締めの一発 | +6 | 87% | 3.24 | sub.shime |  |  |
| ehp50>place | 敵の耐久が半分以下 | 設置物を置く | +6 | 54% | 1.41 | device.mine | stage.open +5 |  |
| wall>place | 自分が壁際 | 設置物を置く | +6 | 92% | 2.87 | device.mine |  | stage.corridor -6<br>stage.blocks -5 |
| always>guard | 常に | 盾を構える | +6 | 100% | 17.28 |  | evasive +5 | stage.town -5 |
| ejustatk>guard | 敵が攻撃を終えた直後（隙） | 盾を構える | +6 | 86% | 7.85 |  |  |  |
| hp50>hold | 自分の耐久が半分以下 | その場に留まる | +5 | 99% | 1.24 |  | frame.S +7 | stage.town -8<br>guard -7 |
| ewall>hold | 敵が壁際（端に近い） | その場に留まる | +5 | 88% | 2.98 |  | frame.S +5 | guard -5 |
| ewall>approach | 敵が壁際（端に近い） | 接近する | +5 | 88% | 3.02 |  |  |  |
| late>approach | 試合の後半（12秒から） | 接近する | +5 | 98% | 1.01 |  | stage.town +6 |  |
| near>jump | 敵が近い（120以内） | ジャンプ（着地で押しのける） | +5 | 82% | 2.71 |  | frame.S +5 |  |
| ewind>jump | 敵が溜め中（予備動作） | ジャンプ（着地で押しのける） | +5 | 59% | 3.11 |  |  | stage.town -5 |
| eslow>jump | 敵が足止め中（ネット） | ジャンプ（着地で押しのける） | +5 | 97% | 3.36 | sub.net |  |  |
| epulled>jump | 敵を引き寄せた直後 | ジャンプ（着地で押しのける） | +5 | 98% | 3.62 | sub.wire |  |  |
| late>finish | 試合の後半（12秒から） | 締めの一発 | +5 | 98% | 4.68 | sub.shime |  |  |
| emelee>place | 敵が近接武器 | 設置物を置く | +5 | 23% | 1.18 | device.mine | melee +9<br>stage.open +5 | ranged -5<br>frame.S -5 |
| ewind>place | 敵が溜め中（予備動作） | 設置物を置く | +5 | 60% | 2.34 | device.mine |  |  |
| ejustguard>place | 敵の構えが切れた直後 | 設置物を置く | +5 | 41% | 1.56 | device.mine | guard +6 | frame.S -6<br>treads -5 |
| chain5>place | 自分が連続ヒット中（5ヒット以上） | 設置物を置く | +5 | 91% | 2.35 | device.mine |  |  |
| ejustatk>hold | 敵が攻撃を終えた直後（隙） | その場に留まる | +4 | 86% | 6.15 |  |  |  |
| hp30>jump | 自分の耐久が3割以下 | ジャンプ（着地で押しのける） | +4 | 97% | 2.54 |  | frame.S +9 | guard -8 |
| far>jump | 敵が射程外 | ジャンプ（着地で押しのける） | +4 | 100% | 3.02 |  |  | guard -7 |
| hp30>finish | 自分の耐久が3割以下 | 締めの一発 | +4 | 97% | 2.89 | sub.shime |  |  |
| far>finish | 敵が射程外 | 締めの一発 | +4 | 71% | 3.47 | sub.shime |  |  |
| wall>finish | 自分が壁際 | 締めの一発 | +4 | 94% | 3.73 | sub.shime |  |  |
| nolos>place | 敵が障害物で見えない | 設置物を置く | +4 | 83% | 2.08 | device.mine | stage.desk +6 |  |
| behind>place | 自分が押されている（耐久の割合で15%以上負け） | 設置物を置く | +4 | 91% | 2.94 | device.mine | stage.desk +5 |  |
| ejustatk>dodge | 敵が攻撃を終えた直後（隙） | 回避ダッシュ | +4 | 86% | 6.47 | legs.booster | frame.L +5<br>treads +5 | melee -6<br>stage.factory -5 |
| ehp50>hold | 敵の耐久が半分以下 | その場に留まる | +3 | 52% | 0.61 |  |  | stage.town -8<br>guard -6 |
| near>hold | 敵が近い（120以内） | その場に留まる | +3 | 91% | 2.63 |  | frame.S +5 | guard -5 |
| shrink>hold | 場が縮み始めた（縮むステージだけ） | その場に留まる | +3 | 16% | 0.22 |  |  |  |
| ejustatk>approach | 敵が攻撃を終えた直後（隙） | 接近する | +3 | 86% | 6.21 |  |  |  |
| hp50>retreat | 自分の耐久が半分以下 | 距離をとる | +3 | 99% | 1.97 |  |  | stage.town -5 |
| near>retreat | 敵が近い（120以内） | 距離をとる | +3 | 91% | 2.87 |  | frame.S +5 | stage.town -5 |
| near>strafe | 敵が近い（120以内） | 横に回り込む | +3 | 91% | 2.69 |  |  | stage.town -8<br>guard -5 |
| ejustatk>strafe | 敵が攻撃を終えた直後（隙） | 横に回り込む | +3 | 86% | 6.33 |  |  |  |
| epulled>strafe | 敵を引き寄せた直後 | 横に回り込む | +3 | 99% | 4.69 | sub.wire |  |  |
| far>lunge | 敵が射程外 | 踏み込み | +3 | 100% | 5.59 | main.hammer | frame.L +11<br>treads +11 | frame.S -6 |
| eair>lunge | 敵が空中（ジャンプ・浮かされ中） | 踏み込み | +3 | 72% | 2.13 | main.hammer device.spring | melee +5<br>stage.factory +5 | stage.desk -6 |
| wall>jump | 自分が壁際 | ジャンプ（着地で押しのける） | +3 | 96% | 3.37 |  |  | guard -5 |
| ehp50>finish | 敵の耐久が半分以下 | 締めの一発 | +3 | 32% | 0.95 | sub.shime |  |  |
| ejustatk>finish | 敵が攻撃を終えた直後（隙） | 締めの一発 | +3 | 81% | 3.63 | sub.shime |  |  |
| behind>finish | 自分が押されている（耐久の割合で15%以上負け） | 締めの一発 | +3 | 97% | 4.63 | sub.shime |  |  |
| eguard>place | 敵がシールド中 | 設置物を置く | +3 | 42% | 1.58 | device.mine |  | stage.open -5 |
| far>place | 敵が射程外 | 設置物を置く | +3 | 100% | 2.58 | device.mine | stage.open +8<br>frame.S +5 |  |
| eair>place | 敵が空中（ジャンプ・浮かされ中） | 設置物を置く | +3 | 28% | 0.73 | device.mine | frame.L +6<br>treads +6 |  |
| always>dodge | 常に | 回避ダッシュ | +3 | 100% | 13.46 | legs.booster | frame.L +5<br>treads +5 | frame.S -7<br>melee -5 |
| chain3>dodge | 自分が連続ヒット中（3ヒット以上） | 回避ダッシュ | +3 | 99% | 7.03 | legs.booster |  |  |
| late>dodge | 試合の後半（12秒から） | 回避ダッシュ | +3 | 96% | 8.78 | legs.booster |  | stage.factory -6<br>frame.S -5 |
| wall>hold | 自分が壁際 | その場に留まる | +2 | 97% | 1.51 |  |  | guard -5 |
| epulled>hold | 敵を引き寄せた直後 | その場に留まる | +2 | 99% | 4.95 | sub.wire |  |  |
| eair>hold | 敵が空中（ジャンプ・浮かされ中） | その場に留まる | +2 | 79% | 2.98 | device.spring |  |  |
| ahead>hold | 自分が押している（耐久の割合で15%以上勝ち） | その場に留まる | +2 | 12% | 0.18 |  |  |  |
| hp50>approach | 自分の耐久が半分以下 | 接近する | +2 | 99% | 1.01 |  |  |  |
| near>approach | 敵が近い（120以内） | 接近する | +2 | 91% | 2.01 |  |  |  |
| epulled>approach | 敵を引き寄せた直後 | 接近する | +2 | 99% | 4.6 | sub.wire |  |  |
| ahead>approach | 自分が押している（耐久の割合で15%以上勝ち） | 接近する | +2 | 12% | 0.16 |  |  |  |
| ehp50>retreat | 敵の耐久が半分以下 | 距離をとる | +2 | 52% | 0.83 |  |  |  |
| wall>retreat | 自分が壁際 | 距離をとる | +2 | 97% | 2.28 |  |  | stage.town -6 |
| ewall>retreat | 敵が壁際（端に近い） | 距離をとる | +2 | 88% | 3.91 |  | frame.S +5 |  |
| ejustatk>retreat | 敵が攻撃を終えた直後（隙） | 距離をとる | +2 | 86% | 7.09 |  |  |  |
| chain5>retreat | 自分が連続ヒット中（5ヒット以上） | 距離をとる | +2 | 87% | 2.53 |  | frame.S +5 |  |
| ewall>strafe | 敵が壁際（端に近い） | 横に回り込む | +2 | 88% | 3 |  | stage.town +6 |  |
| jread>strafe | 自分が読み勝った直後（撃ち返し） | 横に回り込む | +2 | 45% | 1.22 |  |  |  |
| near>keep | 敵が近い（120以内） | 射程ギリギリを保つ | +2 | 91% | 2.62 |  |  |  |
| nolos>hide | 敵が障害物で見えない | 障害物に隠れる | +2 | 83% | 3.25 |  |  | stage.town -7 |
| ahead>hide | 自分が押している（耐久の割合で15%以上勝ち） | 障害物に隠れる | +2 | 10% | 0.2 |  |  |  |
| near>focus | 敵が近い（120以内） | 集中射撃 | +2 | 82% | 2.16 |  |  |  |
| wall>focus | 自分が壁際 | 集中射撃 | +2 | 96% | 3.39 |  |  |  |
| ewall>focus | 敵が壁際（端に近い） | 集中射撃 | +2 | 88% | 2.79 |  |  |  |
| ejustatk>focus | 敵が攻撃を終えた直後（隙） | 集中射撃 | +2 | 84% | 3.11 |  |  |  |
| epulled>focus | 敵を引き寄せた直後 | 集中射撃 | +2 | 98% | 2.89 | sub.wire |  |  |
| chain3>focus | 自分が連続ヒット中（3ヒット以上） | 集中射撃 | +2 | 99% | 3.67 |  |  | stage.town -5 |
| nolos>lunge | 敵が障害物で見えない | 踏み込み | +2 | 71% | 1.11 | main.hammer |  |  |
| chain3>lunge | 自分が連続ヒット中（3ヒット以上） | 踏み込み | +2 | 43% | 0.65 | main.hammer | stage.corridor +5 |  |
| noreach>lunge | 敵に届かない時間が続く（3秒） | 踏み込み | +2 | 52% | 1.49 | main.hammer | frame.L +8<br>treads +8 |  |
| ehp50>jump | 敵の耐久が半分以下 | ジャンプ（着地で押しのける） | +2 | 51% | 1.42 |  |  | stage.town -5<br>guard -5 |
| nolos>jump | 敵が障害物で見えない | ジャンプ（着地で押しのける） | +2 | 83% | 2.24 |  |  | guard -7 |
| jread>jump | 自分が読み勝った直後（撃ち返し） | ジャンプ（着地で押しのける） | +2 | 37% | 0.71 |  |  |  |
| behind>jump | 自分が押されている（耐久の割合で15%以上負け） | ジャンプ（着地で押しのける） | +2 | 91% | 3.99 |  |  | guard -5 |
| ahead>jump | 自分が押している（耐久の割合で15%以上勝ち） | ジャンプ（着地で押しのける） | +2 | 12% | 0.36 |  |  |  |
| near>finish | 敵が近い（120以内） | 締めの一発 | +2 | 76% | 2.57 | sub.shime |  |  |
| ewind>finish | 敵が溜め中（予備動作） | 締めの一発 | +2 | 56% | 2.97 | sub.shime |  |  |
| hp30>place | 自分の耐久が3割以下 | 設置物を置く | +2 | 96% | 2.32 | device.mine | stage.open +6 | stage.blocks -6 |
| epulled>guard | 敵を引き寄せた直後 | 盾を構える | +2 | 99% | 4.73 | sub.wire |  |  |
| ahead>guard | 自分が押している（耐久の割合で15%以上勝ち） | 盾を構える | +2 | 11% | 0.69 |  |  |  |
| eguard>dodge | 敵がシールド中 | 回避ダッシュ | +2 | 43% | 3.8 | legs.booster |  |  |
| nolos>dodge | 敵が障害物で見えない | 回避ダッシュ | +2 | 83% | 2.78 | legs.booster |  | stage.blocks -8<br>stage.factory -5 |
| ejustguard>dodge | 敵の構えが切れた直後 | 回避ダッシュ | +2 | 43% | 4.02 | legs.booster | stage.blocks +6 |  |
| noreach>dodge | 敵に届かない時間が続く（3秒） | 回避ダッシュ | +2 | 34% | 0.94 | legs.booster |  |  |
| hp30>hold | 自分の耐久が3割以下 | その場に留まる | +1 | 98% | 1.11 |  |  |  |
| far>hold | 敵が射程外 | その場に留まる | +1 | 100% | 2.91 |  |  | stage.town -9 |
| nolos>hold | 敵が障害物で見えない | その場に留まる | +1 | 83% | 3.23 |  |  |  |
| jread>hold | 自分が読み勝った直後（撃ち返し） | その場に留まる | +1 | 45% | 1.32 |  |  |  |
| eslow>hold | 敵が足止め中（ネット） | その場に留まる | +1 | 97% | 3.96 | sub.net |  |  |
| chain5>hold | 自分が連続ヒット中（5ヒット以上） | その場に留まる | +1 | 87% | 2.01 |  |  | stage.town -6 |
| behind>hold | 自分が押されている（耐久の割合で15%以上負け） | その場に留まる | +1 | 92% | 1.58 |  |  |  |
| emelee>approach | 敵が近接武器 | 接近する | +1 | 23% | 0.23 |  |  |  |
| chain3>approach | 自分が連続ヒット中（3ヒット以上） | 接近する | +1 | 99% | 5.02 |  |  |  |
| shrink>approach | 場が縮み始めた（縮むステージだけ） | 接近する | +1 | 16% | 0.16 |  |  |  |
| nolos>retreat | 敵が障害物で見えない | 距離をとる | +1 | 83% | 3.38 |  |  |  |
| ewind>retreat | 敵が溜め中（予備動作） | 距離をとる | +1 | 61% | 6.26 |  |  |  |
| jread>retreat | 自分が読み勝った直後（撃ち返し） | 距離をとる | +1 | 45% | 1.2 |  |  |  |
| epulled>retreat | 敵を引き寄せた直後 | 距離をとる | +1 | 99% | 4.53 | sub.wire |  |  |
| chain3>retreat | 自分が連続ヒット中（3ヒット以上） | 距離をとる | +1 | 99% | 5.69 |  |  | guard -5 |
| shrink>retreat | 場が縮み始めた（縮むステージだけ） | 距離をとる | +1 | 16% | 0.23 |  |  |  |
| behind>retreat | 自分が押されている（耐久の割合で15%以上負け） | 距離をとる | +1 | 92% | 2.22 |  |  |  |
| ahead>retreat | 自分が押している（耐久の割合で15%以上勝ち） | 距離をとる | +1 | 12% | 0.26 |  |  |  |
| emelee>strafe | 敵が近接武器 | 横に回り込む | +1 | 23% | 0.23 |  |  |  |
| nolos>strafe | 敵が障害物で見えない | 横に回り込む | +1 | 83% | 3.73 |  |  | guard -5 |
| ejustatk>keep | 敵が攻撃を終えた直後（隙） | 射程ギリギリを保つ | +1 | 86% | 6.18 |  |  | stage.town -5 |
| shrink>keep | 場が縮み始めた（縮むステージだけ） | 射程ギリギリを保つ | +1 | 16% | 0.16 |  |  |  |
| ahead>keep | 自分が押している（耐久の割合で15%以上勝ち） | 射程ギリギリを保つ | +1 | 12% | 0.17 |  |  |  |
| ejustatk>hide | 敵が攻撃を終えた直後（隙） | 障害物に隠れる | +1 | 73% | 5.84 |  |  |  |
| jread>hide | 自分が読み勝った直後（撃ち返し） | 障害物に隠れる | +1 | 39% | 1.06 |  |  |  |
| hp50>focus | 自分の耐久が半分以下 | 集中射撃 | +1 | 99% | 3.38 |  |  |  |
| ehp50>focus | 敵の耐久が半分以下 | 集中射撃 | +1 | 51% | 1.49 |  |  | guard -5 |
| far>focus | 敵が射程外 | 集中射撃 | +1 | 100% | 3.34 |  |  | guard -5 |
| nolos>focus | 敵が障害物で見えない | 集中射撃 | +1 | 83% | 2.38 |  |  |  |
| jread>focus | 自分が読み勝った直後（撃ち返し） | 集中射撃 | +1 | 37% | 0.61 |  |  |  |
| eslow>focus | 敵が足止め中（ネット） | 集中射撃 | +1 | 97% | 2.64 | sub.net |  |  |
| ahead>focus | 自分が押している（耐久の割合で15%以上勝ち） | 集中射撃 | +1 | 12% | 0.26 |  |  |  |
| late>sub | 試合の後半（12秒から） | サブ武器を撃つ | +1 | 96% | 7.44 |  |  | stage.town -6<br>guard -5 |
| hp30>lunge | 自分の耐久が3割以下 | 踏み込み | +1 | 73% | 1.77 | main.hammer | frame.L +8<br>treads +8 |  |
| eslow>lunge | 敵が足止め中（ネット） | 踏み込み | +1 | 98% | 4.06 | main.hammer sub.net | stage.corridor +12 | melee -9<br>stage.open -8 |
| emelee>jump | 敵が近接武器 | ジャンプ（着地で押しのける） | +1 | 23% | 1.14 |  |  |  |
| ejustdodge>jump | 敵が回避した直後 | ジャンプ（着地で押しのける） | +1 | 14% | 0.55 |  |  |  |
| shrink>jump | 場が縮み始めた（縮むステージだけ） | ジャンプ（着地で押しのける） | +1 | 16% | 0.7 |  |  |  |
| noreach>jump | 敵に届かない時間が続く（3秒） | ジャンプ（着地で押しのける） | +1 | 36% | 0.7 |  |  |  |
| emelee>finish | 敵が近接武器 | 締めの一発 | +1 | 23% | 1.23 | sub.shime | melee +5 |  |
| nolos>finish | 敵が障害物で見えない | 締めの一発 | +1 | 64% | 2.2 | sub.shime |  |  |
| shrink>finish | 場が縮み始めた（縮むステージだけ） | 締めの一発 | +1 | 16% | 0.66 | sub.shime |  |  |
| ejustdodge>place | 敵が回避した直後 | 設置物を置く | +1 | 14% | 0.51 | device.mine | evasive +5 |  |
| jread>place | 自分が読み勝った直後（撃ち返し） | 設置物を置く | +1 | 37% | 0.68 | device.mine |  |  |
| shrink>place | 場が縮み始めた（縮むステージだけ） | 設置物を置く | +1 | 15% | 0.53 | device.mine | stage.factory +5 |  |
| ahead>place | 自分が押している（耐久の割合で15%以上勝ち） | 設置物を置く | +1 | 13% | 0.31 | device.mine |  |  |
| emelee>guard | 敵が近接武器 | 盾を構える | +1 | 23% | 2.54 |  |  |  |
| nolos>guard | 敵が障害物で見えない | 盾を構える | +1 | 83% | 4.22 |  | frame.S +5 | guard -5 |
| chain3>guard | 自分が連続ヒット中（3ヒット以上） | 盾を構える | +1 | 99% | 8.06 |  |  | stage.town -6 |
| shrink>guard | 場が縮み始めた（縮むステージだけ） | 盾を構える | +1 | 16% | 1.42 |  |  |  |
| late>guard | 試合の後半（12秒から） | 盾を構える | +1 | 99% | 10.84 |  |  |  |
| hp50>dodge | 自分の耐久が半分以下 | 回避ダッシュ | +1 | 99% | 7.88 | legs.booster |  | stage.blocks -6 |
| hp30>dodge | 自分の耐久が3割以下 | 回避ダッシュ | +1 | 97% | 5.91 | legs.booster |  | stage.factory -6 |
| far>dodge | 敵が射程外 | 回避ダッシュ | +1 | 100% | 5.06 | legs.booster |  | frame.S -5 |
| ewall>dodge | 敵が壁際（端に近い） | 回避ダッシュ | +1 | 88% | 5.01 | legs.booster |  | stage.factory -7 |
| ejustdodge>dodge | 敵が回避した直後 | 回避ダッシュ | +1 | 15% | 0.87 | legs.booster |  |  |
| epulled>dodge | 敵を引き寄せた直後 | 回避ダッシュ | +1 | 99% | 4.96 | sub.wire legs.booster |  |  |
| chain5>dodge | 自分が連続ヒット中（5ヒット以上） | 回避ダッシュ | +1 | 91% | 3.61 | legs.booster |  |  |
| behind>dodge | 自分が押されている（耐久の割合で15%以上負け） | 回避ダッシュ | +1 | 91% | 7.97 | legs.booster |  |  |
| emelee>hold | 敵が近接武器 | その場に留まる | 0 | 23% | 0.27 |  |  |  |
| ewind>hold | 敵が溜め中（予備動作） | その場に留まる | 0 | 61% | 5.45 |  |  |  |
| ejustdodge>hold | 敵が回避した直後 | その場に留まる | 0 | 14% | 0.73 |  |  |  |
| edev>hold | 敵が自分の装置の近く | その場に留まる | 0 | 0% | 0 |  |  |  |
| mydev>hold | 自分の装置が場にある | その場に留まる | 0 | 0% | 0 |  |  |  |
| charged>hold | ため撃ちが満タン | その場に留まる | 0 | 0% | 0 |  |  |  |
| ewind>approach | 敵が溜め中（予備動作） | 接近する | 0 | 61% | 5.82 |  |  |  |
| ejustdodge>approach | 敵が回避した直後 | 接近する | 0 | 14% | 0.74 |  |  |  |
| jread>approach | 自分が読み勝った直後（撃ち返し） | 接近する | 0 | 45% | 1.24 |  |  |  |
| eslow>approach | 敵が足止め中（ネット） | 接近する | 0 | 97% | 3.93 | sub.net |  |  |
| edev>approach | 敵が自分の装置の近く | 接近する | 0 | 0% | 0 |  |  |  |
| mydev>approach | 自分の装置が場にある | 接近する | 0 | 0% | 0 |  |  |  |
| charged>approach | ため撃ちが満タン | 接近する | 0 | 0% | 0 |  |  |  |
| behind>approach | 自分が押されている（耐久の割合で15%以上負け） | 接近する | 0 | 92% | 1.41 |  |  |  |
| noreach>approach | 敵に届かない時間が続く（3秒） | 接近する | 0 | 36% | 0.77 |  |  |  |
| hp30>retreat | 自分の耐久が3割以下 | 距離をとる | 0 | 98% | 1.53 |  |  |  |
| emelee>retreat | 敵が近接武器 | 距離をとる | 0 | 23% | 0.37 |  |  |  |
| ejustdodge>retreat | 敵が回避した直後 | 距離をとる | 0 | 14% | 0.82 |  |  |  |
| eair>retreat | 敵が空中（ジャンプ・浮かされ中） | 距離をとる | 0 | 79% | 2.86 | device.spring |  |  |
| edev>retreat | 敵が自分の装置の近く | 距離をとる | 0 | 0% | 0 |  |  |  |
| mydev>retreat | 自分の装置が場にある | 距離をとる | 0 | 0% | 0 |  |  |  |
| charged>retreat | ため撃ちが満タン | 距離をとる | 0 | 0% | 0 |  |  |  |
| noreach>retreat | 敵に届かない時間が続く（3秒） | 距離をとる | 0 | 35% | 0.68 |  |  |  |
| ewind>strafe | 敵が溜め中（予備動作） | 横に回り込む | 0 | 61% | 5.66 |  |  |  |
| ejustdodge>strafe | 敵が回避した直後 | 横に回り込む | 0 | 14% | 0.71 |  |  |  |
| edev>strafe | 敵が自分の装置の近く | 横に回り込む | 0 | 0% | 0 |  |  |  |
| chain5>strafe | 自分が連続ヒット中（5ヒット以上） | 横に回り込む | 0 | 87% | 2.36 |  |  |  |
| mydev>strafe | 自分の装置が場にある | 横に回り込む | 0 | 0% | 0 |  |  |  |
| charged>strafe | ため撃ちが満タン | 横に回り込む | 0 | 0% | 0 |  |  |  |
| shrink>strafe | 場が縮み始めた（縮むステージだけ） | 横に回り込む | 0 | 16% | 0.16 |  |  |  |
| ahead>strafe | 自分が押している（耐久の割合で15%以上勝ち） | 横に回り込む | 0 | 12% | 0.18 |  |  |  |
| emelee>keep | 敵が近接武器 | 射程ギリギリを保つ | 0 | 23% | 0.23 |  |  |  |
| ejustdodge>keep | 敵が回避した直後 | 射程ギリギリを保つ | 0 | 14% | 0.76 |  |  |  |
| jread>keep | 自分が読み勝った直後（撃ち返し） | 射程ギリギリを保つ | 0 | 45% | 1.27 |  |  |  |
| epulled>keep | 敵を引き寄せた直後 | 射程ギリギリを保つ | 0 | 99% | 4.75 | sub.wire |  |  |
| eair>keep | 敵が空中（ジャンプ・浮かされ中） | 射程ギリギリを保つ | 0 | 79% | 2.93 | device.spring |  | stage.open -5 |
| edev>keep | 敵が自分の装置の近く | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| mydev>keep | 自分の装置が場にある | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| charged>keep | ため撃ちが満タン | 射程ギリギリを保つ | 0 | 0% | 0 |  |  |  |
| noreach>keep | 敵に届かない時間が続く（3秒） | 射程ギリギリを保つ | 0 | 36% | 0.78 |  |  |  |
| always>hide | 常に | 障害物に隠れる | 0 | 83% | 2.74 |  |  | stage.town -6 |
| emelee>hide | 敵が近接武器 | 障害物に隠れる | 0 | 19% | 0.28 |  |  |  |
| near>hide | 敵が近い（120以内） | 障害物に隠れる | 0 | 79% | 2.39 |  |  | stage.town -5 |
| ewall>hide | 敵が壁際（端に近い） | 障害物に隠れる | 0 | 74% | 3.33 |  |  |  |
| ewind>hide | 敵が溜め中（予備動作） | 障害物に隠れる | 0 | 51% | 5.18 |  |  |  |
| ejustdodge>hide | 敵が回避した直後 | 障害物に隠れる | 0 | 12% | 0.73 |  |  |  |
| epulled>hide | 敵を引き寄せた直後 | 障害物に隠れる | 0 | 83% | 3.66 | sub.wire |  |  |
| edev>hide | 敵が自分の装置の近く | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| mydev>hide | 自分の装置が場にある | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| charged>hide | ため撃ちが満タン | 障害物に隠れる | 0 | 0% | 0 |  |  |  |
| shrink>hide | 場が縮み始めた（縮むステージだけ） | 障害物に隠れる | 0 | 16% | 0.28 |  |  |  |
| late>hide | 試合の後半（12秒から） | 障害物に隠れる | 0 | 82% | 2.03 |  |  | stage.town -7 |
| hp30>focus | 自分の耐久が3割以下 | 集中射撃 | 0 | 97% | 2.51 |  |  |  |
| emelee>focus | 敵が近接武器 | 集中射撃 | 0 | 23% | 0.99 |  |  |  |
| ejustdodge>focus | 敵が回避した直後 | 集中射撃 | 0 | 14% | 0.47 |  |  |  |
| edev>focus | 敵が自分の装置の近く | 集中射撃 | 0 | 0% | 0 |  |  |  |
| chain5>focus | 自分が連続ヒット中（5ヒット以上） | 集中射撃 | 0 | 87% | 2.15 |  |  | guard -5 |
| mydev>focus | 自分の装置が場にある | 集中射撃 | 0 | 0% | 0 |  |  |  |
| charged>focus | ため撃ちが満タン | 集中射撃 | 0 | 0% | 0 |  |  |  |
| shrink>focus | 場が縮み始めた（縮むステージだけ） | 集中射撃 | 0 | 16% | 0.5 |  |  |  |
| behind>focus | 自分が押されている（耐久の割合で15%以上負け） | 集中射撃 | 0 | 91% | 3.55 |  |  |  |
| noreach>focus | 敵に届かない時間が続く（3秒） | 集中射撃 | 0 | 36% | 0.78 |  |  |  |
| late>focus | 試合の後半（12秒から） | 集中射撃 | 0 | 98% | 3.97 |  |  |  |
| always>sub | 常に | サブ武器を撃つ | 0 | 100% | 11.17 |  |  |  |
| epulled>sub | 敵を引き寄せた直後 | サブ武器を撃つ | 0 | 0% | 0 | sub.wire |  |  |
| ejustdodge>lunge | 敵が回避した直後 | 踏み込み | 0 | 14% | 0.59 | main.hammer |  |  |
| edev>lunge | 敵が自分の装置の近く | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| chain5>lunge | 自分が連続ヒット中（5ヒット以上） | 踏み込み | 0 | 1% | 0.02 | main.hammer |  |  |
| mydev>lunge | 自分の装置が場にある | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| charged>lunge | ため撃ちが満タン | 踏み込み | 0 | 0% | 0 | main.hammer |  |  |
| behind>lunge | 自分が押されている（耐久の割合で15%以上負け） | 踏み込み | 0 | 56% | 2.19 | main.hammer |  |  |
| eair>jump | 敵が空中（ジャンプ・浮かされ中） | ジャンプ（着地で押しのける） | 0 | 76% | 2.57 | device.spring |  | frame.S -5 |
| edev>jump | 敵が自分の装置の近く | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| mydev>jump | 自分の装置が場にある | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| charged>jump | ため撃ちが満タン | ジャンプ（着地で押しのける） | 0 | 0% | 0 |  |  |  |
| eguard>finish | 敵がシールド中 | 締めの一発 | 0 | 11% | 0.39 | sub.shime |  |  |
| ejustdodge>finish | 敵が回避した直後 | 締めの一発 | 0 | 1% | 0.04 | sub.shime |  |  |
| ejustguard>finish | 敵の構えが切れた直後 | 締めの一発 | 0 | 9% | 0.34 | sub.shime |  |  |
| jread>finish | 自分が読み勝った直後（撃ち返し） | 締めの一発 | 0 | 31% | 0.65 | sub.shime |  |  |
| eslow>finish | 敵が足止め中（ネット） | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| epulled>finish | 敵を引き寄せた直後 | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| edev>finish | 敵が自分の装置の近く | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| mydev>finish | 自分の装置が場にある | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| charged>finish | ため撃ちが満タン | 締めの一発 | 0 | 0% | 0 | sub.shime |  |  |
| ahead>finish | 自分が押している（耐久の割合で15%以上勝ち） | 締めの一発 | 0 | 3% | 0.09 | sub.shime |  |  |
| noreach>finish | 敵に届かない時間が続く（3秒） | 締めの一発 | 0 | 32% | 0.74 | sub.shime |  |  |
| edev>place | 敵が自分の装置の近く | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| mydev>place | 自分の装置が場にある | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| charged>place | ため撃ちが満タン | 設置物を置く | 0 | 0% | 0 | device.mine |  |  |
| noreach>place | 敵に届かない時間が続く（3秒） | 設置物を置く | 0 | 34% | 0.69 | device.mine |  |  |
| hp50>guard | 自分の耐久が半分以下 | 盾を構える | 0 | 99% | 8.81 |  |  |  |
| near>guard | 敵が近い（120以内） | 盾を構える | 0 | 91% | 6.34 |  |  |  |
| ewall>guard | 敵が壁際（端に近い） | 盾を構える | 0 | 88% | 7.41 |  |  |  |
| ejustdodge>guard | 敵が回避した直後 | 盾を構える | 0 | 14% | 0.81 |  |  |  |
| ejustguard>guard | 敵の構えが切れた直後 | 盾を構える | 0 | 43% | 4.98 |  |  |  |
| jread>guard | 自分が読み勝った直後（撃ち返し） | 盾を構える | 0 | 44% | 1.42 |  |  |  |
| eslow>guard | 敵が足止め中（ネット） | 盾を構える | 0 | 97% | 4.35 | sub.net |  |  |
| edev>guard | 敵が自分の装置の近く | 盾を構える | 0 | 0% | 0 |  |  |  |
| mydev>guard | 自分の装置が場にある | 盾を構える | 0 | 0% | 0 |  |  |  |
| charged>guard | ため撃ちが満タン | 盾を構える | 0 | 0% | 0 |  |  |  |
| behind>guard | 自分が押されている（耐久の割合で15%以上負け） | 盾を構える | 0 | 92% | 9.5 |  |  |  |
| ehp50>dodge | 敵の耐久が半分以下 | 回避ダッシュ | 0 | 58% | 3.6 | legs.booster |  | stage.factory -9 |
| emelee>dodge | 敵が近接武器 | 回避ダッシュ | 0 | 23% | 2.16 | legs.booster |  |  |
| near>dodge | 敵が近い（120以内） | 回避ダッシュ | 0 | 91% | 4.87 | legs.booster |  | stage.factory -7 |
| wall>dodge | 自分が壁際 | 回避ダッシュ | 0 | 97% | 6.33 | legs.booster |  |  |
| eslow>dodge | 敵が足止め中（ネット） | 回避ダッシュ | 0 | 97% | 4.06 | sub.net legs.booster |  |  |
| eair>dodge | 敵が空中（ジャンプ・浮かされ中） | 回避ダッシュ | 0 | 79% | 2.98 | device.spring legs.booster | stage.corridor +5 | stage.blocks -6 |
| edev>dodge | 敵が自分の装置の近く | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| mydev>dodge | 自分の装置が場にある | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| charged>dodge | ため撃ちが満タン | 回避ダッシュ | 0 | 0% | 0 | legs.booster |  |  |
| shrink>dodge | 場が縮み始めた（縮むステージだけ） | 回避ダッシュ | 0 | 14% | 1.16 | legs.booster |  |  |
| ahead>dodge | 自分が押している（耐久の割合で15%以上勝ち） | 回避ダッシュ | 0 | 13% | 0.56 | legs.booster |  |  |
| eguard>hold | 敵がシールド中 | その場に留まる | -1 | 42% | 3.8 |  |  |  |
| ejustguard>hold | 敵の構えが切れた直後 | その場に留まる | -1 | 43% | 3.91 |  |  |  |
| noreach>hold | 敵に届かない時間が続く（3秒） | その場に留まる | -1 | 35% | 0.64 |  |  |  |
| hp30>approach | 自分の耐久が3割以下 | 接近する | -1 | 98% | 0.99 |  |  |  |
| ehp50>approach | 敵の耐久が半分以下 | 接近する | -1 | 52% | 0.53 |  | frame.S +5 |  |
| wall>approach | 自分が壁際 | 接近する | -1 | 97% | 3.27 |  |  |  |
| nolos>approach | 敵が障害物で見えない | 接近する | -1 | 83% | 3.51 |  |  |  |
| ejustguard>approach | 敵の構えが切れた直後 | 接近する | -1 | 43% | 3.97 |  |  |  |
| chain5>approach | 自分が連続ヒット中（5ヒット以上） | 接近する | -1 | 87% | 2.32 |  |  |  |
| eguard>retreat | 敵がシールド中 | 距離をとる | -1 | 42% | 4.43 |  |  |  |
| eslow>retreat | 敵が足止め中（ネット） | 距離をとる | -1 | 97% | 3.93 | sub.net |  |  |
| eslow>strafe | 敵が足止め中（ネット） | 横に回り込む | -1 | 97% | 3.71 | sub.net |  |  |
| chain3>strafe | 自分が連続ヒット中（3ヒット以上） | 横に回り込む | -1 | 99% | 5.05 |  |  |  |
| behind>strafe | 自分が押されている（耐久の割合で15%以上負け） | 横に回り込む | -1 | 92% | 1.22 |  |  |  |
| noreach>strafe | 敵に届かない時間が続く（3秒） | 横に回り込む | -1 | 36% | 0.8 |  |  |  |
| wall>keep | 自分が壁際 | 射程ギリギリを保つ | -1 | 97% | 2.5 |  |  |  |
| ewall>keep | 敵が壁際（端に近い） | 射程ギリギリを保つ | -1 | 88% | 2.9 |  |  |  |
| ewind>keep | 敵が溜め中（予備動作） | 射程ギリギリを保つ | -1 | 61% | 5.45 |  |  |  |
| chain3>keep | 自分が連続ヒット中（3ヒット以上） | 射程ギリギリを保つ | -1 | 99% | 4.71 |  |  |  |
| chain5>keep | 自分が連続ヒット中（5ヒット以上） | 射程ギリギリを保つ | -1 | 87% | 2.32 |  |  | frame.S -6 |
| behind>keep | 自分が押されている（耐久の割合で15%以上負け） | 射程ギリギリを保つ | -1 | 92% | 1.23 |  |  |  |
| late>keep | 試合の後半（12秒から） | 射程ギリギリを保つ | -1 | 98% | 1.02 |  |  | stage.town -6<br>guard -5 |
| hp50>hide | 自分の耐久が半分以下 | 障害物に隠れる | -1 | 83% | 1.74 |  |  |  |
| ehp50>hide | 敵の耐久が半分以下 | 障害物に隠れる | -1 | 43% | 0.72 |  |  |  |
| far>hide | 敵が射程外 | 障害物に隠れる | -1 | 83% | 3.55 |  |  |  |
| wall>hide | 自分が壁際 | 障害物に隠れる | -1 | 81% | 3.44 |  |  |  |
| ejustguard>hide | 敵の構えが切れた直後 | 障害物に隠れる | -1 | 36% | 3.53 |  |  |  |
| eair>hide | 敵が空中（ジャンプ・浮かされ中） | 障害物に隠れる | -1 | 67% | 2.58 | device.spring |  |  |
| chain3>hide | 自分が連続ヒット中（3ヒット以上） | 障害物に隠れる | -1 | 83% | 4.61 |  |  |  |
| behind>hide | 自分が押されている（耐久の割合で15%以上負け） | 障害物に隠れる | -1 | 77% | 2.15 |  |  |  |
| noreach>hide | 敵に届かない時間が続く（3秒） | 障害物に隠れる | -1 | 28% | 0.53 |  |  |  |
| always>focus | 常に | 集中射撃 | -1 | 100% | 5.94 |  |  | guard -5 |
| eguard>focus | 敵がシールド中 | 集中射撃 | -1 | 42% | 2.07 |  |  |  |
| ewind>focus | 敵が溜め中（予備動作） | 集中射撃 | -1 | 59% | 2.35 |  |  |  |
| ejustguard>focus | 敵の構えが切れた直後 | 集中射撃 | -1 | 42% | 1.87 |  |  |  |
| hp50>sub | 自分の耐久が半分以下 | サブ武器を撃つ | -1 | 99% | 6.24 |  |  |  |
| eslow>sub | 敵が足止め中（ネット） | サブ武器を撃つ | -1 | 0% | 0 | sub.net |  |  |
| chain3>sub | 自分が連続ヒット中（3ヒット以上） | サブ武器を撃つ | -1 | 98% | 5.4 |  |  | guard -5 |
| charged>sub | ため撃ちが満タン | サブ武器を撃つ | -1 | 80% | 2.03 |  |  | frame.S -7 |
| wall>lunge | 自分が壁際 | 踏み込み | -1 | 78% | 2.8 | main.hammer | frame.L +8<br>stage.blocks +8 | stage.desk -7<br>evasive -5 |
| ejustguard>lunge | 敵の構えが切れた直後 | 踏み込み | -1 | 40% | 1.74 | main.hammer | stage.factory +6 | evasive -8 |
| jread>lunge | 自分が読み勝った直後（撃ち返し） | 踏み込み | -1 | 49% | 1.54 | main.hammer | frame.L +9<br>treads +9 | evasive -7 |
| shrink>lunge | 場が縮み始めた（縮むステージだけ） | 踏み込み | -1 | 16% | 0.62 | main.hammer |  |  |
| eguard>jump | 敵がシールド中 | ジャンプ（着地で押しのける） | -1 | 42% | 2.1 |  |  |  |
| ejustguard>jump | 敵の構えが切れた直後 | ジャンプ（着地で押しのける） | -1 | 42% | 2.05 |  |  |  |
| eair>finish | 敵が空中（ジャンプ・浮かされ中） | 締めの一発 | -1 | 71% | 1.83 | sub.shime device.spring |  |  |
| eguard>guard | 敵がシールド中 | 盾を構える | -1 | 41% | 3.89 |  |  |  |
| eair>guard | 敵が空中（ジャンプ・浮かされ中） | 盾を構える | -1 | 79% | 3.37 | device.spring |  |  |
| chain5>guard | 自分が連続ヒット中（5ヒット以上） | 盾を構える | -1 | 87% | 3.26 |  |  |  |
| noreach>guard | 敵に届かない時間が続く（3秒） | 盾を構える | -1 | 36% | 0.99 |  |  |  |
| eguard>approach | 敵がシールド中 | 接近する | -2 | 42% | 3.76 |  |  |  |
| ejustguard>retreat | 敵の構えが切れた直後 | 距離をとる | -2 | 43% | 4.24 |  |  |  |
| eguard>strafe | 敵がシールド中 | 横に回り込む | -2 | 42% | 3.8 |  |  |  |
| far>strafe | 敵が射程外 | 横に回り込む | -2 | 100% | 4.64 |  |  | guard -5 |
| ejustguard>strafe | 敵の構えが切れた直後 | 横に回り込む | -2 | 43% | 3.78 |  |  |  |
| late>strafe | 試合の後半（12秒から） | 横に回り込む | -2 | 98% | 1.03 |  |  | guard -5 |
| always>keep | 常に | 射程ギリギリを保つ | -2 | 100% | 1.09 |  |  | stage.town -5 |
| hp50>keep | 自分の耐久が半分以下 | 射程ギリギリを保つ | -2 | 99% | 1.02 |  |  |  |
| ehp50>keep | 敵の耐久が半分以下 | 射程ギリギリを保つ | -2 | 52% | 0.52 |  |  |  |
| eguard>keep | 敵がシールド中 | 射程ギリギリを保つ | -2 | 42% | 3.73 |  |  |  |
| far>keep | 敵が射程外 | 射程ギリギリを保つ | -2 | 100% | 3.59 |  |  | stage.town -7 |
| nolos>keep | 敵が障害物で見えない | 射程ギリギリを保つ | -2 | 83% | 3.41 |  |  |  |
| ejustguard>keep | 敵の構えが切れた直後 | 射程ギリギリを保つ | -2 | 43% | 3.76 |  |  |  |
| eslow>keep | 敵が足止め中（ネット） | 射程ギリギリを保つ | -2 | 97% | 3.94 | sub.net |  |  |
| hp30>hide | 自分の耐久が3割以下 | 障害物に隠れる | -2 | 81% | 1.37 |  |  |  |
| eguard>hide | 敵がシールド中 | 障害物に隠れる | -2 | 36% | 3.48 |  |  |  |
| eslow>hide | 敵が足止め中（ネット） | 障害物に隠れる | -2 | 81% | 3.04 | sub.net |  |  |
| chain5>hide | 自分が連続ヒット中（5ヒット以上） | 障害物に隠れる | -2 | 72% | 1.93 |  |  |  |
| eair>focus | 敵が空中（ジャンプ・浮かされ中） | 集中射撃 | -2 | 76% | 1.94 | device.spring |  |  |
| hp30>sub | 自分の耐久が3割以下 | サブ武器を撃つ | -2 | 97% | 4.61 |  |  | frame.S -6 |
| wall>sub | 自分が壁際 | サブ武器を撃つ | -2 | 94% | 5.72 |  |  |  |
| ewall>sub | 敵が壁際（端に近い） | サブ武器を撃つ | -2 | 85% | 4.68 |  |  | stage.town -6 |
| hp50>lunge | 自分の耐久が半分以下 | 踏み込み | -2 | 88% | 2.89 | main.hammer | stage.blocks +9 | stage.open -8<br>melee -7 |
| emelee>lunge | 敵が近接武器 | 踏み込み | -2 | 23% | 1.33 | main.hammer |  | melee -7 |
| ewind>lunge | 敵が溜め中（予備動作） | 踏み込み | -2 | 59% | 2.5 | main.hammer |  | melee -5 |
| ahead>lunge | 自分が押している（耐久の割合で15%以上勝ち） | 踏み込み | -2 | 60% | 2.37 | main.hammer | stage.blocks +7<br>stage.open +5 | stage.desk -8<br>melee -5 |
| hp30>guard | 自分の耐久が3割以下 | 盾を構える | -2 | 98% | 5.61 |  |  |  |
| ehp50>guard | 敵の耐久が半分以下 | 盾を構える | -2 | 53% | 3.3 |  |  | stage.town -5 |
| far>guard | 敵が射程外 | 盾を構える | -2 | 100% | 5.75 |  |  |  |
| wall>guard | 自分が壁際 | 盾を構える | -2 | 97% | 7.92 |  |  |  |
| jread>dodge | 自分が読み勝った直後（撃ち返し） | 回避ダッシュ | -2 | 41% | 0.99 | legs.booster |  |  |
| far>approach | 敵が射程外 | 接近する | -3 | 100% | 4.79 |  |  |  |
| hp30>strafe | 自分の耐久が3割以下 | 横に回り込む | -3 | 98% | 1 |  |  | stage.town -5 |
| ehp50>strafe | 敵の耐久が半分以下 | 横に回り込む | -3 | 52% | 0.53 |  |  |  |
| wall>strafe | 自分が壁際 | 横に回り込む | -3 | 97% | 3.26 |  |  |  |
| eair>strafe | 敵が空中（ジャンプ・浮かされ中） | 横に回り込む | -3 | 79% | 2.79 | device.spring |  |  |
| hp30>keep | 自分の耐久が3割以下 | 射程ギリギリを保つ | -3 | 98% | 0.99 |  |  |  |
| far>sub | 敵が射程外 | サブ武器を撃つ | -3 | 68% | 4.43 |  |  | frame.S -5 |
| chain5>sub | 自分が連続ヒット中（5ヒット以上） | サブ武器を撃つ | -3 | 76% | 2.41 |  |  |  |
| ehp50>lunge | 敵の耐久が半分以下 | 踏み込み | -3 | 85% | 3.15 | main.hammer | stage.town +5 |  |
| eguard>lunge | 敵がシールド中 | 踏み込み | -3 | 43% | 2.2 | main.hammer | stage.desk +5 | evasive -16 |
| ejustatk>lunge | 敵が攻撃を終えた直後（隙） | 踏み込み | -3 | 90% | 4 | main.hammer | frame.L +8<br>stage.open +8 | evasive -9<br>stage.desk -7 |
| epulled>lunge | 敵を引き寄せた直後 | 踏み込み | -3 | 99% | 4.47 | main.hammer sub.wire | device +9<br>melee +9 | stage.open -9<br>stage.factory -6 |
| eair>approach | 敵が空中（ジャンプ・浮かされ中） | 接近する | -4 | 79% | 2.89 | device.spring |  | frame.S -8 |
| always>strafe | 常に | 横に回り込む | -4 | 100% | 1.1 |  |  | stage.town -5 |
| hp50>strafe | 自分の耐久が半分以下 | 横に回り込む | -4 | 99% | 1.01 |  |  |  |
| ehp50>sub | 敵の耐久が半分以下 | サブ武器を撃つ | -4 | 31% | 1.44 |  |  | treads -6<br>frame.L -6 |
| near>sub | 敵が近い（120以内） | サブ武器を撃つ | -4 | 74% | 3.5 |  |  |  |
| ejustatk>sub | 敵が攻撃を終えた直後（隙） | サブ武器を撃つ | -4 | 81% | 4.88 |  |  | frame.S -6 |
| ewall>lunge | 敵が壁際（端に近い） | 踏み込み | -4 | 74% | 3.17 | main.hammer | frame.L +12<br>treads +12 | stage.factory -10<br>evasive -10 |
| ewind>sub | 敵が溜め中（予備動作） | サブ武器を撃つ | -5 | 57% | 4 |  |  | frame.S -7 |
| shrink>sub | 場が縮み始めた（縮むステージだけ） | サブ武器を撃つ | -5 | 16% | 0.97 |  |  | treads -6<br>frame.S -6 |
| behind>sub | 自分が押されている（耐久の割合で15%以上負け） | サブ武器を撃つ | -5 | 98% | 7.46 |  |  | frame.S -6 |
| noreach>sub | 敵に届かない時間が続く（3秒） | サブ武器を撃つ | -5 | 35% | 0.93 |  |  | treads -6<br>frame.L -6 |
| late>lunge | 試合の後半（12秒から） | 踏み込み | -5 | 98% | 4.01 | main.hammer | stage.blocks +5 | evasive -9<br>stage.desk -7 |
| eguard>sub | 敵がシールド中 | サブ武器を撃つ | -6 | 11% | 0.47 |  |  | frame.S -7<br>treads -6 |
| emelee>sub | 敵が近接武器 | サブ武器を撃つ | -6 | 23% | 2.02 |  |  | frame.S -7 |
| nolos>sub | 敵が障害物で見えない | サブ武器を撃つ | -6 | 0% | 0 |  |  | frame.S -7<br>treads -6 |
| ejustdodge>sub | 敵が回避した直後 | サブ武器を撃つ | -6 | 1% | 0.04 |  |  | frame.S -7<br>treads -6 |
| ejustguard>sub | 敵の構えが切れた直後 | サブ武器を撃つ | -6 | 9% | 0.37 |  |  | treads -7<br>frame.S -7 |
| jread>sub | 自分が読み勝った直後（撃ち返し） | サブ武器を撃つ | -6 | 31% | 0.68 |  |  | frame.S -7 |
| eair>sub | 敵が空中（ジャンプ・浮かされ中） | サブ武器を撃つ | -6 | 72% | 2.1 | device.spring |  | stage.open -11<br>treads -5 |
| edev>sub | 敵が自分の装置の近く | サブ武器を撃つ | -6 | 0% | 0 |  |  | frame.S -7<br>treads -6 |
| mydev>sub | 自分の装置が場にある | サブ武器を撃つ | -6 | 0% | 0 |  |  | frame.S -7<br>treads -6 |
| ahead>sub | 自分が押している（耐久の割合で15%以上勝ち） | サブ武器を撃つ | -6 | 2% | 0.06 |  |  | treads -6<br>frame.S -6 |
| always>lunge | 常に | 踏み込み | -10 | 100% | 7.41 | main.hammer | frame.L +10<br>treads +10 | evasive -17<br>guard -6 |
| near>lunge | 敵が近い（120以内） | 踏み込み | -16 | 99% | 5.79 | main.hammer | frame.L +10<br>treads +10 | evasive -15<br>stage.desk -11 |
