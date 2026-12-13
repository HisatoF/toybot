/**
 * 対戦画面の名札に並べる装備のアイコンと、その再使用待ち（クールタイム）の見せ方（ADR-197）。
 * hisato:「戦闘画面の上部の各マシンの情報はアイコンに対し、クールタイムが見えるとなお良いかも。」
 */
import type { Build, FrameRecord } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { partName } from './i18n';
import { partIcon, partKind } from './part-icons';

/** 名札に並べる装備の順。記録の再使用待ち（FrameRecord.cd）も、マシンごとにこの順で 4 つ */
export const GEAR_SLOTS = ['main', 'sub', 'device', 'defense'] as const;
/** これより短い待ち（0.1 秒刻み）は出さない（連射の武器で、アイコンがちらつかないように） */
const MIN_WAIT = 5;
/** さかのぼって「待ちが始まった時の長さ」を探す長さ（フレーム。いちばん長い待ちは 11 秒） */
const SCAN = 30 * 16;

/** 名札のアイコン 1 つ: どのマシン（k）の、どの装備（slot = GEAR_SLOTS の番号）か。shown は今出している割合（同じ値は書き直さない） */
export interface GearIcon {
  el: HTMLElement;
  k: number;
  slot: number;
  shown: string;
}

/** k 番のマシンの装備のアイコンを並べる（付けていない物は出さない）: 相手が何を積んでいるかを、試合中に確かめられる */
export function gearRow(box: HTMLElement, b: Build, k: number): GearIcon[] {
  box.replaceChildren();
  const out: GearIcon[] = [];
  GEAR_SLOTS.forEach((s, slot) => {
    const part = GAME_DATA.parts[s][b[s]];
    if (!part || b[s] === 'none') return;
    const el = document.createElement('span');
    el.className = 'gi';
    el.innerHTML = partIcon(partKind(s, part), 18);
    el.title = partName(b[s], part.name);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', el.title);
    box.appendChild(el);
    out.push({ el, k, slot, shown: '' });
  });
  return out;
}

/**
 * 再使用待ちの残りの割合（1 = 使った直後、0 = 使える）。
 * 記録には残りの時間だけがあるので、さかのぼって「待ちが始まった時の長さ」を探して割る。
 * 待ちの無い記録（0.45.0 より前）と、ごく短い待ちは 0（出さない）
 */
export function coolRatio(frames: readonly FrameRecord[], i: number, k: number, slot: number): number {
  const at = (j: number) => frames[j].cd?.[k * 4 + slot] ?? 0;
  const now = at(i);
  if (now <= 0) return 0;
  let peak = now;
  for (let j = i - 1; j >= 0 && i - j < SCAN; j--) {
    const v = at(j);
    if (v < peak) break;
    peak = v;
  }
  return peak < MIN_WAIT ? 0 : now / peak;
}

/** 名札のアイコンに、今の再使用待ちを出す（倒れたマシンは出さない）。値が変わったアイコンだけ書き直す */
export function showCooldowns(gears: GearIcon[], frames: readonly FrameRecord[], i: number, alive: boolean[]): void {
  for (const g of gears) {
    const r = alive[g.k] ? coolRatio(frames, i, g.k, g.slot) : 0,
      s = r.toFixed(2);
    if (s === g.shown) continue;
    g.el.style.setProperty('--cd', (g.shown = s));
    g.el.classList.toggle('cool', r > 0);
  }
}
