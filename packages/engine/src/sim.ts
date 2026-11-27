/**
 * 対戦計算の入口（試作 proto/v013.html の sim を移植し、フェーズごとのファイルに分けたもの）。
 * 画面も Node も知らない。乱数はシード付きの rngF だけを使い、同じ入力なら同じ結果を返す
 * （test/golden.test.ts が試作の結果と記録まで照合する）。
 */
import type { ActionKey, BattleEvent, Build, FrameRecord, GameData, Role, StageKey, Winner } from '@toybot/types';
import { updateDevices } from './devices';
import { recordFrame } from './frame-record';
import { moveMachines } from './motion';
import { quirkList, specialOf, tickSpecials } from './quirks';
import { rngF } from './rng';
import { updateShots } from './shots';
import { stats } from './stats';
import type { BattleResult, Machine } from './state';
import { thinkAndSteer } from './think';
import { fireWeapons } from './weapons';
import type { World } from './world';

export function sim(data: GameData, A: Build, Bb: Build, stageKey: StageKey, seed: number, rec: boolean): BattleResult {
  const stage = data.stages[stageKey];
  if (!stage) throw new Error(`unknown stage: ${stageKey}`);
  const r = rngF(seed),
    obs = stage.obs;
  const mk = (b: Build, i: number): Machine => {
    const s = stats(data, b),
      q = quirkList(data, b);
    const m = {
      i,
      b,
      s,
      hp: s.hp,
      x: i ? 490 : 110,
      y: 300 + (r() - 0.5) * 200,
      cd: 0.2 + r() * 0.4,
      scd: 0.5 + r(),
      act: { mv: 'hold', at: null, df: null } as Record<Role, ActionKey | null>,
      rule: { mv: -1, at: -1, df: -1 },
      dir: r() < 0.5 ? 1 : -1,
      dirT: 1.5 + r(),
      fired: { mv: b.chips.mv.map(() => 0), at: b.chips.at.map(() => 0), df: b.chips.df.map(() => 0) },
      tally: {} as Record<string, number>,
      uses: 0,
      dealt: 0,
      taken: 0,
      blocked: 0,
      shots: 0,
      hits: 0,
      guard: false,
      vx: 0,
      vy: 0,
      kbx: 0,
      kby: 0,
      turnCd: 0,
      dodgeT: 0,
      dodgeCd: 0,
      lungeT: 0,
      lungeCd: 0,
      placeCd: 0,
      dx: 0,
      dy: 0,
      windT: 0,
      windAct: null as string | null,
      focusT: 0,
      focusCd: 0,
      focusRec: 0,
      evDodge: -9,
      evAtk: -9,
      guardT: 0,
      guardCd: 0,
      evGuard: -9,
      evPulled: -9,
      pullT: 0,
      chainN: 0,
      lastHit: -9,
      airMax: 1,
      launched: false,
      pullV: 0,
      pullBy: 0,
      slowT: 0,
      reads: 0,
      aimShot: false,
      airT: 0,
      jumpCd: 0,
    } as Machine;
    // 追加オプションの癖（ADR-120）。ないときは何も足さない（記録・結果が今までと同じ）
    if (q.length) m.q = q;
    // 特殊チップ（1枚だけ付ける切り札）。効き目は q の中、ここはきっかけと合図の世話に使う
    const sp = specialOf(data, b);
    if (sp && b.special !== undefined) m.sp = { key: b.special, q: sp };
    // サブ武器の使いどころを作戦で決める構成（行動 sub のチップがある）は、自動では撃たない
    if (b.chips.at.some((c) => c.do === 'sub')) m.subHold = true;
    return m;
  };
  const M = [mk(A, 0), mk(Bb, 1)],
    dt = 1 / 30,
    maxT = 60,
    F: FrameRecord[] = [],
    E: BattleEvent[] = [];
  const ctx: World = {
    M,
    r,
    obs,
    belts: stage.belts ?? [],
    dt,
    t: 0,
    fi: 0,
    rec,
    F,
    E,
    acts: data.actions,
    justWindow: data.rules.justWindow,
    guardMax: data.rules.guardMax,
    motion: data.rules.motion,
    lead: data.rules.lead ?? 0,
    slowNoDodge: !!data.rules.slowNoDodge,
    leap: data.rules.leap ?? null,
    lob: data.rules.lob ?? null,
    crit: data.rules.crit ?? null,
    armorMin: data.rules.armorMin ?? 0,
    subCharge: data.rules.subCharge ?? null,
    key: data.rules.key ?? null,
    // 鍵の落ちる場所: 場の真ん中。真ん中に障害物があるステージは、少し上（どちらの開始位置からも同じ距離）
    item: {
      x: 300,
      y: obs.some(([x, y, r]) => Math.hypot(x - 300, y - 300) < r + 40) ? 150 : 300,
      on: false,
      done: false,
    },
    fall: stage.fall ?? 0,
    ringOut: data.rules.ringOut ?? null,
    rails: {
      left: !!stage.rails?.includes('left'),
      right: !!stage.rails?.includes('right'),
      top: !!stage.rails?.includes('top'),
      bottom: !!stage.rails?.includes('bottom'),
    },
    dodgeThrough: {
      net: !!data.rules.dodgeThrough?.includes('net'),
      hack: !!data.rules.dodgeThrough?.includes('hack'),
      splash: !!data.rules.dodgeThrough?.includes('splash'),
    },
    defaultAction: data.rules.defaultAction,
    mines: [],
    turrets: [],
    bombs: [],
    shots: [],
    extra: [],
    magnets: [],
    chaffs: [],
    decoys: [],
  };
  // 1フレームごとに、判断 → 移動 → 武器 → 弾 → 設置物 → 記録 の順に進める
  while (ctx.t < maxT) {
    // 後半の出来事: 決まった時刻に、ぜんまいの鍵が落ちてくる（1 試合に 1 回）
    if (ctx.key && !ctx.item.done && !ctx.item.on && ctx.t >= ctx.key.at) {
      ctx.item.on = true;
      if (rec) E.push({ f: ctx.fi, from: -1, key: 'drop', tx: ctx.item.x, ty: ctx.item.y });
    }
    thinkAndSteer(ctx);
    moveMachines(ctx);
    fireWeapons(ctx);
    updateShots(ctx);
    updateDevices(ctx);
    tickSpecials(ctx);
    recordFrame(ctx);
    ctx.fi++;
    ctx.t += dt;
    if (M[0].hp <= 0 || M[1].hp <= 0) break;
  }
  const p0 = Math.max(0, M[0].hp) / M[0].s.hp,
    p1 = Math.max(0, M[1].hp) / M[1].s.hp;
  let win: Winner;
  if (M[0].hp <= 0 && M[1].hp <= 0) win = -1;
  else if (M[1].hp <= 0) win = 0;
  else if (M[0].hp <= 0) win = 1;
  else win = Math.abs(p0 - p1) < 0.005 ? -1 : p0 > p1 ? 0 : 1;
  return { win, t: Math.min(ctx.t, maxT), M, F, E, ko: M[0].hp <= 0 || M[1].hp <= 0, stage: stageKey };
}
