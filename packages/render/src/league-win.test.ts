import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Guest } from './actor';
import { LEAGUE_WIN, LeagueWinView, type LeagueShow } from './league-win';
import { FAN_TALL } from './fans';
import { fxMotion } from './motion';
import { CUP_AT, STEPS } from './room-cup';
import type { StorySet } from './story-set';
import { buildVehicle } from './vehicle';

vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  paint: () => new THREE.Texture(),
  shadeTex: () => new THREE.Texture(),
  glowTex: () => new THREE.Texture(),
  ringTex: () => new THREE.Texture(),
  standTex: () => new THREE.Texture(),
}));
afterEach(() => (fxMotion.calm = false));

const flare = new THREE.PointLight();
const guest = (name: string): Guest => {
  const build = NPCS.find((n) => n.name === name)!;
  return { build, r: GAME_DATA.frames[build.frame].r };
};
const BOSSES = ['ドッカン改', 'アチチ改', 'ヤマナリ改', 'ボウソウ改'].map(guest);
const SHOWS: Record<string, LeagueShow> = {
  '3 の台': { step: 3, crown: false, guests: [] },
  '2 の台': { step: 2, crown: false, guests: [] },
  '2 の台と強敵': { step: 2, crown: false, guard: guest('ボウソウ'), guests: [] },
  受け取る: { step: 1, crown: true, guests: [] },
  みんなで: { step: 1, crown: true, guests: BOSSES },
};
/** 場面の間は、上下に黒い帯が入る（高さ 740 のうち 60 ずつ）。見えるのはこの内側 */
const BAND = 0.835;
/** 机の試合場は、表彰台のある面が低い */
const DESKS = { ふつう: 0, 場外のある机: -44 };

function stage(show: LeagueShow, frame: 'S' | 'M' | 'L' = 'M', drop = 0, aspect = 16 / 9) {
  const camera = new THREE.PerspectiveCamera(38, aspect, 10, 3000);
  const rig = buildVehicle({ ...DEFAULT_BUILD, frame }, GAME_DATA.frames[frame].r, '#FFFFFF');
  rig.root.position.set(-120, 0, 90);
  const cup = new THREE.Group();
  cup.position.set(CUP_AT.x, drop + CUP_AT.foot, CUP_AT.z);
  const v = new LeagueWinView(show);
  v.enter({ cup, story: {} as StorySet });
  const at = (t: number) => {
    camera.position.set(0, 480, 380);
    camera.lookAt(0, 0, 0);
    v.t = t;
    v.frame(camera, [rig], flare);
    camera.updateMatrixWorld();
    rig.root.updateMatrixWorld(true);
  };
  const see = (p: THREE.Vector3) => p.clone().project(camera);
  return { v, rig, cup, camera, at, see, desk: drop };
}

