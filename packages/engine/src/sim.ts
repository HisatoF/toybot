/**
 * 対戦計算の入口（試作 proto/v013.html の sim を移植し、フェーズごとのファイルに分けたもの）。
 * 画面も Node も知らない。乱数はシード付きの rngF だけを使い、同じ入力なら同じ結果を返す
 * （test/golden.test.ts が試作の結果と記録まで照合する）。
 *
 * 試合は 1 フレームずつ進められる（createBattle → stepBattle → battleResult）。sim はそれを最後まで回すだけ。
 * 1 フレームずつ進める入口は、手で動かす試合のためにある。
 * hisato:「設定の有無で、バトル中自機を動かせるようにして。」
 * - 手で動かせるのは移動だけ（攻撃・防御は作戦チップのまま）。向きはフレームごとに外から渡す。
 *   向きを渡さないフレーム（手を離している間）は、作戦どおりに動く
 *   hisato:「デフォルトは操作できるようにしておこう。自分で動かすの作り込みもして。」
 * - 渡した向きも「入力」の一部。同じ構成・シード・向きの並びなら、同じ結果になる（記録の input.hand に残す）
 */
import type { BattleEvent, Build, FrameRecord, GameData, Obstacle, StageKey, Winner } from '@toybot/types';
import { SITU_DEFAULT, TEAM_DEFAULT, startPads } from '@toybot/types';
import { newContribution } from './contribution';
import { updateDevices } from './devices';
import { recordFrame } from './frame-record';
import { moveProps } from './loose';
import { moveMachines } from './motion';
import { quirkList, specialOf, specialSubOf, tickSpecials } from './quirks';
import { techOf } from './tech';
import { rngF } from './rng';
import { updateShots } from './shots';
import { stats } from './stats';
import type { BattleResult, Breakable, InitialMachine, Loose, Machine } from './state';
import { thinkAndSteer } from './think';
import { pickTargets } from './aim';
import { teamDown, teamHp } from './team';
import { fireWeapons } from './weapons';
import type { World } from './world';

/** 手で動かす向き [x, y]（場の座標。長さ 1 以下、[0, 0] = 止まる） */
export type Hand = readonly [number, number];
/** 進めている途中の 1 試合 */
export interface Battle {
  ctx: World;
  stage: StageKey;
  /** 決着がついた・時間切れ（これ以上は進まない） */
  over: boolean;
}
/** 試合の最長の秒（ヒント集など画面からも読む） */
export const MAX_T = 60;

/**
 * 手で動かした向きの並び（A のマシン。フレームごとに x, y の順、1/100 刻みの整数）から、f フレーム目の向きを出す。
 * (0, 0) と、並びが終わった後のフレームは「手を離している」= null（作戦どおりに動く）。
 * その場で止まりたいときは、ごく小さい向き（1/100）を入れる（速さがほぼ 0 の「留まる」になる）。
 * 整数で持つのは、記録に残した値からまったく同じ試合を計算し直せるようにするため
 */
export const handAt = (track: readonly number[], f: number): Hand | null => {
  const x = track[f * 2] ?? 0,
    y = track[f * 2 + 1] ?? 0;
  return x || y ? [x / 100, y / 100] : null;
};

/** チーム戦（2 対 2）の相棒: [A の相棒, B の相棒]。マシンの番号は A = 0、B = 1、A の相棒 = 2、B の相棒 = 3（ADR-196） */
export type Mates = readonly [Build, Build];

/**
 * 試合を最後まで計算する。hand = A のマシンを手で動かした向きの並び（なければ作戦どおり）。
 * 手を離していたフレーム・並びが終わった後のフレームは、作戦どおりに動く。mates を渡すと 2 対 2
 */
export function sim(
  data: GameData,
  A: Build,
  Bb: Build,
  stageKey: StageKey,
  seed: number,
  rec: boolean,
  hand?: readonly number[],
  mates?: Mates,
): BattleResult {
  const b = createBattle(data, A, Bb, stageKey, seed, rec, mates);
  while (stepBattle(b, hand ? [handAt(hand, b.ctx.fi)] : undefined));
  return battleResult(b);
}

