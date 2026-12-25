import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { FrameSize } from '@toybot/types';
import type { Guest } from './actor';
import type { Arena } from './arena';
import { ARRIVE, ArriveView } from './arrive';
import { BADGE_KEYS } from './badge';
import { BADGE_R, buildCase } from './badge-case';
import { BOSS_IN, BossInView, watched } from './boss-in';
import { Crowd } from './crowd';
import { FAN_TALL } from './fans';
import type { AfterView } from './first-win';
import { FIT, LEAGUE_WIN, LeagueWinView } from './league-win';
import { fxMotion } from './motion';
import { caseOnDesk, cupOnDesk, seats } from './room';
import { StorySet, type StoryState } from './story-set';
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

const guest = (name: string): Guest => {
  const build = NPCS.find((n) => n.name === name)!;
  return { build, r: GAME_DATA.frames[build.frame].r };
};
/** 場面の間は、上下に黒い帯が入る。見えるのはこの内側（league-win.test.ts と同じ） */
const BAND = 0.835;
const flare = new THREE.PointLight();

/** 試合の始まりの机。raised = 場外のある机 */
function stage(
  view: AfterView,
  state: StoryState,
  { me = 'M' as FrameSize, foe = 'ドッカン', aspect = 16 / 9, raised = false } = {},
) {
  const camera = new THREE.PerspectiveCamera(38, aspect, 10, 3000);
  const other = guest(foe);
  const rigs = [
    buildVehicle({ ...DEFAULT_BUILD, frame: me }, GAME_DATA.frames[me].r, '#FFFFFF'),
    buildVehicle(other.build, other.r, '#FFFFFF'),
  ];
  const box = buildCase();
  caseOnDesk(box, raised);
  const cup = new THREE.Group();
  cup.position.copy(cupOnDesk(raised));
  const story = new StorySet(state, { case: box } as unknown as Arena, rigs, raised);
  const crowd = new Crowd(raised ? -44 : 0, { share: state.crowd, back: state.back, taken: !!state.boss });
  view.enter?.({ cup, crowd, story });
  const at = (t: number) => {
    // 試合の描画（view.ts）が、毎フレーム試合の始まりの姿に置き直す
    rigs.forEach((r, i) => {
      r.root.position.set(i ? 190 : -190, 0, 0);
      r.body.position.y = 0;
      r.body.rotation.set(0, i ? -Math.PI : 0, 0);
    });
    story.update(0, rigs[0].root.position);
    camera.position.set(0, 480, 380);
    camera.lookAt(0, 0, 0);
    view.t = t;
    view.frame(camera, rigs, flare);
    camera.updateMatrixWorld();
    for (const r of rigs) r.root.updateMatrixWorld(true);
    story.group.updateMatrixWorld(true);
  };
  const see = (p: THREE.Vector3) => p.clone().project(camera);
  /** 車体の箱の、画面での端 */
  const edge = (o: THREE.Object3D) => {
    const b = new THREE.Box3().setFromObject(o, true);
    const q: THREE.Vector3[] = [];
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) q.push(see(new THREE.Vector3(x, y, z)));
    return { x: Math.max(...q.map((p) => Math.abs(p.x))), y: Math.max(...q.map((p) => Math.abs(p.y))) };
  };
  return { rigs, story, crowd, camera, at, see, edge };
}
const face = (v: AfterView) => v.head.clone().setY(v.head.y - FAN_TALL * 0.4 - 5);
const FRAMES: FrameSize[] = ['S', 'M', 'L'];

describe('席に戻ってくる観客（ADR-312）', () => {
  const total = seats(false).length;
  it('割合のぶんだけ席にいて、居すわられている間は本の上に 1 体もいない', () => {
    expect(new Crowd().count).toBe(total);
    const few = new Crowd(0, { share: 0.12, taken: true }).count;
    const most = new Crowd(0, { share: 0.7, taken: true }).count;
    expect(few).toBeGreaterThan(1);
    expect(few).toBeLessThan(total * 0.2);
    expect(most).toBeGreaterThan(few * 3);
    expect(most).toBeLessThan(total);
  });

  /** 場のまん中から、いちばん遠い人形まで */
  const reach = (c: Crowd) => {
    const m = new THREE.Matrix4();
    const layer = c.group.children[0] as THREE.InstancedMesh;
    let far = 0;
    for (let i = 0; i < layer.count; i++) {
      layer.getMatrixAt(i, m);
      if (m.elements[5] > 0) far = Math.max(far, Math.hypot(m.elements[12], m.elements[14]));
    }
    return far;
  };
  it('勝ったぶんの人形は、試合の始まりに外から席へ跳ねてくる。場面が挟まる試合では、はじめから席にいる', () => {
    const c = new Crowd(0, { share: 0.6, back: 0.3 });
    const seated = reach(new Crowd(0, { share: 0.6 }));
    c.update(0, 0);
    expect(reach(c)).toBeGreaterThan(seated + 60);
    c.update(3.2, 0);
    expect(reach(c)).toBeCloseTo(seated);
    c.settled = true;
    c.update(0, 0);
    expect(reach(c)).toBeCloseTo(seated);
    c.settled = false;
    fxMotion.calm = true;
    c.update(0, 0);
    expect(reach(c)).toBeCloseTo(seated);
  });
});

