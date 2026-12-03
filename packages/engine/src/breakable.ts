// 壊れる障害物（積み木の塔など。ADR-181）。
// hisato:「壊せる障害物があるステージも作ろう」
// - 壊れるのは、データで耐久（props の hp）が付いた物だけ。耐久のない物は今までどおり壊れない
// - 減らすのは: 弾が当たった傷（p.dmg）と、爆発（弾の爆風・爆弾）の傷。マシンの体当たりでは減らない
// - 耐久が 0 になったら ctx.obs から外す（見通し・弾・隠れる・ぶつかりは ctx.obs を読むので、その場で通れるようになる）
// - 攻撃の判断では、壊れる物は初めから無いものとして見る（ctx.solid に入れない）。弾は実際には当たって削る
import type { World } from './world';
import type { Obstacle } from '@toybot/types';

/** 障害物 o に傷 dmg を入れる。壊れる物でなければ何もしない。(x, y) は当たった所（記録の出来事に入れる） */
export function hurtProp(ctx: World, o: Obstacle, dmg: number, from: number, x: number, y: number): void {
  const B = ctx.brk.find((b) => b.o === o);
  if (!B || B.hp <= 0 || !(dmg > 0)) return;
  B.hp -= dmg;
  if (B.hp > 0) return;
  B.hp = 0;
  const k = ctx.obs.indexOf(o);
  if (k >= 0) ctx.obs.splice(k, 1);
  ctx.loose = ctx.loose.filter((L) => L.o !== o);
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from, brk: B.i, tx: o[0], ty: o[1], rad: o[2], sx: x, sy: y });
}

/** 爆発: 中心 (x, y)・半径 rad の中にある壊れる物に、傷 dmg を入れる（近さによらず同じ） */
export function blastBreak(ctx: World, x: number, y: number, rad: number, dmg: number, from: number): void {
  for (const B of ctx.brk.slice())
    if (B.hp > 0 && Math.hypot(B.o[0] - x, B.o[1] - y) < rad + B.o[2]) hurtProp(ctx, B.o, dmg, from, x, y);
}
