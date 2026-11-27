/**
 * 試合前の VS の札（名前・大きさ・ステージ）。試合の画面（battle.ts）から呼ぶ。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import type { BattleRecord } from '@toybot/record';
import { frameName, getLang, stageName, t } from './i18n';

/** el の中身を、この試合の VS の札に書き換える。names = 2 台の名前（表示用）、mood = 机の上の時間帯 */
export function fillIntro(el: HTMLElement, rec: BattleRecord, names: [string, string], mood: number): void {
  const [na, nb] = names;
  const side = (cls: string, name: string, b: Build) => {
    const d = document.createElement('div');
    d.className = `iside ${cls}`;
    const n = document.createElement('b');
    n.textContent = name;
    const s = document.createElement('span');
    // 大きさと、相手の型の一言（どう戦ってくるか。日本語のデータだけなので、英語では出さない）
    const tip = b.tip && getLang() !== 'en' ? ` · ${b.tip}` : '';
    s.textContent = frameName(b.frame, GAME_DATA.frames[b.frame].name) + tip;
    d.append(n, s);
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
  const go = document.createElement('div');
  go.className = 'igo';
  go.textContent = t('start');
  const skip = document.createElement('div');
  skip.className = 'iskip';
  skip.textContent = t('skip');
  el.replaceChildren(side('a', na, rec.input.a), vs, side('b', nb, rec.input.b), st, go, skip);
  el.classList.remove('go');
}
