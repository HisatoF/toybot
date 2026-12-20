// 弾を撃つ・爆発・命中（読み勝ち・はね返し・連続ヒットを含む）
import { techDmg } from './tech-dmg';
import { blastShadow, clamp } from './geometry';
import { closeMul, faceMul, guardCovers } from './facing';
import { blastProps } from './loose';
import { blastBreak } from './breakable';
import { ignite, viaOf } from './fire';
import { qmul } from './quirks';
import { stopCut } from './stops';
import { countDamage } from './contribution';
import { foe } from './team';
import { planted, spongeMul, underdogMul } from './kai';
import { chargeDir, tiltMul } from './joust';
import type { Fire, Machine, Shot } from './state';
import type { ResolvedPart } from './stats';
import type { World } from './world';

/* 弾を撃つ：弾速・弾数・広がり・大きさ・形・爆発範囲・追尾は部品ごとに違う。当たるかどうかは弾と体の大きさで決まる */
export function spawn(
  ctx: World,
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
    // ふたごニードル（ADR-282）: 砲口が 2 つ。砲の線から左右へ「車体の半径 × pair」ずつ離して、平行に 2 本撃つ
    n = sh.pair ? 2 : sh.n || 1,
    spr = spec.spread != null ? spec.spread : sh.spread || 0;
  for (let k = 0; k < n; k++) {
    let a = base + (n > 1 && !sh.pair ? spr * (k / (n - 1) - 0.5) : 0) + (ctx.r() - 0.5) * 2 * (sh.acc || 0);
    // カーブショット：横へずらして撃ち出し、追尾で曲がって回り込む
    if (spec.curve) a += spec.curve * src.dir;
    const side = sh.pair ? (k ? 1 : -1) * sh.pair * src.s.r : 0;
    ctx.shots.push({
      x: x0 - Math.sin(base) * side,
      y: y0 + Math.cos(base) * side,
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
      max: spec.range * (spec.bounce ? 1.8 : spec.curve ? 1.6 : 1.15),
      tele: !!tele,
      dodged: false,
      slow: spec.slow || 0,
      pull: spec.pull || 0,
      bounce: spec.bounce || 0,
      aa: !!spec.aa,
      readMiss: !!readMiss,
      cluster: sh.cluster || null,
      split: spec.split || 80,
      swap: spec.swap || undefined,
      hack: spec.hack || undefined,
      kb: spec.kb || undefined,
      burn: (sh.splash && spec.burn) || undefined,
      mist: spec.mist || undefined,
      glare: spec.glare || undefined,
      thread: spec.thread || undefined,
    });
    src.shots++;
  }
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: src.i, fire: true, kind });
}
// 溜めを見て避けた結果、狙い弾が外れたら読み勝ち
export function readOut(ctx: World, p: Shot) {
  if (!p.readMiss || p.dodged) return;
  const tg = foe(ctx, p.o);
  tg.reads++;
  p.readMiss = false;
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: tg.i, read: true, tx: tg.x, ty: tg.y });
}
/** 爆発させる。届く所の敵に 1 台でも当たったら true（振り返りの数え、ADR-237） */
export function blast(ctx: World, p: Shot, x: number, y: number): boolean {
  const src = ctx.M[p.o];
  let any = false;
  // 爆風は、届く所にいる敵の全員に当たる（味方には当たらない）
  for (const tg of ctx.foes[p.o])
    if (
      !(ctx.team && tg.hp <= 0) &&
      !(tg.airT > 0) &&
      Math.hypot(tg.x - x, tg.y - y) <= p.splash + tg.s.r &&
      !(ctx.body && blastShadow(x, y, tg.x, tg.y, ctx.obs))
    ) {
      any = true;
      hurt(ctx, src, tg, p.dmg * (0.9 + ctx.r() * 0.2), p.kind, 0, p.tele, ctx.dodgeThrough.splash, [x, y], true);
    }
  if (ctx.loose.length) blastProps(ctx, x, y, p.splash);
  if (ctx.brk.length) blastBreak(ctx, x, y, p.splash, p.dmg, p.o);
  if (ctx.rec)
    ctx.E.push({ f: ctx.fi, from: p.o, hit: true, boom: true, kind: p.kind, tx: x, ty: y, rad: p.splash, dmg: 0 });
  // 燃やす弾は、爆発した所に火を残す（ADR-208）
  ignite(ctx, p.o, x, y, p.burn, viaOf(p.kind));
  return any;
}
/**
 * 向き (ux, uy) へ、合計 dist だけ滑るように押す（毎フレーム exp(-kbDecay·dt) 倍に減る速さ）。
 * 押されない車体（履帯・厚手アーマーの相性）は動かない。ただし浮いている間（air）は踏ん張れないので動く
 */
