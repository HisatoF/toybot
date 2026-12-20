/**
 * パーツの「詳しく」の札に出す、細かい数値とレーダーチャート。
 * 一覧は主な数値（威力・射程・間隔）だけにして、細かい物と「全体の中でどのあたりか」はここで見せる。
 * - レーダーチャートは、同じ種類の品ぜんぶの中での位置（いちばん良い値が外周）。今付けている物を破線で重ねる
 * - 細かい数値は、その品にある項目だけを出す（弾速・ばらつき・爆発の広さ・溜めなど）
 */
import { GAME_DATA } from '@toybot/data';
import type { FrameSize, Part } from '@toybot/types';
import { bonusText, partName, sizeName, t, type UiKey } from './i18n';

/** レーダーチャートの軸1本: 見出し・値（0〜1）・今付けている物の値 */
export interface Axis {
  label: string;
  v: number;
  base?: number;
}
type ArmSlot = 'main' | 'sub' | 'device';
/** 一覧の数値のうち、軸に使う所（見出しと棒の長さ） */
type Bar = { k: UiKey; bar?: number };

// ふたごニードル（sh.pair、ADR-282）は 2 本を並べて撃つ
const shots = (p: Part) => (p.salvo ?? (p.sh?.pair ? 2 : p.sh?.n) ?? 1) * (p.sh?.burst ?? 1);
const r1 = (x: number) => String(Math.round(x * 10) / 10);
const sec = (x: number) => `${r1(x)}${t('sec')}`;

/** 武装の軸: 値の取り方。low は小さいほど良い（軽さ・省エネ） */
const ARM_AXES: { k: UiKey; of: (p: Part) => number; low?: boolean }[] = [
  { k: 'dmgK', of: (p) => (p.dmg ?? 0) * shots(p) },
  { k: 'rangeK', of: (p) => p.range ?? 0 },
  { k: 'spRate', of: (p) => (p.cd ? 1 / p.cd : 0) },
  { k: 'spSpeed', of: (p) => p.sh?.spd ?? 0 },
  { k: 'spLight', of: (p) => p.w, low: true },
  { k: 'spSaving', of: (p) => p.o, low: true },
];

/**
 * 武装のレーダーチャートの軸。同じ口の品ぜんぶの中での位置（品の元の数値で比べる）。
 * cur は今付けている品（別の品を見ているときに破線で重ねる）
 */
export function armAxes(slot: ArmSlot, key: string, cur: string): Axis[] {
  const parts = GAME_DATA.parts[slot];
  const me = parts[key];
  if (!me || key === 'none') return [];
  const all = Object.entries(parts)
    .filter(([k]) => k !== 'none')
    .map(([, p]) => p);
  const base = cur !== 'none' && cur !== key ? parts[cur] : undefined;
  const out: Axis[] = [];
  for (const a of ARM_AXES) {
    const vs = all.map(a.of);
    const max = Math.max(...vs),
      min = Math.min(...vs);
    // この口のどの品にも無い項目（装置の射程など）は軸にしない
    if (a.low ? max === min : vs.filter((v) => v > 0).length < 2) continue;
    // 小さいほど良い項目は、いちばん重い品でも形が潰れないよう 0.2 から始める
    const norm = (p: Part) => Math.min(1, a.low ? 0.2 + (0.8 * (max - a.of(p))) / (max - min) : a.of(p) / max);
    out.push({ label: t(a.k), v: norm(me), base: base && norm(base) });
  }
  return out;
}

/** 一覧の数値の棒（その一覧でいちばん良い値が満タン）を、そのまま軸にする（車体） */
export function numAxes(nums: Bar[], base?: Bar[]): Axis[] {
  return nums.map((n) => ({ label: t(n.k), v: n.bar ?? 0, base: base?.find((b) => b.k === n.k)?.bar }));
}

export type SpecRow = [label: string, value: string, before?: string];

