/** 結果から見直す場面。記録にある命中・回避と選ばれたチップだけを読み、対戦を計算し直さない。 */
import { machineRow, readMachine, type BattleRecord } from '@toybot/record';
import { BIG_HIT, FPS } from '@toybot/render';
import { ROLES, type Chip, type Role } from '@toybot/types';
import { elapsed } from './hud-playback';

export interface ReplayMoment {
  kind: 'hit' | 'dodge' | 'finish';
  frame: number;
  seconds: number;
  /** そのコマに受けた傷の合計。決着の直前に最大の傷を受けたときは決着にまとめる。 */
  damage?: number;
}

export interface ActiveChip extends Chip {
  role: Role;
  /** その役割の中で上から何枚目か（0 始まり）。 */
  n: number;
}

/** 選択中の札を取り出す。手動・既定の行動や、観戦で伏せられた札は、見えている動きから推測しない。 */
export function activeChips(rec: BattleRecord, frame: number, side: 0 | 1 = 0): ActiveChip[] {
  const fr = rec.frames?.[Math.floor(frame)];
  if (!fr) return [];
  const { rule } = readMachine(machineRow(fr, side));
  const chips = (side === 0 ? rec.input.a : rec.input.b).chips;
  const result: ActiveChip[] = [];
  for (const role of ROLES) {
    const n = rule[role];
    if (!Number.isInteger(n) || n < 0) continue;
    const chip = chips?.[role]?.[n];
    if (chip) result.push({ role, n, if: chip.if, do: chip.do });
  }
  return result;
}

/** 大被弾・回避・決着をそれぞれ最大 1 つ、時刻順に返す。半秒以内の出来事は同じ場面で見る。 */
export function replayMoments(rec: BattleRecord, side: 0 | 1 = 0): ReplayMoment[] {
  const { frames, input, result } = rec;
  if (!frames?.length) return [];
  const end = frames.length - 1;
  const time = (frame: number) => elapsed(frame, end, result.t);
  const close = (a: number, b: number) => Math.abs(a - b) <= FPS / 2;
  const damage = new Map<number, number>();
  const evaded = new Set<number>();
  for (const e of rec.events ?? []) {
    if (!Number.isInteger(e.f) || e.f < 0 || e.f > end) continue;
    if (e.from === side && e.read) evaded.add(e.f);
    // チーム戦では相棒の被弾を自分のものにしない。1 対 1 の記録は相手の番号を省く。
    const target = e.to ?? (input.mates ? undefined : 1 - e.from);
    if (target !== side || e.boom) continue;
    if (e.hit === true && typeof e.dmg === 'number' && e.dmg > 0) {
      damage.set(e.f, (damage.get(e.f) ?? 0) + e.dmg);
    }
    // 回避でかわした命中には攻撃元の座標がある。近接の空振りとは区別する。
    if (e.hit === false && e.sx !== undefined && e.sy !== undefined) evaded.add(e.f);
  }

  const finish: ReplayMoment = { kind: 'finish', frame: end, seconds: time(end) };
  const moments = [finish];
  let peak: ReplayMoment | undefined;
  for (const [frame, total] of damage) {
    if (total >= BIG_HIT && total > (peak?.damage ?? 0))
      peak = { kind: 'hit', frame, seconds: time(frame), damage: total };
  }
  if (peak) {
    if (close(peak.frame, end)) finish.damage = peak.damage;
    else moments.push(peak);
  }

  // 回避の開始を拾い、実際にかわした回避があればそちらを優先する。
  let start: number | undefined;
  let dodge: number | undefined;
  for (let f = 0; f <= end; f++) {
    const m = readMachine(machineRow(frames[f], side));
    if (!m.dodging && m.defensePose !== 'dodge') {
      start = undefined;
      continue;
    }
    start ??= f;
    if (close(start, end) || (peak && close(start, peak.frame))) continue;
    dodge ??= start;
    if (evaded.has(f)) {
      dodge = start;
      break;
    }
  }
  if (dodge !== undefined) moments.push({ kind: 'dodge', frame: dodge, seconds: time(dodge) });
  return moments.sort((a, b) => a.frame - b.frame);
}
