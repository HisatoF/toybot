import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import { readMachines } from '@toybot/record';
import { MAIN_LOOKS, armTrack, buildVehicle, meleeMove } from '@toybot/render';
import type { BattleEvent, Build, FrameRecord } from '@toybot/types';

/**
 * 近接の主武器（ぶんぶんハンマー・くいうちバンカー・うちあげアーム）は、当たった瞬間に、物としての武器の先が相手の体に届いている（ADR-243）。
 * エンジンの届く長さ（射程 × 大きさの倍率）は、ふだんの見た目の武器より長い。振る瞬間に腕・柄・杭が伸びて届く（render の melee-pose.ts）。
 * 実際に試合を計算し、当たりのフレームごとに、組み立てた車体の部品（頭・杭・爪）がどこまで出ているかを測って確かめる。
 * 打ち上げられて宙にいる間の当たりも同じ（車体ごと前へ傾けて、上から届かせる）。
 * 形の寸法や動きを直して届かなくなったら（または、届く長さより先へ突き抜けたら）、ここで止まる。
 */

type Hit = { key: string; gap: number; over: number; high: number; floor: number; air: boolean };
type Ev = BattleEvent & { hit?: boolean; fire?: boolean; boom?: boolean; kind?: string };
const PLAIN = { c1: '#3C7BD9', c2: '#F1EDE2', pat: 'none', em: 'none' };

/**
 * a（近接）対 b を 1 試合計算し、a の当たりごとに、武器の先（頭・杭・爪のいちばん前）が場のどこにあるかを部品の頂点から求めて、
 * 「武器（付け根から先まで）と相手の体（円）の間の空き」（触れていれば 0 以下）・「先がエンジンの届く長さより出ている長さ」・
 * 「武器のいちばん低い所が、相手の屋根（車体の上の面 + 砲塔）より上にある高さ」（触れていれば 0 以下）・「その床からの高さ」を返す（÷ a の半径）。
 * air = 振った側が宙にいた
 */
