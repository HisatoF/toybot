/**
 * リーグ前半の案内（チュートリアル、ADR-178）の文言。i18n.ts の表に混ぜて使う。
 * ブリキリーグは直し方まで言い、ゼンマイリーグは向きだけ（自分で考えさせる）。
 */
export const COACH_UI = {
  coachTitle: { ja: 'ヒント', en: 'Hint' },
  coachFix: { ja: '付けて再戦', en: 'Apply & rematch' },
  coachShop: { ja: '店で見る', en: 'See the shop' },
  coachOwnedFix: { ja: '持ち替えて再戦', en: 'Swap & rematch' },
} as const;

/** 相手ごとの一言（負けたときに結果の札に出す） */
export const COACH_HINTS: Record<string, { ja: string; en: string }> = {
  ネライ: {
    ja: '遠くから狙い撃ちされている。間合いを保たず、まっすぐ詰めよう。見本「突撃」に替えてみよう。',
    en: 'They snipe from range. Stop keeping your distance and close in. Try the "Charge" preset.',
  },
  モチモチ号: {
    ja: 'まっすぐ追うと地雷を踏む。移動に「常に → 横に回り込む」を足して、回り込みながら追おう。',
    en: 'Chasing straight in sets off their mines. Add "Always → Circle" to movement and flank them.',
  },
  ガジェットくん: {
    ja: '相手は溜めを見て盾を構える。防御に「敵が溜め中 → 盾を構える」を足して、溜めた一撃を受けよう。',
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
