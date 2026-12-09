/**
 * 試合前の VS の札（名前・ステージ）。試合の画面（battle.ts）から呼ぶ。
 * 始まりの合図は札のあとのカットイン（battle-cutin.ts）。
 */
import { GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import type { BattleRecord } from '@toybot/record';
import { npcName, stageName, t } from './i18n';

/** 左右の名前（表示用）。チーム戦は「自分 ＆ 相棒」の形で 1 行にする。mine = A が自分、mateMine = A の相棒も自分 */
export function namesOf(rec: BattleRecord, mine: boolean, mateMine: boolean): [string, string] {
  const { a, b, mates } = rec.input;
  const mate = (k: 0 | 1) => (k === 0 && mateMine ? mates![0].name : npcName(mates![k].name));
  const nm = (x: Build, k: 0 | 1) => (mine && k === 0 ? x.name : npcName(x.name)) + (mates ? ` ＆ ${mate(k)}` : '');
  return [nm(a, 0), nm(b, 1)];
}

/** VS の札を入れる場所（最初は隠しておく）。押すと onSkip（寄りとカットインを飛ばす） */
export function introElement(onSkip: () => void): HTMLElement {
  const el = document.createElement('div');
  el.id = 'intro';
  el.hidden = true;
  el.onclick = onSkip;
  return el;
}

/**
 * el の中身を、この試合の VS の札に書き換える。names = 左右の名前（表示用）、mood = 机の上の時間帯。
 * チーム戦の名前（「自分 ＆ 相棒」）は 2 行に分ける（自分のマシンの名前は長く付けられるので、1 行では切れる）
 */
export function fillIntro(el: HTMLElement, rec: BattleRecord, names: [string, string], mood: number): void {
  const [na, nb] = names;
  const side = (cls: string, name: string) => {
    const d = document.createElement('div');
    const parts = name.split(' ＆ ');
    d.className = `iside ${cls}` + (parts.length > 1 ? ' duo' : '');
    // 名前だけ（大きさの名前・相手の型の一言は付けない、ADR-202）
    parts.forEach((p, i) => {
      const n = document.createElement('b');
      n.textContent = (i ? '＆ ' : '') + p;
      d.append(n);
    });
    return d;
  };
  const vs = document.createElement('div');
  vs.className = 'ivs';
  vs.textContent = 'VS';
  const st = document.createElement('div');
  st.className = 'istage';
  const sk = rec.input.stage;
  // ステージの名前と、机の上の時間帯（リーグが進むと変わる）
  const moodKey = (['mood0', 'mood1', 'mood2', 'mood3'] as const)[((mood % 4) + 4) % 4];
  // 場外のあるステージは、決まりを一言添える
  const fall = GAME_DATA.stages[sk]?.fall ? ` · ${t('fallHint')}` : '';
  st.textContent = `${stageName(sk, GAME_DATA.stages[sk]?.name ?? sk)} · ${t(moodKey)}${fall}`;
  const skip = document.createElement('div');
  skip.className = 'iskip';
  skip.textContent = t('skip');
  el.replaceChildren(side('a', na), vs, side('b', nb), st, skip);
  el.classList.remove('go');
}
