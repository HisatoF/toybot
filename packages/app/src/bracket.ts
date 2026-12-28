/**
 * 対戦の画面のトーナメント表（ADR-140・141）。見た目は左右から勝ち上がって中央の決勝で当たる普通のトーナメント。
 * 中身はリーグの勝ち抜き（相手の順はリーグの並びどおり、ADR-096）で、自分の山の相手がちょうどその順に勝ち上がってくるように置く。
 * - 回戦の数はリーグの人数から決める（1人なら決勝だけ、5人なら5回戦）。上限 MAX_ROUND を超える分は、最初の何人かを「予選」として表の上に並べる
 * - 札の大きさ・列の幅は枠の数から計算する（人数が少ないほど札が大きい）。札は基準の大きさで描いて拡大縮小する
 * - ほかの枠はリーグ外の NPC（ほかのリーグの最後の相手は除く）で埋め、勝ち上がりは決まった手順で描くだけ（対戦の計算はしない、見た目だけ）
 * - 終わった回戦は全部の山で勝ち上がりを描き、自分の道を青緑、次の相手の道を黄色にする
 * 全体が画面に収まるよう SVG で描き、枠に合わせて縮める。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { promoOf } from '@toybot/economy';
import { SIDE } from '@toybot/render';
import { makerOf, type NextMatch } from './menu-panels';
import { npcName, t } from './i18n';

/** リーグの最後の相手（いたずら団の強敵）。ほかのリーグの表の空いた枠には出さない（倒した相手がまた並ぶと、話が食い違う） */
const BOSSES = new Set(LEAGUES.map(promoOf));
const NS = 'http://www.w3.org/2000/svg';
/** 表の幅と、高さの上限（SVG の座標。画面の枠に合わせて縮む） */
const W = 1280;
const H_MAX = 760;
const TOP = 96;
/** 札の基準の大きさ（行の高さ・幅）。実際はこれを k 倍して描く */
const ROW = 44;
const CARD0 = 210;
/** 表の回戦の上限（32人）と、人数が少ないときの札の拡大の上限 */
const MAX_ROUND = 5;
const MAX_ZOOM = 1.5;
/** 表の左右の余白（番号の丸がはみ出さないように） */
const PAD = 14;
/** 決勝の箱の半分の幅（基準） */
const FIN = 40;

function el(tag: string, attrs: Record<string, string | number>, text?: string): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
function div(cls: string, text = ''): HTMLElement {
  const e = document.createElement('div');
  e.className = cls;
  e.textContent = text;
  return e;
}
function pic(b: Build | undefined, side: 0 | 1): string {
  const m = b ? makerOf(160) : null;
  return m && b ? m.draw(b, GAME_DATA.frames[b.frame].r, SIDE[side]) : '';
}

interface Slot {
  b: Build | undefined;
  name: string;
  /** 自分の道の相手なら、リーグの何人目か（0 から） */
  path?: number;
  me?: boolean;
}

/**
 * anim = 勝ち上がった直後（ADR-189）: いま終わった回戦の勝ち上がりを、全部の山で動きを付けて見せる
 * （線が伸びる → 負けた側が薄くなる → 次の自分の試合が光る）。動きは CSS（menu.css の fresh・fresh-out・fresh-next）
 */
