import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MachineSnapshot } from '@toybot/record';
import { makeAura, setAura } from './fx-aura';
import { drawEffects } from './fx-director';
import type { FxScene } from './fx-event';
import { machineFx, specialFx } from './fx-machines';
import { GLOW } from './look';
import { fxMotion } from './motion';
import { FX_COLOR } from './special-looks';
import { FPS } from './track';
import { buildLegs } from './vehicle-legs';

const R = 17;
const chipEvent = { from: 0, sx: 0, sy: 0, ex: 0, ey: 0, tx: 300, ty: 300, rad: 0 };
function scene(pos: number, overrides: Partial<MachineSnapshot> = {}) {
  const fx = {
    begin: vi.fn(),
    end: vi.fn(),
    streak: vi.fn<FxScene['fx']['streak']>(),
    aura: vi.fn<FxScene['fx']['aura']>(),
    ring: vi.fn<FxScene['fx']['ring']>(),
    puff: vi.fn<FxScene['fx']['puff']>(),
    scorchMark: vi.fn<FxScene['fx']['scorchMark']>(),
    flare: vi.fn(),
    glow: vi.fn(),
  };
  const i = Math.floor(pos);
  const at = Array.from(
    { length: Math.max(11, i + 2) },
    () => ({ x: 300, y: 300, height: 0, hp: 10, ...overrides }) as MachineSnapshot,
  );
  const S = {
    fx,
    i,
    pos,
    t: pos / FPS,
    post: 0,
    rigs: [{ R }],
    frames: at.map(() => ({})),
    arms: [],
    shots: [],
    builds: [{ legs: 'dash' }],
    head: [at.map(() => 0)],
    snapAt: [at],
    snaps: [at[i]],
    evAt: at.map(() => []),
  } as unknown as FxScene;
  return { S, fx, at };
}

afterEach(() => {
  fxMotion.calm = false;
});

describe('特殊チップのオーラ', () => {
  it('全5種の印と外周、光の粒は同じ形状を共有して色と図柄を切り替える', () => {
    const { S, fx } = scene(3);
    const mesh = makeAura(),
      shared = mesh.geometry;
    const styles = new Set<number>();
    for (const key of ['guts', 'keen', 'brace', 'opening', 'rewind']) specialFx(S, 0, 0, 0, 0, R, key, true);
    expect(fx.aura.mock.calls.map(([style]) => style)).toEqual(['flame', 'spark', 'shield', 'wind', 'heal']);
    for (const [style, x, y, h, r, tall, color, power, time, seed] of fx.aura.mock.calls) {
      expect(color).toBe(FX_COLOR[style]);
      setAura(mesh, style, x, h, y, r, tall, new THREE.Color(color), power, time, seed ?? 0);
      styles.add((mesh.material as THREE.ShaderMaterial).uniforms.uStyle.value);
      expect(mesh.geometry).toBe(shared);
    }
    expect(styles.size).toBe(5);
    expect(makeAura().geometry).toBe(shared);
    expect(shared.attributes.mark.count).toBe(shared.attributes.position.count);
  });

  it('主の印は外周、副の印は内周で、どちらも車体の位置と高さに追従する', () => {
    for (const pos of [0.5, 4.5, 9.5]) {
      const { S, fx, at } = scene(pos);
      at[S.i + 1].x += 10;
      at[S.i + 1].height = 1;
      S.evAt[0] = [
        { ...chipEvent, f: 0, special: 'guts' },
        { ...chipEvent, f: 0, special: 'brace', sub: true },
      ];
      machineFx(S);
      expect(fx.aura.mock.calls.map(([style]) => style)).toEqual(['flame', 'shield']);
      const [main, sub] = fx.aura.mock.calls;
      expect(main.slice(1, 4)).toEqual([305, 300, R * 1.5 + 0.6]);
      expect(sub.slice(1, 4)).toEqual(main.slice(1, 4));
      expect(main[4]).toBeGreaterThan(sub[4]);
      expect(main[9]).not.toBe(sub[9]);
    }
  });

  it('発動からの時刻を巻き戻して再現し、終了フレームからは光も印も出さない', () => {
    const { S, fx } = scene(5.5);
    S.evAt[4] = [{ ...chipEvent, f: 4, special: 'guts' }];
    S.evAt[6] = [{ ...chipEvent, f: 6, spEnd: 'guts' }];
    drawEffects(S);
    expect(fx.aura.mock.calls[0][8]).toBeCloseTo(1.5 / FPS);
    expect(fx.ring).toHaveBeenCalledTimes(1);
    S.pos = S.i = 6;
    drawEffects(S);
    expect(fx.aura).toHaveBeenCalledTimes(1);
    expect(fx.ring).toHaveBeenCalledTimes(1);
    S.i = 5;
    S.pos = 5.5;
    drawEffects(S);
    expect(fx.aura.mock.calls[1]).toEqual(fx.aura.mock.calls[0]);
    expect(fx.ring.mock.calls[1]).toEqual(fx.ring.mock.calls[0]);
  });

  it('静止設定では図柄を固定する。付け直しでも発動の輪と光柱は出さない', () => {
    for (const calm of [false, true]) {
      fxMotion.calm = calm;
      const { S, fx } = scene(2);
      S.evAt[1] = [{ ...chipEvent, f: 1, special: 'opening', quiet: !calm }];
      drawEffects(S);
      S.pos = S.i = 8;
      drawEffects(S);
      expect(fx.ring).not.toHaveBeenCalled();
      expect(fx.streak).not.toHaveBeenCalled();
      expect(fx.glow).not.toHaveBeenCalled();
      expect(fx.aura).toHaveBeenCalledTimes(2);
      expect(fx.aura.mock.calls[0][8] === fx.aura.mock.calls[1][8]).toBe(calm);
    }
  });

  it('瞬間回復の十字は発動中も余韻の間も一つだけ出る', () => {
    for (const pos of [1, 9]) {
      const { S, fx } = scene(pos);
      S.evAt[0] = [{ ...chipEvent, f: 0, special: 'rewind' }];
      S.evAt[3] = [{ ...chipEvent, f: 3, spEnd: 'rewind' }];
      drawEffects(S);
      expect(fx.aura.mock.calls.map(([style]) => style)).toEqual(['heal']);
    }
  });
});

