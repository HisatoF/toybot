/**
 * マシンの控え（プリセット、ADR-198）の文言。i18n.ts の表に混ぜて使う。
 */
export const MACHINES_UI = {
  machBtn: { ja: 'マシンを替える', en: 'Switch machine' },
  machTitle: { ja: 'マシンを選ぶ', en: 'Your machines' },
  machNote: {
    ja: 'マシンは名前で見分けます。組み替えは、使っているマシンにだけ残ります。',
    en: 'Each machine is kept under its name. Changes stay with the machine in use.',
  },
  machUsing: { ja: '使っている', en: 'In use' },
  machUse: { ja: 'このマシンにする', en: 'Use this machine' },
  machAdd: { ja: '今のマシンを写して足す', en: 'Copy the machine in use' },
  machFull: { ja: 'マシンは 6 台までです', en: 'You can keep up to 6 machines' },
  machRename: { ja: '名前を変える', en: 'Rename' },
  machDelete: { ja: '消す', en: 'Delete' },
  machDeleteSure: { ja: '本当に消す', en: 'Delete?' },
  machNoDelete: { ja: '使っているマシンは消せません', en: "Can't delete the machine in use" },
  machMissing: { ja: '持っていないパーツがあります', en: 'Uses parts you do not own' },
  machHeld: { ja: '控えのマシンが付けている物は分解できません', en: "Can't scrap a part another machine uses" },
} as const;
