/**
 * リーグ前半の案内（チュートリアル、ADR-178）の文言。i18n.ts の表に混ぜて使う。
 * ブリキリーグは直し方まで言い、ゼンマイリーグは向きだけ（自分で考えさせる）。直し方がある相手の一言は
 * 「なぜ負けたか。どう直すか。」の順に書く（先に出すのは最初の文だけ、coach.ts の clueOf、ADR-307）。
 * ラジコン・チャンピオンも向きだけで、同じ相手に続けて負けたときだけ出す（回数は coach.ts の COACH_RUN、ADR-296）。改リーグにはない。
 */
export const COACH_UI = {
  coachTitle: { ja: 'ヒント', en: 'Hint' },
  coachOpen: { ja: '直し方を見る', en: 'Show a fix' },
  coachFix: { ja: '先頭に入れて再戦', en: 'Move to top & retry' },
  coachFinding: { ja: '今の組みに合う直し方を、裏で試しています…', en: 'Testing fixes for your build…' },
  coachFound: {
    ja: '今の組みを少し替えて {0} 回試したら、{1} 勝できた。替える所は下で見られる。',
    en: 'With a small change, your build won {1} of {0} test matches. See the changes below.',
  },
  coachFoundGo: { ja: 'この形で再戦', en: 'Retry with this' },
  coachNone: {
    ja: '手持ちの物で直し方を試したが、{0} 回中 {1} 勝に届く形がなかった。店で新しい武器を見てみよう。',
    en: 'No fix with what you own won {1} of {0} test matches. Look for a new weapon in the shop.',
  },
  coachPreset: { ja: '「突撃」で再戦', en: 'Retry with Charge' },
  coachPreview: { ja: '変更内容を見る', en: 'Preview changes' },
  coachApplied: { ja: '変更した作戦・装備', en: 'Applied changes' },
  coachUndo: { ja: '変更を戻してガレージへ', en: 'Undo changes in garage' },
  coachAgain: { ja: '再戦の結果', en: 'Rematch' },
  coachWin: { ja: '作戦を見直して勝利！', en: 'Rematch won!' },
  coachAlready: {
    ja: 'この対策は設定済みです。詳しい内訳で、作戦の出番と攻撃が止まった理由を確認しよう。',
    en: 'This counter is already equipped. Open the breakdown to check tactic use and missed attacks.',
  },
  coachShield: {
    ja: '溜めた一撃には盾が有効です。ガレージで盾を使える車体を選ぼう。',
    en: 'A shield can block a charged hit. Pick a chassis that supports shields in the garage.',
  },
  coachPresetParts: {
    ja: '遠くから狙われる前に距離を詰めよう。見本「突撃」を使うには、ガレージでサブ武器を付けてね。',
    en: 'Close in before they can snipe you. Equip a sub weapon in the garage to use Charge.',
  },
  coachWeight: {
    ja: '今の構成では変更できません。ガレージで装備と重量を確認しよう。',
    en: 'This change does not fit your build. Check equipment and weight in the garage.',
  },
  coachRifle: {
    ja: '厚い装甲には重い一発が有効。持っているロングライフルに持ち替えてみよう。',
    en: 'Try your Long Rifle to punch through thick armor.',
  },
  coachSaved: {
    ja: '変更はマシンに保存されます。再戦結果から戻せます。',
    en: 'Changes are saved. You can undo them on the rematch result.',
  },
  coachKeep: { ja: '今の構成をマシンに保存しました。', en: 'This build has been saved.' },
  coachShop: { ja: '店で見る', en: 'See the shop' },
  coachOwnedFix: { ja: '持ち替えて再戦', en: 'Swap & rematch' },
} as const;

