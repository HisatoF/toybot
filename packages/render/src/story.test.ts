import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { GAME_DATA } from '@toybot/data';
import { ARRIVE, ArriveView, place } from './arrive';
import { BADGE_KEYS, isGold, type BadgeKey } from './badge';
import { BADGE_R } from './badge-case';
import { BossInView, watched } from './boss-in';
import { Crowd } from './crowd';
import { BOSS_IN, LAP_LONG, drives, landings, lapAt, type Way } from './entrance';
import type { AfterView } from './first-win';
import { fxMotion } from './motion';
import { cupOnDesk, seats } from './room';
import type { StoryState } from './story-set';
import { BAND, FRAMES, Outside, TIN, face, guest, hidden, stage } from '../test/story-stage';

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
  it.each(['open', 'desk'])('%s: バッジは 4 つの別々のくぼみに、箱の前の面にはまる', (map) => {
    const s = stage({ enter: () => {} } as unknown as AfterView, { badges: BADGE_KEYS }, { map });
    const at = BADGE_KEYS.map((k) => new THREE.Vector3().setFromMatrixPosition(s.story.slot(k)));
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < i; k++) expect(at[i].distanceTo(at[k])).toBeGreaterThan(BADGE_R * 2);
    expect(at[0].y).toBeGreaterThan(at[2].y + BADGE_R);
    expect(at[0].x).toBeLessThan(at[1].x - BADGE_R);
    expect(s.story.group.children).toHaveLength(4);
  });
});

/** リーグごとの、最後の相手・マップ・出てき方（app の league-story.ts の表と同じ組） */
const LEAGUES: Record<string, { foe: string; map: string; way: Way; badge: BadgeKey }> = {
  広場: { foe: 'ドッカン', map: 'open', way: 'drop', badge: 'tin' },
  庭: { foe: 'アチチ', map: 'blocks', way: 'fire', badge: 'windup' },
  通路: { foe: 'ヤマナリ', map: 'corridor', way: 'wall', badge: 'rc' },
  机のはし: { foe: 'ボウソウ', map: 'desk', way: 'edge', badge: 'champ' },
  工場: { foe: 'ドッカン改', map: 'factory', way: 'belt', badge: 'tin2' },
  '2 周目の机のはし': { foe: 'ボウソウ改', map: 'desk', way: 'edge', badge: 'champ2' },
};
const EACH = Object.entries(LEAGUES);
/** マシンが障害物の中に入っていない（跳び越えるときは、上を通る） */
const clearOf = (s: ReturnType<typeof stage>, rig: { root: THREE.Object3D; body: THREE.Object3D; R: number }) =>
  rig.body.position.y > 40 ||
  s.story.blocks.every(([x, z, r]) => Math.hypot(rig.root.position.x - x, rig.root.position.z - z) > r + rig.R * 0.6);

