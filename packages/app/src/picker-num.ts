/**
 * 車体・武装の一覧（picker.ts）の小さな部品: 数値の作り方・比べ方・棒の長さ・升。
 */
import type { MachineStats } from '@toybot/engine';
import { GAME_DATA } from '@toybot/data';
import type { Entry, Num } from './part-detail';
import { t, type UiKey } from './i18n';
import { statIcon, statIconOf, statLabel } from './stat-icons';
import { h } from './dom';

export type ArmSlot = 'main' | 'sub' | 'device';
const r1 = (x: number) => (Math.round(x * 10) / 10).toString();

/** 武装の数値: 威力（1回の当たり×発数）・射程・間隔。このマシンの大きさに合わせた値 */
export function armNums(slot: ArmSlot, p: MachineStats['p'][ArmSlot]): Num[] {
  const n = (p.salvo ?? (p.sh?.pair ? 2 : p.sh?.n) ?? 1) * (p.sh?.burst ?? 1);
  const out: Num[] = [];
  // 助走で威力が変わる槍（ADR-281）は、走らずに当てた値〜助走を付けた値の幅で見せる（比べる値と棒は元の値）
  const j = p.joust;
  const one = j && p.dmg ? `${Math.round(p.dmg * j.low)}〜${Math.round(p.dmg * j.max)}` : r1(p.dmg ?? 0);
  if (p.dmg) out.push({ k: 'dmgK', txt: n > 1 ? `${r1(p.dmg)}×${n}` : one, v: p.dmg * n, dir: 1 });
  if (p.range && slot !== 'device') out.push({ k: 'rangeK', txt: String(Math.round(p.range)), v: p.range, dir: 1 });
  if (p.cd) out.push({ k: 'cdK', txt: `${r1(p.cd)}${t('sec')}`, v: p.cd, dir: -1 });
  return out;
}

/** 車体の数値: 耐久・装甲・速さ・積める重量・出力の上限 */
export function chassisNums(s: MachineStats): Num[] {
  return [
    { k: 'hp', txt: String(s.hp), v: s.hp, dir: 1 },
    { k: 'armorS', txt: String(s.armor), v: s.armor, dir: 1 },
    { k: 'spd', txt: String(s.spd), v: s.spd, dir: 1 },
    { k: 'wcapS', txt: String(s.wcap), v: s.wcap, dir: 1 },
    { k: 'ocapS', txt: String(s.ocap), v: s.ocap, dir: 1 },
  ];
}

/** 今付けている物より良い数値は緑、悪い数値は赤にする（同じ見出しどうしで比べる） */
export function compare(nums: Num[], base: Num[]): Num[] {
  return nums.map((x) => {
    const b = base.find((y) => y.k === x.k)?.v;
    if (x.v === undefined || b === undefined || !x.dir || Math.abs(x.v - b) < 1e-6) return x;
    return { ...x, vs: ((x.v > b ? 1 : -1) * x.dir) as 1 | -1 };
  });
}

/** 棒の長さ: 同じ一覧の中で一番良い値を満タンにする（間隔のように低いほど良い物は逆に） */
export function scaleBars(all: Entry[], cols: UiKey[]): void {
  for (const k of cols) {
    const xs = all.flatMap((e) => e.nums.filter((x) => x.k === k && x.v !== undefined && x.v > 0));
    if (!xs.length) continue;
    const vs = xs.map((x) => x.v!);
    const max = Math.max(...vs),
      min = Math.min(...vs);
    for (const x of xs) x.bar = x.dir === -1 ? min / x.v! : x.v! / max;
  }
}

/**
 * 出力オーバーで何がどれだけ減るか（ADR-184）: 「速さ・連射 −17%」。減る項目は rules.overOut
 * （無しなら速さと連射）。超えていなければ空
 */
export function powerLoss(s: MachineStats): string {
  if (!s.overO) return '';
  const oo = GAME_DATA.rules.overOut ?? { spd: true, cd: true, dmg: false };
  const what = (
    [
      [oo.spd, 'powSpd'],
      [oo.cd, 'powCd'],
      [oo.dmg, 'powDmg'],
    ] as [boolean, UiKey][]
  )
    .filter(([on]) => on)
    .map(([, k]) => t(k))
    .join(t('powSep'));
  return `${what} −${Math.round((1 - s.pow) * 100)}%`;
}

/** ガレージの下の注意: 重量オーバーは出られない、出力オーバーは何がどれだけ落ちるか（超えていなければ空） */
export function loadWarn(s: MachineStats): string {
  return !s.valid ? t('overW') : s.overO ? t('overO').replace('{0}', powerLoss(s)) : '';
}

/** 付けたらどうなるか（重量オーバーは出られない、出力オーバーは鈍る。ADR-184） */
export function warnOf(s: MachineStats): string | null {
  return !s.valid ? t('overWShort') : s.overO ? t('overOShort').replace('{0}', powerLoss(s)) : null;
}

/**
 * 数値1つの升: 何の数値かの印（威力・射程・間隔など）と太い数字、その下の短い棒。
 * hisato:「一覧の列名が視覚的に意味を成していない。チップごとに表示して。」
 * 見出しの行に印だけを並べるのをやめ、升ごとに印を付ける（店の札の数値と同じ見せ方）
 */
export function cell(x: Num | undefined, key: UiKey): HTMLElement {
  const c = h('span', 'pcell' + (x?.vs === 1 ? ' up' : x?.vs === -1 ? ' down' : ''));
  c.title = t(key);
  const v = h('span', 'pv');
  const ic = statIconOf(key);
  if (ic) v.innerHTML = statIcon(ic, 14);
  v.append(h('b', x ? '' : 'nil', x ? x.txt : '—'));
  c.append(v);
  if (!x) return c;
  const bar = h('i', 'bar');
  bar.style.setProperty('--w', String(Math.max(0.08, Math.min(1, x.bar ?? 0))));
  c.append(bar);
  return c;
}

/** 重量・出力の升。展示台の数値と同じく縦に2段（印＋数字）。付けると上限を超える行は赤 */
export function costCell(cost: Num[], bad: boolean): HTMLElement {
  const c = h('span', 'pcost' + (bad ? ' bad' : ''));
  for (const x of cost) {
    const r = statLabel(x.k === 'weight' ? 'weight' : 'output', x.txt, false, 12);
    c.append(r);
  }
  return c;
}
