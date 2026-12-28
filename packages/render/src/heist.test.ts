import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { ARRIVE, ArriveView } from './arrive';
import { BADGE_KEYS } from './badge';
import { BOSS_IN } from './entrance';
import { BossInView } from './boss-in';
import { HEIST, TAKEN } from './heist';
import { fxMotion } from './motion';
import { OpeningView } from './opening';
import { cupOnDesk } from './room';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { BattleView } from './view';
import { FRAMES, Outside, face, guest, hidden, stage } from '../test/story-stage';

vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  paint: () => new THREE.Texture(),
  shadeTex: () => new THREE.Texture(),
  glowTex: () => new THREE.Texture(),
  ringTex: () => new THREE.Texture(),
  standTex: () => new THREE.Texture(),
  sootTex: () => new THREE.Texture(),
}));
afterEach(() => (fxMotion.calm = false));

const E = ARRIVE;
const world = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());

describe('いたずら団が、バッジを持っていく（ADR-314）', () => {
  const open = () => {
    const v = new ArriveView();
    const s = stage(v, { badges: [], badge: 'tin', way: 'drop', crowd: 0.12, boss: guest('ドッカン'), heist: true });
    const fly = v.group.children.at(-1)!;
    const up = () => fly.children.filter((c) => c.visible).length;
    const slots = BADGE_KEYS.map((k) => new THREE.Vector3().setFromMatrixPosition(s.story.slot(k)));
    return { v, s, fly, up, slots, worn: s.story.worn!.badge };
  };

  it('相手が着地するまでは 4 つともケースにあり、着地の後に 1 つずつ跳び出して、1 つが相手の背中に付く', () => {
    const { s, fly, up, slots, worn } = open();
    for (const t of [0.05, E.land - 0.05, E.land + HEIST.from - 0.05]) {
      s.at(t);
      expect(up()).toBe(4);
      expect(worn.visible).toBe(false);
      fly.children.forEach((b, i) => expect(b.position.distanceTo(slots[i])).toBeLessThan(6));
    }
    // 2 つ目が跳び出したとき、3 つ目はまだくぼみにある
    s.at(E.land + HEIST.from + HEIST.gap * 1.9);
    const far = fly.children.map((b, i) => b.position.distanceTo(slots[i]) > 6);
    expect(far).toEqual([true, true, false, false]);
    s.at(E.land + TAKEN - 0.02);
    expect(fly.children[0].position.distanceTo(world(worn))).toBeLessThan(6);
    s.at(E.land + TAKEN + 0.02);
    expect(worn.visible).toBe(true);
    s.at(E.land + TAKEN + HEIST.gap * 3 + 0.02);
    expect(up()).toBe(0);
    // 全部なくなってから、相手が本の山へ帰る
    expect(E.land + TAKEN + HEIST.gap * 3).toBeLessThan(E.up);
  });

  it('ほかの 3 つは、消えるときには画面の外にいる', () => {
    const { s, fly } = open();
    BADGE_KEYS.slice(1).forEach((_, k) => {
      s.at(E.land + HEIST.from + (k + 1) * HEIST.gap + HEIST.long - 0.03);
      const q = s.see(fly.children[k + 1].position);
      expect(Math.max(Math.abs(q.x), Math.abs(q.y)), BADGE_KEYS[k + 1]).toBeGreaterThan(0.86);
    });
  });

  it('動きを減らす設定では、着地で切り替わるだけ。飛ばしても、相手はバッジを付けている', () => {
    const { v, s, fly, up, slots, worn } = open();
    fxMotion.calm = true;
    s.at(E.land - 0.05);
    expect(up()).toBe(4);
    fly.children.forEach((b, i) => expect(b.position.distanceTo(slots[i])).toBeLessThan(0.01));
    s.at(E.land + 0.02);
    expect(up()).toBe(0);
    expect(worn.visible).toBe(true);
    fxMotion.calm = false;
    s.at(E.land);
    expect(worn.visible).toBe(false);
    v.dispose([]);
    expect(worn.visible).toBe(true);
  });
});

