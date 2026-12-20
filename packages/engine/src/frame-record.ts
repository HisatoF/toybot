// フェーズ6：記録（rec=true のとき）
import type { FrameRecord } from '@toybot/types';
import { jetting } from './comet';
import type { Bomb, Machine } from './state';
import type { World } from './world';

const round3 = (v: number) => Math.round(v * 1000) / 1000;
/** 山なりに飛ぶ弾の姿: 0 = 砲弾、1 = 火を残す壺、2 = クラスター爆弾、3 = その子爆弾（ADR-208・209） */
const lobLook = (x: Bomb) => (x.sb.burn ? 1 : x.child ? 3 : x.sb.bomblets ? 2 : 0);

/**
 * 光線の予測線の先。狙いが相手を追う規則（beamLock）では、砲の向きへ狙い先までの長さだけ伸ばし、
 * 3つ目に「狙いが止まった（もうすぐ撃つ）」の 1/0 を入れる。砲の向きがまだないときは狙った所
 */
function aimLine(ctx: World, m: Machine): number[] {
  if (m.face === undefined) return [m.aimX, m.aimY];
  const L = Math.hypot(m.aimX - m.x, m.aimY - m.y);
  return [round3(m.x + Math.cos(m.face) * L), round3(m.y + Math.sin(m.face) * L), m.windT <= ctx.beamLock ? 1 : 0];
}

/** 記録ありのとき、このフレームの状態を記録に足す */
export function recordFrame(ctx: World, opening?: readonly Pick<Machine, 'x' | 'y'>[]): void {
  const { M, rec, F } = ctx;
  if (rec) {
    const snap = (m: Machine): unknown[] => {
      const row: unknown[] = [
        opening?.[m.i].x ?? m.x,
        opening?.[m.i].y ?? m.y,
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
        // ほうきぼしロケット（ADR-282）の噴射は、当たらない時間（下の dodgeT）が終わったあとも「回避」の構えのまま
        m.dodgeT > 0 || jetting(m) ? 'dodge' : m.guard ? 'guard' : null,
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
        ctx.t - m.lastHit <= 1.5 && m.chainN >= 2 ? m.chainN : 0,
        m.windAct === 'fire' && m.s.p.main.beam ? aimLine(ctx, m) : null,
      ];
      // 砲（ADR-169）・車体（ADR-205）・背負い物（ADR-229）の順。規則のない末尾の列は足さない。
      if (m.face !== undefined) row.push(round3(m.face));
      if (m.head !== undefined) {
        if (m.face === undefined) row.push(null);
        row.push(round3(m.head));
        if (m.sface !== undefined) row.push(round3(m.sface));
      }
      return row;
    };
    const fr: FrameRecord = {
      a: snap(M[0]),
      b: snap(M[1]),
      m: ctx.mines.map((m) => [m.x, m.y, m.o]),
      // 砲台の砲の向き（ADR-229）は、あるときだけ 4 つ目に足す
      tu: ctx.turrets.map((x) => (x.face !== undefined ? [x.x, x.y, x.o, round3(x.face)] : [x.x, x.y, x.o])),
      // 山なりに飛ぶ弾（主武器の砲撃・投げ込む爆弾）は、後ろに 投げた所 x, y・落ちるまでの秒数・弾の姿 を足す（ADR-208・209）
      bo: ctx.bombs.map((x) => [
        x.x,
        x.y,
        x.o,
        x.t,
        x.sb.radius,
        x.sb.sky ? 1 : 0,
        x.follow > 0 ? 1 : 0,
        ...(x.sx !== undefined ? [Math.round(x.sx), Math.round(x.sy!), x.t0!, lobLook(x)] : []),
      ]),
      cf: ctx.chaffs.map((g) => [g.x, g.y, g.o, g.life, g.rad]),
      pr: ctx.shots.map((p) => [p.x, p.y, p.o, p.size, p.shape, Math.atan2(p.vy, p.vx)]),
      mg: ctx.magnets.map((g) => [g.x, g.y, g.o, g.life, g.dv.mrad]),
    };
    // 装備の再使用待ち（主武器・サブ武器・装置・防御の順に、マシンごと 4 つ。0.1 秒刻みで切り上げ）。名札のアイコンに出す（ADR-197）
    const wait = (v: number) => (v > 0 ? Math.ceil(v * 10) : 0);
    fr.cd = [];
    for (const m of M) fr.cd.push(wait(m.cd), wait(m.scd), wait(m.placeCd), wait(m.guardCd));
    // チーム戦の 3 台目から（A の相棒・B の相棒）。1 対 1 の記録の形は変えない
    if (M.length > 2) {
      fr.x = M.slice(2).map(snap);
      // いま狙っている相手の番号（マシンの番号の順。描画が砲の向き・照準・弾の高さに使う）
      fr.tg = M.map((m) => m.tg ?? m.i ^ 1);
    }
    // 燃える地面は、燃えている間だけ足す（ADR-208）
    if (ctx.muds.length) fr.md = ctx.muds.map((g) => [g.x, g.y, g.o, round3(g.life), g.rad]);
    if (ctx.fires.length) fr.fr = ctx.fires.map((g) => [g.x, g.y, g.o, round3(g.life), g.rad]);
    // 癖パーツの置き物は、あるときだけ足す（今までの記録の形を変えない）
    if (ctx.decoys.length) fr.dc = ctx.decoys.map((g) => [g.x, g.y, g.o, g.life]);
    // 衝撃で動く障害物の位置（動く物のあるステージだけ。0.1 刻み）
    if (ctx.loose.length) {
      fr.ob = [];
      for (const L of ctx.loose) fr.ob.push(L.i, Math.round(L.o[0] * 10) / 10, Math.round(L.o[1] * 10) / 10);
    }
    // 壊れる障害物の残りの耐久の割合（壊れる物のあるステージだけ。0.01 刻み、ADR-181）
    if (ctx.brk.length) {
      fr.hp = [];
      for (const B of ctx.brk) fr.hp.push(B.i, Math.round((B.hp / B.max) * 100) / 100);
    }
    F.push(fr);
  }
}
