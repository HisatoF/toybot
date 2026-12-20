/**
 * ヒント集（tips.ts・tips-panel.ts）の文言。i18n.ts の表に混ぜて使う。
 * 本文の {名前} には、データ（rules・frames）から計算した数字が太字で入る（数字を文言に直書きしない）。
 * 試合は決まった手順で進むので「運」とは書かない（確率は「◯回に 1 回」）。
 */
export const TIPS = {
  navTips: { ja: 'ヒント集', en: 'Tips' },
  tipsCatBattle: { ja: '戦闘', en: 'Combat' },
  tipsCatStats: { ja: 'ステータス', en: 'Stats' },
  tipsCatStage: { ja: 'ステージ', en: 'Stages' },
  tipsCatTactics: { ja: '作戦', en: 'Tactics' },
  tipsCatParts: { ja: 'パーツ', en: 'Parts' },
  tipsCatPlay: { ja: '遊び方', en: 'Playing' },
  tipsNew: { ja: 'NEW', en: 'NEW' },
  tipsRelated: { ja: 'あわせて読む', en: 'See also' },
  tipsUnread: { ja: 'まだ読んでいないヒントがあります', en: 'You have unread tips' },

  tipFacingT: { ja: '背後を取ると傷が増える', en: 'Hit them from behind' },
  tipFacingB: {
    ja: '砲の向きから見て、横からの当たりは傷が {side}、背後からは {back}。|速い小さなマシンほど回り込みやすい。',
    en: 'Measured from where the gun points, side hits deal {side} damage and hits from behind deal {back}.|Small, fast machines circle round most easily.',
  },
  tipPinT: { ja: '重いマシンは壁に押し込む', en: 'Heavy machines pin you to walls' },
  tipPinB: {
    ja: '相手より {ratio} 以上重いマシンは、詰めるとき押し続ける。|壁や障害物に挟まれている間は、毎秒 {dps} の傷が入る。',
    en: 'A machine at least {ratio} heavier keeps shoving when it closes in.|While pinned against a wall or obstacle, you take {dps} damage per second.',
  },
  tipBackT: { ja: 'バックは遅い', en: 'Reversing is slow' },
  tipBackB: {
    ja: 'マシンは進む向きへ車体を向けて、前進で走る。後ろへ動くときは、向きを変え終わるまでバックになり、速さは前進の {back}。|追い詰められてから下がると、出だしが遅れる。早めに距離をとるか、回避・構えで受ける。',
    en: 'Machines turn their body toward where they are going and drive forward. Moving backward means reversing until the body has turned, at {back} forward speed.|Backing off late costs you the first step. Make room early, or dodge and guard.',
  },
  tipBurnT: { ja: '燃える地面は踏まない', en: 'Stay off burning ground' },
  tipBurnB: {
    ja: '炎を残す武装が爆発した所は、しばらく燃える。相手の炎に触れると、触れた瞬間と、触れている間は {every} ごとに傷を受ける（装甲と構えでは減らない）。|回避ダッシュとジャンプの間は燃えない。作戦チップで動くマシンは、自分で炎を避けて回り込む。',
    en: 'Where a fire weapon explodes, the ground burns for a while. Touching enemy fire hurts at once, then every {every} while you stay (armor and guarding do not reduce it).|You do not burn during a dodge dash or a jump. Chip-driven machines steer around fire on their own.',
  },
  tipTurnT: { ja: '大きいほど向き直りが遅い', en: 'Big machines turn slowly' },
  tipTurnB: {
    ja: '半回転にかかる時間は 小型 {s}・中型 {m}・大型 {l}。|遅いと、回り込まれて背後を取られやすい。',
    en: 'A half turn takes Small {s}, Medium {m}, Large {l}.|Slow turners get flanked and hit from behind.',
  },
  tipArcT: { ja: '武器は砲の正面にしか撃てない', en: 'Weapons fire forward' },
  tipArcB: {
    ja: '主武器とサブ武器は、砲の向きから左右 {arc} の内にいる相手だけを撃つ（近接は広め）。|砲はすぐには向き直れないので、回り込むと撃たれない時間ができる。置く物は向きに関係なく使える。',
    en: 'Main and sub weapons only fire at rivals within {arc} either side of the gun (wider for melee).|Guns turn slowly, so circling a rival buys time when it cannot shoot. Placed devices work in any direction.',
  },
  tipReadT: { ja: 'ジャスト防御', en: 'Perfect defense' },
  tipReadB: {
    ja: '黄色く光る溜め攻撃が届く直前の {window} に、正面で盾を構えるか回避するとダメージなし。早く構えた盾はダメージを減らすだけ。|ジャストガードかジャスト回避で武器の待ち時間が消え、{sec} の間は主武器などの命中が必ずクリティカルになる。',
    en: 'Yellow signals a wind-up. Block from the front or dodge in the last {window} before impact to take no damage. An early guard only reduces damage.|A perfect guard or perfect dodge resets weapon cooldowns. For {sec}, every hit with your main weapon or another eligible weapon is critical.',
  },
  tipCritT: { ja: 'クリティカルは装甲を無視', en: 'Criticals ignore armor' },
  tipCritB: {
    ja: 'クリティカル率は武器ごとに決まる。ガレージで見比べよう。|クリティカルは相手の装甲を無視し、ダメージが {mul} になる。',
    en: 'Each weapon has its own critical hit chance. Compare them in the garage.|Critical hits ignore armor and deal {mul} damage.',
  },
  tipArmorT: { ja: '装甲は 1 発ごとに引く', en: 'Armor blocks every hit' },
  tipArmorB: {
    ja: '当たり 1 発ごとに装甲の値を引く（小型 {s}・中型 {m}・大型 {l}）。小さい連射は弾かれ、重い一撃は通る。|それでも元の傷の {min} は必ず通る。',
    en: 'Armor is subtracted from every hit (Small {s}, Medium {m}, Large {l}). Light rapid fire bounces off; heavy blows get through.|At least {min} of each hit always lands.',
  },
  tipShrinkT: { ja: '縮むステージがある', en: 'Some arenas shrink' },
  tipShrinkB: {
    ja: '{where}では、{t} から {ramp} かけて四方の柵が寄り、場の一辺は {left} になる。|逃げ回る作戦は、終盤に追い詰められる。',
    en: 'On {where}, from {t} the fences close in over {ramp} until each side is {left} as long.|Kiting gets cornered late.',
  },
  tipTimeT: { ja: '時間切れは残りの割合で', en: 'Time-outs go by HP left' },
  tipTimeB: {
    ja: '試合は最長 {len}。時間切れのときは、残りの耐久の割合が多い側の勝ち。|差がごく小さければ引き分け。',
    en: 'Matches last up to {len}. On time-out, the side with the larger share of HP left wins.|A tiny gap is a draw.',
  },
  tipRingT: { ja: '机のはしには場外がある', en: 'Table edges have ring-outs' },
  tipRingB: {
    ja: '机のはしのステージだけ、端の外へ押し出されると負け。|軽いマシンほど遠くへ飛ばされる。',
    en: 'Only on table-edge stages: get pushed past the edge and you lose.|Lighter machines fly further.',
  },
  tipCoverT: { ja: '机の上の物は弾をさえぎる', en: 'Desk clutter blocks shots' },
  tipCoverB: {
    ja: '文房具は弾と見通しをさえぎり、隠れる場所になる。|消しゴムやミニカーは当たると動き、積み木の家や塔は崩れる。動く物・崩れる物の陰には、かまわず撃ってくる。',
    en: 'Stationery blocks shots and line of sight, so you can hide behind it.|Erasers and toy cars slide, and block houses and towers crumble when hit. Machines fire straight through at cover that moves or breaks.',
  },

  tipOrderT: { ja: '上のチップほど先に選ばれる', en: 'Higher chips win' },
  tipOrderB: {
    ja: '作戦チップは役割（移動・攻撃・防御）ごとに上から見て、条件に合った 1 枚が選ばれる。|チップは合計 {max} まで。',
    en: 'For each role (move, attack, defend), chips are checked top to bottom and the first match is used.|Up to {max} in total.',
  },
  tipStallT: { ja: '待ち続けることはできない', en: 'No waiting it out' },
  tipStallB: {
    ja: 'どのマシンにも {after} 傷が入らないと、{acts} は選べなくなる。|作戦は次のチップへ進み、無ければ「{then}」になる。傷が入れば、また選べる。',
    en: 'If no machine takes damage for {after}, these can’t be picked: {acts}.|Tactics move on to the next chip, or to “{then}” if none fits. Once someone is hurt, they work again.',
  },
  tipReadChipT: { ja: '読むチップは最初から使える', en: 'Read chips are yours from the start' },
  tipReadChipB: {
    ja: '相手の溜め・回避の直後・攻撃の直後を見る条件は {n} 種類。|作戦の「もし◯◯なら」でいつでも選べる。店で買うのは特殊チップ。',
    en: 'There are {n} conditions that watch the rival’s wind-ups and recoveries.|Pick them any time as a tactic’s “if”. The shop sells special chips.',
  },
  tipChargeT: { ja: 'サブ武器は待つほど強い', en: 'Sub weapons charge up' },
  tipChargeB: {
    ja: '作戦に「サブ武器を撃つ」を入れると、撃てるのに待った分だけ次の一発が強くなる。|{full} 待つと最大の {max}。',
    en: 'Add “fire sub weapon” to your tactics and every moment you hold fire makes the next shot stronger.|Full charge after {full}: {max}.',
  },

  tipLoadT: { ja: '重量と出力の 2 つの上限', en: 'Two limits: weight and power' },
  tipLoadB: {
    ja: '大きさごとに、積める重量と出力の上限が決まっている。|重量を超えると試合に出られない。出力は超えても出られるが、超えた分だけ速さと連射が落ちる。',
    en: 'Each size has a weight limit and a power limit.|Go over the weight limit and you cannot enter. Going over power is allowed, but speed and fire rate drop by the overflow.',
  },
  tipSizeT: { ja: '小型・中型・大型の違い', en: 'Small, Medium and Large' },
  tipSizeB: {
    ja: '小型は速いが装甲がない。大型は遅いが耐久と装甲が厚い。中型はその間。|大きいほど当たりやすい。',
    en: 'Small is fast with no armor. Large is slow with thick HP and armor. Medium sits in between.|Bigger machines are easier to hit.',
  },
  tipFitT: { ja: 'パーツには合う大きさがある', en: 'Parts have a best size' },
  tipFitB: {
    ja: 'パーツごとに合う大きさ（向き）があり、合う車体に付けると利点が付く。|パーツの詳しくで確かめられる。',
    en: 'Each part has a size it fits. Mount it on that chassis for a bonus.|Check it in the part details.',
  },
  tipComboT: { ja: 'オプションが 2 つそろうと化ける', en: 'Option pairs combine' },
  tipComboB: {
    ja: '拾ったパーツにはオプションが付いていることがある。|同じ枠に組になるオプションがそろうと「化ける組」になり、効き目が大きくなる（{n} 組）。',
    en: 'Looted parts can carry options.|Pair the right two options on one slot for a combo with a bigger effect ({n} combos).',
  },
  tipSpecialT: { ja: '特殊チップは切り札', en: 'Special chips are trump cards' },
  tipSpecialB: {
    ja: '別の枠に 1 枚だけ付ける。きっかけが来ると、決まった秒数だけ効き目が強まる。|オプションの効き目も 1 つ付いて、自分のきっかけで弱く効く。',
    en: 'Fit one in its own slot. When its trigger hits, it powers up for a set time.|It also carries a weaker option effect with its own trigger.',
  },

  tipScoutT: { ja: '戦う前に相手を見る', en: 'Scout before you fight' },
  tipScoutB: {
    ja: 'リーグ戦の画面の「相手を見る」で、相手の装備・得意な距離・使う行動が分かる。|苦手な距離に合わせて組み直そう。',
    en: 'Press “Scout” on the League screen to see the rival’s gear, favourite range and moves.|Rebuild to fight at the range they hate.',
  },
  tipHandT: { ja: '移動は自分でも動かせる', en: 'You can steer' },
  tipHandB: {
    ja: '自分の試合では、移動を自分で動かせる（WASD・スティック・なぞる）。手を離すと作戦どおり。|攻撃と防御はいつも作戦が決める。',
    en: 'In your own matches you can steer (WASD, stick or drag). Let go and your tactics drive.|Attacks and defense always follow your tactics.',
  },
  tipFreeT: { ja: 'コインはフリー対戦で稼ぐ', en: 'Earn coins in free matches' },
  tipFreeB: {
    ja: 'フリー対戦はいつでも戦えて、勝てばコインがもらえる。|リーグの進みには数えないので、気軽に試せる。',
    en: 'Free matches are always open and pay coins for a win.|They do not count toward the league, so experiment freely.',
  },
} as const;
