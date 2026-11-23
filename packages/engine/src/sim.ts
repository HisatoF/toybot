/**
 * 対戦計算（試作 proto/v013.html の sim を移植したもの）。
 * 画面も Node も知らない。乱数はシード付きの rngF だけを使い、同じ入力なら同じ結果を返す。
 * 移植の第一段では試作と1ビットも違わない結果を優先し、中身の書き換えは最小限にしている
 * （test/golden.test.ts が試作の結果と照合する）。型付けの強化と分割は次の段で行う。
 */
import type {
  ActionKey,
  BattleEvent,
  Build,
  ConditionKey,
  FrameRecord,
  GameData,
  Obstacle,
  Role,
  StageKey,
  Winner,
} from '@toybot/types';
import { clamp, segBlocked } from './geometry';
import { rngF } from './rng';
import { stats } from './stats';
import type { ResolvedPart } from './stats';
import type { BattleResult, Machine, WorldObject } from './state';

export function sim(data: GameData, A: Build, Bb: Build, stageKey: StageKey, seed: number, rec: boolean): BattleResult {
  const { stages: STAGES, actions: ACTS } = data;
  const { justWindow: JUST, guardMax: GUARD_MAX, defaultAction: DEFAULT_ACT } = data.rules;
  const stage = STAGES[stageKey];
  if (!stage) throw new Error(`unknown stage: ${stageKey}`);
  const r = rngF(seed),
    obs = stage.obs;
  const mk = (b: Build, i: number): Machine => {
    const s = stats(data, b);
    return {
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
  };
  const M = [mk(A, 0), mk(Bb, 1)],
    dt = 1 / 30,
    maxT = 60,
    F: FrameRecord[] = [],
    E: BattleEvent[] = [];
  let t = 0,
    fi = 0;
  let mines: WorldObject[] = [],
    turrets: WorldObject[] = [],
    bombs: WorldObject[] = [],
    shots: WorldObject[] = [],
    extra: WorldObject[] = [],
    magnets: WorldObject[] = [],
    chaffs: WorldObject[] = [];
  // バンク撃ち：障害物で見えない相手へ、壁で1回跳ね返る道筋を探す
  function bankAim(me: Machine, en: Machine, maxLen: number): [number, number] | null {
    let best: [number, number] | null = null,
      bl = 1e9;
    const mirrors: [number, number, number | null, number | null][] = [
      [-en.x, en.y, 0, null],
      [1200 - en.x, en.y, 600, null],
      [en.x, -en.y, null, 0],
      [en.x, 1200 - en.y, null, 600],
    ];
    for (const [mx, my, wx, wy] of mirrors) {
      let px: number, py: number;
      if (wx != null) {
        const k = (wx - me.x) / (mx - me.x || 1e-6);
        if (k <= 0 || k >= 1) continue;
        px = wx;
        py = me.y + (my - me.y) * k;
      } else {
        const k = ((wy as number) - me.y) / (my - me.y || 1e-6);
        if (k <= 0 || k >= 1) continue;
        py = wy as number;
        px = me.x + (mx - me.x) * k;
      }
      const L = Math.hypot(mx - me.x, my - me.y);
      if (L > maxLen || L >= bl) continue;
      if (segBlocked(me.x, me.y, px, py, obs) || segBlocked(px, py, en.x, en.y, obs)) continue;
      best = [mx, my];
      bl = L;
    }
    return best;
  }
  const losOK = (a: Machine, b: Machine) => !segBlocked(a.x, a.y, b.x, b.y, obs);
  const isMine = (dv: ResolvedPart) => !!dv.max && !dv.rate && !dv.magnet && !dv.chaff;
  const devList = (dv: ResolvedPart) => (isMine(dv) ? mines : dv.magnet ? magnets : dv.chaff ? chaffs : turrets);
  /* 弾を撃つ：弾速・弾数・広がり・大きさ・形・爆発範囲・追尾は部品ごとに違う。当たるかどうかは弾と体の大きさで決まる */
  function spawn(
    src: Machine,
    tx: number,
    ty: number,
    spec: ResolvedPart,
    dmg: number,
    kind: string,
    tele: boolean,
    x0: number,
    y0: number,
    readMiss?: boolean,
  ) {
    const sh = spec.sh,
      base = Math.atan2(ty - y0, tx - x0),
      n = sh.n || 1,
      spr = spec.spread != null ? spec.spread : sh.spread || 0;
    for (let k = 0; k < n; k++) {
      const a = base + (n > 1 ? spr * (k / (n - 1) - 0.5) : 0) + (r() - 0.5) * 2 * (sh.acc || 0);
      shots.push({
        x: x0,
        y: y0,
        vx: Math.cos(a) * sh.spd,
        vy: Math.sin(a) * sh.spd,
        o: src.i,
        dmg,
        kind,
        size: sh.size,
        shape: sh.shape,
        splash: sh.splash || 0,
        home: sh.home || 0,
        dist: 0,
        max: spec.range * (spec.bounce ? 1.8 : 1.15),
        tele: !!tele,
        dodged: false,
        slow: spec.slow || 0,
        pull: spec.pull || 0,
        bounce: spec.bounce || 0,
        aa: !!spec.aa,
        readMiss: !!readMiss,
        cluster: sh.cluster || null,
        split: spec.split || 80,
      });
      src.shots++;
    }
    if (rec) E.push({ f: fi, from: src.i, fire: true, kind });
  }
  // 溜めを見て避けた結果、狙い弾が外れたら読み勝ち
  function readOut(p: WorldObject) {
    if (!p.readMiss || p.dodged) return;
    const tg = M[1 - p.o];
    tg.reads++;
    p.readMiss = false;
    if (rec) E.push({ f: fi, from: tg.i, read: true, tx: tg.x, ty: tg.y });
  }
  function blast(p: WorldObject, x: number, y: number) {
    const tg = M[1 - p.o],
      src = M[p.o];
    if (!(tg.airT > 0) && Math.hypot(tg.x - x, tg.y - y) <= p.splash + tg.s.r)
      hurt(src, tg, p.dmg * (0.9 + r() * 0.2), p.kind, 0, p.tele);
    if (rec) E.push({ f: fi, from: p.o, hit: true, boom: true, kind: p.kind, tx: x, ty: y, rad: p.splash, dmg: 0 });
  }
  function hurt(src: Machine, tgt: Machine, dmg: number, kind: string, kb?: number, tele?: boolean) {
    // 読み勝ち：溜めのある攻撃（狙い撃ち・踏み込み）を回避か盾で受けたとき
    const telegraphed = !!tele || (kind === 'main' && src.lungeT > 0);
    if (tgt.dodgeT > 0) {
      if (telegraphed) {
        tgt.reads++;
        if (rec) E.push({ f: fi, from: tgt.i, read: true, tx: tgt.x, ty: tgt.y });
      }
      if (rec) E.push({ f: fi, from: src.i, hit: false, kind, sx: src.x, sy: src.y, tx: tgt.x, ty: tgt.y });
      return;
    }
    let blk = 0;
    if (tgt.guard && kind !== 'mine') {
      blk = dmg * (1 - tgt.s.p.defense.guard);
      if (telegraphed) {
        tgt.reads++;
        if (rec) E.push({ f: fi, from: tgt.i, read: true, tx: tgt.x, ty: tgt.y });
      }
      const rf = tgt.s.p.defense.reflect;
      if (rf && !(kind === 'main' && src.s.p.main.melee) && ['main', 'missile', 'net', 'turret'].includes(kind)) {
        // はね返し：同じ形の弾を撃った相手へ打ち返す
        extra.push({
          x: tgt.x,
          y: tgt.y,
          vx: 0,
          vy: 0,
          o: tgt.i,
          dmg: dmg * rf,
          kind: 'reflect',
          size: 6,
          shape: 'reflect',
          splash: 0,
          home: 0,
          dist: 0,
          max: 400,
          tele: false,
          dodged: false,
          slow: 0,
        });
        const q = extra[extra.length - 1],
          a = Math.atan2(src.y - tgt.y, src.x - tgt.x);
        q.vx = Math.cos(a) * 700;
        q.vy = Math.sin(a) * 700;
      }
      dmg -= blk;
    }
    if (tgt.s.p.legs.hover && kb) kb *= 1.5;
    tgt.hp -= dmg;
    src.dealt += dmg;
    tgt.taken += dmg;
    tgt.blocked += blk;
    src.hits++;
    // 連続ヒット：1.5秒以内に次を当てると数が増える
    if (dmg > 0 && kind !== 'finish') {
      src.chainN = t - src.lastHit <= 1.5 ? src.chainN + 1 : 1;
      src.lastHit = t;
      src.maxChain = Math.max(src.maxChain || 0, src.chainN);
    }
    if (kb && !tgt.s.noKB) {
      const ddx = tgt.x - src.x,
        ddy = tgt.y - src.y,
        d = Math.hypot(ddx, ddy) || 1;
      tgt.x = clamp(tgt.x + (ddx / d) * kb, 20, 580);
      tgt.y = clamp(tgt.y + (ddy / d) * kb, 20, 580);
    }
    if (rec)
      E.push({
        f: fi,
        from: src.i,
        hit: true,
        dmg: Math.round(dmg),
        g: blk > 0,
        kind,
        sx: src.x,
        sy: src.y,
        tx: tgt.x,
        ty: tgt.y,
      });
  }
  function usable(me: Machine, act: ActionKey, d: number): boolean {
    const p = me.s.p;
    if (act === 'guard') return !!p.defense.guard && me.guardCd <= 0;
    if (act === 'dodge') return !!p.legs.dodgeCd && me.dodgeCd <= 0;
    if (act === 'lunge') return !!p.main.melee && me.lungeCd <= 0 && d < 200;
    if (act === 'focus') return me.focusCd <= 0;
    if (act === 'place') {
      const dv = p.device;
      if (!dv.act) return false;
      const n = devList(dv).filter((o) => o.o === me.i).length;
      return me.placeCd <= 0 && n < dv.max;
    }
    if (act === 'hide') return obs.length > 0;
    if (act === 'finish') return !!p.sub.perChain && me.scd <= 0 && d <= p.sub.range && losOK(me, M[1 - me.i]);
    if (act === 'jump') return !!me.s.jump && me.jumpCd <= 0 && d < me.s.jump.dist + 40;
    return true;
  }
  function cond(c: ConditionKey, me: Machine, en: Machine, d: number): boolean {
    switch (c) {
      case 'always':
        return true;
      case 'hp50':
        return me.hp / me.s.hp <= 0.5;
      case 'hp30':
        return me.hp / me.s.hp <= 0.3;
      case 'ehp50':
        return en.hp / en.s.hp <= 0.5;
      case 'eguard':
        return en.guard;
      case 'emelee':
        return !!en.s.p.main.melee;
      case 'far':
        return d > me.s.p.main.range;
      case 'near':
        return d < 120;
      case 'wall':
        return me.x < 60 || me.x > 540 || me.y < 60 || me.y > 540;
      case 'nolos':
        return !losOK(me, en);
      case 'ewind':
        return en.windT > 0;
      case 'ejustdodge':
        return t - en.evDodge <= JUST;
      case 'ejustatk':
        return t - en.evAtk <= JUST;
      case 'ejustguard':
        return t - en.evGuard <= JUST;
      case 'eslow':
        return en.slowT > 0;
      case 'epulled':
        return t - en.evPulled <= JUST;
      case 'eair':
        return en.airT > 0;
      case 'chain3':
        return me.chainN >= 3 && t - me.lastHit <= 1.5;
      case 'chain5':
        return me.chainN >= 5 && t - me.lastHit <= 1.5;
    }
    return false;
  }
  function pick(me: Machine, en: Machine, d: number, role: Role): [ActionKey | null, number] {
    const list = me.b.chips[role];
    for (let k = 0; k < list.length; k++) {
      const c = list[k];
      if (ACTS[c.do].role === role && cond(c.if, me, en, d) && usable(me, c.do, d)) return [c.do, k];
    }
    return [DEFAULT_ACT[role], -1];
  }
  function setRule(me: Machine, role: Role, k: number, act: ActionKey | null) {
    if (k !== me.rule[role] && k >= 0) me.fired[role][k]++;
    me.rule[role] = k;
    me.act[role] = act;
  }
  while (t < maxT) {
    for (let i = 0; i < 2; i++) {
      const me = M[i],
        en = M[1 - i],
        dx = en.x - me.x,
        dy = en.y - me.y,
        d = Math.hypot(dx, dy) || 1,
        ux = dx / d,
        uy = dy / d,
        w = me.s.p.main;
      me.dodgeCd -= dt;
      me.lungeCd -= dt;
      me.jumpCd = (me.jumpCd || 0) - dt;
      me.guardCd -= dt;
      me.placeCd -= dt;
      me.focusCd -= dt;
      if (me.focusT > 0) {
        me.focusT -= dt;
        if (me.focusT <= 0) {
          me.focusRec = 1.0;
          me.evAtk = t;
        }
      }
      if (me.focusRec > 0) me.focusRec -= dt;
      if (me.windT > 0) {
        me.windT -= dt;
        if (me.windT <= 0) {
          if (me.windAct === 'lunge') {
            me.lungeT = 0.5;
            me.lungeCd = 3.5;
          } else if (me.windAct === 'fire' || me.windAct === 'missile') {
            me.pendingShot = me.windAct;
          } else if (me.windAct === 'jump') {
            const J = me.s.jump!;
            me.airT = J.air;
            me.airMax = J.air;
            me.launched = false;
            me.jumpCd = J.cd;
            const L = Math.hypot(dx, dy) || 1;
            me.jx = dx / L;
            me.jy = dy / L;
            me.jv = Math.min(d, J.dist) / J.air;
          } else if (me.windAct === 'place') {
            const dv = me.s.p.device;
            me.placeCd = dv.cd;
            if (isMine(dv)) mines.push({ x: me.x, y: me.y, o: i, arm: 0.6 });
            else if (dv.chaff) chaffs.push({ x: me.x, y: me.y, o: i, life: dv.dur, rad: dv.crad });
            else if (dv.magnet) {
              const L = Math.min(d * 0.5, 140);
              magnets.push({
                x: clamp(me.x + ux * L, 20, 580),
                y: clamp(me.y + uy * L, 20, 580),
                o: i,
                life: dv.dur,
                dv,
              });
            } else turrets.push({ x: me.x, y: me.y, o: i, life: dv.dur, cd: 0.3, dv });
            me.evAtk = t;
          }
          me.windAct = null;
        }
      }
      const locked = me.dodgeT > 0 || me.lungeT > 0 || me.windT > 0 || me.airT > 0;
      if (!locked) {
        // 防御 → 攻撃 → 移動 の順に、それぞれの役割の中で上から1枚選ぶ（役割どうしは同時に効く）
        const [dfa, dfk] = pick(me, en, d, 'df');
        setRule(me, 'df', dfk, dfa);
        const wasG = me.guard;
        me.guard = dfa === 'guard';
        if (me.guard) {
          me.guardT += dt;
          if (me.guardT >= GUARD_MAX) {
            me.guard = false;
            me.guardT = 0;
            me.guardCd = me.s.p.defense.gcd;
          }
        } else me.guardT = 0;
        if (wasG && !me.guard) me.evGuard = t;
        if (dfa === 'dodge') {
          me.dodgeT = 0.35;
          me.dodgeCd = me.s.p.legs.dodgeCd;
          me.dx = -uy * me.dir;
          me.dy = ux * me.dir;
          me.evDodge = t;
          me.uses++;
        }
        if (!me.guard && dfa !== 'dodge') {
          const [ata, atk] = pick(me, en, d, 'at');
          setRule(me, 'at', atk, ata);
          if (ata === 'lunge' || ata === 'place' || ata === 'jump') {
            me.windT = ata === 'lunge' ? me.s.p.main.lwind || 0.35 : ata === 'jump' ? me.s.jump!.wind : 0.3;
            me.windAct = ata;
            me.uses++;
          }
          if (ata === 'focus') {
            me.focusT = 2;
            me.focusCd = 6;
            me.uses++;
          }
          if (ata === 'finish') {
            const sb = me.s.p.sub,
              ch = t - me.lastHit <= 1.5 ? Math.min(me.chainN, sb.maxChain) : 0;
            me.scd = sb.cd;
            me.uses++;
            spawn(me, en.x, en.y, sb, sb.dmg + sb.perChain * ch, 'finish', false, me.x, me.y);
            me.chainN = 0;
            if (rec) E.push({ f: fi, from: i, finish: true, n: ch, tx: me.x, ty: me.y });
          }
        } else setRule(me, 'at', -1, null);
        const [mva, mvk] = pick(me, en, d, 'mv');
        setRule(me, 'mv', mvk, mva);
      }
      me.tally[me.act.mv as string] = (me.tally[me.act.mv as string] || 0) + dt;
      if (me.guard) me.tally._guard = (me.tally._guard || 0) + dt;
      me.dirT -= dt;
      if (me.dirT <= 0) {
        me.dir *= -1;
        me.dirT = 1.5 + r();
      }
      if (me.slowT > 0) me.slowT -= dt;
      let vx = 0,
        vy = 0,
        sp = me.s.spd * (me.guard ? 0.5 : 1) * (me.slowT > 0 ? 0.5 : 1);
      const mv = me.act.mv;
      if (me.airT > 0) {
        vx = me.jx;
        vy = me.jy;
        sp = me.jv;
        me.airT -= dt;
        // 着地：衝撃波で周りを押しのける（高さを遊びに入れる最初の一手）
        if (me.airT <= 0 && me.launched) {
          me.launched = false;
        } else if (me.airT <= 0) {
          const J = me.s.jump!,
            dd = Math.hypot(en.x - me.x, en.y - me.y);
          me.evAtk = t;
          if (dd <= J.rad + en.s.r && en.airT <= 0) {
            const save = en.s.noKB;
            en.s.noKB = false;
            hurt(me, en, J.dmg, 'quake', J.kb, true);
            en.s.noKB = save;
          }
          if (rec)
            E.push({ f: fi, from: i, hit: true, boom: true, kind: 'quake', tx: me.x, ty: me.y, rad: J.rad, dmg: 0 });
        }
      } else if (me.dodgeT > 0) {
        vx = me.dx;
        vy = me.dy;
        sp = me.s.spd * 3;
        me.dodgeT -= dt;
      } else if (me.lungeT > 0) {
        vx = ux;
        vy = uy;
        sp = me.s.spd * 2.5;
        me.lungeT -= dt;
        if (d < me.s.r + en.s.r + 8) {
          vx = 0;
          vy = 0;
        }
        if (me.lungeT <= 0) me.evAtk = t;
      } else {
        if (me.windT > 0) sp *= 0.25;
        if (mv === 'approach') {
          if (d > me.s.r + en.s.r + 6) {
            vx = ux;
            vy = uy;
          }
        } else if (mv === 'retreat') {
          vx = -ux - uy * me.dir * 0.5;
          vy = -uy + ux * me.dir * 0.5;
        } else if (mv === 'strafe') {
          const k = clamp((d - w.range * 0.8) / 100, -1, 1);
          vx = -uy * me.dir + ux * k;
          vy = ux * me.dir + uy * k;
        } else if (mv === 'keep') {
          const k = clamp((d - w.range * 0.85) / 40, -1, 1);
          vx = ux * k;
          vy = uy * k;
        } else if (mv === 'hide') {
          let best: Obstacle | null = null,
            bd = 1e9;
          for (const o of obs) {
            const dd = Math.hypot(o[0] - me.x, o[1] - me.y);
            if (dd < bd) {
              bd = dd;
              best = o;
            }
          }
          // hide はステージに障害物があるときだけ選べる（usable）ので best は必ずある
          best = best!;
          const ex = best[0] - en.x,
            ey = best[1] - en.y,
            el = Math.hypot(ex, ey) || 1,
            tx = best[0] + (ex / el) * (best[2] + me.s.r + 6),
            ty = best[1] + (ey / el) * (best[2] + me.s.r + 6),
            tl = Math.hypot(tx - me.x, ty - me.y);
          if (tl > 6) {
            vx = (tx - me.x) / tl;
            vy = (ty - me.y) / tl;
          }
        }
      }
      // 壁に追い詰められたら壁沿いに逃げる（速いマシンが隅で捕まらないように）
      if (mv === 'retreat' || mv === 'keep') {
        const W = me.s.r + 50;
        if ((me.x < W && vx < 0) || (me.x > 600 - W && vx > 0)) {
          vy += (vy >= 0 ? 1 : -1) * Math.abs(vx);
          vx = 0;
        }
        if ((me.y < W && vy < 0) || (me.y > 600 - W && vy > 0)) {
          vx += (vx >= 0 ? 1 : -1) * Math.abs(vy);
          vy = 0;
        }
      }
      const n = Math.hypot(vx, vy);
      if (n > 1) {
        vx /= n;
        vy /= n;
      }
      me.vx = vx * sp;
      me.vy = vy * sp;
    }
    // 引き寄せ（ワイヤー・磁石ブイ）：押されにくい車体は弱く、ホバーは強く引かれる
    const pullMul = (m: Machine) => (m.s.noKB ? 0.6 : m.s.p.legs.hover ? 1.4 : 1);
    for (const me of M) {
      me.px = 0;
      me.py = 0;
      if (me.airT > 0) continue;
      if (me.pullT > 0) {
        const src = M[me.pullBy],
          ddx = src.x - me.x,
          ddy = src.y - me.y,
          dd = Math.hypot(ddx, ddy) || 1;
        if (dd > me.s.r + src.s.r + 10) {
          me.px += (ddx / dd) * me.pullV * pullMul(me);
          me.py += (ddy / dd) * me.pullV * pullMul(me);
        }
        me.pullT -= dt;
      }
      for (const g of magnets) {
        if (g.o === me.i) continue;
        const ddx = g.x - me.x,
          ddy = g.y - me.y,
          dd = Math.hypot(ddx, ddy) || 1;
        if (dd < g.dv.mrad && dd > 8) {
          const v = g.dv.mpull * (1 - (0.5 * dd) / g.dv.mrad) * pullMul(me);
          me.px += (ddx / dd) * v;
          me.py += (ddy / dd) * v;
        }
      }
    }
    magnets = magnets.filter((g) => (g.life -= dt) > 0);
    chaffs = chaffs.filter((g) => (g.life -= dt) > 0);
    for (const me of M) {
      let nx = me.x + (me.vx + me.px) * dt,
        ny = me.y + (me.vy + me.py) * dt;
      const R = me.s.r;
      if (nx < R || nx > 600 - R || ny < R || ny > 600 - R) me.dir *= -1;
      nx = clamp(nx, R, 600 - R);
      ny = clamp(ny, R, 600 - R);
      for (const [cx, cy, cr] of obs) {
        const ox = nx - cx,
          oy = ny - cy,
          od = Math.hypot(ox, oy) || 1;
        if (od < cr + R) {
          nx = cx + (ox / od) * (cr + R);
          ny = cy + (oy / od) * (cr + R);
          if (me.act.mv === 'strafe') me.dirT = Math.min(me.dirT, 0.1);
        }
      }
      me.x = nx;
      me.y = ny;
    }
    if (!(M[0].airT > 0 || M[1].airT > 0)) {
      const a = M[0],
        b = M[1],
        dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 1,
        mn = a.s.r + b.s.r;
      if (d < mn) {
        const p = (mn - d) / 2,
          ux = dx / d,
          uy = dy / d;
        a.x -= ux * p;
        a.y -= uy * p;
        b.x += ux * p;
        b.y += uy * p;
      }
    }
    for (let i = 0; i < 2; i++) {
      const me = M[i],
        en = M[1 - i],
        p = me.s.p,
        d = Math.hypot(en.x - me.x, en.y - me.y);
      if (me.hp <= 0) continue;
      me.cd -= dt;
      me.scd -= dt;
      const w = p.main,
        reach = w.melee ? w.range + en.s.r : w.range,
        busy = me.guard || me.dodgeT > 0 || me.windT > 0 || me.focusRec > 0 || me.launched;
      const sb = p.sub;
      // 近接：当たり判定はそのまま（踏み込みで届く）
      const melee = () => {
        me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
        me.shots++;
        if (en.airT > 0) {
          if (rec) E.push({ f: fi, from: i, hit: false, kind: 'main', tx: en.x, ty: en.y });
        } else if (r() < 0.95) {
          const dg = en.dodgeT > 0;
          hurt(me, en, w.dmg * (0.9 + r() * 0.2), 'main', w.kb);
          if (w.launch && !dg) {
            en.airT = w.launch;
            en.airMax = w.launch;
            en.launched = true;
            en.jx = 0;
            en.jy = 0;
            en.jv = 0;
            en.windT = 0;
            en.windAct = null;
            en.lungeT = 0;
            en.guard = false;
            if (rec) E.push({ f: fi, from: i, launch: true, tx: en.x, ty: en.y });
          }
        } else if (rec) E.push({ f: fi, from: i, hit: false, kind: 'main', tx: en.x, ty: en.y });
      };
      // 溜めのある弾は、溜め始めに相手がいた場所へ撃つ（溜め中に避ければ外れる）
      const dodgedNow = en.evDodge >= me.windStart;
      const shoot = (tele: boolean) => {
        me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
        if (w.beam) {
          const ax = me.aimX - me.x,
            ay = me.aimY - me.y,
            al = Math.hypot(ax, ay) || 1,
            ex = me.x + (ax / al) * w.range,
            ey = me.y + (ay / al) * w.range;
          me.shots++;
          const vx = ex - me.x,
            vy = ey - me.y,
            L2 = vx * vx + vy * vy,
            k = clamp(((en.x - me.x) * vx + (en.y - me.y) * vy) / L2, 0, 1),
            qx = me.x + vx * k - en.x,
            qy = me.y + vy * k - en.y;
          if (rec) E.push({ f: fi, from: i, beam: true, sx: me.x, sy: me.y, ex, ey });
          if (Math.hypot(qx, qy) < en.s.r + 5 && !(en.airT > 0))
            hurt(me, en, w.dmg * (0.9 + r() * 0.2), 'main', 0, true);
          else if (dodgedNow) {
            en.reads++;
            if (rec) E.push({ f: fi, from: en.i, read: true, tx: en.x, ty: en.y });
          }
          return;
        }
        spawn(me, tele ? me.aimX : en.x, tele ? me.aimY : en.y, w, w.dmg, 'main', tele, me.x, me.y, tele && dodgedNow);
        if (w.sh.burst! > 1) {
          me.burstLeft = w.sh.burst! - 1;
          me.burstT = w.sh.bgap!;
        }
      };
      const fireSub = (tele: boolean) => {
        me.scd = sb.cd;
        spawn(
          me,
          tele ? me.aimX : en.x,
          tele ? me.aimY : en.y,
          sb,
          sb.dmg,
          sb.slow ? 'net' : sb.pull ? 'wire' : 'missile',
          tele,
          me.x,
          me.y,
          tele && dodgedNow,
        );
      };
      if (me.burstLeft > 0) {
        me.burstT -= dt;
        if (me.burstT <= 0 && !me.guard && me.dodgeT <= 0) {
          spawn(me, en.x, en.y, w, w.dmg, 'main', false, me.x, me.y);
          me.burstLeft--;
          me.burstT = w.sh.bgap!;
        }
      }
      if (me.pendingShot) {
        const ps = me.pendingShot;
        me.pendingShot = null;
        me.evAtk = t;
        if (ps === 'fire') {
          if (d <= reach * 1.1 && (w.beam || losOK(me, en))) shoot(true);
          else me.cd = w.cd * 0.5;
        } else {
          if (d <= sb.range * 1.1 && losOK(me, en)) fireSub(true);
          else me.scd = sb.cd * 0.5;
        }
      }
      const free = !busy && !(me.dodgeT > 0 || me.lungeT > 0) && !(me.burstLeft > 0);
      const bank = w.bounce && !w.melee && me.cd <= 0 && !losOK(me, en) ? bankAim(me, en, w.range * 1.6) : null;
      if (free && bank && me.cd <= 0) {
        me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
        spawn(me, bank[0], bank[1], w, w.dmg, 'main', false, me.x, me.y);
        if (rec) E.push({ f: fi, from: i, bank: true });
      } else if (free && d <= reach && me.cd <= 0 && (w.melee || w.beam || losOK(me, en))) {
        if (w.melee) melee();
        else if (w.aim) {
          me.windT = w.aim;
          me.windAct = 'fire';
          me.aimX = en.x;
          me.aimY = en.y;
          me.windStart = t;
        } else shoot(false);
      }
      if (sb.range && !sb.noAuto && free && me.windT <= 0 && me.scd <= 0 && d <= sb.range) {
        if (sb.radius) {
          me.scd = sb.cd;
          me.shots++;
          bombs.push({ x: en.x, y: en.y, o: i, t: sb.delay, sb, follow: sb.follow || 0 });
        } else if (losOK(me, en)) {
          if (sb.aim) {
            me.windT = sb.aim;
            me.windAct = 'missile';
            me.aimX = en.x;
            me.aimY = en.y;
            me.windStart = t;
          } else fireSub(false);
        }
      }
    }
    // 弾を動かす
    shots = shots.filter((p) => {
      const tg = M[1 - p.o];
      // クラスター：相手に近づくか射程の端で割れて、子弾を前方へばらまく
      if (p.cluster && (Math.hypot(tg.x - p.x, tg.y - p.y) < p.split || p.dist >= p.max * 0.95)) {
        const c = p.cluster,
          base = Math.atan2(p.vy, p.vx);
        for (let k = 0; k < c.n; k++) {
          const a = base + (r() - 0.5) * 2.4,
            v = c.spd * (0.6 + r() * 0.8);
          extra.push({
            x: p.x,
            y: p.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            o: p.o,
            dmg: p.dmg,
            kind: 'missile',
            size: c.size,
            shape: 'bomblet',
            splash: c.splash,
            home: 0,
            dist: 0,
            max: c.life * (0.7 + r() * 0.6),
            tele: false,
            dodged: false,
            slow: 0,
            readMiss: false,
            cluster: null,
          });
        }
        if (rec) E.push({ f: fi, from: p.o, hit: true, boom: true, kind: 'split', tx: p.x, ty: p.y, rad: 10, dmg: 0 });
        return false;
      }
      // チャフ：雲の中では敵味方どちらの弾も消える
      for (const cf of chaffs)
        if (Math.hypot(p.x - cf.x, p.y - cf.y) < cf.rad) {
          if (rec && r() < 0.3)
            E.push({ f: fi, from: cf.o, hit: true, boom: true, kind: 'chaff', tx: p.x, ty: p.y, rad: 5, dmg: 0 });
          readOut(p);
          return false;
        }
      // 磁石ブイ：近くを通る相手の弾を吸い寄せ、ぶつかったら止める
      for (const g of magnets) {
        if (g.o === p.o || p.shape === 'hook') continue;
        const gx = g.x - p.x,
          gy = g.y - p.y,
          gd = Math.hypot(gx, gy);
        if (gd < 12) {
          if (rec)
            E.push({ f: fi, from: g.o, hit: true, boom: true, kind: 'absorb', tx: g.x, ty: g.y, rad: 8, dmg: 0 });
          readOut(p);
          return false;
        }
        if (gd < g.dv.mrad * 0.7) {
          const want = Math.atan2(gy, gx),
            cur = Math.atan2(p.vy, p.vx);
          let dd = want - cur;
          while (dd > Math.PI) dd -= 2 * Math.PI;
          while (dd < -Math.PI) dd += 2 * Math.PI;
          const na = cur + clamp(dd, -6 * dt, 6 * dt),
            sp = Math.hypot(p.vx, p.vy);
          p.vx = Math.cos(na) * sp;
          p.vy = Math.sin(na) * sp;
        }
      }
      if (p.home) {
        const want = Math.atan2(tg.y - p.y, tg.x - p.x),
          cur = Math.atan2(p.vy, p.vx);
        let dd = want - cur;
        while (dd > Math.PI) dd -= 2 * Math.PI;
        while (dd < -Math.PI) dd += 2 * Math.PI;
        const na = cur + clamp(dd, -p.home * dt, p.home * dt),
          sp = Math.hypot(p.vx, p.vy);
        p.vx = Math.cos(na) * sp;
        p.vy = Math.sin(na) * sp;
      }
      const steps = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vy) * dt) / 8));
      for (let k = 0; k < steps; k++) {
        p.x += (p.vx * dt) / steps;
        p.y += (p.vy * dt) / steps;
        p.dist += (Math.hypot(p.vx, p.vy) * dt) / steps;
        if (p.x < 0 || p.x > 600 || p.y < 0 || p.y > 600) {
          if (p.bounce > 0) {
            p.bounce--;
            if (p.x < 0 || p.x > 600) {
              p.vx = -p.vx;
              p.x = clamp(p.x, 0, 600);
            }
            if (p.y < 0 || p.y > 600) {
              p.vy = -p.vy;
              p.y = clamp(p.y, 0, 600);
            }
            if (rec) E.push({ f: fi, from: p.o, bounceAt: true, tx: p.x, ty: p.y });
            continue;
          }
          readOut(p);
          return false;
        }
        let hitObs = false;
        for (const [cx, cy, cr] of obs)
          if (Math.hypot(p.x - cx, p.y - cy) < cr + p.size) {
            if (p.bounce > 0) {
              p.bounce--;
              const nx = (p.x - cx) / (Math.hypot(p.x - cx, p.y - cy) || 1),
                ny = (p.y - cy) / (Math.hypot(p.x - cx, p.y - cy) || 1),
                dot = p.vx * nx + p.vy * ny;
              p.vx -= 2 * dot * nx;
              p.vy -= 2 * dot * ny;
              p.x = cx + nx * (cr + p.size + 0.5);
              p.y = cy + ny * (cr + p.size + 0.5);
              if (rec) E.push({ f: fi, from: p.o, bounceAt: true, tx: p.x, ty: p.y });
              continue;
            }
            hitObs = true;
            break;
          }
        if (hitObs) {
          if (p.splash) blast(p, p.x, p.y);
          else readOut(p);
          return false;
        }
        if ((!(tg.airT > 0) || p.aa) && Math.hypot(tg.x - p.x, tg.y - p.y) < tg.s.r + p.size) {
          if (tg.dodgeT > 0) {
            if (!p.dodged) {
              p.dodged = true;
              hurt(M[p.o], tg, 0, p.kind, 0, p.tele);
            }
            continue;
          }
          if (p.splash) blast(p, p.x, p.y);
          else {
            hurt(
              M[p.o],
              tg,
              p.dmg * (0.9 + r() * 0.2) * (p.aa && tg.airT > 0 ? 1.6 : 1),
              p.kind === 'reflect' ? 'reflected' : p.kind,
              0,
              p.tele,
            );
            if (p.kind === 'net') tg.slowT = p.slow;
            if (p.kind === 'wire' && !tg.dead) {
              tg.pullT = 0.3;
              tg.pullV = p.pull / 0.3;
              tg.pullBy = p.o;
              tg.evPulled = t;
              tg.slowT = Math.max(tg.slowT, 0.8);
            }
          }
          return false;
        }
        if (p.dist >= p.max) {
          if (p.splash) blast(p, p.x, p.y);
          else readOut(p);
          return false;
        }
      }
      return true;
    });
    if (extra.length) {
      shots = shots.concat(extra);
      extra = [];
    }
    bombs = bombs.filter((bo) => {
      const tg0 = M[1 - bo.o];
      if (bo.follow > 0) {
        bo.follow -= dt;
        bo.x = tg0.x;
        bo.y = tg0.y;
        return true;
      }
      bo.t -= dt;
      if (bo.t > 0) return true;
      const src = M[bo.o],
        tg = M[1 - bo.o];
      if (bo.sb.sky && !(Math.hypot(tg.x - bo.x, tg.y - bo.y) <= bo.sb.radius + tg.s.r) && !(tg.airT > 0)) {
        tg.reads++;
        if (rec) E.push({ f: fi, from: tg.i, read: true, tx: tg.x, ty: tg.y });
      }
      if (!(tg.airT > 0) && Math.hypot(tg.x - bo.x, tg.y - bo.y) <= bo.sb.radius + tg.s.r)
        hurt(src, tg, bo.sb.dmg * (0.9 + r() * 0.2), 'bomb');
      if (rec)
        E.push({
          f: fi,
          from: bo.o,
          hit: true,
          boom: true,
          kind: 'bomb',
          tx: bo.x,
          ty: bo.y,
          rad: bo.sb.radius,
          dmg: 0,
        });
      return false;
    });
    mines = mines.filter((m) => {
      m.arm -= dt;
      if (m.arm > 0) return true;
      const tg = M[1 - m.o];
      if (
        !tg.s.p.legs.hover &&
        !(tg.airT > 0) &&
        Math.hypot(tg.x - m.x, tg.y - m.y) <= tg.s.r + (M[m.o].s.p.device.trig || 14)
      ) {
        hurt(M[m.o], tg, M[m.o].s.p.device.dmg, 'mine');
        if (rec) E.push({ f: fi, from: m.o, hit: true, boom: true, kind: 'mine', tx: m.x, ty: m.y, rad: 30, dmg: 0 });
        return false;
      }
      return true;
    });
    turrets = turrets.filter((tu) => {
      tu.life -= dt;
      if (tu.life <= 0) return false;
      tu.cd -= dt;
      const tg = M[1 - tu.o];
      if (
        tu.cd <= 0 &&
        Math.hypot(tg.x - tu.x, tg.y - tu.y) <= tu.dv.range &&
        !segBlocked(tu.x, tu.y, tg.x, tg.y, obs)
      ) {
        tu.cd = tu.dv.rate;
        spawn(M[tu.o], tg.x, tg.y, tu.dv, tu.dv.dmg, 'turret', false, tu.x, tu.y);
      }
      return true;
    });
    if (rec) {
      const snap = (m: Machine): unknown[] => [
        m.x,
        m.y,
        Math.max(0, m.hp),
        m.act.mv,
        m.launched
          ? null
          : m.airT > 0 || m.windAct === 'jump'
            ? 'jump'
            : m.lungeT > 0 || m.windAct === 'lunge'
              ? 'lunge'
              : m.windAct === 'place'
                ? 'place'
                : m.focusT > 0
                  ? 'focus'
                  : null,
        m.dodgeT > 0 ? 'dodge' : m.guard ? 'guard' : null,
        m.rule.mv,
        m.rule.at,
        m.rule.df,
        m.guard,
        m.dodgeT > 0,
        m.windT > 0,
        m.focusRec > 0,
        m.lungeT > 0,
        m.slowT > 0,
        m.airT > 0 ? Math.sin(Math.PI * (1 - m.airT / (m.airMax || 1))) : 0,
        m.pullT > 0 ? 1 : 0,
        t - m.lastHit <= 1.5 && m.chainN >= 2 ? m.chainN : 0,
        m.windAct === 'fire' && m.s.p.main.beam ? [m.aimX, m.aimY] : null,
      ];
      F.push({
        a: snap(M[0]),
        b: snap(M[1]),
        m: mines.map((m) => [m.x, m.y, m.o]),
        tu: turrets.map((x) => [x.x, x.y, x.o]),
        bo: bombs.map((x) => [x.x, x.y, x.o, x.t, x.sb.radius, x.sb.sky ? 1 : 0, x.follow > 0 ? 1 : 0]),
        cf: chaffs.map((g) => [g.x, g.y, g.o, g.life, g.rad]),
        pr: shots.map((p) => [p.x, p.y, p.o, p.size, p.shape, Math.atan2(p.vy, p.vx)]),
        mg: magnets.map((g) => [g.x, g.y, g.o, g.life, g.dv.mrad]),
      });
    }
    fi++;
    t += dt;
    if (M[0].hp <= 0 || M[1].hp <= 0) break;
  }
  const p0 = Math.max(0, M[0].hp) / M[0].s.hp,
    p1 = Math.max(0, M[1].hp) / M[1].s.hp;
  let win: Winner;
  if (M[0].hp <= 0 && M[1].hp <= 0) win = -1;
  else if (M[1].hp <= 0) win = 0;
  else if (M[0].hp <= 0) win = 1;
  else win = Math.abs(p0 - p1) < 0.005 ? -1 : p0 > p1 ? 0 : 1;
  return { win, t: Math.min(t, maxT), M, F, E, ko: M[0].hp <= 0 || M[1].hp <= 0, stage: stageKey };
}