/** 試合を用意する（最初のフレームを計算する前の状態）。mates を渡すと 2 対 2（左に A のチーム、右に B のチームが上下に並ぶ） */
export function createBattle(
  data: GameData,
  A: Build,
  Bb: Build,
  stageKey: StageKey,
  seed: number,
  rec: boolean,
  mates?: Mates,
): Battle {
  const stage = data.stages[stageKey];
  if (!stage) throw new Error(`unknown stage: ${stageKey}`);
  const r = rngF(seed),
    // 障害物は試合ごとの写し（衝撃で動く物は、試合の中で位置が変わる。データの値は書き換えない）
    obs = stage.obs.map((o): Obstacle => [o[0], o[1], o[2]]),
    looseRule = data.rules.loose ?? null,
    loose = looseRule
      ? obs.flatMap((o, i): Loose[] => {
          const mass = data.props?.[stage.props?.[i] ?? '']?.mass;
          return mass ? [{ i, o, vx: 0, vy: 0, mass }] : [];
        })
      : [];
  const brk = obs.flatMap((o, i): Breakable[] => {
    const hp = data.props?.[stage.props?.[i] ?? '']?.hp;
    return hp ? [{ i, o, hp, max: hp }] : [];
  });
  const pads = startPads(!!mates);
  const mk = (b: Build, i: number): Machine => {
    const s = stats(data, b),
      q = quirkList(data, b);
    // 旧版で縦位置を引いていた分。待ち時間や回り込む向きの乱数は同じ種で変えない。
    r();
    // 装備・行動順によって途中でプロパティが増えると、毎フレームの読み書きが遅くなる。
    // 値の決まる時期は変えず、全機で同じ順に場所を用意する。未定義の値は記録に入らない。
    const m: InitialMachine = {
      i,
      b,
      s,
      hp: s.hp,
      x: pads[i].x,
      y: pads[i].y,
      cd: 0.2 + r() * 0.4,
      scd: 0.5 + r(),
      act: { mv: 'hold', at: null, df: null },
      rule: { mv: -1, at: -1, df: -1 },
      dir: r() < 0.5 ? 1 : -1,
      dirT: 1.5 + r(),
      fired: { mv: b.chips.mv.map(() => 0), at: b.chips.at.map(() => 0), df: b.chips.df.map(() => 0) },
      tally: {},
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
      windAct: null,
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
      // 溜め・跳躍・射撃
      windStart: undefined,
      jx: undefined,
      jy: undefined,
      jv: undefined,
      px: undefined,
      py: undefined,
      aimX: undefined,
      aimY: undefined,
      pendingShot: undefined,
      burstT: undefined,
      burstLeft: undefined,
      subCharge: undefined,
      subOrder: undefined,
      subHold: undefined,
      // 向き・舵取り・作戦の条件
      face: undefined,
      head: undefined,
      sface: undefined,
      farOn: undefined,
      nearOn: undefined,
      farSince: undefined,
      mvT: undefined,
      backT: undefined,
      backSide: undefined,
      escape: undefined,
      slideX: undefined,
      slideY: undefined,
      pinT: undefined,
      sideT: undefined,
      wallOn: undefined,
      aheadOn: undefined,
      behindOn: undefined,
      nav: undefined,
      tg: undefined,
      mfarOn: undefined,
      enear2On: undefined,
      lungeEnd: undefined,
      runX: undefined,
      runY: undefined,
      jetT: undefined,
      jetX: undefined,
      jetY: undefined,
      // 装備・被弾・集計
      q: undefined,
      sp: undefined,
      tech: undefined,
      hackT: undefined,
      glare: undefined,
      mudK: undefined,
      burnAt: undefined,
      shoveT: undefined,
      out: undefined,
      techT: undefined,
      techCd: undefined,
      recv: undefined,
      techTo: undefined,
      evLow: undefined,
      evHalf: undefined,
      evHurt: undefined,
      evGuarded: undefined,
      spSt: undefined,
      evRead: undefined,
      readsSeen: undefined,
      stop: undefined,
      contribution: rec && !mates ? newContribution() : undefined,
      maxChain: undefined,
    };
    // 追加オプションの癖（ADR-120）
    if (q.length) m.q = q;
    // 特殊チップ（1枚だけ付ける切り札）。効き目は q の中、ここはきっかけと合図の世話に使う
    const sp = specialOf(data, b);
    if (sp && b.special !== undefined) {
      const sub = specialSubOf(data, b);
      m.sp = {
        key: b.special,
        q: sp,
        sub: sub && b.specialSub !== undefined ? { key: b.specialSub, q: sub } : undefined,
      };
    }
    // サイズの技チップ（ADR-216）。ないときは何も足さない
    const tc = techOf(data, b);
    if (tc) m.tech = tc;
    // サブ武器の使いどころを作戦で決める構成（行動 sub のチップがある）は、自動では撃たない
    if (b.chips.at.some((c) => c.do === 'sub')) m.subHold = true;
    // 向きと背後（ADR-169）: 始めは相手の方（左の台は右、右の台は左）を向く
    if (data.rules.facing) m.face = i & 1 ? Math.PI : 0;
    // 車体の向き（ADR-205）: 始めは相手の方を向く
    if (data.rules.drive) m.head = i & 1 ? Math.PI : 0;
    // 背負い物の回転台（ADR-229）: 始めは相手の方を向く
    if (data.rules.body?.subTurret && data.rules.facing) m.sface = i & 1 ? Math.PI : 0;
    return m as Machine;
  };
  const M = (mates ? [A, Bb, mates[0], mates[1]] : [A, Bb]).map(mk),
    dt = 1 / 30,
    F: FrameRecord[] = [],
    E: BattleEvent[] = [];
  const ctx: World = {
    M,
    team: M.length > 2,
    foes: M.map((m) => M.filter((o) => (o.i ^ m.i) & 1)),
    r,
    obs,
    solid: obs.filter((o) => !loose.some((L) => L.o === o) && !brk.some((B) => B.o === o)),
    brk,
    loose,
    looseRule,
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
    readThreat: data.rules.readThreat,
    beamLock: data.rules.beamLock,
    counter: data.rules.counter,
    pace: data.rules.pace,
    situ: { ...SITU_DEFAULT, ...data.rules.situ },
    teamRule: { ...TEAM_DEFAULT, ...data.rules.team },
    stall: data.rules.stall ?? null,
    hurtAt: 0,
    leap: data.rules.leap,
    lob: data.rules.lob,
    crit: data.rules.crit ?? null,
    armorMin: data.rules.armorMin ?? 0,
    subCharge: data.rules.subCharge,
    fall: stage.fall ?? 0,
    ringOut: data.rules.ringOut ?? null,
    shrink: stage.shrink ?? null,
    edge: 0,
    facing: data.rules.facing ?? null,
    body: data.rules.body ?? null,
    drive: data.rules.drive ?? null,
    push: data.rules.push ?? null,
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
    burn: data.rules.burn,
    defaultAction: data.rules.defaultAction,
    mines: [],
    turrets: [],
    bombs: [],
    shots: [],
    extra: [],
    magnets: [],
    chaffs: [],
    muds: [],
    decoys: [],
    fires: [],
  };
  return { ctx, stage: stageKey, over: false };
}

