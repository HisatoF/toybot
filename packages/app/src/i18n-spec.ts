/**
 * 「詳しく」の札の細かい数値・レーダーチャートと、使える行動の説明の文言。i18n.ts の表に混ぜて使う。
 */
export const SPEC = {
  spRate: { ja: '連射', en: 'Fire rate' },
  spSpeed: { ja: '弾速', en: 'Shot speed' },
  spLight: { ja: '軽さ', en: 'Lightness' },
  spSaving: { ja: '省エネ', en: 'Efficiency' },
  spDps: { ja: '1秒あたりの威力', en: 'Damage per sec' },
  spShots: { ja: '1回に撃つ数', en: 'Shots per trigger' },
  spSpread: { ja: '弾のばらつき', en: 'Spread' },
  spHome: { ja: '相手を追う', en: 'Homing' },
  spYes: { ja: 'あり', en: 'Yes' },
  spAim: { ja: '撃つ前の溜め', en: 'Wind-up' },
  spWind: { ja: '踏み込みの溜め', en: 'Lunge wind-up' },
  spKb: { ja: '押し返す強さ', en: 'Knockback' },
  spRadius: { ja: '爆発の広さ', en: 'Blast radius' },
  spDelay: { ja: '爆発まで', en: 'Fuse' },
  spMax: { ja: '置ける数', en: 'Max placed' },
  spLegs: { ja: '足回り', en: 'Legs' },
  spDefense: { ja: '防御', en: 'Defense' },
  spJump: { ja: 'ジャンプの威力', en: 'Jump damage' },
  spJumpRad: { ja: 'ジャンプの広さ', en: 'Jump radius' },
  spFit: { ja: '向きの車体だと', en: ' frame bonus' },
  spThis: { ja: 'この品', en: 'This one' },
  spNow: { ja: '今付けている物', en: 'Equipped' },
  actFrom: { ja: 'で使える', en: ' enables this' },
  actTap: { ja: '行動を押すと説明が出ます', en: 'Tap an action to see what it does' },
} as const;

/**
 * 使える行動の説明（ガレージの数値の札で、行動を押すと出す）。[日本語, 英語]。
 * 作戦で選ぶとどう動くかを1〜2文で。パーツが足す行動は、どのパーツで使えるかを別に添える
 */
export const ACT_HELP: Record<string, [string, string]> = {
  lunge: [
    '少し溜めてから相手へ突進して、近接武器を当てる。溜めの間は読まれやすい。',
    'Winds up briefly, then charges in to land a melee hit. The wind-up can be read.',
  ],
  jump: [
    'しゃがんで跳ぶ。空中は地上の弾と地雷が当たらず、着地の衝撃波で周りを押しのける。小さい車体は小さく速く、大きい車体は大きく重い。',
    'Crouch and leap. Ground shots and mines miss you in the air, and the landing shockwave shoves nearby machines. Small frames hop fast, big ones land heavy.',
  ],
  finish: [
    'それまでの連続ヒット数で威力が上がる一発。撃つと連続ヒットは 0 に戻る。',
    'A shot that grows stronger with your current hit streak. Firing it resets the streak.',
  ],
  place: ['装置を足元に置く。置く前に短い予備動作がある。', 'Drops your device at your feet after a short wind-up.'],
  guard: [
    '盾を前に構えて、受けるダメージを減らす（はねかえし板は弾の一部をはね返す）。構えている間は撃てない。',
    'Raises the shield to cut incoming damage (a reflector bounces some shots back). You cannot fire while guarding.',
  ],
  dodge: [
    '横へ素早く跳んで弾をかわす。使ったあとは、しばらく使えない。',
    'A quick sideways dash to slip shots. It needs a moment before it can be used again.',
  ],
  focus: [
    '2 秒間だけ連射が速くなる。終わると 1 秒撃てない。',
    'Fires faster for 2 seconds, then cannot fire for 1 second.',
  ],
  grab: [
    'ぜんまいの鍵（試合の 15 秒に、場の真ん中へ落ちてくる）を取りに行く。拾うとぜんまいを巻き直して、耐久が上限の 25% 回復する。負けている側は、このチップがなくても自分から取りに行く。勝っているときも取りに行かせたいなら、「ぜんまいの鍵が落ちている → 鍵を取りに行く」を入れる。',
    'Goes for the wind-up key (it drops at the middle of the field 15 seconds in). Picking it up rewinds your spring and restores 25% of max HP. The side that is behind goes for it even without this chip. Add "key on the field → go for the key" to contest it while ahead.',
  ],
  sub: [
    'サブ武器を撃つ時を決める。このチップを作戦に入れると、サブ武器は条件が合ったときだけ撃つ（例: 敵が壁際 → スーパーボール、敵が空中 → 対空）。撃てるのに待った分だけ次の一発が強くなる（ため撃ち。1 秒ごとに +50%、最大 2.5 倍）。入れなければ、射程に入ると自動で撃つ。',
    'Chooses when the sub weapon fires. With this chip in your tactics, the sub fires only when its condition holds (e.g. enemy at a wall → Super Ball, enemy airborne → anti-air). The longer it waits while ready, the stronger the next shot (charged: +50% per second, up to 2.5×). Without it, the sub fires on its own in range.',
  ],
};