/** 武装の細かい数値。p はこのマシンの大きさに合わせた値。基礎クリティカル率は武器自体の値を比べる。 */
export function armRows(part: Part, p: Part, equipped?: Part): SpecRow[] {
  const out: SpecRow[] = [];
  if (p.dmg && p.cd) out.push([t('spDps'), r1((p.dmg * shots(p)) / p.cd)]);
  if (part.critChance !== undefined) {
    const pct = (rate: number) => `${r1(rate * 100)}%`;
    const row: SpecRow = [t('spCritChance'), pct(part.critChance)];
    const prior = equipped?.critChance;
    if (prior !== undefined && prior !== part.critChance) row[2] = pct(prior);
    out.push(row);
  }
  const rows: [UiKey, string | null][] = [
    ['spShots', shots(p) > 1 ? String(shots(p)) : null],
    ['spSpeed', p.sh?.spd ? String(Math.round(p.sh.spd)) : null],
    ['spSpread', p.sh?.acc ? `±${Math.round((p.sh.acc * 180) / Math.PI)}°` : null],
    ['spHome', p.sh?.home ? t('spYes') : null],
    ['spAim', p.aim ? sec(p.aim) : null],
    ['spWind', p.lwind ? sec(p.lwind) : null],
    ['spKb', p.kb ? String(Math.round(p.kb)) : null],
    ['spRun', p.joust ? `×${p.joust.low}〜×${p.joust.max}` : null],
    ['spRead', p.joust ? sec(p.joust.miss) : null],
    ['spRadius', p.radius ? String(Math.round(p.radius)) : null],
    ['spDelay', p.delay ? sec(p.delay) : null],
    ['spBomblets', p.bomblets && p.dmg ? `${r1(p.dmg * p.bomblets.k)}×${p.bomblets.n}` : null],
    ['spMax', p.max ? String(p.max) : null],
  ];
  for (const [k, v] of rows) if (v !== null) out.push([t(k), v]);
  if (part.fit && part.bt) out.push([`${sizeName(part.fit)}${t('spFit')}`, bonusText(part.bt)]);
  return out;
}

/** 車体の細かい数値: 足回り・防御・ジャンプ */
export function chassisRows(frame: FrameSize, legs: string, defense: string): [string, string][] {
  const { parts, frames } = GAME_DATA;
  const j = frames[frame].jump;
  const out: [string, string][] = [[t('spLegs'), partName(legs, parts.legs[legs]?.name ?? legs)]];
  if (defense !== 'none') out.push([t('spDefense'), partName(defense, parts.defense[defense]?.name ?? defense)]);
  if (j) out.push([t('spJump'), String(j.dmg)], [t('spJumpRad'), String(j.rad)]);
  return out;
}

/**
 * レーダーチャート（SVG）。色と線は plist.css の .radar。legend は「この品／今付けている物」の凡例を出すか
 */
export function radarChart(axes: Axis[], legend: boolean): HTMLElement {
  const W = 220,
    H = 176,
    cx = W / 2,
    cy = 86,
    R = 56;
  const at = (i: number, r: number): [number, number] => {
    const a = -Math.PI / 2 + (i / axes.length) * Math.PI * 2;
    return [cx + Math.cos(a) * R * r, cy + Math.sin(a) * R * r];
  };
  const pts = (f: (a: Axis, i: number) => number) =>
    axes
      .map((a, i) =>
        at(i, Math.max(0.06, Math.min(1, f(a, i))))
          .map((v) => v.toFixed(1))
          .join(','),
      )
      .join(' ');
  let svg = '';
  for (const r of [1 / 3, 2 / 3, 1]) svg += `<polygon class="rd-grid" points="${pts(() => r)}"/>`;
  axes.forEach((_, i) => {
    const [x, y] = at(i, 1);
    svg += `<line class="rd-grid" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  });
  const based = axes.some((a) => a.base !== undefined);
  if (based) svg += `<polygon class="rd-base" points="${pts((a) => a.base ?? 0)}"/>`;
  svg += `<polygon class="rd-val" points="${pts((a) => a.v)}"/>`;
  const box = document.createElement('div');
  box.className = 'radar';
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img">${svg}</svg>`;
  // 見出しは文字として足す（品の名前や訳語をそのまま HTML にしない）
  const el = box.firstElementChild!;
  axes.forEach((a, i) => {
    const [x, y] = at(i, 1.2);
    const tx = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    tx.setAttribute('class', 'rd-lab');
    tx.setAttribute('x', x.toFixed(1));
    tx.setAttribute('y', (y + 4).toFixed(1));
    tx.setAttribute('text-anchor', x > cx + 8 ? 'start' : x < cx - 8 ? 'end' : 'middle');
    tx.textContent = a.label;
    el.append(tx);
  });
  el.setAttribute('aria-label', axes.map((a) => `${a.label} ${Math.round(a.v * 100)}%`).join('、'));
  if (legend && based) {
    const lg = document.createElement('div');
    lg.className = 'rd-legend';
    for (const [cls, k] of [
      ['me', 'spThis'],
      ['now', 'spNow'],
    ] as const) {
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = t(k);
      lg.append(s);
    }
    box.append(lg);
  }
  return box;
}