/**
 * 1 フレーム進める: 判断 → 移動 → 武器 → 弾 → 設置物 → 記録 の順。まだ続くなら true。
 * manual[i] = i 番のマシンを手で動かす向き（null・未定義なら作戦どおり）
 */
export function stepBattle(b: Battle, manual?: readonly (Hand | null | undefined)[]): boolean {
  if (b.over) return false;
  const ctx = b.ctx,
    M = ctx.M;
  ctx.manual = manual;
  // 冒頭の1枚は走り出す直前の足元を映す。入力や発動のフレーム番号はずらさない。
  const opening = ctx.rec && ctx.fi === 0 ? M.map(({ x, y }) => ({ x, y })) : undefined;
  // 終盤に場が縮む（ADR-167）: t 秒から ramp 秒かけて、柵が inset まで寄る
  const SR = ctx.shrink;
  // 場外のあるステージ（箱の上）は縮めない: 落とし合いの間合いを保つ
  if (SR && !ctx.fall && ctx.t >= SR.t) ctx.edge = SR.inset * Math.min(1, (ctx.t - SR.t) / SR.ramp);
  if (ctx.team) pickTargets(ctx);
  thinkAndSteer(ctx);
  moveMachines(ctx);
  if (ctx.loose.length) moveProps(ctx);
  fireWeapons(ctx);
  updateShots(ctx);
  updateDevices(ctx);
  tickSpecials(ctx);
  recordFrame(ctx, opening);
  ctx.fi++;
  ctx.t += ctx.dt;
  b.over = (ctx.team ? teamDown(ctx, 0) || teamDown(ctx, 1) : M[0].hp <= 0 || M[1].hp <= 0) || !(ctx.t < MAX_T);
  return !b.over;
}

/**
 * 今の時点の勝ち負け（決着の前に呼ぶと、その時点の耐久の割合で決まる）。
 * チーム戦は、相手チームを全員倒した側の勝ち。時間切れは、チームの残り耐久の割合（全員の平均）で決まる
 */
export function battleResult(b: Battle): BattleResult {
  const ctx = b.ctx,
    { M, F, E } = ctx;
  const T = ctx.team,
    p0 = T ? teamHp(ctx, 0) : Math.max(0, M[0].hp) / M[0].s.hp,
    p1 = T ? teamHp(ctx, 1) : Math.max(0, M[1].hp) / M[1].s.hp,
    d0 = T ? teamDown(ctx, 0) : M[0].hp <= 0,
    d1 = T ? teamDown(ctx, 1) : M[1].hp <= 0;
  let win: Winner;
  if (d0 && d1) win = -1;
  else if (d1) win = 0;
  else if (d0) win = 1;
  else win = Math.abs(p0 - p1) < 0.005 ? -1 : p0 > p1 ? 0 : 1;
  return { win, t: Math.min(ctx.t, MAX_T), M, F, E, ko: d0 || d1, stage: b.stage };
}
