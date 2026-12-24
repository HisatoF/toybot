import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { GameData } from '@toybot/types';
import { sim } from '../src';
import { closeMul, faceMul, facingOK, partArc, turnFace } from '../src/facing';
import type { Machine } from '../src/state';
import type { World } from '../src/world';

/**
 * 向きと背後（ADR-169）。
 * hisato:「向きによるダメージ変動は良いね。三すくみで倍率考慮などはいらない」
 */
const F = GAME_DATA.rules.facing!;
const ctx = { facing: F, dt: 1 / 30 } as unknown as World;
const mach = (turn: number, face = 0): Machine =>
  ({ x: 300, y: 300, face, s: { r: 17, f: { turn } } }) as unknown as Machine;

describe('向きと背後', () => {
  it('当たった向きで傷が変わる: 正面 1 倍・横 side 倍・背後 back 倍', () => {
    const m = mach(150);
    expect(faceMul(ctx, m, 400, 300)).toEqual([1, 0]);
    expect(faceMul(ctx, m, 300, 400)).toEqual([F.side, 1]);
    expect(faceMul(ctx, m, 200, 300)).toEqual([F.back, 2]);
    // 真下からの傷（地雷など）は正面と同じ
    expect(faceMul(ctx, m, 301, 300)).toEqual([1, 0]);
  });

  it('砲は大きさごとの旋回の速さでしか向き直れない（L は S より遅い）', () => {
    const fr = GAME_DATA.frames;
    expect(fr.S.turn!).toBeGreaterThan(fr.M.turn!);
    expect(fr.M.turn!).toBeGreaterThan(fr.L.turn!);
    const m = mach(fr.L.turn!);
    turnFace(ctx, m, 200, 300); // 真後ろを狙う
    expect(m.face!).toBeCloseTo((fr.L.turn! * Math.PI) / 180 / 30, 6);
    expect(facingOK(ctx, m, 200, 300)).toBe(false);
    expect(facingOK(ctx, m, 400, 310)).toBe(true);
  });

  it('発射角はパーツごとに上書きでき、未指定は既定、近接主武器の未指定は2倍（ADR-211）', () => {
    const m = mach(150); // face = 0（東向き）
    const at = (deg: number): [number, number] => [
      300 + Math.cos((deg * Math.PI) / 180) * 100,
      300 + Math.sin((deg * Math.PI) / 180) * 100,
    ];
    // 未指定は rules.facing.arc（30度）
    expect(partArc(ctx, {})).toBe(F.arc);
    expect(facingOK(ctx, m, ...at(F.arc - 1), partArc(ctx, {}))).toBe(true);
    expect(facingOK(ctx, m, ...at(F.arc + 1), partArc(ctx, {}))).toBe(false);
    // パーツの arc が優先される（狭い＝正面火力型、広い＝全周対応型）
    expect(partArc(ctx, { arc: 10 })).toBe(10);
    expect(facingOK(ctx, m, ...at(20), partArc(ctx, { arc: 10 }))).toBe(false);
    expect(facingOK(ctx, m, ...at(80), partArc(ctx, { arc: 90 }))).toBe(true);
    // 近接主武器の未指定は2倍（回り込みながら振れる）。明示すればそれが優先
    expect(partArc(ctx, { melee: true })).toBe(F.arc * 2);
    expect(facingOK(ctx, m, ...at(F.arc * 2 - 1), partArc(ctx, { melee: true }))).toBe(true);
    expect(partArc(ctx, { melee: true, arc: 15 })).toBe(15);
  });

  it('旋回は大きさだけで決まり、重量では変わらない（ADR-211で明記）', () => {
    const fr = GAME_DATA.frames;
    // 同じ大きさなら、積載が違っても1フレームの旋回量は同じ（turnFace は frame.turn だけを見る）
    const light = mach(fr.M.turn!);
    const heavy = mach(fr.M.turn!);
    (heavy.s as { w?: number }).w = 999;
    turnFace(ctx, light, 200, 300);
    turnFace(ctx, heavy, 200, 300);
    expect(heavy.face).toBe(light.face);
    // 大きさの順序は S > M > L のまま
    expect(fr.S.turn!).toBeGreaterThan(fr.M.turn!);
    expect(fr.M.turn!).toBeGreaterThan(fr.L.turn!);
  });

  it('回り込まれると砲が置いていかれる（発射角が効く速さ、ADR-213）', () => {
    const fr = GAME_DATA.frames;
    // S が自分の速さで 100 の距離を回ると、方角は毎秒 spd/100 ラジアン動く。M・L の砲はそれより遅い
    const orbit = ((fr.S.spd / 100) * 180) / Math.PI;
    expect(fr.M.turn!).toBeLessThan(orbit);
    expect(fr.L.turn!).toBeLessThan(orbit);
    // 車体の回る速さは砲より速いまま（進む向きへ回る動きは鈍らせない）
    expect(GAME_DATA.rules.drive!.turn).toBeGreaterThan(1);
  });

  it('近距離の報酬: 近くで入った主武器・締めの一発だけ傷が増える（ADR-211）', () => {
    const src = mach(150);
    const near = { x: 300 + (F.closeRange! - 1), y: 300 } as unknown as Machine;
    const far = { x: 300 + F.closeRange! + 1, y: 300 } as unknown as Machine;
    expect(closeMul(ctx, src, near, 'main')).toBe(F.closeMul);
    expect(closeMul(ctx, src, near, 'finish')).toBe(F.closeMul);
    expect(closeMul(ctx, src, far, 'main')).toBe(1);
    // サブ・装置・範囲の傷には付かない（近づく報酬は主武器と締めに寄せる）
    expect(closeMul(ctx, src, near, 'missile')).toBe(1);
    expect(closeMul(ctx, src, near, 'turret')).toBe(1);
    expect(closeMul(ctx, src, near, 'bomb')).toBe(1);
  });

  it('近接主武器のDPSは射撃主武器より高い（ADR-211追補。詰める代償への報酬）', () => {
    const dps = (k: string) => {
      const p = GAME_DATA.parts.main[k];
      return p.dmg! / p.cd!;
    };
    // ダメージ側で上げた値。再使用待ちは変えていない
    expect(dps('upper')).toBeCloseTo(18.75);
    expect(dps('hammer')).toBeCloseTo(40);
    expect(dps('drill')).toBeCloseTo(130 / 3); // ダメージ 15→13（ADR-302）
    expect(dps('pile')).toBeCloseTo(70 / 3); // 威力 100→70（ADR-234）
    // 射撃の代表（全弾命中・溜め込みでもこの程度）より、近接は張り付いた分だけ高い
    expect(dps('upper')).toBeGreaterThan(30 / (1.4 + 0.3)); // ロングライフル
    expect(dps('hammer')).toBeGreaterThan((6.5 * 3) / (0.9 + 0.16)); // ポップブラスター
  });

  it('向きの規則がなければ、記録に向きは入らず、横・背後の当たりも出ない', () => {
    const off: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete off.rules.facing;
    // 車体の向き（ADR-205）は砲の向きの次に入るので、ここでは外して数える
    delete off.rules.drive;
    const a = NPCS[0],
      b = NPCS[1];
    const r0 = sim(off, a, b, 'open', 3, true);
    expect((r0.F[0].a as unknown[]).length).toBe(19);
    expect((r0.E as { fc?: number }[]).some((e) => e.fc)).toBe(false);
    const on: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete on.rules.drive;
    const r1 = sim(on, a, b, 'open', 3, true);
    expect((r1.F[0].a as unknown[]).length).toBe(20);
    // 砲の向きがなく車体の向きだけがある記録は、砲の向きの所を null で埋める（場所をずらさない）
    const head: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete head.rules.facing;
    const r2 = sim(head, a, b, 'open', 3, true);
    expect((r2.F[0].a as unknown[]).length).toBe(21);
    expect(r2.F[0].a[19]).toBeNull();
    expect(typeof r2.F[0].a[20]).toBe('number');
  });

  it('総当たりの一部で、横・背後からの当たりが起きる', () => {
    let side = 0;
    for (let j = 1; j < 12; j++) {
      const r = sim(GAME_DATA, NPCS[0], NPCS[j], 'open', j, true);
      side += (r.E as { fc?: number }[]).filter((e) => e.fc).length;
    }
    expect(side).toBeGreaterThan(0);
  });
});
