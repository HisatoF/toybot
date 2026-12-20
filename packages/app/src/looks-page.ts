/**
 * 見た目の型の見本ページ（looks.html、開発用）。render の見た目の表（LOOK_KEYS）から描くので、
 * 表に足した物はそのまま並ぶ（見本の一覧を二重に持たない）。データにあって表にない名前は、いちばん上に出す。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import {
  DEFENSE_LOOKS,
  LEG_LOOKS,
  LOOK_KEYS,
  MAIN_LOOKS,
  METAL_PAINTS,
  PACK_LOOKS,
  PortraitMaker,
  SIDE,
  drawEmblem,
  drawPattern,
} from '@toybot/render';
import type { Build, FrameSize } from '@toybot/types';
import { $ } from './dom';

function el(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
const parts = GAME_DATA.parts;
const pm = new PortraitMaker(200, 2);
const FRAMES = LOOK_KEYS.frame as readonly FrameSize[];
/** 見本の土台にする構成（大きさごと。背負い物なし・防御なし）。塗りと見たい部品は見本ごとに差し替える */
const BASE: Record<FrameSize, Pick<Build, 'legs' | 'main'>> = {
  S: { legs: 'dash', main: 'blaster' },
  M: { legs: 'dash', main: 'rifle' },
  L: { legs: 'treads', main: 'cannon' },
};
const base = (frame: FrameSize): Build => ({
  ...NPCS[0],
  name: 'トイボット',
  frame,
  ...BASE[frame],
  defense: 'none',
  sub: 'none',
  device: 'none',
});
const PLAIN = { c1: '#3C7BD9', c2: '#F1EDE2', pat: 'none', em: 'none' };

function picture(b: Build, main = false): HTMLImageElement {
  const img = new Image();
  const R = GAME_DATA.frames[b.frame].r;
  img.src = main ? pm.drawMain(b, R, SIDE[0]) : pm.draw(b, R, SIDE[0]);
  return img;
}
function card(into: string, title: string, sub: string, ...body: HTMLElement[]): void {
  const c = el('figure', 'lk-card');
  const cap = el('figcaption');
  cap.append(el('b', '', title), el('small', '', sub));
  c.append(...body, cap);
  $(into).append(c);
}
function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  if (c) draw(c);
  return cv;
}

// データにあって表にない名前（あれば赤い札で知らせる。テストも同じ所で止まる）
const named = (slot: keyof typeof parts) => Object.keys(parts[slot]).filter((k) => k !== 'none');
const missing = [
  ...named('main').filter((k) => !MAIN_LOOKS[k]),
  ...[...named('sub'), ...named('device')].filter((k) => !PACK_LOOKS[k]),
  ...Object.keys(parts.legs).filter((k) => !LEG_LOOKS[k]),
  ...Object.keys(parts.defense).filter((k) => !DEFENSE_LOOKS[k]),
];
if (missing.length) $('lkMissing').append(el('p', 'lk-missing', `見た目の表にない名前: ${missing.join('、')}`));

// 足回りの単品見本では見えない、専用の砲塔・盾・背負い物との組み合わせ。
const suits = {
  knight: { main: 'lance', paint: { ...PLAIN, pat: 'quarter', em: 'knight' } },
  racer: { main: 'twin', paint: { ...PLAIN, c1: '#D9473B', pat: 'finish', em: 'comet' } },
};
for (const chassis of Object.values(GAME_DATA.chassis)) {
  const key = LEG_LOOKS[chassis.legs]?.hull;
  if (!key) continue;
  const { main, paint } = suits[key];
  const b = { ...base(chassis.frame), ...chassis, main, paint };
  const row = el('div', 'lk-row'),
    title = el('figure', 'lk-card'),
    caption = el('figcaption');
  caption.append(el('b', '', chassis.name), el('small', '', parts.main[main].name));
  title.append(picture(b, true), caption);
  row.append(
    title,
    picture({ ...b, paint: PLAIN }),
    picture({ ...b, sub: 'missile' }),
    picture({ ...b, sub: 'rockets', device: 'rocketpod' }),
  );
  $('lkOneoff').append(row);
}