describe('バッジのケース（ADR-312）', () => {
  it.each([false, true])('場外のある机=%s: バッジは 4 つの別々のくぼみに、箱の前の面にはまる', (raised) => {
    const s = stage({ enter: () => {} } as unknown as AfterView, { badges: BADGE_KEYS }, { raised });
    const at = BADGE_KEYS.map((k) => new THREE.Vector3().setFromMatrixPosition(s.story.slot(k)));
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < i; k++) expect(at[i].distanceTo(at[k])).toBeGreaterThan(BADGE_R * 2);
    expect(at[0].y).toBeGreaterThan(at[2].y + BADGE_R);
    expect(at[0].x).toBeLessThan(at[1].x - BADGE_R);
    expect(s.story.group.children).toHaveLength(4);
  });
});

const TIN: StoryState = { badges: [], badge: 'tin', crowd: 1, back: 0.3 };
describe('最後の相手が出てくる場面（ADR-312）', () => {
  const E = BOSS_IN;
  it.each(FRAMES)('%s: 本の山から場へ飛び降り、VS の札の前には試合の始まりの所に 2 台とも収まる', (me) => {
    for (const aspect of [16 / 9, 1.42]) {
      const v = new BossInView();
      const s = stage(v, TIN, { me, aspect });
      const [, foe] = s.rigs;
      s.at(0.2);
      expect(foe.root.position.distanceTo(s.story.seat)).toBeLessThan(1);
      for (let t = E.glare; t < E.turn; t += 0.05) {
        s.at(t);
        const q = s.see(foe.body.getWorldPosition(new THREE.Vector3()));
        expect(Math.abs(q.x), `x ${t.toFixed(2)}`).toBeLessThan(0.85);
        expect(Math.abs(q.y), `y ${t.toFixed(2)}`).toBeLessThan(0.75);
        // 背中のバッジも、飛んでいる間ずっと見えている
        const top = s.story.worn!.badge.getWorldPosition(new THREE.Vector3());
        expect(s.see(top.setY(top.y + 8)).y, `badge ${t.toFixed(2)}`).toBeLessThan(BAND);
      }
      s.at(E.end);
      expect(foe.root.position.toArray()).toEqual([190, 0, 0]);
      for (const r of s.rigs) {
        expect(s.edge(r.body).x).toBeLessThan(1);
        expect(s.edge(r.body).y).toBeLessThan(BAND);
      }
    }
  });

  it('話している間、旗の人形の顔と、相手の付けたバッジが帯の内側に見える', () => {
    const v = new BossInView();
    const s = stage(v, TIN);
    for (const t of [E.say + 0.4, E.turn - 0.3, E.turn + 0.9, E.end - 0.6]) {
      s.at(t);
      for (const p of [face(v), v.head, s.story.worn!.badge.getWorldPosition(new THREE.Vector3())]) {
        expect(Math.abs(s.see(p).x), `${t}`).toBeLessThan(0.95);
        expect(Math.abs(s.see(p).y), `${t}`).toBeLessThan(BAND);
      }
    }
  });

  it('動きを減らす設定では、同じせりふの間は絵が止まっている', () => {
    fxMotion.calm = true;
    const v = new BossInView();
    const s = stage(v, TIN);
    const shot = (t: number) => {
      s.at(t);
      return JSON.stringify([s.camera.position, s.rigs.map((r) => [r.root.position, r.body.position]), v.head]);
    };
    expect(shot(E.say)).toBe(shot(E.turn - 0.1));
    expect(shot(E.turn + 0.1)).toBe(shot(E.end));
  });
});