export function meleeHits(a: Build, b: Build, stage = 'open', seed = 1): Hit[] {
  const r = sim(GAME_DATA, a, b, stage, seed, true) as unknown as { F: FrameRecord[]; E: Ev[] },
    builds = [a, b],
    // 模様とエンブレムは絵（canvas）が要るので、無地で組み立てる（形と寸法は同じ）
    rigs = builds.map((x) => buildVehicle({ ...x, paint: PLAIN }, GAME_DATA.frames[x.frame].r, '#4FD1C5')),
    all = r.F.map(readMachines),
    snapAt = builds.map((_, k) => all.map((s) => s[k])),
    evAt: Ev[][] = r.F.map(() => []),
    T = armTrack(a.main, a.frame, 0, snapAt, r.E, rigs, r.F),
    rig = rigs[0],
    R = rig.R,
    part = rig.arm.stake ?? rig.arm.slide2,
    reach = (GAME_DATA.parts.main[a.main].range! * GAME_DATA.sizeScale[a.frame].size) / R,
    o = new THREE.Vector3(),
    d = new THREE.Vector3(),
    v = new THREE.Vector3(),
    out: Hit[] = [];
  if (!T || !part) throw new Error(`${a.main} は動きのある近接ではない`);
  for (const e of r.E) evAt[e.f]?.push(e);
  for (const e of r.E) {
    if (e.from !== 0 || e.kind !== 'main' || e.fire || e.boom || !e.hit) continue;
    const me = snapAt[0][e.f],
      foe = snapAt[1][e.f],
      face = me.face ?? Math.atan2(foe.y - me.y, foe.x - me.x);
    // 描画（view.ts）と同じ手順で、当たったフレームの姿にする。車体は原点に置き、砲の向きへ向け、宙にいれば浮かせる
    rig.body.rotation.set(0, -face, 0);
    rig.body.position.y = (me.height * 3 + (rig.hover ? 0.1 : 0)) * R;
    rig.barrel.position.x = -meleeMove(T, rigs, snapAt, evAt, 0, 1, e.f, 0) * R * 0.3;
    rig.root.updateMatrixWorld(true);
    if (a.main === 'hammer') {
      const head = rig.arm.hammerHead!;
      const strike = T.strikes.find((s) => s.f === e.f)!;
      // 柄や車体の傾きにかかわらず、打面は下を向き、その底が衝撃の高さに一致する。
      const normal = new THREE.Vector3(0, -1, 0).transformDirection(head.matrixWorld);
      expect(normal.y).toBeCloseTo(-1, 5);
      const bounds = new THREE.Box3().setFromObject(head, true);
      expect(bounds.min.y / R).toBeCloseTo(strike.h, 4);
    }
    // 武器の向き（砲身の +x を床に落とした向き）へ、いちばん前に出ている頂点までの長さ。先は、砲身の線の上のその長さの点
    rig.barrel.getWorldPosition(o).setY(0);
    d.set(1, 0, 0).transformDirection(rig.barrel.matrixWorld).setY(0).normalize();
    let far = -Infinity,
      low = Infinity;
    part.traverse((m) => {
      const pos = (m as THREE.Mesh).geometry?.attributes.position;
      for (let k = 0; pos && k < pos.count; k++) {
        v.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld);
        low = Math.min(low, v.y);
        far = Math.max(far, v.sub(o).setY(0).dot(d));
      }
    });
    v.copy(o).addScaledVector(d, far);
    // 原点からの位置（x, z）を、場の座標にする
    const at = (p: THREE.Vector3) => [me.x + p.x, me.y + p.z],
      foeRig = rigs[1],
      roof = foeRig.turret.position.y + (foeRig.hover ? 0.1 : 0) * foeRig.R + 0.4 * foeRig.R,
      [ox, oy] = at(o),
      [tx, ty] = at(v),
      // 武器（付け根から先までの線）が、相手の体（円）にいちばん近づく所
      t = Math.min(
        1,
        Math.max(0, ((foe.x - ox) * (tx - ox) + (foe.y - oy) * (ty - oy)) / ((tx - ox) ** 2 + (ty - oy) ** 2)),
      ),
      near = Math.hypot(foe.x - ox - (tx - ox) * t, foe.y - oy - (ty - oy) * t);
    out.push({
      key: `${a.name}(${a.frame}) 対 ${b.name}(${b.frame}) f=${e.f}`,
      gap: (near - rigs[1].R) / R,
      over: Math.hypot(tx - me.x, ty - me.y) / R - reach,
      high: (low - roof) / R,
      floor: low / R,
      air: me.height > 0.02,
    });
  }
  return out;
}

describe('近接の武器の先', () => {
  const base: Record<string, string> = { hammer: 'モクモク', pile: 'クイウチ', upper: 'ウチアゲ' },
    sizes = ['S', 'M', 'L'] as const,
    // 相手は、大きさごとに 1 台（近接でない NPC）
    foes = sizes.map((f) => NPCS.find((n) => n.frame === f && !MAIN_LOOKS[n.main]?.strike)!);
  for (const [main, name] of Object.entries(base))
    it(`${main}: 当たった瞬間に、先が相手の体に届いている（大きさ S・M・L どうし）`, () => {
      const npc = NPCS.find((n) => n.name === name)!,
        hits = sizes.flatMap((frame) => foes.flatMap((foe) => meleeHits({ ...npc, frame }, foe)));
      expect(npc.main).toBe(main);
      expect(hits.length).toBeGreaterThan(20);
      // どの当たりでも、武器は相手の体に触れている（半径の 0.02 倍までの誤差は見ない）
      const short = hits.filter((h) => h.gap > 0.02);
      expect(short.slice(0, 3)).toEqual([]);
      // 届く長さ（エンジンの当たり = 射程 × 大きさの倍率）より先へは出ない（頭の角・砲塔のずれのぶんは見ない）
      const long = hits.filter((h) => h.over > 0.1);
      expect(long.slice(0, 3)).toEqual([]);
      // 高さも合っている: 武器のいちばん低い所は、相手の屋根より下で、床より上（宙から振った当たりも）
      const off = hits.filter((h) => h.high > 0.02 || h.floor < -0.15);
      expect(off.slice(0, 3)).toEqual([]);
    });
});
