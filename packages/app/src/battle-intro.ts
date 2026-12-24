/**
 * 試合前の VS の札（名前・ステージ）。試合の画面（battle.ts）から呼ぶ。
 */
import { GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import type { BattleRecord } from '@toybot/record';
import { npcName, stageName, t } from './i18n';
import { h } from './dom';

/** 左右の名前（表示用）。チーム戦は「自分 ＆ 相棒」の形で 1 行にする。mine = A が自分、mateMine = A の相棒も自分 */
export function namesOf(rec: BattleRecord, mine: boolean, mateMine: boolean): [string, string] {
  const { a, b, mates } = rec.input;
  const mate = (k: 0 | 1) => (k === 0 && mateMine ? mates![0].name : npcName(mates![k].name));
  const nm = (x: Build, k: 0 | 1) => (mine && k === 0 ? x.name : npcName(x.name)) + (mates ? ` ＆ ${mate(k)}` : '');
  return [nm(a, 0), nm(b, 1)];
}

/**
 * el の中身を、この試合の VS の札に書き換える。names = 左右の名前（表示用）、mood = 机の上の時間帯。
 * チーム戦の名前（「自分 ＆ 相棒」）は 2 行に分ける（自分のマシンの名前は長く付けられるので、1 行では切れる）
 */
export function fillIntro(
  el: HTMLElement,
  rec: BattleRecord,
  names: [string, string],
  mood: number,
  first = false,
): void {
  const [na, nb] = names;
  const side = (cls: string, name: string) => {
    const parts = rec.input.mates ? name.split(' ＆ ') : [name];
    const d = h('div', `iside ${cls}` + (parts.length > 1 ? ' duo' : ''));
    // 名前だけ（大きさの名前・相手の型の一言は付けない、ADR-202）
    parts.forEach((p, i) => {
      const label = (i ? '＆ ' : '') + p;
      const b = h('b', '', label, d);
      // 長い名前だけを札の幅に合わせて縮める。先頭の全角記号にも幅を取る。
      b.style.setProperty('--letters', String(Math.max(1, Array.from(label).length)));
    });
    return d;
  };
  const vs = h('div', 'ivs', 'VS');
  const st = h('div', 'istage');
  const sk = rec.input.stage;
  // ステージの名前と、机の上の時間帯（リーグが進むと変わる）
  const moodKey = (['mood0', 'mood1', 'mood2', 'mood3'] as const)[((mood % 4) + 4) % 4];
  h('b', '', stageName(sk, GAME_DATA.stages[sk]?.name ?? sk), st);
  h('span', '', t(moodKey), st);
  if (GAME_DATA.stages[sk]?.fall) h('span', 'ifall', t('fallHint'), st);
  const go = h('div', 'igo', t('start'));
  const skip = h('button', 'iskip', t(first ? 'start' : 'skip'));
  skip.type = 'button';
  // 初めての試合: 試合中は操作しないことを先に伝える
  const watch = h('div', 'iwatch');
  h('b', '', t('watchLead'), watch);
  h('span', '', t('watchBody'), watch);
  el.replaceChildren(side('a', na), vs, side('b', nb), st, ...(first ? [watch] : []), go, skip);
  el.classList.toggle('first', first);
  el.classList.remove('go');
}
