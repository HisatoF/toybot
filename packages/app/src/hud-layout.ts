/** 頭上の札の並べ方。すべて HUD 内の CSS px で計算する。 */
/** 頭上の札が重ならないように、近い札を上へずらす（画面の上にある順に見る） */
export function unstack(at: { x: number; y: number }[], w = 140, h = 44): void {
  const order = at.map((_, k) => k).sort((p, q) => at[q].y - at[p].y);
  for (let n = 1; n < order.length; n++) {
    const me = at[order[n]];
    for (let j = 0; j < n; j++) {
      const o = at[order[j]];
      if (Math.abs(me.x - o.x) < w && Math.abs(me.y - o.y) < h) me.y = o.y - h;
    }
  }
}

/** 上の端の名札・時間が占める四角（#hud の中の座標。b は下の端） */
export interface Band {
  l: number;
  r: number;
  b: number;
}

/**
 * 頭上の札が上の端の名札・時間の下に潜らないよう、重なるときは帯の下まで下げる（hisato: 時間よりHPが前に出ている）。
 * y は札の下の端（札は translate(-50%, -100%) で置く）。横に重ならない帯は見ない
 */
export function belowBand(x: number, y: number, w: number, h: number, bands: readonly Band[]): number {
  for (const z of bands) if (x - w / 2 < z.r && x + w / 2 > z.l && y - h < z.b) y = z.b + h;
  return y;
}

/** 行動名の札の高さ（頭上の札の上に出るぶん。すき間こみ） */
const TAG_H = 32;

/** 時計を避けた耐久ゲージは、空いている側に行動名を置いて真下のマシンを見せる。 */
export function tagSide(
  at: readonly { x: number; y: number; hw: number }[],
  k: number,
  width: number,
  screen: number,
  bands: readonly Band[],
): string {
  const p = at[k];
  const first = p.x < screen / 2 ? 1 : -1;
  for (const sign of [first, -first]) {
    const x = p.x + sign * (p.hw + width / 2);
    const l = x - width / 2,
      r = x + width / 2;
    if (l < 0 || r > screen || bands.some((b) => l < b.r && r > b.l && p.y - TAG_H < b.b)) continue;
    if (at.some((q, j) => j !== k && Math.abs(q.y - p.y) < 48 && Math.abs(q.x - x) < q.hw + width / 2)) continue;
    return sign > 0 ? 'right' : 'left';
  }
  return '';
}

/**
 * 残り時間の時計（上の真ん中）に重なる札は、時計の下へずらす（時計が読めなくならないように）。
 * clock = 時計の左・右・下の端。札は (x, y) が下の辺の真ん中。w は、行動名の札こみの横幅で渡す。
 * 行動名が時計に重なる高さの札には true を返す（行動名を札の下に出す）。2 台とも時計の下なら、縦に並べる
 */
export function clearClock(
  at: { x: number; y: number }[],
  clock: { l: number; r: number; b: number },
  w = 140,
  h = 44,
): boolean[] {
  const moved = at.map(() => false);
  // 札（と、その上の行動名）の上の端が、ここより上なら避ける（画面の上にある札から順に見る）
  let floor = clock.b + 6;
  for (const k of at.map((_, n) => n).sort((p, q) => at[p].y - at[q].y)) {
    const p = at[k];
    if (p.x + w / 2 > clock.l && p.x - w / 2 < clock.r && p.y - h - TAG_H < floor) {
      p.y = Math.max(p.y, floor + h);
      floor = p.y;
      moved[k] = true;
    }
  }
  return moved;
}

export interface Area extends Band {
  t: number;
}
export interface Head {
  x: number;
  y: number;
  hw: number;
  h: number;
  tagWidth: number;
  tagHeight: number;
  tag?: Area;
}

const GAP = 5;
/** 記録の位置を基準に、左右の端でも数字と行動名が欠けないようにする。 */
export const inside = (x: number, hw: number, width: number): number =>
  Math.max(hw + GAP, Math.min(width - hw - GAP, x));

/** 画面の端と置いてある札を避ける。置ける場所のうち、希望の高さにいちばん近い行へ。 */
export function fitRow(x: number, y: number, hw: number, h: number, height: number, occupied: readonly Area[]): number {
  const top = GAP + h,
    bottom = height - GAP;
  let above = Math.min(y, bottom),
    below = Math.max(y, top);
  // いずれも重なった札の外へ一方向に動くので、札の個数より多くは動かない。
  for (let n = 0; n < occupied.length; n++) {
    let moved = false;
    for (const box of occupied) {
      if (x + hw + GAP <= box.l || x - hw - GAP >= box.r) continue;
      if (above > box.t - GAP && above - h < box.b + GAP) {
        above = box.t - GAP;
        moved = true;
      }
      if (below > box.t - GAP && below - h < box.b + GAP) {
        below = box.b + h + GAP;
        moved = true;
      }
    }
    if (!moved) break;
  }
  if (above >= top && (below > bottom || y - above <= below - y)) return above;
  return Math.min(bottom, below);
}

/** 名札・時計・実況 → 耐久 → 行動名 → 数字、の順で空き場所を決める。 */
export function placeHeads(at: Head[], bands: readonly Band[], width: number, height: number): Area[] {
  const occupied: Area[] = bands.map((b) => ({ ...b, t: 0 }));
  const w = Math.max(...at.map((p) => p.hw)) * 2 + GAP;
  const h = Math.max(...at.map((p) => p.h)) + GAP;
  for (const p of at) p.x = inside(p.x, p.hw, width);
  unstack(at, w, h);
  const under = clearClock(at, bands[0], w, h);
  // 時計以外の帯と近い札を下げたあと、もう一度実際の大きさで重なりを確かめる。
  for (const k of at.map((_, k) => k).sort((a, b) => at[a].y - at[b].y)) {
    const p = at[k];
    const next = belowBand(p.x, p.y, p.hw * 2, p.h + GAP, bands);
    under[k] ||= next > p.y;
    p.y = fitRow(p.x, next, p.hw, p.h, height, occupied);
    occupied.push({ l: p.x - p.hw, r: p.x + p.hw, t: p.y - p.h, b: p.y });
  }
  for (const [k, p] of at.entries()) {
    if (!p.tagWidth) continue;
    const hw = p.tagWidth / 2,
      h = p.tagHeight;
    let x = inside(p.x, hw, width);
    const top = p.y - p.h - GAP;
    let y = fitRow(x, top, hw, h, height, occupied);
    if (under[k] || y !== top) {
      const side = tagSide(at, k, p.tagWidth + GAP * 2, width, bands);
      if (side) {
        const sideX = p.x + (side === 'left' ? -1 : 1) * (p.hw + hw + GAP);
        const sideY = p.y + (h - p.h) / 2;
        if (fitRow(sideX, sideY, hw, h, height, occupied) === sideY) {
          x = sideX;
          y = sideY;
        }
      }
    }
    p.tag = { l: x - hw, r: x + hw, t: y - h, b: y };
    occupied.push(p.tag);
  }
  return occupied;
}

/** CSS zoom の倍率を含まない offset の値で測る。中央の札の translateX(-50%) を戻す。 */
export function topBand(el: HTMLElement, centered = false): Band {
  const left = el.offsetLeft - (centered ? el.offsetWidth / 2 : 0);
  return { l: left, r: left + el.offsetWidth, b: el.offsetTop + el.offsetHeight + 2 };
}
