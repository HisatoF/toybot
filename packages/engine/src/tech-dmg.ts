// サイズの技（ADR-216）のうち、命中と発射から見る部分（combat・weapons から読む。chips に頼らない）
import type { Machine } from './state';

/** 技が出ているか（eff を渡すと、その技が出ているか） */
export const techOn = (me: Machine, eff?: string): boolean =>
  !!me.tech && (me.techT ?? 0) > 0 && (!eff || me.tech.eff === eff);

/** 傷の種類（適応が見分ける3つ）: 爆風・近接・弾 */
const kindOf = (src: Machine, kind: string, boom?: boolean) =>
  boom ? 'blast' : kind === 'main' && src.s.p.main.melee ? 'melee' : 'shot';
const most = (r?: Record<string, number>) => {
  let k: string | undefined,
    v = 0;
  for (const [a, b] of Object.entries(r ?? {}))
    if (b > v) {
      k = a;
      v = b;
    }
  return k;
};

/**
 * 技で変わる傷の倍率（燃える地面・押し込みの傷・着地の揺れは変えない）。適応のために受けた傷の種類も数える。
 * 返すのは掛ける倍率と、押す力を消すか
 */
export function techDmg(src: Machine, tgt: Machine, dmg: number, kind: string, boom?: boolean): [number, boolean] {
  if (!src.tech && !tgt.tech) return [1, false];
  let k = 1,
    still = false;
  const c = kindOf(src, kind, boom),
    direct = kind !== 'pin' && kind !== 'quake';
  if (direct && techOn(src, 'siege')) k *= src.tech!.dmg ?? 1;
  if (direct && techOn(src, 'adapt') && most(src.recv) === c) k *= src.tech!.out ?? 1;
  if (techOn(tgt, 'siege')) {
    k *= tgt.tech!.take ?? 1;
    still = true;
  }
  if (techOn(tgt, 'adapt') && most(tgt.recv) === c) k *= tgt.tech!.take ?? 1;
  // 適応が覚える「受けた傷」（技を付けているマシンだけ）
  if (tgt.tech?.eff === 'adapt' && dmg > 0) {
    tgt.recv = tgt.recv ?? {};
    tgt.recv[c] = (tgt.recv[c] ?? 0) + dmg * k;
  }
  return [k, still];
}
