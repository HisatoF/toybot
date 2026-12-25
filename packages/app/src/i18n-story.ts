/** リーグの物語（ADR-312）の文言: 場所のバッジの名前と、旗の人形のせりふ。i18n.ts の表に混ぜて使う。 */
export const STORY_UI = {
  bdTin: { ja: '広場のバッジ', en: 'Plaza Badge' },
  bdWindup: { ja: '庭のバッジ', en: 'Garden Badge' },
  bdRc: { ja: '色鉛筆のバッジ', en: 'Pencil Badge' },
  bdChamp: { ja: '机のはしのバッジ', en: 'Desk-Edge Badge' },
  bdCase: { ja: 'バッジのケース {0} / {1}', en: 'Badge case {0} / {1}' },
  bdHave: { ja: '{0}（{1}で手に入れた）', en: '{0} (won in the {1})' },
  bdNeed: { ja: '{0}（{1}の最後の相手が持っている）', en: '{0} (held by the last rival in the {1})' },
  stTinArrive: { ja: 'たいへん！ {0}が、広場をひとりじめ！', en: 'Oh no! {0} is taking over the plaza!' },
  stTinArrive2: {
    ja: 'きみが勝つたびに、みんな戻ってくるよ！',
    en: 'Every time you win, our friends will come back!',
  },
  stTinBoss: { ja: '{0}が出てきた！ 広場のバッジを付けてる！', en: 'Here comes {0}, wearing the Plaza Badge!' },
  stTinBoss2: { ja: '勝って、バッジと広場を取りもどそう！', en: 'Win back the badge, and our plaza!' },
} as const;
