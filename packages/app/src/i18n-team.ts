/**
 * チーム戦（2 対 2、ADR-196）の文言。i18n.ts の表に混ぜて使う。
 */
export const TEAM = {
  navTeam: { ja: 'チーム戦', en: 'Team Battle' },
  teamBadge: { ja: '2 対 2', en: '2 v 2' },
  teamSub: { ja: '相棒を 1 台選んで、2 台どうしで戦う', en: 'Pick a partner and fight two rivals' },
  teamMine: { ja: 'あなたのチーム', en: 'Your team' },
  teamFoes: { ja: '相手のチーム', en: 'Rival team' },
  teamYou: { ja: 'あなた', en: 'You' },
  teamMate: { ja: '相棒', en: 'Partner' },
  teamPick: { ja: '相棒を選ぶ', en: 'Choose your partner' },
  teamPickNote: {
    ja: 'これまでに出会ったリーグの相手から選べます',
    en: 'Anyone from the leagues you have reached',
  },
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
    ja: '動かせるのは自分のマシンだけ。相棒は作戦どおりに動く',
    en: 'You steer only your own machine. Your partner follows its tactics',
  },
  teamNote: {
    ja: 'お試しの試合です（賞金とリーグの進みは変わりません）',
    en: 'A trial match (no coins, no league progress)',
  },
  teamOf: { ja: '{0} チーム', en: 'Team {0}' },
  teamYouWin: { ja: 'チームの勝ち！', en: 'Your team wins!' },
  teamYouLose: { ja: 'チームの負け…', en: 'Your team lost…' },
} as const;