describe('最後の相手が出てくる場面（ADR-312・313）', () => {
  it.each(EACH)(
    '%s: 居すわる所から場へ出てきて、VS の札の前には試合の始まりの所に 2 台とも収まる',
    (_, { foe: name, map, way, badge }) => {
      const E = BOSS_IN[way];
      const out = new Outside();
      for (const me of FRAMES)
        for (const aspect of [16 / 9, 1.42]) {
          const v = new BossInView();
          const s = stage(v, { ...TIN, badge, way }, { me, aspect, map, foe: name });
          const [, foe] = s.rigs;
          s.at(0.2);
          expect(foe.root.position.distanceTo(s.story.seat)).toBeLessThan(1);
          for (let t = E.glare; t < E.turn + 1.6; t += 0.05) {
            s.at(t);
            const at = `${me} ${aspect.toFixed(2)} ${t.toFixed(2)}`;
            out.check(`車体 ${at}`, s.see(foe.body.getWorldPosition(new THREE.Vector3())), 0.93, 0.78);
            // 背中のバッジも、出てくる間ずっと見えている
            // （2 周目は、仲直りの品なので付けていない）
            const top = s.story.worn?.badge.getWorldPosition(new THREE.Vector3());
            if (top) out.check(`バッジ ${at}`, s.see(top.setY(top.y + 8)));
            expect(clearOf(s, foe), `block ${t.toFixed(2)}`).toBe(true);
          }
          s.at(E.end);
          expect(foe.root.position.toArray()).toEqual([190, 0, 0]);
          for (const r of s.rigs) {
            expect(s.edge(r.body).x).toBeLessThan(1);
            expect(s.edge(r.body).y).toBeLessThan(BAND);
          }
          v.dispose([]);
        }
      expect(out.list).toEqual([]);
    },
  );

  it.each(EACH)('%s: 話している間、旗の人形の顔と、相手の付けたバッジが帯の内側に見える', (_, league) => {
    const { way, badge, map, foe } = league;
    const E = BOSS_IN[way];
    const v = new BossInView();
    const s = stage(v, { ...TIN, badge, way }, { map, foe });
    const out = new Outside();
    for (const [from, to] of [
      [E.say, E.turn - 0.25],
      [E.turn, E.end - 0.45],
    ])
      for (let t = from; t < to; t += 0.1) {
        s.at(t);
        out.check(`顔 ${t.toFixed(2)}`, s.see(face(v)));
        out.check(`頭の上 ${t.toFixed(2)}`, s.see(v.head));
        const worn = s.story.worn?.badge.getWorldPosition(new THREE.Vector3());
        expect(!!worn).toBe(!isGold(badge));
        if (worn) out.check(`バッジ ${t.toFixed(2)}`, s.see(worn));
        s.rigs.forEach((rig, i) => out.cover(`札とマシン${i} ${t.toFixed(2)}`, hidden(s, v, rig.body)));
      }
    expect(out.list).toEqual([]);
  });

  it.each(EACH)('%s: 動きを減らす設定では、同じせりふの間は絵が止まっている', (_, { way, badge, map, foe }) => {
    fxMotion.calm = true;
    const E = BOSS_IN[way];
    const v = new BossInView();
    const s = stage(v, { ...TIN, badge, way }, { map, foe });
    const shot = (t: number) => {
      s.at(t);
      return JSON.stringify([s.camera.position, s.rigs.map((r) => [r.root.position, r.body.position]), v.head]);
    };
    // 最後に動くのは、着地か、話しながら走り出すとき
    expect(shot(Math.max(E.say, E.land, ...drives(way).filter((d) => d < E.turn)))).toBe(shot(E.turn - 0.1));
    expect(shot(E.turn + 0.9)).toBe(shot(E.end));
  });

  it('場面は 8 秒より短く、せりふは 1.6 秒より長く出せる', () => {
    for (const [way, E] of Object.entries(BOSS_IN)) {
      expect(E.end, way).toBeLessThan(8);
      expect(E.turn - 0.25 - E.say, way).toBeGreaterThan(1.6);
      expect(E.end - 0.45 - E.turn, way).toBeGreaterThan(1.6);
      expect(landings(way as Way).length, way).toBeGreaterThan(0);
    }
  });

  it('机のはしを走る道は、場の内側をひとつながりに 1 周する', () => {
    let was = lapAt(0, 62);
    expect(lapAt(LAP_LONG, 62).x).toBeCloseTo(was.x);
    expect(lapAt(LAP_LONG, 62).z).toBeCloseTo(was.z);
    for (let d = 5; d <= LAP_LONG; d += 5) {
      const p = lapAt(d, 62);
      const step = Math.hypot(p.x - was.x, p.z - was.z);
      expect(step).toBeGreaterThan(4.8);
      expect(step).toBeLessThan(5.01);
      expect(Math.max(Math.abs(p.x), Math.abs(p.z))).toBeLessThan(300 - 12);
      // 向きは、進む向き
      const go = Math.atan2(p.z - was.z, p.x - was.x);
      expect(Math.cos(go - p.head)).toBeGreaterThan(0.99);
      was = p;
    }
  });

  it('カップを抱えて待つ親分が出ていくと、カップは台に戻る', () => {
    const v = new BossInView();
    const s = stage(v, { ...TIN, badge: 'champ', way: 'edge' }, { map: 'desk', foe: 'ボウソウ' });
    s.at(0.1);
    expect(s.cup.position.y).toBeGreaterThan(cupOnDesk(true).y + 15);
    s.at(BOSS_IN.edge.leap + 0.3);
    expect(s.cup.position.distanceTo(cupOnDesk(true))).toBeLessThan(0.01);
    // 2 周目は、カップはもう自分の物。相手は本の山で待つ
    const k = stage(new BossInView(), { ...TIN, badge: 'champ2', way: 'edge' }, { map: 'desk', foe: 'ボウソウ改' });
    k.at(0.1);
    expect(k.cup.position.distanceTo(cupOnDesk(true))).toBeLessThan(0.01);
  });
});

