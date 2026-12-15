/**
 * リーグ前半の案内（チュートリアル、ADR-178）の文言。i18n.ts の表に混ぜて使う。
 * ブリキリーグは直し方まで言い、ゼンマイリーグは向きだけ（自分で考えさせる）。
 */
export const COACH_UI = {
  coachTitle: { ja: 'ヒント', en: 'Hint' },
  coachFix: { ja: '先頭に入れて再戦', en: 'Move to top & retry' },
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

/** 相手ごとの一言（負けたときに結果の札に出す） */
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
    ja: 'まっすぐ追うと地雷を踏む。移動の先頭に「常に → 横に回り込む」を入れて、横から追おう。',
    en: 'Chasing straight in sets off their mines. Add "Always → Circle" to movement and flank them.',
  },
  ガジェットくん: {
    ja: '相手は溜めを見て盾を構える。防御の先頭に「敵が溜め中 → 盾を構える」を入れて、溜めた一撃を受けよう。',
    en: 'They raise their shield when you wind up. Add "Rival winding up → Shield" to defense and block the big shot.',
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
};