describe('リーグに着いた場面（ADR-312）', () => {
  const E = ARRIVE;
  const state: StoryState = { badges: [], badge: 'tin', crowd: 0.12, boss: guest('ドッカン') };
  it.each(FRAMES)('%s: 空から降って本の山に居すわるまで画面から外れず、終わりに 2 台が向かい合う', (me) => {
    for (const aspect of [16 / 9, 1.42]) {
      const v = new ArriveView();
      const s = stage(v, state, { me, aspect, foe: 'ネライ' });
      const boss = s.story.boss!.rig;
      s.at(0.2);
      expect(boss.root.visible).toBe(false);
      expect(s.rigs[1].root.visible).toBe(false);
      for (let t = E.land; t < E.end; t += 0.05) {
        s.at(t);
        const q = s.see(boss.body.getWorldPosition(new THREE.Vector3()));
        expect(Math.abs(q.x), `x ${t.toFixed(2)}`).toBeLessThan(0.9);
        expect(Math.abs(q.y), `y ${t.toFixed(2)}`).toBeLessThan(BAND);
      }
      expect(boss.root.position.distanceTo(s.story.seat)).toBeLessThan(1);
      s.at(E.end);
      for (const [i, r] of s.rigs.entries()) {
        expect(r.root.position.x).toBeCloseTo(i ? 190 : -190);
        expect(s.edge(r.body).x).toBeLessThan(1);
        expect(s.edge(r.body).y).toBeLessThan(BAND);
      }
      for (const t of [E.say + 0.3, E.up - 0.2, E.turn + 0.6, E.end - 0.6]) {
        s.at(t);
        for (const p of [face(v), v.head]) {
          expect(Math.abs(s.see(p).x), `doll ${t}`).toBeLessThan(0.95);
          expect(Math.abs(s.see(p).y), `doll ${t}`).toBeLessThan(BAND);
        }
      }
    }
  });

  it('途中の試合の VS では、本の山の相手と 2 台が、同じ絵に入る', () => {
    for (const aspect of [16 / 9, 1.42]) {
      const s = stage(new ArriveView(), state, { aspect, me: 'L' });
      s.at(E.end);
      watched(s.camera).updateMatrixWorld();
      for (const r of [s.story.boss!.rig, ...s.rigs]) {
        expect(s.edge(r.body).x).toBeLessThan(1);
        expect(s.edge(r.body).y).toBeLessThan(BAND);
      }
    }
  });

  it('逃げる前は全部の席が埋まり、逃げた後は勇気のある人形だけが残る。閉じると、ふだんの客席に戻る', () => {
    const v = new ArriveView();
    const s = stage(v, state);
    const shown = () => {
      const layer = s.crowd.group.children[0] as THREE.InstancedMesh;
      const m = new THREE.Matrix4();
      let n = 0;
      for (let i = 0; i < layer.count; i++) {
        layer.getMatrixAt(i, m);
        n += Number(m.elements[5] > 0);
      }
      return n;
    };
    s.at(0.3);
    expect(shown()).toBe(seats(false).length);
    s.at(E.say + 1.5);
    expect(shown()).toBe(s.crowd.count);
    v.dispose([]);
    expect(s.crowd.fled).toBeNull();
  });
});

describe('優勝の場面で、バッジをケースにはめる（ADR-312）', () => {
  const show = { step: 3 as const, crown: false, guests: [], badge: 'tin' as const };
  it.each(FRAMES)('%s: 倒れた相手から浮き上がり、ケースの同じくぼみにはまる。ケースは帯の内側に見える', (me) => {
    for (const raised of [false, true])
      for (const aspect of [1.73, 1.42]) {
        const v = new LeagueWinView(show);
        const s = stage(v, TIN, { me, raised, aspect });
        const slot = new THREE.Vector3().setFromMatrixPosition(s.story.slot('tin'));
        const medal = v.group.children.at(-1)!;
        s.at(0);
        expect(s.story.worn!.badge.visible).toBe(false);
        expect(medal.position.distanceTo(slot)).toBeGreaterThan(200);
        // 台へ跳んだ後は、バッジがずっと見えている
        for (let t = LEAGUE_WIN.say; t < LEAGUE_WIN.frame; t += 0.05) {
          s.at(t);
          expect(Math.abs(s.see(medal.position).x), `x ${t.toFixed(2)}`).toBeLessThan(0.95);
          const top = medal.position.clone().setY(medal.position.y + BADGE_R);
          expect(s.see(top).y, `y ${t.toFixed(2)}`).toBeLessThan(BAND);
        }
        s.at(LEAGUE_WIN.turn + FIT.from + FIT.long + 0.8);
        expect(medal.position.distanceTo(slot)).toBeLessThan(0.5);
        for (const key of BADGE_KEYS) {
          const q = s.see(new THREE.Vector3().setFromMatrixPosition(s.story.slot(key)));
          expect(Math.abs(q.x), key).toBeLessThan(0.95);
          expect(Math.abs(q.y), key).toBeLessThan(BAND);
        }
        for (const t of [LEAGUE_WIN.say + 0.8, LEAGUE_WIN.frame - 0.2]) {
          s.at(t);
          // せりふの札は頭の上に出る。台の上のマシンに重ならない
          if (t > LEAGUE_WIN.turn) expect(s.see(v.head).y, `sign ${t}`).toBeLessThan(s.see(s.rigs[0].root.position).y);
          expect(s.see(face(v)).y, `face ${t}`).toBeGreaterThan(-BAND);
          expect(Math.abs(s.see(face(v)).x), `face ${t}`).toBeLessThan(0.9);
        }
        v.dispose([]);
        expect(s.story.worn!.badge.visible).toBe(true);
      }
  });
});