// 金属の塗り（限定の色。本体の色だけ）: 無地・模様を刷った姿を S・M・L で
for (const metal of Object.keys(METAL_PAINTS)) {
  const row = el('div', 'lk-row');
  const sw = el('figure', 'lk-card');
  sw.append(
    canvas(120, 120, (c) => ((c.fillStyle = metal), c.fillRect(0, 0, 120, 120))),
    el('figcaption', '', metal),
  );
  row.append(sw);
  row.append(picture({ ...base('S'), paint: { c1: metal, c2: '#3A3F55', pat: 'none', em: 'star' } }));
  row.append(picture({ ...base('M'), paint: { c1: metal, c2: '#3A3F55', pat: 'stripe', em: 'none' } }));
  row.append(picture({ ...base('L'), paint: { c1: metal, c2: '#D9473B', pat: 'flame', em: 'laurel' } }));
  $('lkMetal').append(row);
}

// 塗りの模様: 選ぶ札の絵と、S・M・L に刷った姿
const COLS: [string, string][] = [
  ['#D9473B', '#F1EDE2'],
  ['#3A3F55', '#F08A3C'],
  ['#8FD3E8', '#3C7BD9'],
];
for (const pat of LOOK_KEYS.pattern) {
  const row = el('div', 'lk-row');
  const [c1, c2] = COLS[0];
  const tile = el('figure', 'lk-card');
  tile.append(
    canvas(240, 120, (c) => drawPattern(c, 240, 120, pat, c1, c2)),
    el('figcaption', '', pat),
  );
  row.append(tile);
  FRAMES.forEach((f, i) => {
    const [a, b] = COLS[i % COLS.length];
    row.append(picture({ ...base(f), paint: { c1: a, c2: b, pat, em: 'none' } }));
  });
  $('lkPatterns').append(row);
}

// エンブレム: シールの絵（濃い印・明るい印・中間の印）と、貼った姿
for (const em of LOOK_KEYS.emblem) {
  const stickers = el('div', 'lk-stickers');
  for (const [c1, c2] of [
    ['#F1EDE2', '#3A3F55'],
    ['#3C7BD9', '#F1EDE2'],
    ['#3A3F55', '#D9473B'],
  ])
    stickers.append(
      canvas(96, 96, (c) => {
        c.fillStyle = c1;
        c.fillRect(0, 0, 96, 96);
        drawEmblem(c, 96, em, c2, 'ト');
      }),
    );
  card('lkEmblems', em, '', stickers, picture({ ...base('S'), paint: { ...PLAIN, em } }));
}

// 主武器: 砲塔と砲身だけの絵と、砲口の位置
for (const k of LOOK_KEYS.main) {
  const m = MAIN_LOOKS[k].muzzle;
  const at = `砲口 x ${m.x}` + (m.z ? ` / z ${m.z.join('・')}` : '');
  card('lkMain', `${k} ${parts.main[k]?.name ?? ''}`, at, picture({ ...base('M'), main: k, paint: PLAIN }, true));
}

// サブ武器・装置
for (const k of LOOK_KEYS.pack) {
  const sub = k in parts.sub;
  const b: Build = { ...base('M'), paint: PLAIN, ...(sub ? { sub: k } : { device: k }) };
  const name = (sub ? parts.sub[k] : parts.device[k])?.name ?? '';
  // 背負い物だけの寄りの絵（店の札と同じ）と、載せた姿
  const solo = new Image();
  solo.src = pm.drawPack(k);
  card('lkPack', `${k} ${name}`, `${sub ? 'サブ' : '装置'}・${PACK_LOOKS[k].shape}`, solo, picture(b));
}

// 車体 × 足回り
for (const f of FRAMES)
  for (const legs of LOOK_KEYS.legs)
    card('lkLegs', `${f} × ${legs}`, LEG_LOOKS[legs].base, picture({ ...base(f), legs, paint: PLAIN }));

// 場の障害物（机の上の物）: 色や向きを変える物は、2 つめも並べる
for (const k of LOOK_KEYS.obstacle) {
  const p = GAME_DATA.props?.[k];
  const pic = (i: number) => {
    const img = new Image();
    img.src = pm.drawProp(k, 30, i);
    return img;
  };
  card('lkProps', `${k} ${p?.name ?? ''}`, p?.mass ? `動く（重さ ${p.mass}）` : '動かない', pic(0), pic(1));
}

// 防御
for (const d of LOOK_KEYS.defense)
  for (const f of FRAMES)
    card('lkDefense', `${d} × ${f}`, DEFENSE_LOOKS[d], picture({ ...base(f), defense: d, paint: PLAIN }));

document.title = 'ready';