describe('始まりの机（ADR-314）', () => {
  it('いたずら団が来る前なので、ケースにはバッジが 4 つともある', () => {
    // 床や木目の絵は、描くまねだけをする
    const pen: object = new Proxy(() => pen, {
      get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pen),
      set: () => true,
    });
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });
    const view = { scene: new THREE.Scene(), receive: () => {} } as unknown as BattleView;
    const foe = guest('バラバラ');
    const v = new OpeningView(view, DEFAULT_BUILD, foe.build, [18, foe.r], GAME_DATA.stages.open, 'open');
    const { story } = v as unknown as { story: { group: THREE.Group; slot: (k: string) => THREE.Matrix4 } };
    expect(story.group.parent).toBeInstanceOf(THREE.Scene);
    expect(story.group.children).toHaveLength(4);
    BADGE_KEYS.forEach((k, i) => {
      const at = new THREE.Vector3().setFromMatrixPosition(story.slot(k));
      expect(story.group.children[i].position.distanceTo(at)).toBeLessThan(0.01);
    });
    v.dispose();
    vi.unstubAllGlobals();
  });
});

describe('カップを抱えて待つ親分（ADR-314）', () => {
  const champ = { badges: [], badge: 'champ', way: 'edge', crowd: 0.12, boss: guest('ボウソウ') } as const;
  it('台から下りず、カップはずっと頭の上にある', () => {
    const v = new ArriveView();
    const s = stage(v, champ, { map: 'desk', foe: 'ネライ' });
    const { root } = s.story.boss!.rig;
    const lift: number[] = [],
      hop: number[] = [];
    for (let t = 0.05; t < E.end; t += 0.05) {
      s.at(t);
      expect(root.position.distanceTo(s.story.seat)).toBeLessThan(1);
      hop.push(world(s.story.boss!.rig.body).y);
      lift.push(s.cup.position.y - world(s.story.boss!.rig.body).y);
      expect(s.cup.position.y).toBeGreaterThan(cupOnDesk(true).y + 15);
    }
    // カップのゆっくりしたゆれより、親分の跳ねるほうがずっと大きい
    const span = (q: number[]) => Math.max(...q) - Math.min(...q);
    expect(span(lift)).toBeLessThan(4);
    expect(span(hop)).toBeGreaterThan(span(lift) * 3);
  });

  it('親分が話に出ている間、親分とカップは大きく見え、せりふの札に隠れない', () => {
    const out = new Outside();
    for (const me of FRAMES) {
      const v = new ArriveView();
      const s = stage(v, champ, { me, map: 'desk', foe: 'ネライ' });
      const { body } = s.story.boss!.rig;
      const size: number[] = [];
      for (let t = E.say; t < E.up; t += 0.1) {
        s.at(t);
        out.check(`カップ ${t.toFixed(2)}`, s.see(world(s.cup)));
        out.check(`顔 ${t.toFixed(2)}`, s.see(face(v)));
        out.cover(`札とカップ ${t.toFixed(2)}`, hidden(s, v, s.cup));
        const r = s.rect(body);
        size.push(r.x1 - r.x0);
      }
      // 画面の横幅（-1〜1）の 6% より大きい
      expect(size.at(-1)).toBeGreaterThan(0.12);
      expect(size.at(-1)).toBeGreaterThan(size[0]);
    }
    expect(out.list).toEqual([]);
  });

  it('2 周目の相手は、背中にバッジを付けずに出てくる（勝つと、仲直りにくれる）', () => {
    const v = new BossInView();
    const s = stage(v, { badges: [], badge: 'champ2', way: 'edge', crowd: 1 }, { map: 'desk', foe: 'ボウソウ改' });
    s.at(BOSS_IN.edge.land);
    expect(s.story.worn).toBeUndefined();
  });
});
