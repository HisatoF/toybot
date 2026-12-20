import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawEffects } from './fx-director';
import { Effects } from './fx';
import { CRIT, READ, type FxScene } from './fx-event';
import { sameHit } from './impact';
import { fxMotion } from './motion';
import { FPS } from './track';

vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  glowTex: () => new THREE.Texture(),
  ringTex: () => new THREE.Texture(),
  sootTex: () => new THREE.Texture(),
}));

afterEach(() => {
  fxMotion.calm = false;
  vi.restoreAllMocks();
});

const hit = { f: 0, hit: true, kind: 'main', from: 0, sx: 120, sy: 300, tx: 360, ty: 300, dmg: 25 };
function scene(events: unknown[]): FxScene {
  const snaps = [
    { x: 120, y: 300, hp: 65, height: 0 },
    { x: 360, y: 300, hp: 60, height: 1 },
  ];
  return {
    fx: new Effects(),
    camera: new THREE.PerspectiveCamera(),
    i: 0,
    pos: 0,
    post: 0,
    t: 0,
    win: -1,
    arms: [],
    shots: [],
    rigs: snaps.map((s) => {
      const root = new THREE.Group(),
        body = new THREE.Group();
      root.position.set(s.x - 300, 0, s.y - 300);
      body.position.y = s.height * 17 * 3;
      return { R: 17, root, body, barrel: new THREE.Group(), muzzles: [new THREE.Vector3(1, 2, 3)] };
    }),
    builds: snaps.map(() => ({ main: 'blaster', legs: 'dash' })),
    frames: [{}],
    snaps,
    snapAt: snaps.map((s) => [s]),
    evAt: [events],
    head: [[0], [0]],
  } as unknown as FxScene;
}

