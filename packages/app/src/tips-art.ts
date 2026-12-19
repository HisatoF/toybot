/**
 * ヒント集の絵（ADR-170）。どれも見下ろしの小さな図で、文字より先に「何が起きるか」を見せる（ADR-102 の 1）。
 * - 大きさは 240 × 150 の箱にそろえ、マットの窓（暗い面）に描く。色は tokens の名前だけ（tips.css の class）
 * - 自分のマシンは陣営 A の色、相手は陣営 B の色。溜めは黄、読みは紫（試合の画面と同じ意味の色）
 * - 数字はデータから（tips.ts の値）。絵の中の文字は数字と大きさの名前（小型・中型・大型）だけにして、言葉は本文に回す
 */
import { GAME_DATA } from '@toybot/data';
import { MATCH_SEC } from '@toybot/engine';
import type { FrameSize } from '@toybot/types';
import { getLang, sizeName } from './i18n';
import { statIconAt } from './stat-icons';
import { FIELD, halfTurn, shrinkOf, type Fmt, type TipId } from './tips';

const W = 240,
  H = 150;
const SIZES: FrameSize[] = ['S', 'M', 'L'];
/** 大きさの名前の字の段（英語の「Medium」は長いので一段小さく） */
const sz = () => (getLang() === 'en' ? 'tt' : 'tt big');
const R = () => GAME_DATA.rules;
const F = () => GAME_DATA.frames;

/** 角度（度、0 = 右・90 = 下）の向きに r 進んだ点 */
const pt = (x: number, y: number, r: number, deg: number): [number, number] => [
  +(x + r * Math.cos((deg * Math.PI) / 180)).toFixed(1),
  +(y + r * Math.sin((deg * Math.PI) / 180)).toFixed(1),
];
/** 見下ろしのマシン: 車体・砲塔・砲身。ang は砲の向き（度） */
const mach = (x: number, y: number, ang: number, r: number, side: 'a' | 'b', cls = '') =>
  `<g class="tm t${side} ${cls}" transform="translate(${x} ${y}) rotate(${ang})">` +
  `<rect x="${-r}" y="${-r * 0.8}" width="${2 * r}" height="${1.6 * r}" rx="${r * 0.35}"/>` +
  `<rect class="gun" x="0" y="${-r * 0.16}" width="${r * 1.45}" height="${r * 0.32}" rx="${r * 0.1}"/>` +
  `<circle class="tur" r="${r * 0.46}"/></g>`;
