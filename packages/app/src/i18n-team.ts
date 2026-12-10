/**
 * チーム戦（2 対 2、ADR-196）の文言。i18n.ts の表に混ぜて使う。
 */
export const TEAM = {
  navTeam: { ja: 'チーム戦', en: 'Team Battle' },
  teamBadge: { ja: '2 対 2', en: '2 v 2' },
  teamSub: { ja: '自分のマシン 2 台で、2 台どうしで戦う', en: 'Field two of your machines against two rivals' },
  teamLock: { ja: '自分のマシンが 2 台そろうと遊べます', en: 'Needs two machines of your own' },
  teamMine: { ja: 'あなたのチーム', en: 'Your team' },
  teamFoes: { ja: '相手のチーム', en: 'Rival team' },
  teamYou: { ja: 'あなた', en: 'You' },
  teamMate: { ja: '相棒', en: 'Partner' },
  teamPick: { ja: 'マシンを選ぶ', en: 'Choose your machines' },
  teamPickNote: {
    ja: '自分のマシンから 2 台選びます（もう片方のマシンを選ぶと、2 台が入れ替わります）',
    en: 'Pick two of your own machines (picking the other one swaps them)',
  },
  teamCant: {
    ja: '持っていないパーツがあるか、重量オーバーのため出せません',
    en: 'Cannot enter: missing parts or overweight',
  },
  teamNeed: { ja: 'チーム戦は、自分のマシンが 2 台そろうと遊べます', en: 'Team Battle needs two machines of your own' },
  teamNeedHow: {
    ja: 'ガレージの「マシンを替える」から、今のマシンを写して 2 台目を足せます。',
    en: 'In the Garage, open "Switch machine" and copy the machine in use to add a second one.',
  },
  teamToGarage: { ja: 'ガレージでマシンを足す', en: 'Add a machine in the Garage' },
  teamShuffle: { ja: '相手を変える', en: 'New rivals' },
  teamFight: { ja: '戦う', en: 'Fight' },
  teamBack: { ja: 'チーム戦へ', en: 'Back to Team Battle' },
  teamRule1: { ja: '相手を 2 台とも倒したチームの勝ち', en: 'Knock out both rivals to win' },
  teamRule2: {
    ja: '時間切れは、残った耐久の割合が多いチームの勝ち',
    en: 'On time-up, the team with more durability left wins',
  },
  teamRule3: {
    ja: '味方の弾・爆発・置き物は味方に当たらない',
    en: 'Shots, blasts and gadgets never hurt your own team',
  },
  teamRule4: {
    ja: '動かせるのは「あなた」のマシンだけ。相棒は作戦どおりに動く',
    en: 'You steer only the machine marked You. Your partner follows its tactics',
  },
  teamRule5: {
    ja: '狙う相手は、ガレージの作戦タブの「狙い」で、マシンごとに決められる',
    en: 'Choose who each machine aims at under Target in the Garage tactics tab',
  },
  teamAimNone: { ja: '狙い: 近い敵', en: 'Target: nearest enemy' },
  teamAimSet: { ja: '狙いの札 {0} 枚', en: 'Target rules: {0}' },
  teamNote: {
    ja: 'お試しの試合です（賞金とリーグの進みは変わりません）',
    en: 'A trial match (no coins, no league progress)',
  },
  teamOf: { ja: '{0} チーム', en: 'Team {0}' },
  teamYouWin: { ja: 'チームの勝ち！', en: 'Your team wins!' },
  teamYouLose: { ja: 'チームの負け…', en: 'Your team lost…' },
  // 作戦タブの「狙い」の段（狙いの札、ADR-201）
  aimLane: { ja: '狙い', en: 'Target' },
  aimOnly: { ja: 'チーム戦だけ', en: 'Team Battle only' },
  aimTo: { ja: '狙う', en: 'Aim' },
  dfltAim: { ja: 'なければ近い敵を狙う', en: 'Else: nearest enemy' },
  addAim: { ja: '＋ 狙いを足す', en: '+ Add target rule' },
  condTeam: { ja: 'チーム（チーム戦だけ）', en: 'Team (Team Battle only)' },
} as const;