describe('マシンの動きの印', () => {
  it('ドリフト痕は主の有効区間のうち直近45フレームだけを新しい順に描く。巻き戻しても同じ', () => {
    const { S, fx, at } = scene(50);
    S.evAt[0] = [{ ...chipEvent, f: 0, special: 'drift' }];
    S.evAt[6] = [{ ...chipEvent, f: 6, spEnd: 'drift' }];
    S.evAt[7] = [{ ...chipEvent, f: 7, special: 'drift', sub: true }];
    S.evAt[46] = [{ ...chipEvent, f: 46, special: 'drift' }];
    S.evAt[49] = [{ ...chipEvent, f: 49, spEnd: 'drift' }];
    S.evAt[50] = [{ ...chipEvent, f: 50, special: 'drift' }];
    const check = (pos: number, frames: number[]) => {
      S.pos = pos;
      S.i = Math.floor(pos);
      S.snaps[0] = at[S.i];
      fx.scorchMark.mockClear();
      fx.puff.mockClear();
      machineFx(S);
      // 1 フレームに左右 3 点ずつ。煙は偶数フレームだけ。
      expect(fx.scorchMark.mock.calls.map((mark) => mark[3])).toEqual(
        frames.flatMap((j) => Array(6).fill((pos - j) / 45)),
      );
      expect(fx.puff.mock.calls.map((puff) => puff[4])).toEqual(
        frames.filter((j) => j % 2 === 0).map((j) => (pos - j) / 20),
      );
    };
    check(49.5, [48, 47, 46, 5]);
    check(50, [50, 48, 47, 46]);
    check(1, [1]);
    check(49.5, [48, 47, 46, 5]);
  });

  it('溜め始めから輪と黄の山形が縮む。動きを減らしても一定の形で残る', () => {
    const charge = (pos: number) => {
      const { S, fx } = scene(pos, { windingUp: true });
      machineFx(S);
      return { ring: fx.ring.mock.calls[0], chevrons: fx.streak.mock.calls };
    };
    const early = charge(0),
      late = charge(9);
    expect(late.ring[2]).toBeLessThan(early.ring[2]);
    expect(late.chevrons[0][0]).toBeLessThan(early.chevrons[0][0]);
    expect(late.chevrons.every((line) => line[6] === GLOW)).toBe(true);
    expect(charge(0)).toEqual(early);
    fxMotion.calm = true;
    expect(charge(9)).toEqual(charge(0));
    expect(charge(9).chevrons).toHaveLength(8);
  });

  it('回避の白い2本線と踏み込みの黄の3本線は、どちらも進んだ方向に沿う', () => {
    for (const dodging of [true, false]) {
      const { S, fx, at } = scene(2, { dodging, lunging: !dodging });
      at[0].y -= 12;
      machineFx(S);
      expect(fx.streak.mock.calls).toHaveLength(dodging ? 2 : 3);
      for (const [, y, , angle, , , color] of fx.streak.mock.calls) {
        expect(color).toBe(dodging ? '#FFFFFF' : GLOW);
        expect(y).toBeLessThan(300);
        expect(angle).toBeCloseTo(Math.PI / 2);
      }
    }
  });

  it('次の砂ぼこりが出ても前に立った煙の出所は移らない', () => {
    const dust = (frame: number) => {
      const { S, fx, at } = scene(frame);
      at[2].x -= 10;
      at[5].x -= 10;
      machineFx(S);
      return fx.puff.mock.calls;
    };
    const first = dust(3)[0],
      next = dust(6);
    expect(next[1][5]).toBe(first[5]);
    expect(next[1].slice(0, 3)).toEqual(first.slice(0, 3));
    expect(next[0][1]).not.toBe(first[1]);
  });

  it('回避に入ってその場で向き直る間は、回避前の移動で線や炎が出ない', () => {
    const { S, fx, at } = scene(2, { dodging: true });
    S.builds[0].legs = 'booster';
    at[0].x -= 16;
    machineFx(S);
    expect(fx.streak).not.toHaveBeenCalled();
    expect(fx.glow).not.toHaveBeenCalled();
  });

  it('ほうきぼしは噴射の最初から無敵が切れた後まで二重の炎。通常走行の炎には芯がない', () => {
    const draw = (jet: boolean, moving: boolean) => {
      const { S, fx, at } = scene(2, { dodging: false, defensePose: jet ? 'dodge' : null });
      S.builds[0].legs = 'comet';
      Object.assign(S.rigs[0], { jets: [new THREE.Vector3(-20, 8, 0)], body: new THREE.Group() });
      if (moving) at[0].x -= 12;
      machineFx(S);
      return fx.streak.mock.calls.map((line) => line[6]);
    };
    expect(draw(false, false)).toEqual([]);
    expect(draw(false, true)).toEqual(['#FF9345']);
    expect(draw(true, false)).toEqual(['#FF9345', '#FFE9A8']);
    expect(draw(true, true)).toEqual(draw(true, false));
  });

  it('旋回中もブースターは後ろの両口から車体に沿って噴き、回避中は通常の最高速より炎が伸びる', () => {
    const body = new THREE.Group();
    const { jets } = buildLegs(body, 'wheels', 'booster', 'M', R, -1.2 * R, 0.32, { top: 1.02, halfW: 0.85 });
    body.position.set(0, 6, 0);
    expect(jets).toHaveLength(2);
    expect(jets.every((p) => p.x < -1.2 * R)).toBe(true);
    expect(jets[0].z * jets[1].z).toBeLessThan(0);
    const draw = (yaw: number, dodging: boolean) => {
      body.rotation.set(0.2, yaw, 0.05, 'YZX');
      body.updateMatrixWorld();
      const { S, fx, at } = scene(2, { dodging });
      S.builds[0].legs = 'booster';
      Object.assign(S.rigs[0], { jets, body });
      at[0].y -= 16;
      at[1].y -= 8;
      machineFx(S);
      const lines = fx.streak.mock.calls.filter((line) => line[6] === '#FF9345');
      expect(lines).toHaveLength(2);
      expect(fx.glow).toHaveBeenCalledTimes(2);
      jets.forEach((mouth, i) => {
        const p = body.localToWorld(mouth.clone());
        expect(lines[i].slice(0, 3)).toEqual([p.x + 300, p.z + 300, p.y]);
        expect(fx.glow.mock.calls[i].slice(0, 3)).toEqual(lines[i].slice(0, 3));
        expect(lines[i][3]).toBeCloseTo(-yaw);
        expect(lines[i][4]).toBe(lines[0][4]);
      });
      return lines[0][4];
    };
    const cruise = draw(-Math.PI / 2, false);
    for (const yaw of [-0.4, -2.4]) expect(draw(yaw, true)).toBeGreaterThan(cruise);
  });
});