/** 近い射程の主武器で負けたときの一言。すばやい相手には、重さより先に「届いていない」ことを伝える */
export const COACH_NEAR: Record<string, { ja: string; en: string }> = {
  モチモチ号: {
    ja: '近い射程の武器で寄ると、散弾と地雷で先に倒される。射程の長い武器に替えて、横に回り込もう。',
    en: 'Up close, their scattershot and mines beat you first. Switch to a longer-range weapon and circle them.',
  },
  ガジェットくん: {
    ja: '近い射程の武器で寄ると、散弾を全部浴びる。少し離れて撃てる武器に替え、溜めを見て盾を構えよう。',
    en: 'Up close you take every pellet. Use a weapon that works from a step back, and shield when they wind up.',
  },
  ピョンタ: {
    ja: 'すばやく離れる相手に、近い射程の武器は届かない。まず主武器を、射程の長い連射の武器に替えよう。ネットも付けると、もっと当てやすい。',
    en: 'Short-range weapons cannot reach this nimble foe. First switch to a rapid main weapon with longer range. Adding a net makes it easier to hit.',
  },
};

/** 相手ごとの一言（負けたときに結果の札に出す。改リーグの相手はなし） */
export const COACH_HINTS: Record<string, { ja: string; en: string }> = {
  バラバラ: {
    ja: 'まずは「詳しい内訳」で、よく選ばれた作戦を見てみよう。今のマシンのままでも再挑戦できます。',
    en: 'Open the breakdown to see which tactics you used most. You can retry with this build.',
  },
  ネライ: {
    ja: '遠くにいると狙い撃ちされます。見本「突撃」に替えて、まっすぐ距離を詰めよう。',
    en: 'They snipe from range. Stop keeping your distance and close in. Try the "Charge" preset.',
  },
  モチモチ号: {
    ja: 'まっすぐ寄ると、散弾と地雷を続けて受ける。移動の先頭に「常に → 横に回り込む」を入れて、横から追おう。',
    en: 'Closing straight in runs you into scattershot and mines. Add "Always → Circle" to movement and flank them.',
  },
  ガジェットくん: {
    ja: '近くで散弾を溜めて撃ってくる。防御の先頭に「敵が溜め中 → 盾を構える」を入れて、溜めた一撃を受けよう。',
    en: 'They charge a scattershot up close. Add "Rival winding up → Shield" to defense and block the big shot.',
  },
  ドッカン: {
    ja: '厚い装甲に小さい弾は弾かれる。店でロングライフル（重い一発）を買って、主武器を替えよう。',
    en: 'Small shots bounce off thick armor. Buy the Long Rifle (one heavy shot) and swap your main weapon.',
  },
  カクレンボ: {
    ja: '物陰に隠れた相手には弾が通らない。見えないときにどう動くかを作戦に書こう。',
    en: 'Shots stop at cover. Write what to do when you cannot see them.',
  },
  ピョンタ: {
    ja: '跳ねて避ける小さな相手に、重い一発は当たりにくい。主武器を見直そう。',
    en: 'Heavy single shots rarely hit a small hopper. Rethink your main weapon.',
  },
  ハネカエシ: {
    ja: '構えた板は弾をはね返す。板が上がっている間に距離を詰め、下ろした直後を狙おう。',
    en: 'The plate reflects shots. Close in while it’s up and strike as soon as it drops.',
  },
  ウチアゲ: {
    ja: '離れていると浮かされて撃たれる。距離の取り方を変えよう。',
    en: 'At range they launch you and shoot you down. Change how you handle distance.',
  },
  カタメ: {
    ja: '寄れば地雷、撃てば盾。こちらから近づかずに誘い出そう。',
    en: 'Close in and hit mines; shoot and they shield. Draw them out instead.',
  },
  アチチ: {
    ja: '燃える床で足場が狭まる。離れて待たず、近づいて早めに決めよう。',
    en: 'Burning floor shrinks your space. Don’t wait at range; close in and finish early.',
  },
  ヨミスケ: {
    ja: '溜めの大きい一発は読まれて避けられる。手数の多い攻撃で、避けた後の隙を突こう。',
    en: 'They read big wind-ups and dodge. Use rapid attacks and hit them right after a dodge.',
  },
  マメデッポウ: {
    ja: '離れていると豆の雨を浴び続ける。自分から近づこう。',
    en: 'At range you just soak up peas. Take the fight to them.',
  },
  イレカエ: {
    ja: '地雷を置いてから、位置を入れ替えてくる。近くで強い武器で早めに決めるか、身軽な車体でかわそう。',
    en: 'They lay mines, then swap places with you. Win fast up close, or dodge with a light chassis.',
  },
  オトリン: {
    ja: '追いかけるほど、おとりや網に邪魔される。距離をとって、相手から来させよう。',
    en: 'The more you chase, the more decoys and nets get in the way. Back off and let them come.',
  },
  マガリ: {
    ja: '曲がる弾は、物陰に隠れたまま届く。隠れる暇を与えずに詰めよう。',
    en: 'Curving shots reach you from behind cover. Close in before they can hide.',
  },
  カベウチ: {
    ja: '壁で跳ねる弾を、物陰から撃ってくる。離れて付き合わず、近づいて戦おう。',
    en: 'They bank shots off walls from cover. Don’t trade at range; get close.',
  },
  バネバネ: {
    ja: '近づくと、ばね床で浮かされる。浮かされる前に押し切れる、近くで強い武器を試そう。',
    en: 'Their spring pad launches you up close. Try a strong close-range weapon to overwhelm them first.',
  },
  クイウチ: {
    ja: '盾を構えても打ち抜かれる。守りに頼らず、先に攻めるか、溜めを見て跳ぼう。',
    en: 'Their stake goes through shields. Strike first, or jump when they wind up.',
  },
  モクモク: {
    ja: '近づいて大きく振りかぶってくる。溜めを見て跳ぶか、距離をとって空振りさせよう。',
    en: 'They rush in for a big swing. Jump on the wind-up, or back off so it misses.',
  },
  ヤマナリ: {
    ja: '山なりの砲撃は、落ちるまでに時間がかかる。速い車体で動くか、懐へ飛び込もう。',
    en: 'Lobbed shells take time to land. Keep moving with a fast chassis, or dive in close.',
  },
  シメクク: {
    ja: '当て続けられると、締めの一発が来る。離れて、連続で当てさせないようにしよう。',
    en: 'Take hits in a row and the finisher comes. Keep away and break their streak.',
  },
  ハッカー: {
    ja: '作戦の一番上を止めてくる。1枚が止まっても困らない並びにして、自分から詰めよう。',
    en: 'They jam your top tactic. Build a list that works without it, and close in.',
  },
  ゴロンゴ: {
    ja: '砲台を置いて陣取る。厚い装甲に通る重い一発か、跳んで押しのける動きを試そう。',
    en: 'They dig in with a turret. Try one heavy shot through the armor, or jump to shove them.',
  },
  テレポン: {
    ja: '背後へ跳んで、近くで削ってくる。離れ続けるか、近い距離で競り勝てる武器に替えよう。',
    en: 'They blink behind you and grind up close. Keep away, or bring a weapon that wins at close range.',
  },
  テッペキ: {
    ja: '正面の鉄板に弾を止められる。撃ち合いにこだわらず、近くで跳んで崩そう。',
    en: 'The front plate stops your shots. Don’t just trade fire; jump up close to break them.',
  },
  ジシャクヤ: {
    ja: '磁石に引き寄せられ、近くで散弾を浴びる。跳び回る作戦や、身軽な車体で抜け出そう。',
    en: 'The magnet drags you into scattershot. Hop around or use a light chassis to slip away.',
  },
  ドスコイ: {
    ja: '正面からの殴り合いは分が悪い。身軽な車体で、振りかぶりをかわそう。',
    en: 'A head-on brawl favors them. Use a light chassis and slip their swings.',
  },
  ツリアゲ: {
    ja: '引き寄せてから殴ってくる。身軽な車体で離れ続け、届かせないようにしよう。',
    en: 'They reel you in, then swing. Stay out of reach with a light chassis.',
  },
  ボウソウ: {
    ja: '止まらずに突っ込んでくる。離れながら、手数の多い武器で迎え撃とう。',
    en: 'They never stop charging. Back off while firing a rapid weapon.',
  },
};