export function shove(ctx: World, m: Machine, ux: number, uy: number, dist: number, air = false): void {
  if ((m.s.noKB && !air) || !(dist > 0) || planted(m)) return;
  const v = (dist * (1 - Math.exp(-ctx.motion.kbDecay * ctx.dt))) / ctx.dt;
  m.kbx += ux * v;
  m.kby += uy * v;
  m.shoveT = ctx.t + SHOVE_SEC;
}
/** 押す技で押されたあと、押しが端を越えられる長さ（秒。滑りがほぼ止まるまで） */
const SHOVE_SEC = 0.6;
/**
 * 相手を浮かせる（うちあげアーム・ばね床）。浮いている間は動けず、地上向きの弾が当たらない。
 * 重さの差で飛ぶ向きと距離が変わる（rules.ringOut.throw）: 軽い相手ほど遠くへ飛び、自分より重い相手はあまり動かず、打ち上げた側が反動で下がる。
 * byDevice = 置いた物（ばね床）で浮かせた（決まった重さの物として数え、反動はない）。at = その置いた物の位置（飛ぶ向きはそこから離れる向き。ADR-229）
 */
export function launchUp(
  ctx: World,
  src: Machine,
  en: Machine,
  t: number,
  byDevice = false,
  at?: readonly [number, number],
) {
  // どっしりアンカーで止まっている間は浮かない（ADR-218）
  if (planted(en)) return;
  const TH = ctx.ringOut?.throw;
  if (TH) {
    const from = byDevice ? (ctx.motion.knock?.refWeight ?? 45) : src.s.weight;
    const ratio = from / Math.max(1, en.s.weight),
      k = clamp(ratio, TH.min, TH.max);
    // ばね床は、床から離れる向きへ飛ばす（真上に乗っていたら、置いた本人から離れる向き）
    const [ox, oy] = at && Math.hypot(en.x - at[0], en.y - at[1]) > 2 ? at : [src.x, src.y],
      dx = en.x - ox,
      dy = en.y - oy,
      d = Math.hypot(dx, dy) || 1;
    shove(ctx, en, dx / d, dy / d, TH.base * k, true);
    if (!byDevice && ratio < 1) shove(ctx, src, -dx / d, -dy / d, TH.base * TH.recoil * (1 / k - 1));
  }
  en.airT = t;
  en.airMax = t;
  en.launched = true;
  en.jx = 0;
  en.jy = 0;
  en.jv = 0;
  en.windT = 0;
  en.windAct = null;
  en.lungeT = 0;
  en.guard = false;
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: src.i, launch: true, tx: en.x, ty: en.y });
}
/** 回避の無敵でもかわせない弾か（rules.dodgeThrough、ADR-143） */
export function piercesDodge(ctx: World, p: Shot): boolean {
  const D = ctx.dodgeThrough;
  return (D.net && p.kind === 'net') || (D.hack && !!p.hack) || (D.splash && !!p.splash) || !!p.mist;
}

/** 通常命中で装甲を通る量。読みクリティカルの比較にも同じ下限を使う。 */
function afterArmor(ctx: World, tgt: Machine, dmg: number): number {
  return tgt.s.armor > 0 && dmg > 0 ? Math.max(dmg * ctx.armorMin, dmg - tgt.s.armor) : dmg;
}