export function bracket(next: NextMatch, me: Build, anim = false): HTMLElement {
  const box = div('bracket');
  const lg = next.league;
  if (!lg) {
    box.append(div('lclear', t('allClear')));
    return box;
  }
  const n = lg.npcs.length;
  const R = Math.min(n, MAX_ROUND);
  const q = n - R; // 予選の人数
  const S = 2 ** R;
  const played = Math.max(0, next.beaten - q); // 表の中で終わった回戦の数
  const npcOf = (name: string) => NPCS.find((x) => x.name === name);
  // いま終わった回戦（表の中の回戦。予選の間や、まだ 1 戦もしていないときは 0）
  const fr = anim ? played : 0;
  let order = 0;

  // 枠を埋める: 自分、道の相手（回戦 r の相手は、自分の山の隣の山に置く）、残りはリーグ外の NPC
  const slots: (Slot | null)[] = Array(S).fill(null);
  const per = S / 2; // 片側の山の人数
  const me0 = per >= 2 ? per / 2 - 1 : 0; // 自分は左の山の真ん中あたり
  slots[me0] = { b: me, name: me.name, me: true };
  for (let r = 1; r <= R; r++) {
    const size = 2 ** (r - 1);
    const sib = (Math.floor(me0 / size) ^ 1) * size;
    const name = lg.npcs[q + r - 1];
    slots[sib + ((r * 3) % size)] = { b: npcOf(name), name: npcName(name), path: q + r - 1 };
  }
  const li = LEAGUES.findIndex((l) => l.key === lg.key);
  const pool = NPCS.filter((x) => !lg.npcs.includes(x.name) && !BOSSES.has(x.name));
  let f = (li * 5) % pool.length;
  for (let i = 0; i < S; i++)
    if (!slots[i]) {
      const b = pool[f++ % pool.length];
      slots[i] = { b, name: npcName(b.name) };
    }
  const all = slots as Slot[];

  // 山 [lo, lo+2^r) の勝者（その回戦が終わっていれば）。自分と道の相手は自分に当たるまで勝ち上がる
  const memo = new Map<string, number | null>();
  const winner = (lo: number, r: number): number | null => {
    if (r === 0) return lo;
    const key = `${lo}:${r}`;
    if (memo.has(key)) return memo.get(key)!;
    let w: number | null = null;
    if (r <= played) {
      const half = 2 ** (r - 1);
      const a = winner(lo, r - 1)!,
        b = winner(lo + half, r - 1)!;
      const rank = (i: number) => (all[i].me ? 2 : all[i].path !== undefined ? 1 : 0);
      w = rank(a) !== rank(b) ? (rank(a) > rank(b) ? a : b) : (lo * 7 + r) % 3 === 0 ? b : a;
    }
    memo.set(key, w);
    return w;
  };
  const alive = (i: number) => {
    for (let r = 1; r <= played; r++) if (winner(Math.floor(i / 2 ** r) * 2 ** r, r) !== i) return false;
    return true;
  };

  // 位置: 左の山（前半）と右の山（後半）、中央が決勝
  // 大きさ: 行の高さを枠の数から決め、札・決勝の箱・列の幅をそれに合わせる
  const rowH = Math.min(ROW * MAX_ZOOM, (H_MAX - TOP - 16) / per);
  const k = rowH / ROW;
  const CARD = CARD0 * k + PAD; // 余白を含めた札の列の幅
  const fin = FIN * Math.min(k, 1.5);
  const STEP = (W / 2 - fin - CARD) / R;
  const H = TOP + per * rowH + 16;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet', role: 'img' });
  const lines = el('g', {});
  const cards = el('g', {});
  svg.append(lines, cards);
  const right = (i: number) => i >= per;
  const yOf = (i: number) => TOP + (i % per) * rowH + rowH / 2;
  const xOf = (r: number, rgt: boolean) => (rgt ? W - (CARD + r * STEP) : CARD + r * STEP);
  const nowOpp = next.beaten >= q ? q + played : -1;
  const pathCls = (w: number) =>
    all[w].me ? 'mine' : all[w].path === nowOpp ? 'next' : all[w].path !== undefined ? 'beatp' : 'won';

  // 線: 回戦 r の試合ごとに、2つの山の出口から試合の点へ
  const yBlock = new Map<string, number>();
  const outY = (lo: number, r: number): number => {
    if (r === 0) return yOf(lo);
    const k = `${lo}:${r}`;
    if (!yBlock.has(k)) yBlock.set(k, (outY(lo, r - 1) + outY(lo + 2 ** (r - 1), r - 1)) / 2);
    return yBlock.get(k)!;
  };
  for (let r = 1; r < R; r++) {
    const size = 2 ** r;
    for (let lo = 0; lo < S; lo += size) {
      const rgt = right(lo);
      const x0 = r === 1 ? (rgt ? W - CARD : CARD) : xOf(r - 1, rgt);
      const x1 = xOf(r, rgt);
      const node = outY(lo, r);
      const w = winner(lo, r);
      for (const c of [lo, lo + size / 2]) {
        const cy = outY(c, r - 1);
        const cw = r === 1 ? c : winner(c, r - 1);
        // 今の自分の試合: 自分と、勝ち上がってきた相手を光らせる
        const meNow =
          r === played + 1 && cw !== null && (all[cw].me || all[cw].path === nowOpp) && containsMe(lo, size);
        const cls = w !== null && w === cw ? pathCls(w) : meNow ? pathCls(cw!) : 'off';
        const d = `M${x0} ${cy}H${x1}V${node}`;
        // いま終わった回戦の勝ち上がりは、灰色の線の上に伸ばす。次の自分の試合は、そのあとで光らせる
        const fresh = fr > 0 && r === fr && w !== null && w === cw;
        if (fresh) lines.append(el('path', { class: 'bkl off', d }));
        const line = el('path', { class: `bkl ${cls}${fresh ? ' fresh' : fr > 0 && meNow ? ' fresh-next' : ''}`, d });
        if (fresh) {
          line.setAttribute('pathLength', '1');
          line.setAttribute('style', `--i:${order++}`);
        }
        lines.append(line);
      }
    }
  }
  function containsMe(lo: number, size: number): boolean {
    return me0 >= lo && me0 < lo + size;
  }
  // 決勝: 左右の山の勝者が中央で当たる
  const cxL = W / 2 - fin,
    cxR = W / 2 + fin;
  const yF = outY(0, R - 1);
  const wl = winner(0, R - 1),
    wr = winner(per, R - 1);
  const atFinal = played === R - 1;
  const finNext = fr > 0 && fr === R - 1 ? ' fresh-next' : '';
  lines.append(
    el('path', {
      class: 'bkl ' + (wl !== null ? pathCls(wl) + finNext : 'off'),
      d: `M${xOf(R - 1, false)} ${yF}H${cxL}`,
    }),
    el('path', {
      class: 'bkl ' + (wr !== null && (atFinal || played >= R) ? pathCls(wr) + finNext : 'off'),
      d: `M${xOf(R - 1, true)} ${outY(per, R - 1)}H${cxR}`,
    }),
  );
  const champ = el('g', {
    class: 'bkchamp' + (played >= R ? ' won' : ''),
    transform: `translate(${W / 2} ${yF}) scale(${fin / FIN})`,
  });
  champ.append(el('rect', { x: -40, y: -34, width: 80, height: 68, rx: 14 }));
  champ.append(el('text', { class: 'crown', x: 0, y: 4, 'text-anchor': 'middle' }, '👑'));
  champ.append(
    el('text', { class: 'bksub', x: 0, y: 26, 'text-anchor': 'middle' }, t(played >= R ? 'bkChampion' : 'bkFinal')),
  );
  cards.append(champ);

  // 出場者の札（左の山は左端、右の山は右端）
  all.forEach((s, i) => {
    const rgt = right(i);
    const st = s.me
      ? 'me'
      : s.path !== undefined
        ? s.path < next.beaten
          ? 'done'
          : s.path === next.beaten
            ? 'now'
            : 'later'
        : 'filler';
    // いま終わった回戦で負けた札は、線が伸びたあとで薄くする
    const lost = fr > 0 && !s.me && winner(Math.floor(i / 2 ** fr) * 2 ** fr, fr) !== i;
    const before = fr > 1 && winner(Math.floor(i / 2 ** (fr - 1)) * 2 ** (fr - 1), fr - 1) !== i;
    const out =
      (!s.me && !alive(i) ? ' out' : '') +
      (lost && !before ? ' fresh-out' : '') +
      (fr > 0 && st === 'now' ? ' fresh-now' : '');
    const g = el('g', {
      class: `bkc ${st}${out}`,
      transform: `translate(${rgt ? W - CARD : PAD} ${yOf(i) - rowH / 2 + 3 * k}) scale(${k})`,
    });
    const h = ROW - 6;
    g.append(el('rect', { class: 'bkbg', width: CARD0 - 8, x: rgt ? 8 : 0, height: h, rx: 10 }));
    const src = pic(s.b, s.me ? 0 : 1);
    const px = rgt ? CARD0 - h - 2 : 2;
    if (src) g.append(el('image', { href: src, x: px, y: 0, width: h, height: h }));
    const tx = rgt ? CARD0 - h - 10 : h + 8;
    g.append(el('text', { class: 'bkname', x: tx, y: h / 2 + 6, 'text-anchor': rgt ? 'end' : 'start' }, s.name));
    if (s.path !== undefined) {
      const mx = rgt ? CARD0 - 4 : 4;
      g.append(el('circle', { class: 'bkmark', cx: mx, cy: 4, r: 13 }));
      g.append(
        el(
          'text',
          { class: 'bkmarkt', x: mx, y: 10, 'text-anchor': 'middle' },
          st === 'done' ? '✓' : String(s.path + 1),
        ),
      );
    }
    cards.append(g);
  });

  // 見出し: 回戦の名前（左右とも）
  for (let r = 1; r < R; r++)
    for (const rgt of [false, true])
      cards.append(
        el(
          'text',
          {
            class: 'bkround' + (r === played + 1 && !rgt ? ' now' : ''),
            x: xOf(r, rgt) + (rgt ? STEP / 2 : -STEP / 2),
            y: TOP - 18,
            'text-anchor': 'middle',
          },
          r === R - 1 ? t('bkSemi') : t('bkRound').replace('{n}', String(r)),
        ),
      );
  cards.append(
    el(
      'text',
      { class: 'bkround' + (played === R - 1 ? ' now' : ''), x: W / 2, y: TOP - 18, 'text-anchor': 'middle' },
      t('bkFinal'),
    ),
  );
  cards.append(el('text', { class: 'bktitle', x: W / 2, y: 34, 'text-anchor': 'middle' }, t('bkTitle')));

  // 予選（リーグの相手が多いとき、表の前に当たる相手）
  if (q > 0) {
    const row = div('bkqual');
    row.append(div('k', t('bkQual')));
    for (let i = 0; i < q; i++) {
      const st = i < next.beaten ? 'done' : i === next.beaten ? 'now' : 'later';
      const c = div(
        'qc ' + st + (anim && i === next.beaten - 1 ? ' fresh-out' : '') + (anim && st === 'now' ? ' fresh-now' : ''),
      );
      const src = pic(npcOf(lg.npcs[i]), 1);
      if (src) c.append(Object.assign(document.createElement('img'), { src, alt: '' }));
      c.append(div('', npcName(lg.npcs[i])));
      row.append(c);
    }
    box.append(row);
  }
  box.append(svg);
  return box;
}
