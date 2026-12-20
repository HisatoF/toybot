import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import { FX_COLOR, SPECIAL_LOOKS, type BattleView } from '@toybot/render';
import { Hud, hudFocus, specialPop } from './hud';
import { belowBand, clearClock, unstack, placeHeads, type Head } from './hud-layout';
import { DamageLabels } from './hud-damage';
import { elapsed, playAction } from './hud-playback';
import { specialName } from './special-text';

it('コマ間では耐久と行動の表示を使い回し、頭上と命中の数字はカメラに合わせて動かす', () => {
  const nodes: HTMLElement[] = [];
  const make = () => {
    const attrs = new Map<string, string>();
    const node = {
      classList: { toggle: vi.fn() },
      style: { setProperty: vi.fn() },
      firstElementChild: {},
      hidden: false,
      textContent: '',
      clientWidth: 1000,
      clientHeight: 600,
      offsetLeft: 0,
      offsetTop: 0,
      offsetHeight: 24,
      offsetWidth: 92,
      appendChild() {},
      replaceChildren() {},
      setAttribute: attrs.set.bind(attrs),
      getAttribute: attrs.get.bind(attrs),
    } as unknown as HTMLElement;
    nodes.push(node);
    return node;
  };
  const get = (cls: string) => nodes.find((n) => n.className === cls)!;
  vi.stubGlobal('document', { createElement: make });
  vi.stubGlobal('window', {});
  try {
    let offset = 0;
    const view = {
      overhead: (k: number) => ({ x: 200 + 500 * k + offset, y: 220 }),
      bodyBounds: (k: number) => ({ l: 160 + 500 * k + offset, r: 240 + 500 * k + offset, t: 240, b: 320 }),
      eventsAround: (pos: number) =>
        pos < 1 ? [] : [{ e: { f: 1, from: 0, tx: 330, ty: 330, hit: true, dmg: 10 }, age: (pos - 1) / 36 }],
      project: (x: number, y: number) => ({ x: x + offset, y }),
    } as unknown as BattleView;
    const frames = [0, 1, 2].map((i) => ({
      a: [200, 200, 100, i === 1 ? 'approach' : 'hold', null, i ? 'dodge' : null],
      b: [700, 200, i ? 90 : 100],
      m: [],
      tu: [],
      bo: [],
      cf: [],
      pr: [],
      mg: [],
    }));
    const hud = new Hud(make(), make());
    hud.load({ builds: [DEFAULT_BUILD, DEFAULT_BUILD], maxHp: [100, 100], actions: GAME_DATA.actions, mine: true });
    const draw = (pos: number, post = 0) => hud.update(view, frames, pos, post);
    draw(1);
    const head = get('over a'),
      tag = get('tag'),
      pop = get('pop'),
      telop = get('telop first a');
    expect(tag.hidden).toBe(false);
    expect(tag.textContent).toBe('回避ダッシュ');
    expect(pop.textContent).toBe('-10');
    const writes = vi.fn();
    for (const node of [tag, pop, telop]) {
      const text = node.textContent;
      Object.defineProperty(node, 'textContent', { get: () => text, set: writes });
    }
    const before = [head.style.transform, pop.style.transform];
    vi.mocked(head.classList.toggle).mockClear();
    offset = 8;
    draw(1.5);
    expect(head.classList.toggle).not.toHaveBeenCalled();
    expect(head.style.transform).not.toBe(before[0]);
    expect(pop.style.transform).not.toBe(before[1]);
    draw(2);
    expect(writes).not.toHaveBeenCalled();
    draw(2, 0.1);
    expect(tag.hidden && telop.hidden).toBe(true);
    draw(2);
    expect(tag.hidden || telop.hidden).toBe(false);
    draw(0);
    expect(tag.hidden && pop.hidden && telop.hidden).toBe(true);
    offset = 0;
    draw(1);
    expect([head.style.transform, pop.style.transform]).toEqual(before);
    expect(pop.hidden).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('再生バーの先頭と途中はコマの時刻、末尾ではリザルトと同じ決着時刻になる', () => {
  const end = 607,
    seconds = 608 / 30;
  expect(elapsed(0, end, seconds)).toBe(0);
  expect(elapsed(60, end, seconds)).toBe(2);
  expect(elapsed(end, end, seconds).toFixed(1)).toBe('20.3');
  expect(elapsed(1799, 1799, 60)).toBe(60);
});

describe('チーム戦で強調する耐久と狙い', () => {
  const team = (me: number, mate: number) => [{ hp: me, target: 1 }, { hp: 90 }, { hp: mate, target: 3 }, { hp: 80 }];

  it('自機の撃破から相棒に引き継ぎ、全滅で消え、巻き戻すとそのコマの状態に戻る', () => {
    expect(hudFocus(team(100, 50), true)).toEqual({ focus: 0, aimed: 1 });
    expect(hudFocus(team(0, 50), true)).toEqual({ focus: 2, aimed: 3 });
    expect(hudFocus(team(0, 0), true)).toEqual({ focus: -1, aimed: undefined });
    expect(hudFocus(team(1, 0), true)).toEqual({ focus: 0, aimed: 1 });
  });

  it('倒れた敵や古い記録で狙い先がないときは的を消す', () => {
    const snaps = team(0, 50);
    snaps[3].hp = 0;
    expect(hudFocus(snaps, true)).toEqual({ focus: 2, aimed: undefined });
    expect(
      hudFocus(
        team(0, 50).map(({ hp }) => ({ hp })),
        true,
      ),
    ).toEqual({ focus: 2, aimed: undefined });
  });

  it('観戦と1対1では引き継がず、手動で選んだ機体や強調なしを保つ', () => {
    const snaps = team(0, 50);
    expect(hudFocus(snaps, false)).toEqual({ focus: -1, aimed: undefined });
    expect(hudFocus(snaps, false, 3)).toEqual({ focus: 3, aimed: undefined });
    expect(hudFocus(snaps.slice(0, 2), true)).toEqual({ focus: 0, aimed: undefined });
    expect(hudFocus(snaps, true, 1).focus).toBe(1);
    expect(hudFocus(snaps, true, -1).focus).toBe(-1);
  });
});

describe('特殊チップの発動名', () => {
  it('主も副も効果の演出と同じ色。副は名前だけを一段下に小さく出す', () => {
    for (const [special, { fx }] of Object.entries(SPECIAL_LOOKS)) {
      const name = specialName(special);
      const color = FX_COLOR[fx];
      expect(specialPop({ special })).toEqual({ text: `${name}！`, color, size: 22, dy: 0 });
      expect(specialPop({ special, sub: true })).toEqual({ text: name, color, size: 15, dy: 24 });
    }
  });

  it('終了と合図なしの更新を回避に数えず、ほかの出来事は通常の処理に渡す', () => {
    expect(specialPop({ spEnd: 'guts' })).toBe('skip');
    expect(specialPop({ spEnd: 'brace', sub: true })).toBe('skip');
    expect(specialPop({ special: 'guts', quiet: true })).toBe('skip');
    expect(specialPop({})).toBeUndefined();
  });
});

it('同じ所の連続命中は数字を左右に分け、画面端と巻き戻しでも位置が崩れない', () => {
  const labels = new DamageLabels();
  const row = (x: number) => {
    labels.begin();
    return [3, 4, 6].map((n) => labels.place(x, 80, '-' + n, 15, 700).x);
  };
  const first = row(200);
  expect(first[1]).toBeLessThan(first[0]);
  expect(first[2]).toBeGreaterThan(first[0]);
  expect(labels.place(200, 180, '-4', 15, 700).x).toBe(200);
  const edge = row(680);
  expect(new Set(edge).size).toBe(3);
  expect(Math.max(...edge)).toBeLessThan(685);
  expect(row(200)).toEqual(first);
});

it('車体をよけた数字は左右を行き来せず、カメラと浮き上がりにだけ追従する', () => {
  const labels = new DamageLabels();
  const hit = { f: 10, from: 0 };
  const draw = (cx: number, age: number, pan = 0) => {
    labels.begin([{ l: cx - 23 + pan, r: cx + 23 + pan, t: 155, b: 225 }], 400);
    return labels.place(250 + pan, 200 - age * 1.5, '-6', 17, 700, false, hit);
  };
  const first = draw(250.1, 0);
  expect(first.x).toBeLessThan(250);
  for (const age of [1, 2, 3, 4]) {
    const pan = age * 2;
    expect(draw(age % 2 ? 249.9 : 250.1, age, pan)).toEqual({ x: first.x + pan, y: first.y - age * 1.5 });
  }
  expect(draw(500, 5)).toEqual({ x: first.x, y: first.y - 7.5 });
  expect(draw(250.1, 0)).toEqual(first);
  labels.reset();
  expect(draw(249.9, 0).x).toBeGreaterThan(250);
});

it('あとから行動名や先発の数字が重なった時だけ縦に避け、車体に引きずられず巻き戻しで位置が戻る', () => {
  const labels = new DamageLabels();
  const head = { l: 50, r: 210, t: 180, b: 204 };
  const tag = { l: 75, r: 185, t: 150, b: 175 };
  const body = { l: 100, r: 155, t: 210, b: 280 };
  const first = { f: 10, from: 0 };
  const next = { f: 12, from: 1 };
  const draw = (x: number, event: typeof first) => labels.place(x, 170, '-8', 17, 600, false, event);
  labels.begin([head], 400);
  const a = draw(130, first);
  const b = draw(250, next);
  const boxes = [head, tag, body];
  labels.begin(boxes, 400, [body]);
  const moved = draw(130, first);
  expect(moved.x).toBe(a.x);
  expect(moved.y).toBeLessThan(tag.t);
  const stacked = draw(130, next);
  expect(stacked.x).toBe(a.x);
  expect(stacked.y).toBeLessThan(boxes[3].t);
  labels.begin([head], 400);
  expect(draw(130, first)).toEqual(a);
  expect(draw(250, next)).toEqual(b);
  labels.begin([head, tag], 400, [tag]);
  expect(draw(130, first)).toEqual(a);
});

it('同じ数字の後続は先発を避け、先発が消えても位置を保つ。画面の大きさが変われば選び直す', () => {
  const labels = new DamageLabels();
  const first = { f: 10, from: 0 },
    next = { f: 11, from: 0 };
  const draw = (hit: typeof first, x = 200, y = 180, width = 700) => labels.place(x, y, '-6', 17, width, false, hit);
  labels.begin([], 400);
  draw(first);
  labels.begin([], 400);
  const a = draw(first);
  const b = draw(next);
  expect(b.x).not.toBe(a.x);
  labels.begin([], 400);
  expect(draw(next)).toEqual(b);
  labels.begin([], 400);
  const edge = draw(next, -100, -100);
  expect(edge.x).toBeGreaterThan(0);
  expect(edge.y).toBeGreaterThan(0);
  labels.begin([], 400);
  expect(draw(next)).toEqual(b);
  labels.begin([], 400);
  expect(draw(next, 200, 180, 600)).toEqual(a);
});

it('時計をよけた行動名はほかの耐久ゲージ・名札・機体を避けて左右に出し、狭いときは下へ戻す', () => {
  const p: Head = { x: 400, y: 115, hw: 80, h: 28, tagWidth: 100, tagHeight: 24 };
  const clock = { l: 370, r: 430, b: 72 };
  placeHeads([p], [clock], 900, 600);
  expect(p.tag!.l).toBeGreaterThan(480);
  const q = { ...p, x: 570, tagWidth: 0 };
  placeHeads([p, q], [clock], 900, 600);
  expect(p.tag!.r).toBeLessThan(320);
  placeHeads([p, q], [clock, { l: 130, r: 265, b: 110 }], 900, 600);
  expect(p.tag!.t).toBeGreaterThan(p.y);
  const bodies = [{ l: 350, r: 550, t: 195, b: 265 }];
  p.y = 280;
  const boxes = placeHeads([p], [clock], 900, 600, bodies);
  expect(boxes).toContain(bodies[0]);
  expect(p.y).toBe(280);
  expect(p.tag!.r).toBeLessThan(320);
});

describe('頭上の札の重なりよけ', () => {
  it('離れていれば動かさない', () => {
    const at = [
      { x: 100, y: 300 },
      { x: 400, y: 300 },
    ];
    unstack(at);
    expect(at.map((p) => p.y)).toEqual([300, 300]);
  });
  it('近い札は上の方をさらに上へ（3台でも重ならない）', () => {
    const at = [
      { x: 200, y: 300 },
      { x: 220, y: 290 },
      { x: 240, y: 296 },
    ];
    unstack(at);
    for (let p = 0; p < 3; p++)
      for (let q = p + 1; q < 3; q++) expect(Math.abs(at[p].y - at[q].y)).toBeGreaterThanOrEqual(44);
  });
});

describe('上の名札・時間の下に札を潜らせない', () => {
  const bands = [{ l: 600, r: 680, b: 76 }];
  it('帯と重ならなければそのまま', () => {
    expect(belowBand(300, 60, 150, 30, bands)).toBe(60);
    expect(belowBand(640, 200, 150, 30, bands)).toBe(200);
  });
  it('時間の真下に来た札は帯の下まで下げる', () => {
    expect(belowBand(640, 60, 150, 30, bands)).toBe(106);
  });
});

describe('時計との重なりよけ', () => {
  const clock = { l: 600, r: 680, b: 70 };
  it('時計に重なる札は、時計の下へずらす', () => {
    const at = [{ x: 640, y: 60 }];
    expect(clearClock(at, clock)).toEqual([true]);
    expect(at[0].y).toBe(70 + 44 + 6);
  });
  it('2 台とも時計の下なら、縦に並べる（札どうしも重ならない）', () => {
    const at = [
      { x: 650, y: 66 },
      { x: 630, y: 58 },
    ];
    expect(clearClock(at, clock)).toEqual([true, true]);
    expect(at.map((p) => p.y)).toEqual([70 + 6 + 88, 70 + 6 + 44]);
  });
  it('札は時計より下でも、上に出る行動名が重なる高さなら、行動名を下に出す（札は動かさない）', () => {
    const at = [{ x: 640, y: 130 }];
    expect(clearClock(at, clock)).toEqual([true]);
    expect(at[0].y).toBe(130);
  });
  it('横に離れている札・時計より下の札は動かさない', () => {
    const at = [
      { x: 300, y: 60 },
      { x: 640, y: 200 },
      { x: 760, y: 60 },
    ];
    expect(clearClock(at, clock)).toEqual([false, false, false]);
    expect(at.map((p) => p.y)).toEqual([60, 200, 60]);
  });
});

describe('頭上の実寸とダメージ表示', () => {
  it('チーム戦では奥の機体が隠れるほど札を横に寄せ、中心をまたいでも左右に飛ばさない', () => {
    const left = (x: number, top: number) => {
      const at: Head[] = [x, 200, 850, 1090].map((cx) => ({
        x: cx,
        y: 280,
        hw: 89,
        h: 50,
        tagWidth: 0,
        tagHeight: 0,
      }));
      const body = { l: 510, r: 570, t: top, b: top + 60 };
      const boxes = placeHeads(at, [{ l: 590, r: 690, b: 62 }], 1280, 660, [body]);
      expect(boxes).toContain(body);
      expect(at[0].y).toBe(280);
      return at[0].x;
    };
    expect(left(540, 285)).toBe(540);
    expect(left(540, 260)).toBeGreaterThan(left(540, 230));
    expect(left(540, 230) + 89).toBeLessThan(540);
    expect(Math.abs(left(541, 230) - left(539, 230))).toBeLessThan(8);
    expect(left(540, 230)).toBeGreaterThanOrEqual(200 + 2 * 89 + 5);
  });

  it.each([0, 640, 1279])('4台が同時に上端の x=%i へ来ても名札・実況・ゲージ・行動名・連続命中が重ならない', (x) => {
    const at: Head[] = Array.from({ length: 4 }, (_, k) => ({
      x,
      y: 20,
      hw: k === 0 ? 100 : 75,
      h: k === 0 ? 54 : 48,
      tagWidth: k % 2 ? 280 : 125,
      tagHeight: 28,
    }));
    const bands = [
      { l: 590, r: 690, b: 62 },
      { l: 16, r: 168, b: 126 },
      { l: 1104, r: 1264, b: 126 },
      { l: 510, r: 770, b: 113 },
    ];
    const boxes = placeHeads(at, bands, 1280, 660);
    const labels = new DamageLabels();
    labels.begin(boxes, 660);
    for (const hit of ['読みクリティカル -35', '-4', '-7']) labels.place(x, 145, hit, 20, 1280);
    expect(boxes).toHaveLength(bands.length + 4 + 4 + 3);
    for (let i = bands.length; i < boxes.length; i++) {
      const p = boxes[i];
      expect(p.l).toBeGreaterThanOrEqual(0);
      expect(p.r).toBeLessThanOrEqual(1280);
      expect(p.t).toBeGreaterThanOrEqual(0);
      expect(p.b).toBeLessThanOrEqual(660);
      for (const q of boxes.slice(0, i)) expect(p.l >= q.r || p.r <= q.l || p.t >= q.b || p.b <= q.t).toBe(true);
    }
  });

  it('札のない空き地ではマシンの上に留まり、行動名はゲージの上へ出す', () => {
    const p: Head = { x: 200, y: 280, hw: 75, h: 26, tagWidth: 108, tagHeight: 28 };
    placeHeads([p], [{ l: 590, r: 690, b: 62 }], 1280, 660);
    expect([p.x, p.y]).toEqual([200, 280]);
    expect(p.tag!.b).toBeLessThan(280 - 26);
  });

  it('下端に寄っても画面外に行動名や耐久を出さない', () => {
    const p: Head = { x: 1278, y: 740, hw: 75, h: 26, tagWidth: 326, tagHeight: 28 };
    const boxes = placeHeads([p], [{ l: 590, r: 690, b: 62 }], 1280, 660);
    for (const b of boxes) {
      expect(b.b).toBeLessThanOrEqual(660);
      expect(b.r).toBeLessThanOrEqual(1280);
    }
  });
});

it('再生ボタンに、今押したときの動作を表示する', () => {
  expect(playAction(true, false, true)).toBe('hudSkip');
  expect(playAction(false, false, true)).toBe('pause');
  expect(playAction(false, false, false)).toBe('play');
  expect(playAction(false, true, true)).toBe('again');
  expect(playAction(false, true, false)).toBe('again');
});