export function hurt(
  ctx: World,
  src: Machine,
  tgt: Machine,
  dmg: number,
  kind: string,
  kb?: number,
  tele?: boolean,
  through?: boolean,
  from?: readonly [number, number],
  /** 爆風での傷（はねかえし板は返せない） */
  boom?: boolean,
  /** 燃える地面を作った装備の枠 */
  via?: Fire['via'],
) {
  // 燃える地面の傷（ADR-208）: 向き・構え・装甲で変わらず、押さず、命中と連続ヒットに数えない
  const burn = kind === 'burn';
  // 読み勝ち：溜めのある攻撃（狙い撃ち・踏み込み）を回避か盾で受けたとき
  const telegraphed =
    !!tele ||
    (kind === 'main' && src.lungeT > 0) ||
    (kind === 'main' && !!src.s.p.main.melee && ctx.t - (src.lungeEnd ?? -99) <= 0.3);
  if (tgt.dodgeT > 0 && !through) {
    if (telegraphed) {
      tgt.reads++;
      if (ctx.rec) ctx.E.push({ f: ctx.fi, from: tgt.i, read: true, tx: tgt.x, ty: tgt.y });
    }
    if (ctx.rec) ctx.E.push({ f: ctx.fi, from: src.i, hit: false, kind, sx: src.x, sy: src.y, tx: tgt.x, ty: tgt.y });
    return;
  }
  // 向きと背後（ADR-169）: 横・背後から入った傷は増える（from = 傷が来た所。なければ撃った側の位置）
  const [fk, side] = burn ? [1, 0 as const] : faceMul(ctx, tgt, from ? from[0] : src.x, from ? from[1] : src.y);
  dmg *= fk;
  // 近距離の報酬（ADR-211）: 近くで入った主武器・締めの一発は傷が増える
  if (!burn) dmg *= closeMul(ctx, src, tgt, kind);
  let blk = 0;
  // 盾を貫く一撃（pierce）は、構えていても減らず、読み勝ちにもならない
  const pierce = kind === 'main' && !!src.s.p.main.pierce;
  // 盾は車体の前だけ守る（ADR-229）。横・後ろから来た傷は構えていても通る
  const fx = from ? from[0] : src.x,
    fy = from ? from[1] : src.y;
  if (tgt.guard && kind !== 'mine' && !pierce && !burn && guardCovers(ctx, tgt, fx, fy)) {
    blk = dmg * (1 - tgt.s.p.defense.guard);
    if (telegraphed) {
      tgt.reads++;
      if (ctx.rec) ctx.E.push({ f: ctx.fi, from: tgt.i, read: true, tx: tgt.x, ty: tgt.y });
    }
    const rf = tgt.s.p.defense.reflect;
    if (
      rf &&
      !boom &&
      !(kind === 'main' && src.s.p.main.melee) &&
      ['main', 'missile', 'net', 'wire', 'turret'].includes(kind)
    ) {
      // はね返し：撃った相手へ打ち返す（近接・爆風・地雷・置いた爆弾は返せない。鉤爪は返せる）
      ctx.extra.push({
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
      const q = ctx.extra[ctx.extra.length - 1],
        a = Math.atan2(src.y - tgt.y, src.x - tgt.x);
      q.vx = Math.cos(a) * 700;
      q.vy = Math.sin(a) * 700;
    }
    dmg -= blk;
  }
  // もんしょうシールド（ADR-281）: 踏み込みの溜めと踏み込みの間は、車体の前から来る傷が減る（貫く一撃・地雷・火は減らせない）
  if (tgt.s.p.defense.tilt && !pierce && !burn && kind !== 'mine') {
    const cut = dmg * (1 - tiltMul(ctx, tgt, fx, fy));
    blk += cut;
    dmg -= cut;
  }
  // 癖：与える傷・受ける傷の倍率と、「受けた直後」の時刻（ADR-120）
  if (src.q || tgt.q) dmg *= qmul(ctx, src, 'dmg') * qmul(ctx, tgt, 'armor');
  // 改の癖パーツ（ADR-218）: スポンジ装甲は爆風を吸って直撃を多く通す・止まっているアンカーは傷が減って押されない
  const anc = planted(tgt);
  if (!burn) dmg *= spongeMul(tgt, kind, boom) * (anc ? tgt.s.p.legs.anchor.dmg : 1);
  // あなうめランチャー（予想専用、ADR-222）: 負けているほど強く、勝っている間は弱い
  if (kind === 'main' && src.s.p.main.underdog) dmg *= underdogMul(src, tgt);
  // サイズの技チップ（ADR-216）: 砲撃態勢・適応の傷の倍率。砲撃態勢の間は押されない
  let still = false;
  if (!burn && (src.tech || tgt.tech)) {
    const [tk, st] = techDmg(src, tgt, dmg, kind, boom);
    dmg *= tk;
    still = st;
  }
  if (tgt.q) {
    if (dmg > 0) tgt.evHurt = ctx.t;
    if (blk > 0) tgt.evGuarded = ctx.t;
  }
  // クリティカル: 自分で撃った・殴った命中がときどき深く入る（傷が mul 倍・装甲を無視）。構えて受けた分は減ったまま
  const CR = ctx.crit,
    normal = dmg;
  let crit = false;
  // 読み勝ちの見返り: 読み勝ちから CR.read 秒のあいだ、読み勝った側の命中は必ずクリティカル（乱数は引かない）
  let readCrit = false;
  if (CR && dmg > 0 && CR.kinds.includes(kind)) {
    readCrit = !!CR.read && ctx.t - (src.evRead ?? -99) <= CR.read;
    crit = readCrit || ctx.r() < CR.chance * qmul(ctx, src, 'crit');
    if (crit) dmg *= CR.mul;
  }
  // 被弾の押し（ADR-129）：武器の種類ごとの押す力 × 傷の大きさ ÷ マシンの重さ。明示の kb（ハンマー・着地）も重さで割る
  // 明示の kb は「押す技」。場外のあるステージで端を越えられるのは、押す技で押された間だけ
  const pushy = !!kb;
  const KN = ctx.motion.knock;
  // いっきうちランス（ADR-281）の突っ込みの突きは、突っ込んだ向きへ押す（それ以外は null）
  const cd = chargeDir(src, kind);
  if (KN && dmg > 0) {
    const wk = clamp(KN.refWeight / Math.max(1, tgt.s.weight), KN.minMul, KN.maxMul);
    kb = kb ? kb * wk : (KN.kind[kind] ?? 0) * KN.perDmg * dmg * wk;
    // 詰めている・踏み込んでいる最中は前へ踏ん張るので押されにくい
    // 浮いている間は踏ん張れない。走り抜ける槍の突きは、踏ん張っていても同じだけ押す
    if (KN.charge != null && !cd && !(tgt.airT > 0) && (tgt.lungeT > 0 || tgt.act.mv === 'approach')) kb *= KN.charge;
  }
  if (tgt.s.p.legs.hover && kb) kb *= 1.5;
  // 止まっているアンカーが近接で叩かれた押しは、履帯と同じく叩いた側へはね返す（ADR-224）
  const ancKb = anc ? kb : 0;
  if (still || anc) kb = 0;
  // 装甲: 1発ごとに固定値を引く（小さい連射は弾かれ、重い一撃は通る）。元の傷の armorMin 倍は必ず通る。
  // クリティカルは装甲を無視する。押す力は装甲で変えない
  const raw = dmg;
  if (!crit && !burn) dmg = afterArmor(ctx, tgt, dmg);
  // 装甲で3割以上弾かれた命中（画面で「弾かれた」と分かるように印を残す）
  const dull = dmg <= raw * 0.7 && raw > 0;
  tgt.hp -= dmg;
  if (dmg > 0) ctx.hurtAt = ctx.t;
  // 特殊チップのきっかけ: 耐久が初めて3割以下になった時（特殊チップがあるときだけ覚える）
  if (tgt.sp && tgt.evLow === undefined && tgt.hp > 0 && tgt.hp <= tgt.s.hp * 0.3) tgt.evLow = ctx.t;
  if (tgt.sp && tgt.evHalf === undefined && tgt.hp > 0 && tgt.hp <= tgt.s.hp * 0.5) tgt.evHalf = ctx.t;
  src.dealt += dmg;
  tgt.taken += dmg;
  tgt.blocked += blk;
  if (src.contribution && tgt.contribution) {
    countDamage(src.contribution, kind, dmg, raw - dmg, via);
    if (readCrit) src.contribution.readBonus += dmg - afterArmor(ctx, tgt, normal);
    tgt.contribution.guarded += blk;
    tgt.contribution.armored += raw - dmg;
  }
  if (!burn && kind !== 'reflected') stopCut(src, blk, raw - dmg);
  if (!burn) src.hits++;
  // 連続ヒット：1.5秒以内に次を当てると数が増える
  if (dmg > 0 && kind !== 'finish' && !burn) {
    src.chainN = ctx.t - src.lastHit <= 1.5 ? src.chainN + 1 : 1;
    src.lastHit = ctx.t;
    src.maxChain = Math.max(src.maxChain || 0, src.chainN);
  }
  // 押されない相手（履帯・止まっているアンカー）を近接で叩いたときは、押す力が叩いた側へはね返る（ADR-143）
  const rk = tgt.s.noKB ? kb : ancKb;
  if (rk && KN?.recoil && kind === 'main' && src.s.p.main.melee) {
    // 槍の突っ込みのはね返りは、突っ込んだ向きの逆（まっすぐ後ろ）へ受ける（横へそれない）
    const ddx = cd ? -cd[0] : src.x - tgt.x,
      ddy = cd ? -cd[1] : src.y - tgt.y,
      d = Math.hypot(ddx, ddy) || 1,
      v = (rk * KN.recoil * (1 - Math.exp(-ctx.motion.kbDecay * ctx.dt))) / ctx.dt;
    src.kbx += (ddx / d) * v;
    src.kby += (ddy / d) * v;
  }
  // 押されない車体も、浮いている間は踏ん張れない
  if (kb && (!tgt.s.noKB || tgt.airT > 0)) {
    // 押される向きは傷が来た所から（ADR-229: 爆発の中心・弾の進む向き・地雷）。来た所が体の真ん中に近すぎるときは撃った側から
    let ddx = tgt.x - src.x,
      ddy = tgt.y - src.y;
    if (cd) [ddx, ddy] = cd;
    else if (ctx.body && from && Math.hypot(tgt.x - fx, tgt.y - fy) >= tgt.s.r * 0.25) {
      ddx = tgt.x - fx;
      ddy = tgt.y - fy;
    }
    const d = Math.hypot(ddx, ddy) || 1;
    // 位置を飛ばさず滑らせる。毎フレーム exp(-kbDecay·dt) 倍に減るとき、押される距離の合計が kb になる速さ
    const v = (kb * (1 - Math.exp(-ctx.motion.kbDecay * ctx.dt))) / ctx.dt;
    tgt.kbx += (ddx / d) * v;
    tgt.kby += (ddy / d) * v;
    if (pushy) tgt.shoveT = ctx.t + SHOVE_SEC;
  }
  if (ctx.rec)
    ctx.E.push({
      f: ctx.fi,
      from: src.i,
      hit: true,
      dmg: Math.round(dmg),
      g: blk > 0,
      crit: crit || undefined,
      rd: readCrit || undefined,
      ar: dull || undefined,
      fc: side || undefined,
      kind,
      sx: src.x,
      sy: src.y,
      tx: tgt.x,
      ty: tgt.y,
      // チーム戦だけ: 当たった相手の番号（1 対 1 は「撃った側でない方」なので入れない。記録の形を変えない）
      ...(ctx.team ? { to: tgt.i } : {}),
    });
}