describe('リーグに着いた場面（ADR-312・313）', () => {
  const E = ARRIVE;
  const state: StoryState = { badges: [], badge: 'tin', crowd: 0.12, boss: guest('ドッカン') };
  it.each(EACH)('%s: 場へ出てきて、居すわるまで画面から外れず、終わりに 2 台が向かい合う', (_, league) => {
    const { way, badge, map, foe } = league;
    const out = new Outside();
    for (const me of FRAMES)
      for (const aspect of [16 / 9, 1.42]) {
        const v = new ArriveView();
        const s = stage(v, { ...state, badge, way, boss: guest(foe) }, { me, aspect, map, foe: 'ネライ' });
        const boss = s.story.boss!.rig;
        s.at(0.05);
        expect(s.rigs[1].root.visible).toBe(false);
        for (let t = E.land; t < E.end; t += 0.05) {
          s.at(t);
          const q = s.see(boss.body.getWorldPosition(new THREE.Vector3()));
          out.check(`車体 ${me} ${aspect.toFixed(2)} ${t.toFixed(2)}`, q, 0.9);
          expect(clearOf(s, boss), `block ${t.toFixed(2)}`).toBe(true);
        }
        expect(boss.root.position.distanceTo(s.story.seat)).toBeLessThan(1);
        s.at(E.end);
        for (const [i, r] of s.rigs.entries()) {
          expect(r.root.position.x).toBeCloseTo(i ? 190 : -190);
          expect(s.edge(r.body).x).toBeLessThan(1);
          expect(s.edge(r.body).y).toBeLessThan(BAND);
        }
        for (const [from, to] of [
          [E.say, E.up - 0.1],
          [E.turn, E.end - 0.45],
        ])
          for (let t = from; t < to; t += 0.1) {
            s.at(t);
            for (const p of [face(v), v.head]) out.check(`人形 ${me} ${aspect.toFixed(2)} ${t.toFixed(2)}`, s.see(p));
            if (aspect < 1.5) continue;
            out.cover(`札と自分 ${me} ${t.toFixed(2)}`, hidden(s, v, s.rigs[0].body));
            out.cover(`札と相手 ${me} ${t.toFixed(2)}`, hidden(s, v, boss.body));
          }
        v.dispose([]);
      }
    expect(out.list).toEqual([]);
  });

  it('人形は障害物の外に立ち、逃げる道も障害物にぶつからない', () => {
    for (const map of ['blocks', 'corridor', 'desk', 'factory']) {
      const blocks = GAME_DATA.stages[map].obs.map(([x, y, r]) => [x - 300, y - 300, r] as const);
      for (let x = -130; x <= 130; x += 26)
        for (let z = -80; z <= 96; z += 22) {
          const d = place(x, z, blocks);
          for (let run = 0; run < 440; run += 6)
            for (const [bx, bz, r] of blocks) {
              const far = Math.hypot(d.x + Math.sin(d.away) * run - bx, d.z + Math.cos(d.away) * run - bz);
              expect(far, `${map} ${x},${z} ${run}`).toBeGreaterThan(r + 5);
            }
        }
    }
  });

  it('2 周目は、観客も場の人形も逃げない', () => {
    const v = new ArriveView();
    const s = stage(
      v,
      { ...state, badge: 'tin2', way: 'belt', crowd: 1, boss: guest('ドッカン改') },
      { map: 'factory' },
    );
    const dolls = () => {
      const layer = (v.group.children[0] as THREE.Group).children[0] as THREE.InstancedMesh;
      const m = new THREE.Matrix4();
      let n = 0;
      for (let i = 0; i < layer.count; i++) {
        layer.getMatrixAt(i, m);
        n += Number(m.elements[5] > 0);
      }
      return n;
    };
    s.at(E.up);
    expect(s.crowd.fled).toBeNull();
    expect(dolls()).toBe(7);
    // 着地した相手の下に、人形がいない
    const { root, R } = s.story.boss!.rig;
    const layer = (v.group.children[0] as THREE.Group).children[0] as THREE.InstancedMesh;
    const m = new THREE.Matrix4(),
      at = new THREE.Vector3();
    for (let i = 0; i < layer.count; i++) {
      layer.getMatrixAt(i, m);
      if (m.elements[5] > 0)
        expect(Math.hypot(at.setFromMatrixPosition(m).x - root.position.x, at.z - root.position.z)).toBeGreaterThan(
          R + 20,
        );
    }
    s.at(E.end);
    expect(dolls()).toBe(1);
  });

  it('途中の試合の VS では、本の山の相手と 2 台が、同じ絵に入る', () => {
    const out = new Outside();
    for (const [, { way, badge, map, foe }] of EACH)
      for (const aspect of [16 / 9, 1.42]) {
        const s = stage(new ArriveView(), { ...state, badge, way, boss: guest(foe) }, { aspect, me: 'L', map });
        s.at(E.end);
        watched(s.camera, way).updateMatrixWorld();
        [s.story.boss!.rig, ...s.rigs].forEach((r, i) => {
          const e = s.edge(r.body);
          out.check(`${way}${i} ${badge} ${aspect.toFixed(2)}`, new THREE.Vector3(e.x, e.y, 0), 1);
        });
      }
    expect(out.list).toEqual([]);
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