/** 扇形（a0〜a1 度） */
function sector(x: number, y: number, r: number, a0: number, a1: number, cls: string): string {
  const [x0, y0] = pt(x, y, r, a0),
    [x1, y1] = pt(x, y, r, a1);
  return `<path class="${cls}" d="M${x} ${y}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z"/>`;
}
const txt = (x: number, y: number, s: string, cls = 'tt', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
const line = (x0: number, y0: number, x1: number, y1: number, cls = 'tl') =>
  `<line class="${cls}" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>`;
/** 矢印（線と先の三角） */
function arrow(x0: number, y0: number, x1: number, y1: number, cls = 'tarr'): string {
  const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const [lx, ly] = pt(x1, y1, 9, a + 150),
    [rx, ry] = pt(x1, y1, 9, a - 150);
  return `<g class="${cls}">${line(x0, y0, x1, y1, '')}<path d="M${x1} ${y1}L${lx} ${ly}L${rx} ${ry}Z"/></g>`;
}
/** 火花（当たった所） */
const spark = (x: number, y: number, r = 9) =>
  `<path class="tspark" d="M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z"/>`;
/** 作戦チップの札 */
const chipRect = (x: number, y: number, w: number, h: number, cls: string) =>
  `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>`;

type Art = (f: Fmt) => string;

const ART: Record<TipId, Art> = {
  // 砲の向きを上にした相手の周りに、正面・横・背後の扇。背後から自分が撃つ
  facing: (f) => {
    const fc = R().facing!;
    const cx = 120,
      cy = 70,
      up = -90,
      r = 64;
    return (
      sector(cx, cy, r, up - fc.sideDeg, up + fc.sideDeg, 'tz0') +
      sector(cx, cy, r, up + fc.sideDeg, up + fc.backDeg, 'tz1') +
      sector(cx, cy, r, up - fc.backDeg, up - fc.sideDeg, 'tz1') +
      sector(cx, cy, r, up + fc.backDeg, up + 360 - fc.backDeg, 'tz2') +
      mach(cx, cy, up, 18, 'b') +
      txt(cx, cy - 40, f.mul(1), 'tt dim') +
      txt(cx + 46, cy + 4, f.mul(fc.side), 'tt side') +
      txt(cx - 46, cy + 4, f.mul(fc.side), 'tt side') +
      txt(cx, cy + 52, f.mul(fc.back), 'tt big back') +
      line(cx + 54, cy + 46, cx + 16, cy + 26, 'tl shot') +
      spark(cx + 12, cy + 22, 8) +
      mach(cx + 68, cy + 54, -150, 10, 'a')
    );
  },
  // 半回転にかかる時間を、大きさごとの棒で比べる
  turn: (f) => {
    const secs = SIZES.map((s) => halfTurn(F()[s].turn));
    const max = Math.max(...secs);
    return SIZES.map((s, i) => {
      const y = 32 + i * 42,
        w = (secs[i] / max) * 84;
      return (
        txt(6, y + 5, sizeName(s), 'tt', 'start') +
        mach(78, y, -90, 7 + i * 3, 'a') +
        `<rect class="tbar" x="98" y="${y - 7}" width="${w.toFixed(1)}" height="14" rx="4"/>` +
        txt(104 + w, y + 5, f.sec(secs[i]), 'tt', 'start')
      );
    }).join('');
  },
  // 砲の前の扇の内だけ撃てる
  arc: (f) => {
    const a = R().facing!.arc;
    return (
      sector(36, 78, 210, -a, a, 'tz1') +
      mach(36, 78, 0, 16, 'a') +
      line(60, 78, 176, 60, 'tl shot') +
      mach(190, 58, 180, 12, 'b') +
      mach(150, 128, -150, 12, 'b', 'dim') +
      `<path class="tno" d="M${143} ${100}l14 14M${157} ${100}l-14 14"/>` +
      txt(110, 92, `±${f.deg(a)}`, 'tt big side')
    );
  },
  // 溜め（黄）を避けて、読み勝ち（紫）
  read: (f) =>
    `<circle class="twind" cx="186" cy="52" r="26"/>` +
    mach(186, 52, 150, 15, 'b') +
    mach(92, 108, -30, 12, 'a', 'ghost') +
    line(166, 64, 104, 102, 'tl shot dim') +
    arrow(84, 104, 62, 72) +
    `<circle class="tread" cx="54" cy="58" r="22"/>` +
    mach(54, 58, -20, 12, 'a') +
    `<g class="treadc">${statIconAt('crit', 24, 4, 22)}</g>` +
    txt(84, 22, f.sec(R().crit?.read ?? 0), 'tt big read', 'start'),
  // 装甲（相手の前の板）を通り抜けて、きらめき
  crit: (f) =>
    mach(170, 78, 180, 24, 'b') +
    `<path class="tplate broken" d="M134 50 Q122 78 134 106"/>` +
    line(30, 78, 118, 78, 'tl shot') +
    `<circle class="tbullet" cx="118" cy="78" r="5"/>` +
    spark(128, 78, 14) +
    `<g class="tcrit">${statIconAt('crit', 112, 14, 30)}</g>` +
    txt(150, 36, f.mul(R().crit!.mul), 'tt big glow', 'start'),
  // 大きさごとの装甲の板の枚数
  armor: () =>
    SIZES.map((s, i) => {
      const x = 44 + i * 76,
        a = F()[s].armor;
      const plates = a
        ? Array.from({ length: a }, (_, k) => chipRect(x - 20, 74 + k * 11, 40, 8, 'tplateb')).join('')
        : chipRect(x - 20, 74, 40, 8, 'tplate0');
      return (
        mach(x, 50, -90, 9 + i * 4, 'b') + plates + txt(x, 124, sizeName(s), 'tt') + txt(x, 146, `−${a}`, 'tt big')
      );
    }).join(''),
  // 外の柵から内の柵へ。秒を横に
  shrink: (f) => {
    const sh = shrinkOf()!.rule;
    const o = 120,
      i = (o * (FIELD - 2 * sh.inset)) / FIELD,
      cx = 80,
      cy = 75;
    return (
      `<rect class="tfence0" x="${cx - o / 2}" y="${cy - o / 2}" width="${o}" height="${o}" rx="4"/>` +
      `<rect class="tfence" x="${cx - i / 2}" y="${cy - i / 2}" width="${i}" height="${i}" rx="3"/>` +
      arrow(cx, cy - o / 2 + 4, cx, cy - i / 2 - 6) +
      arrow(cx, cy + o / 2 - 4, cx, cy + i / 2 + 6) +
      arrow(cx - o / 2 + 4, cy, cx - i / 2 - 6, cy) +
      arrow(cx + o / 2 - 4, cy, cx + i / 2 + 6, cy) +
      `<g class="tclock">${statIconAt('cd', 164, 44, 30)}</g>` +
      txt(180, 100, f.sec(sh.t), 'tt big glow')
    );
  },
  // 時計と、残りの耐久の割合の棒
  time: (f) =>
    `<circle class="tdial" cx="62" cy="75" r="40"/>` +
    line(62, 75, 62, 46, 'tl hand') +
    line(62, 75, 84, 75, 'tl hand') +
    txt(62, 135, f.sec(MATCH_SEC), 'tt big') +
    `<rect class="tbar0" x="124" y="48" width="100" height="16" rx="5"/>` +
    `<rect class="tbar a" x="124" y="48" width="62" height="16" rx="5"/>` +
    `<rect class="tbar0" x="124" y="90" width="100" height="16" rx="5"/>` +
    `<rect class="tbar b" x="124" y="90" width="38" height="16" rx="5"/>` +
    `<path class="tcrown" d="M196 42l4-14 8 8 6-10 6 10 8-8 4 14z"/>`,
  // 車体の向き（右）へは前進の速さ、後ろへはバックの速さ（矢印の長さが速さ）
  back: (f) => {
    const b = R().drive!.back;
    return (
      mach(120, 80, 0, 18, 'a') +
      arrow(150, 80, 222, 80, 'tarr glow') +
      arrow(96, 80, 96 - 72 * b, 80) +
      txt(186, 62, f.mul(1), 'tt dim') +
      txt(72, 62, f.mul(b), 'tt big side')
    );
  },
  // 燃える地面: 相手の炎（赤い円）を、自分のマシンが回り込んで通る。円の中は傷を受ける間隔
  burn: (f) =>
    `<circle class="tz2" cx="128" cy="66" r="40"/>` +
    txt(128, 74, f.sec(R().burn!.every), 'tt big back') +
    mach(206, 34, 150, 12, 'b') +
    mach(38, 112, -20, 13, 'a') +
    `<path class="tmove" fill="none" d="M60 108Q128 142 190 104"/>` +
    arrow(190, 104, 218, 82, 'tarr glow'),
  // 机のはし: 端の向こうへ押し出す
  ring: () =>
    `<rect class="tdesk" x="0" y="0" width="168" height="${H}"/>` +
    line(168, 0, 168, H, 'tl edge') +
    mach(96, 75, 0, 16, 'a') +
    mach(150, 75, 0, 11, 'b') +
    arrow(170, 75, 222, 75, 'tarr glow') +
    `<path class="tmove" d="M70 64h-18M70 75h-24M70 86h-18"/>`,
  // 重いマシンが軽いマシンを右の壁へ押し込み、挟まれた所に毎秒の傷
  pin: () =>
    `<rect class="tfence" x="196" y="20" width="10" height="110" rx="3"/>` +
    mach(118, 75, 0, 22, 'a') +
    mach(176, 75, 0, 11, 'b') +
    arrow(70, 75, 92, 75, 'tarr glow') +
    spark(190, 60, 9) +
    txt(176, 118, `${R().push!.pin}/s`, 'tt big glow'),
  // 物陰（消しゴム）が弾を止める
  cover: () =>
    mach(42, 78, 0, 14, 'a') +
    line(62, 78, 104, 78, 'tl shot') +
    spark(108, 78, 10) +
    `<rect class="tprop" x="108" y="46" width="34" height="64" rx="7"/>` +
    `<rect class="tprop2" x="108" y="46" width="34" height="20" rx="7"/>` +
    mach(200, 78, 180, 14, 'b'),
  // 物陰にいた自分が、時計のあと相手の方へ出ていく
  stall: (f) =>
    `<rect class="tprop" x="74" y="50" width="30" height="62" rx="7"/>` +
    `<rect class="tprop2" x="74" y="50" width="30" height="18" rx="7"/>` +
    mach(44, 84, 0, 14, 'a', 'dim') +
    line(48, 62, 62, 34, 'tl') +
    arrow(62, 34, 150, 44, 'tarr glow') +
    mach(206, 52, 180, 14, 'b') +
    `<g class="tclock">${statIconAt('cd', 122, 98, 26)}</g>` +
    txt(156, 120, f.sec(R().stall!.after), 'tt big glow', 'start'),
  // 上から見て、当てはまる 1 枚
  order: () => {
    const max = R().maxChips;
    const rows = [0, 1, 2]
      .map((k) => {
        const y = 14 + k * 34;
        return (
          chipRect(40, y, 160, 26, k === 1 ? 'tchip on' : 'tchip') +
          txt(24, y + 18, String(k + 1), 'tt dim') +
          (k === 1 ? `<path class="tcheck" d="M176 ${y + 13}l6 6 10-12"/>` : '') +
          (k === 0 ? `<path class="tno small" d="M178 ${y + 8}l10 10M188 ${y + 8}l-10 10"/>` : '')
        );
      })
      .join('');
    const pips = Array.from({ length: max }, (_, k) => chipRect(70 + k * 17, 124, 13, 13, 'tpip')).join('');
    return rows + arrow(214, 18, 214, 96, 'tarr dim') + pips;
  },
  // 目の付いたチップ（読む条件）と、その数
  readChip: () => {
    const n = Object.values(GAME_DATA.conditions).filter((c) => c.g === '読む').length;
    return (
      chipRect(60, 26, 120, 66, 'tchip readc') +
      `<path class="teye" d="M88 59c10-14 54-14 64 0c-10 14-54 14-64 0z"/><circle class="teyec" cx="120" cy="59" r="9"/>` +
      Array.from(
        { length: n },
        (_, k) => `<circle class="tdot" cx="${120 - (n - 1) * 9 + k * 18}" cy="120" r="6"/>`,
      ).join('')
    );
  },
  // 待つほど満ちていく棒
  charge: (f) => {
    const sc = R().subCharge!;
    return (
      `<rect class="tbar0" x="30" y="62" width="180" height="22" rx="7"/>` +
      [0, 1, 2]
        .map((k) => `<rect class="tcharge c${k}" x="${32 + k * 60}" y="64" width="56" height="18" rx="5"/>`)
        .join('') +
      txt(30, 112, f.mul(1), 'tt dim', 'start') +
      txt(210, 112, f.mul(1 + sc.max), 'tt big glow', 'end') +
      `<g class="tclock">${statIconAt('cd', 150, 18, 24)}</g>` +
      txt(180, 36, f.sec(sc.max / sc.perSec), 'tt', 'start')
    );
  },
  // 重量（白）と出力（黄）の上限を大きさごとに
  load: () => {
    const max = Math.max(...SIZES.map((s) => Math.max(F()[s].wcap, F()[s].ocap)));
    return (
      `<g class="tw">${statIconAt('weight', 8, 8, 18)}</g><g class="to">${statIconAt('output', 30, 8, 18)}</g>` +
      SIZES.map((s, i) => {
        const x = 70 + i * 62,
          fr = F()[s],
          hw = (fr.wcap / max) * 90,
          ho = (fr.ocap / max) * 90;
        return (
          `<rect class="tbarw" x="${x - 18}" y="${120 - hw}" width="16" height="${hw}" rx="3"/>` +
          `<rect class="tbaro" x="${x + 2}" y="${120 - ho}" width="16" height="${ho}" rx="3"/>` +
          txt(x - 10, 114 - hw, String(fr.wcap), 'tt small') +
          txt(x + 10, 114 - ho, String(fr.ocap), 'tt small') +
          txt(x, 140, sizeName(s), sz())
        );
      }).join('')
    );
  },
  // 実際の大きさの比で 3 台と、速さ・耐久の棒
  size: () => {
    const maxSpd = Math.max(...SIZES.map((s) => F()[s].spd)),
      maxHp = Math.max(...SIZES.map((s) => F()[s].hp));
    return (
      `<g class="tspd">${statIconAt('spd', 4, 98, 16)}</g><g class="thp">${statIconAt('hp', 4, 122, 16)}</g>` +
      SIZES.map((s, i) => {
        const fr = F()[s],
          x = 56 + i * 72;
        return (
          mach(x, 50, -90, fr.r, 'a') +
          txt(x, 90, sizeName(s), sz()) +
          `<rect class="tbar" x="${x - 26}" y="100" width="${((fr.spd / maxSpd) * 56).toFixed(1)}" height="10" rx="3"/>` +
          `<rect class="tbar hpb" x="${x - 26}" y="124" width="${((fr.hp / maxHp) * 56).toFixed(1)}" height="10" rx="3"/>`
        );
      }).join('')
    );
  },
  // パーツ（砲）と、合う大きさの札
  fit: () =>
    `<g class="tpart"><rect x="18" y="62" width="56" height="22" rx="6"/><rect x="70" y="68" width="28" height="10" rx="3"/></g>` +
    arrow(104, 73, 134, 73, 'tarr dim') +
    SIZES.map((s, i) => {
      const on = i === 1;
      return (
        chipRect(140, 20 + i * 40, 92, 30, on ? 'tchip on' : 'tchip') +
        txt(172, 41 + i * 40, sizeName(s), on ? 'tt onink' : 'tt dim') +
        (on ? `<path class="tcheck ink" d="M208 ${74}l6 6 10-12"/>` : '')
      );
    }).join(''),
  // 2 つの癖 → 化ける
  combo: () =>
    `<circle class="tq1" cx="44" cy="75" r="20"/>` +
    txt(90, 82, '+', 'tt big') +
    `<circle class="tq2" cx="134" cy="75" r="20"/>` +
    arrow(160, 75, 178, 75, 'tarr dim') +
    spark(210, 75, 26),
  // 1 枚の切り札と、効いている間の光
  special: () =>
    `<circle class="taura" cx="80" cy="80" r="42"/><circle class="taura2" cx="80" cy="80" r="30"/>` +
    mach(80, 80, -60, 16, 'a') +
    chipRect(160, 30, 56, 76, 'tchip glowc') +
    `<g class="tcrit">${statIconAt('crit', 174, 54, 28)}</g>`,
  // 虫めがねで相手を見る
  scout: () =>
    mach(140, 70, 180, 24, 'b') + `<circle class="tlens" cx="124" cy="62" r="40"/>` + line(96, 92, 62, 128, 'tl lensh'),
  // 方向のキーと、自分でなぞった道
  hand: () => {
    const k = (x: number, y: number, d: string) =>
      chipRect(x, y, 26, 26, 'tkb') + `<path class="tkeyar" d="M${x + 13} ${y + 13}${d}"/>`;
    return (
      k(42, 38, 'm0 -7l-6 8h12z') +
      k(14, 68, 'm-7 0l8 -6v12z') +
      k(42, 68, 'm0 7l-6 -8h12z') +
      k(70, 68, 'm7 0l-8 -6v12z') +
      `<path class="tpath" d="M120 120 C140 60 170 120 190 66"/>` +
      mach(196, 56, -60, 14, 'a')
    );
  },
  // コインの山
  free: () =>
    [0, 1, 2, 3].map((k) => `<ellipse class="tcoin" cx="96" cy="${110 - k * 16}" rx="34" ry="12"/>`).join('') +
    `<circle class="tcoin" cx="168" cy="62" r="24"/>` +
    txt(168, 69, '+', 'tt big ink'),
};

/** ヒントの絵（SVG の文字列）。cls で大きさを変える */
export function tipArt(id: TipId, f: Fmt, cls = ''): string {
  return `<svg class="tart ${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${ART[id](f)}</svg>`;
}
export const hasArt = (id: TipId): boolean => !!ART[id];