describe('衝撃の演出', () => {
  it('二本同時の発射記録で両方の砲口が光る。交互に撃つ銃では一つだけ', () => {
    const S = scene([{ f: 0, from: 0, fire: true, kind: 'main' }]);
    const rig = S.rigs[0];
    rig.muzzles = [new THREE.Vector3(26, 19, -8.5), new THREE.Vector3(26, 19, 8.5)];
    rig.paired = true;
    rig.barrel.rotation.y = Math.PI / 4;
    rig.barrel.updateMatrixWorld(true);
    const bursts: THREE.Vector3[] = [];
    vi.spyOn(S.fx, 'flash').mockImplementation((p) => {
      bursts.push(p.clone());
    });
    drawEffects(S);
    expect(bursts).toEqual(rig.muzzles.map((m) => m.clone().applyMatrix4(rig.barrel.matrixWorld)));
    rig.paired = false;
    bursts.length = 0;
    drawEffects(S);
    expect(bursts).toHaveLength(1);
  });

  it('すれ違うランスの火花・光の筋・星・輪は相手の手前の同じ点。盾や空振りでは星を出さない', () => {
    const draw = (extra: object) => {
      const S = scene([{ ...hit, tx: 175, ty: 308, dmg: 60, ...extra }]);
      S.builds[0].main = 'lance';
      S.snapAt[0][0].face = 0;
      S.rigs[0].turret = new THREE.Group();
      S.rigs[0].turret.position.y = 16;
      S.rigs[0].barrel.position.y = 3;
      const star = vi.spyOn(S.fx, 'star'),
        spark = vi.spyOn(S.fx, 'sparkBurst'),
        ring = vi.spyOn(S.fx, 'ring'),
        line = vi.spyOn(S.fx, 'ribbon');
      drawEffects(S);
      return { star, spark, ring, line };
    };
    const { star, spark, ring, line } = draw({});
    // 半径17、真横へのずれ8。槍の線は相手の中心の15手前で縁に届く。
    expect(star.mock.calls[0].slice(0, 2)).toEqual([160, 300]);
    expect(ring.mock.calls[0].slice(0, 2)).toEqual([160, 300]);
    expect(spark.mock.calls[0].slice(0, 3)).toEqual([160, 300, 19]);
    expect(line.mock.calls[0].slice(3, 6)).toEqual([160, 300, 19]);
    expect(draw({ g: true }).star).not.toHaveBeenCalled();
    expect(draw({ ar: true }).star).not.toHaveBeenCalled();
    expect(draw({ hit: false }).star).not.toHaveBeenCalled();
    fxMotion.calm = true;
    const calm = draw({});
    expect(calm.star).toHaveBeenCalledOnce();
    expect(calm.line).not.toHaveBeenCalled();
  });

  it('同じ一撃なら S・M・L で星・光・輪・ねじの寸法がそろい、位置だけ車体の縁と高さに合う', () => {
    const measure = (R: number, dmg: number) => {
      const S = scene([{ ...hit, dmg, fc: 2, crit: true }]);
      S.rigs[1].R = R;
      const star = vi.spyOn(S.fx, 'star'),
        glow = vi.spyOn(S.fx, 'glow'),
        ring = vi.spyOn(S.fx, 'ring'),
        parts = vi.spyOn(S.fx, 'parts');
      drawEffects(S);
      expect(ring).toHaveBeenCalledOnce();
      const [x, y, r, , color, h] = ring.mock.calls[0];
      expect(color).toBe(CRIT);
      expect(x).toBeCloseTo(hit.tx - R * 0.98);
      expect(h).toBeCloseTo(R * 4.44 - 1);
      expect(star.mock.calls[0].slice(0, 2)).toEqual([x, y]);
      return [r, star.mock.calls[0][3], glow.mock.calls[0][3], parts.mock.calls[0][7]];
    };
    const normal = measure(17, 35);
    expect(measure(12, 35)).toEqual(normal);
    expect(measure(26, 35)).toEqual(normal);
    expect(normal[0]).toBeLessThan(43);
    expect(measure(26, 120)).toEqual([43, 26, 54, 2.8]);
  });

  it('横と背後は黄色の山形の数で区別し、動きを減らすと輪だけ残す', () => {
    const S = scene([{ ...hit, dmg: 9, fc: 1 }]);
    const ring = vi.spyOn(S.fx, 'ring'),
      line = vi.spyOn(S.fx, 'ribbon');
    const draw = () => {
      ring.mockClear();
      line.mockClear();
      drawEffects(S);
      expect(ring).toHaveBeenCalledOnce();
      expect(ring.mock.calls[0][4]).toBe('#FFE46A');
      return line.mock.calls.filter((l) => l[7] === '#FFE46A');
    };
    expect(draw()).toHaveLength(2);
    S.evAt[0][0].fc = 2;
    expect(draw()).toHaveLength(4);
    fxMotion.calm = true;
    expect(draw()).toHaveLength(0);
  });

  it('輪は各機の直近の 1 発。同じコマでは最大の 1 発を選び、シークしても同じ位置に戻る', () => {
    const S = scene([
      { ...hit, dmg: 40 },
      { ...hit, from: 1, tx: 120, sx: 360 },
    ]);
    const ring = vi.spyOn(S.fx, 'ring');
    const draw = (f: number) => {
      S.i = S.pos = f;
      ring.mockClear();
      drawEffects(S);
      return [...ring.mock.calls];
    };
    const first = draw(0);
    expect(first).toHaveLength(2);
    S.frames.push(S.frames[0]);
    for (const track of S.snapAt) track.push(track[0]);
    const nextHit = { ...hit, f: 1, ex: hit.tx, ey: hit.ty, rad: 0 };
    S.evAt.push([
      { ...nextHit, sx: 500 },
      { ...nextHit, kind: 'missile', dmg: 21 },
    ]);
    const next = draw(1);
    expect(next).toHaveLength(2);
    expect(next[1][0]).toBeGreaterThan(hit.tx);
    expect(next[1][2]).toBeLessThan(first[1][2]);
    S.post = 7 / FPS;
    expect(draw(1)).toEqual([]);
    S.post = 0;
    expect(draw(0)).toEqual(first);
    expect(draw(1)).toEqual(next);
  });

  it('通常の防御では輪を省き、盾を抜く深い当たりでは火花と輪を盾の縁にそろえる', () => {
    const S = scene([{ ...hit, g: true, fc: 2 }]);
    const ring = vi.spyOn(S.fx, 'ring'),
      spark = vi.spyOn(S.fx, 'sparkBurst');
    drawEffects(S);
    expect(ring).not.toHaveBeenCalled();
    S.evAt[0][0].crit = true;
    drawEffects(S);
    expect(ring.mock.calls[0][0]).toBeCloseTo(hit.tx - 1.8 * 17);
    expect(ring.mock.calls[0].slice(0, 2)).toEqual(spark.mock.lastCall!.slice(0, 2));
  });

  it('跳弾は反射方向に光を返し、向きを持たない過去の記録でも火花が残る', () => {
    const bounce = { f: 0, from: 1, tx: 600, ty: 120, bounceAt: true };
    const S = scene([{ ...bounce, nx: -1, ny: 0 }]);
    const line = vi.spyOn(S.fx, 'ribbon'),
      spark = vi.spyOn(S.fx, 'sparkBurst');
    expect(drawEffects(S)).toEqual({ shake: 0, cheer: 0 });
    expect(line.mock.calls[0][3]).toBeLessThan(bounce.tx);
    expect(spark.mock.calls[0].slice(3, 5)).toEqual([-1, 0]);
    S.post = 7 / FPS;
    drawEffects(S);
    expect(spark).toHaveBeenCalledOnce();
    const old = scene([bounce]);
    const fallback = vi.spyOn(old.fx, 'sparkBurst');
    drawEffects(old);
    expect(fallback.mock.calls[0].slice(3, 5)).toEqual([0, 0]);
  });

  it('チャフは音の有無に関係なく一度だけ光が閉じ、再生位置を戻すと同じ絵になる', () => {
    const chaff = { f: 0, from: 1, tx: 300, ty: 300, kind: 'chaff' };
    const draw = (sound: boolean) => {
      const S = scene([sound ? { ...chaff, boom: true, hit: true, dmg: 0, rad: 5 } : chaff]);
      const line = vi.spyOn(S.fx, 'ribbon'),
        ring = vi.spyOn(S.fx, 'ring');
      return (age: number) => {
        S.post = age / FPS;
        line.mockClear();
        expect(drawEffects(S)).toEqual({ shake: 0, cheer: 0 });
        expect(ring).not.toHaveBeenCalled();
        return [...line.mock.calls];
      };
    };
    const at = draw(false),
      initial = at(0);
    expect(initial).toHaveLength(4);
    expect(draw(true)(0)).toEqual(initial);
    const radius = (line: (typeof initial)[number]) => Math.hypot(line[0] - chaff.tx, line[1] - chaff.ty);
    expect(radius(at(4)[0])).toBeLessThan(radius(initial[0]));
    expect(at(8)).toEqual([]);
    expect(at(0)).toEqual(initial);
    fxMotion.calm = true;
    expect(at(2)).toEqual([]);
  });

  it('射程切れは最後の位置を越えずに尾だけが縮み、着弾の火花は出ない', () => {
    const S = scene([{ f: 0, from: 1, expired: true, shape: 'dot', tx: 210, ty: 120, nx: 1, ny: 0, size: 3 }]);
    const line = vi.spyOn(S.fx, 'ribbon'),
      spark = vi.spyOn(S.fx, 'sparkBurst'),
      puff = vi.spyOn(S.fx, 'puff');
    for (const age of [0, 3, 6]) {
      S.post = age / FPS;
      expect(drawEffects(S)).toEqual({ shake: 0, cheer: 0 });
    }
    expect(line).toHaveBeenCalledTimes(2);
    const [first, last] = line.mock.calls;
    expect(first[0]).toBe(210);
    expect(last[0]).toBe(first[0]);
    expect(last[3]).toBeGreaterThan(first[3]);
    expect(last[3]).toBeLessThan(last[0]);
    expect(last[8]).toBeLessThan(first[8]!);
    expect(spark).not.toHaveBeenCalled();
    expect(puff).not.toHaveBeenCalled();
    S.evAt[0][0].shape = 'rocket';
    S.post = 1 / FPS;
    drawEffects(S);
    expect(puff).toHaveBeenCalledOnce();
  });

  it('障害物の接触点から外向きに火花を散らし、ミサイルは短い煙を残す。巻き戻しても同じ', () => {
    const e = { f: 0, from: 1, blockedAt: 'obstacle', shape: 'rocket', tx: 433, ty: 397, nx: 0.08, ny: -0.99 };
    const S = scene([e]);
    const spark = vi.spyOn(S.fx, 'sparkBurst'),
      puff = vi.spyOn(S.fx, 'puff');
    const star = vi.spyOn(S.fx, 'star'),
      ring = vi.spyOn(S.fx, 'ring');
    const draw = (age: number) => {
      S.post = age / FPS;
      spark.mockClear();
      puff.mockClear();
      expect(drawEffects(S)).toEqual({ shake: 0, cheer: 0 });
      return { sparks: [...spark.mock.calls], smoke: [...puff.mock.calls] };
    };
    const start = draw(0);
    expect(start.sparks).toHaveLength(1);
    expect(start.sparks[0].slice(0, 5)).toEqual([433, 397, 7, 0.08, -0.99]);
    expect(draw(10).smoke).toHaveLength(2);
    expect(draw(12)).toEqual({ sparks: [], smoke: [] });
    expect(draw(0)).toEqual(start);
    fxMotion.calm = true;
    expect(draw(5).smoke).toHaveLength(0);
    expect(star).not.toHaveBeenCalled();
    expect(ring).not.toHaveBeenCalled();
  });
  it('壁に止まる小さい弾は場内向きの短い火花で消える', () => {
    const S = scene([{ f: 0, from: 0, blockedAt: 'wall', shape: 'dot', tx: 600, ty: 120, nx: -1, ny: 0 }]);
    const spark = vi.spyOn(S.fx, 'sparkBurst');
    S.post = 2 / FPS;
    drawEffects(S);
    expect(spark.mock.calls[0].slice(0, 5)).toEqual([600, 120, 10, -1, 0]);
    S.post = 6 / FPS;
    drawEffects(S);
    expect(spark).toHaveBeenCalledOnce();
  });
  it('軽打とガードは車体で受け、画面の揺れとねじの飛び散りは強さに合わせる', () => {
    const shake = (dmg: number, g = false) => drawEffects(scene([{ ...hit, dmg, g }])).shake;
    expect(shake(19)).toBe(0);
    expect(shake(50, true)).toBe(0);
    expect(shake(20)).toBeGreaterThan(0);
    expect(shake(35)).toBeGreaterThan(shake(34));
    for (const dmg of [34, 35]) {
      const S = scene([{ ...hit, dmg }]);
      const parts = vi.spyOn(S.fx, 'parts');
      drawEffects(S);
      expect(parts).toHaveBeenCalledTimes(dmg === 35 ? 1 : 0);
    }
  });
  it('同時に何発受けても盾の弧は一つ。クリティカルと高さの情報も残る', () => {
    const guarded = { ...hit, g: true };
    const S = scene([guarded, guarded, { ...guarded, crit: true }]);
    const ribbon = vi.spyOn(S.fx, 'ribbon'),
      star = vi.spyOn(S.fx, 'star');
    drawEffects(S);
    const arc = ribbon.mock.calls.filter((line) => line[7] === READ);
    expect(arc).toHaveLength(12);
    expect(arc.every((line) => line[0] < hit.tx && line[2] > 3 * 17)).toBe(true);
    expect(star).toHaveBeenCalledTimes(1);
    expect(star.mock.calls[0][6]).toBe(CRIT);
    expect(star.mock.calls[0][0]).toBeLessThan(hit.tx);
  });
  it('盾の弧は押し戻された機体に追従し、火花と入射方向は当たった瞬間に残る', () => {
    const S = scene([{ ...hit, g: true }]);
    const ribbon = vi.spyOn(S.fx, 'ribbon'),
      spark = vi.spyOn(S.fx, 'sparkBurst');
    const rig = S.rigs[1];
    S.post = 4 / FPS;
    const draw = () => {
      ribbon.mockClear();
      drawEffects(S);
      return ribbon.mock.calls.filter((line) => line[7] === READ);
    };
    const original = draw();
    rig.root.position.set(-210, -1, 45);
    rig.body.position.y = 4;
    const moved = draw();
    expect(moved).toHaveLength(original.length);
    moved.forEach((line, i) => {
      expect(line[0]).toBeLessThan(90);
      expect(line[0] - original[i][0]).toBeCloseTo(-270);
      expect(line[1] - original[i][1]).toBeCloseTo(45);
      expect(line[2]).toBeCloseTo(3 + 17 * 1.44);
    });
    expect(spark.mock.calls[1]).toEqual(spark.mock.calls[0]);
    rig.root.position.set(60, 0, 0);
    rig.body.position.y = 51;
    expect(draw()).toEqual(original);
  });
  it('装甲で弾いたら小さい銀の火花だけ、読みクリティカルは朱の星と紫の輪', () => {
    const S = scene([{ ...hit, dmg: 3, ar: true }]);
    const star = vi.spyOn(S.fx, 'star'),
      spark = vi.spyOn(S.fx, 'sparkBurst'),
      ring = vi.spyOn(S.fx, 'ring');
    expect(drawEffects(S).shake).toBe(0);
    expect(star).not.toHaveBeenCalled();
    expect(spark.mock.calls[0].slice(7)).toEqual([3, '#C5CFDB', 0.65]);
    expect(S.fx.light.power).toBe(0);
    const e = S.evAt[0][0];
    Object.assign(e, { ar: false, crit: true });
    drawEffects(S);
    expect(ring.mock.calls[0][4]).toBe(CRIT);
    ring.mockClear();
    e.rd = true;
    drawEffects(S);
    expect(star.mock.lastCall![6]).toBe(CRIT);
    expect(ring.mock.calls[0][4]).toBe(READ);
  });
  it('盾と装甲で同時に受けたら、反射弾でも盾の紫を優先する', () => {
    const S = scene([{ ...hit, dmg: 2, ar: true, g: true, kind: 'reflected' }]);
    const spark = vi.spyOn(S.fx, 'sparkBurst');
    drawEffects(S);
    expect(spark.mock.calls[0][8]).toBe(READ);
  });
  it('散弾は最大の実ダメージで一度だけ描き、合計で強打にしない。記録はそのまま残す', () => {
    const weak = Object.freeze({ ...hit, dmg: 8 });
    const strong = Object.freeze({ ...hit, dmg: 18 });
    const S = scene([weak, strong, weak, strong]);
    const star = vi.spyOn(S.fx, 'star'),
      spark = vi.spyOn(S.fx, 'sparkBurst');
    expect(drawEffects(S).shake).toBe(0);
    expect(star).toHaveBeenCalledOnce();
    expect(spark).toHaveBeenCalledOnce();
    expect(spark.mock.calls[0][7]).toBe(9);
    expect(S.evAt[0]).toEqual([weak, strong, weak, strong]);
    S.evAt[0].push({ ...S.evAt[0][0], crit: true });
    drawEffects(S);
    expect(star).toHaveBeenCalledTimes(3);
  });
  it('同じ命中としてまとめるのはコマ・発生元・相手・当たり方が同じ傷だけ', () => {
    expect(sameHit(hit, { ...hit, g: false, dmg: 3 })).toBe(true);
    for (const change of [
      { f: 1 },
      { from: 1 },
      { kind: 'missile' },
      { tx: 400 },
      { ty: 200 },
      { g: true },
      { ar: true },
      { crit: true },
      { rd: true },
      { hit: false },
      { boom: true },
      { fc: 1 },
    ] as const)
      expect(sameHit(hit, { ...hit, ...change })).toBe(false);
    expect(sameHit({ ...hit, to: 1 }, { ...hit, to: 3 })).toBe(false);
    expect(sameHit({ ...hit, to: 3 }, { ...hit, to: 3, tx: 400 })).toBe(true);
  });
  it('爆風を受けたときは実際に届いた爆心の側で盾が光る', () => {
    const S = scene([
      { ...hit, g: true, kind: 'bomb' },
      { ...hit, boom: true, kind: 'bomb', tx: hit.tx + 40, rad: 55, dmg: 0 },
    ]);
    const ribbon = vi.spyOn(S.fx, 'ribbon');
    drawEffects(S);
    const arc = ribbon.mock.calls.filter((line) => line[7] === READ);
    expect(arc.length).toBeGreaterThan(0);
    expect(arc.every((line) => line[0] > hit.tx)).toBe(true);
  });
  it('最終フレームの発射と着弾は決着後も経過し、巻き戻すと同じ位置に戻る', () => {
    const S = scene([hit, { f: 0, fire: true, from: 0, kind: 'main' }]);
    const ribbon = vi.spyOn(S.fx, 'ribbon'),
      star = vi.spyOn(S.fx, 'star');
    const shake = drawEffects(S).shake;
    expect(shake).toBeGreaterThan(0);
    expect(S.fx.light.power).toBeGreaterThan(0);
    const first = star.mock.calls[0],
      flash = ribbon.mock.calls[0];
    expect(flash.slice(0, 3)).toEqual([301, 303, 2]);
    S.post = 1;
    expect(drawEffects(S).shake).toBe(0);
    expect(S.fx.light.power).toBe(0);
    expect(star).toHaveBeenCalledTimes(1);
    expect(ribbon).toHaveBeenCalledTimes(2);
    S.post = 0;
    expect(drawEffects(S).shake).toBe(shake);
    expect(star.mock.calls[1]).toEqual(first);
    expect(ribbon.mock.calls[2]).toEqual(flash);
  });
  it('爆心は丸い雲、直撃は反射を一つ。巻き戻しても同じ粒が出る', () => {
    const S = scene([
      { ...hit, kind: 'bomb' },
      { ...hit, boom: true, kind: 'bomb', dmg: 0, rad: 55, tx: hit.tx + 40 },
    ]);
    const star = vi.spyOn(S.fx, 'star'),
      puff = vi.spyOn(S.fx, 'puff');
    drawEffects(S);
    expect(star).toHaveBeenCalledTimes(1);
    const cloud = puff.mock.calls.slice();
    expect(cloud.length).toBeGreaterThan(1);
    S.post = 1;
    drawEffects(S);
    puff.mockClear();
    S.post = 0;
    drawEffects(S);
    expect(puff.mock.calls).toEqual(cloud);
    fxMotion.calm = true;
    puff.mockClear();
    drawEffects(S);
    expect(puff.mock.calls.length).toBeLessThan(cloud.length);
  });

  it('地響きには床の輪を出し、爆発の星と焦げ跡は出さない', () => {
    const S = scene([{ ...hit, boom: true, kind: 'quake', rad: 44 }]);
    const star = vi.spyOn(S.fx, 'star'),
      ring = vi.spyOn(S.fx, 'ring'),
      mark = vi.spyOn(S.fx, 'scorchMark');
    drawEffects(S);
    expect(ring).toHaveBeenCalledTimes(1);
    expect(star).not.toHaveBeenCalled();
    expect(mark).not.toHaveBeenCalled();
  });
  it('動きを減らしても星と盾を出す。照り返し、揺れ、観客の跳ねは抑える', () => {
    const S = scene([hit, { ...hit, g: true }]);
    S.post = 2 / FPS;
    const star = vi.spyOn(S.fx, 'star'),
      ribbon = vi.spyOn(S.fx, 'ribbon');
    fxMotion.calm = true;
    expect(drawEffects(S)).toEqual({ shake: 0, cheer: 0 });
    expect(S.fx.light.power).toBe(0);
    expect(star).toHaveBeenCalledTimes(1);
    expect(ribbon.mock.calls.some((line) => line[7] === READ)).toBe(true);
  });
});