describe('リーグの優勝の場面（ADR-311）', () => {
  it.each(Object.entries(SHOWS))('%s: 闘技場にいたマシンが跳んで、自分の段の上に着く', (_, show) => {
    const s = stage(show);
    s.at(0);
    expect(s.rig.root.position.x).toBeCloseTo(-120);
    s.at(0.9);
    expect(s.rig.body.position.y).toBeGreaterThan(60);
    s.at(LEAGUE_WIN.end);
    const { x, h } = STEPS[show.step];
    expect(s.rig.root.position.x).toBeCloseTo(CUP_AT.x + x);
    expect(s.rig.root.position.y).toBeCloseTo(s.desk + h);
    expect(s.rig.root.position.z).toBeCloseTo(CUP_AT.z);
  });

  it('闘技場のどこから跳んでも、着くまでマシンが画面から外れない', () => {
    for (const show of Object.values(SHOWS))
      for (const drop of Object.values(DESKS))
        for (const [x, z] of [
          [-240, -160],
          [240, -160],
          [0, 0],
          [-190, 110],
          [190, 110],
        ]) {
          const s = stage(show, 'M', drop);
          s.rig.root.position.set(x, 0, z);
          for (let t = 0.05; t < LEAGUE_WIN.say; t += 0.05) {
            s.at(t);
            const q = s.see(s.rig.body.getWorldPosition(new THREE.Vector3()));
            expect(
              Math.max(Math.abs(q.x), Math.abs(q.y)),
              `${show.step} ${drop} ${x},${z} ${t.toFixed(2)}`,
            ).toBeLessThan(1);
          }
        }
  });

  const cases = Object.entries(SHOWS).flatMap(([name, show]) =>
    (['S', 'M', 'L'] as const).map((f): [string, 'S' | 'M' | 'L', LeagueShow] => [name, f, show]),
  );
  it.each(cases)('%s・%s: 話している間と最後の構図で、マシン・カップ・話す人形が画面に入る', (_, frame, show) => {
    for (const drop of Object.values(DESKS))
      for (const aspect of [1.73, 1.42]) {
        const s = stage(show, frame, drop, aspect);
        for (const t of [LEAGUE_WIN.say + 0.8, LEAGUE_WIN.say + 1.2, LEAGUE_WIN.frame - 0.2, LEAGUE_WIN.end]) {
          s.at(t);
          const tall = s.cup.position.clone();
          // ふちは手前にも張り出すので、その分も入れる
          tall.add(new THREE.Vector3(0, CUP_AT.tall, 16).multiplyScalar(s.cup.scale.y));
          // 話している人形は、顔まで見える（札だけが浮かない）
          const face = s.v.head.clone();
          face.y -= FAN_TALL * 0.4 + 5;
          if (t < LEAGUE_WIN.end) expect(s.see(face).y, `face ${t}`).toBeGreaterThan(-BAND);
          const spots = { me: s.rig.root.position.clone(), head: s.v.head, cup: s.cup.position, tall };
          for (const [k, p] of Object.entries(spots)) {
            const q = s.see(p);
            expect(Math.abs(q.x), `${k} ${t}`).toBeLessThan(0.98);
            expect(q.y, `${k} ${t}`).toBeLessThan(t < LEAGUE_WIN.end ? BAND : 0.99);
            // 最後は、下半分に札が重なる
            expect(q.y, `${k} ${t}`).toBeGreaterThan(t === LEAGUE_WIN.end && k !== 'head' ? -0.2 : -1.02);
          }
        }
      }
  });

  it('カップは、受け取るマシンの上に触れずに上がり、台を登る途中では動かない', () => {
    for (const frame of ['S', 'M', 'L'] as const) {
      const s = stage(SHOWS['受け取る'], frame);
      s.at(LEAGUE_WIN.end);
      const roof = new THREE.Box3().setFromObject(s.rig.body, true).max.y;
      expect(s.cup.position.y, frame).toBeGreaterThan(roof);
      expect(s.cup.position.y, frame).toBeLessThan(roof + 20);
    }
    const low = stage(SHOWS['3 の台']);
    low.at(LEAGUE_WIN.end);
    expect(low.cup.position.y).toBe(CUP_AT.foot);
    const guard = stage(SHOWS['2 の台と強敵']);
    guard.at(LEAGUE_WIN.turn - 0.1);
    expect(guard.cup.position.y).toBe(CUP_AT.foot);
    guard.at(LEAGUE_WIN.end);
    expect(guard.cup.position.y).toBeGreaterThan(CUP_AT.foot + 10);
  });

  it('お祝いの相手どうしと、勝ったマシンは重ならない', () => {
    const s = stage(SHOWS['みんなで'], 'L');
    s.at(LEAGUE_WIN.end);
    const spots = [
      ...s.v.group.children.filter((o) => BOSSES.some((_, i) => o === s.v.group.children[i])).map((o) => o.position),
      s.rig.root.position,
    ];
    expect(spots).toHaveLength(5);
    const r = [...BOSSES.map((b) => b.r), 26];
    for (let i = 0; i < 5; i++)
      for (let k = 0; k < i; k++)
        expect(spots[i].distanceTo(spots[k]), `${i}-${k}`).toBeGreaterThan((r[i] + r[k]) * 0.95);
  });

  it('片付けると、カップと勝ったマシンの足もとの輪が元に戻る', () => {
    const s = stage(SHOWS['受け取る']);
    const kids = s.rig.root.children.length;
    s.at(LEAGUE_WIN.end);
    expect(s.rig.ring.visible).toBe(false);
    s.v.dispose([]);
    expect(s.rig.ring.visible).toBe(true);
    expect(s.rig.root.children).toHaveLength(kids);
    expect(s.cup.position.toArray()).toEqual([CUP_AT.x, CUP_AT.foot, CUP_AT.z]);
    expect(s.cup.scale.x).toBe(1);
    expect(s.cup.rotation.y).toBe(0);
  });

  it('動きを減らす設定では、跳ばずに台の上から始まり、同じせりふの間は絵が止まっている', () => {
    fxMotion.calm = true;
    for (const show of Object.values(SHOWS)) {
      const s = stage(show);
      const shot = (t: number) => {
        s.at(t);
        return JSON.stringify([s.camera.position, s.rig.root.position, s.rig.body.position, s.cup.position, s.v.head]);
      };
      s.at(0.05);
      expect(s.rig.root.position.x).toBeCloseTo(CUP_AT.x + STEPS[show.step].x);
      expect(shot(LEAGUE_WIN.say + 0.2)).toBe(shot(LEAGUE_WIN.turn - 0.3));
      expect(shot(LEAGUE_WIN.turn + 0.2)).toBe(shot(LEAGUE_WIN.frame - 0.1));
    }
  });
});
