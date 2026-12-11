/**
 * 強さの分析軸（ADR-132）。マシンスペック（机上の値）と、自動対戦の集計（Tally）。
 * profile.ts が使い、重い対戦は pool.ts で並列に回す。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { matchTags } from '@toybot/data/analysis';
import { sim, stats } from '@toybot/engine';
import type { Build, MachineSpec, MatchTag, Part, Role } from '@toybot/types';

function weaponDps(p: Part): number {
  if (!p.dmg || !p.cd) return 0;
  const shots =
    (p.salvo ?? p.sh?.n ?? 1) * (p.sh?.burst ?? 1) +
    (p.sh?.cluster?.n ?? 0) +
    (p.bomblets ? p.bomblets.n * p.bomblets.k : 0);
  return (p.dmg * shots) / (p.cd + (p.aim ?? 0) + (p.lwind ?? 0) + (p.delay ?? 0));
}

export function spec(b: Build): MachineSpec {
  const s = stats(GAME_DATA, b);
  const main = weaponDps(s.p.main),
    sub = s.p.sub.noAuto ? 0 : weaponDps(s.p.sub);
  return {
    hp: s.hp,
    spd: s.spd,
    dps: Math.round((main + sub) * 10) / 10,
    range: s.p.main.range ?? 0,
    wRoom: s.wcap - s.weight,
    oRoom: s.ocap - s.output,
  };
}

/** 対戦の集計 */
export interface Tally {
  w: number;
  n: number;
  dealt: number;
  taken: number;
  hits: number;
  shots: number;
  ko: number;
  tag: Record<MatchTag, [number, number]>;
  /** 見張るチップが1回でも発動した試合の数と、発動の合計 */
  firedMatches: number;
  fires: number;
}

/** 1 試合の結果: [勝ち(1/0.5/0), KO 勝ち(1/0), 与えた傷, 受けた傷, 当てた数, 撃った数, 見張るチップの発動数] */
export type MatchRes = number[];

/**
 * 1つの対戦ジョブ：構成を全 NPC × 全ステージ × seeds で戦わせる。watch は発動を数えるチップ。
 * known[k] があれば、k 番目の NPC との試合は測らずにそれを使う（前に測った結果。match-cache.ts）
 */
export interface Job {
  build: Build;
  seeds: number;
  watch?: { role: Role; i: number };
  known?: (MatchRes[] | null)[];
}

/** k 番目の NPC との試合（全ステージ × seeds）。シードは k より前の試合の数で決まる */
export function playNpc({ build: me, seeds, watch }: Job, k: number): MatchRes[] {
  const stages = Object.keys(GAME_DATA.stages),
    out: MatchRes[] = [];
  let n = k * stages.length * seeds;
  for (const st of stages)
    for (let s = 1; s <= seeds; s++) {
      const x = sim(GAME_DATA, me, NPCS[k], st, s * 7919 + n, false);
      const m = x.M[0];
      out.push([
        x.win === 0 ? 1 : x.win === -1 ? 0.5 : 0,
        x.win === 0 && x.ko ? 1 : 0,
        m.dealt,
        m.taken,
        m.hits,
        m.shots,
        watch ? (m.fired[watch.role][watch.i] ?? 0) : 0,
      ]);
      n++;
    }
  return out;
}

/** ジョブを集計する。fresh = 今回測った NPC ごとの結果（保存用。known から使った分は null） */
export function tally(job: Job): Tally & { fresh: (MatchRes[] | null)[] } {
  const t: Tally = { w: 0, n: 0, dealt: 0, taken: 0, hits: 0, shots: 0, ko: 0, tag: {}, firedMatches: 0, fires: 0 };
  const stages = Object.keys(GAME_DATA.stages),
    fresh: (MatchRes[] | null)[] = [];
  NPCS.forEach((npc, k) => {
    const known = job.known?.[k];
    const rs = known ?? playNpc(job, k);
    fresh.push(known ? null : rs);
    const tags = matchTags(GAME_DATA, npc);
    rs.forEach(([w, ko, dealt, taken, hits, shots, f], x) => {
      const st = stages[Math.floor(x / job.seeds)];
      t.w += w;
      t.n++;
      t.dealt += dealt;
      t.taken += taken;
      t.hits += hits;
      t.shots += shots;
      t.ko += ko;
      if (job.watch) {
        t.fires += f;
        if (f > 0) t.firedMatches++;
      }
      for (const g of [...tags, `stage.${st}`]) {
        const c = (t.tag[g] ??= [0, 0]);
        c[0] += w;
        c[1]++;
      }
    });
  });
  return { ...t, fresh };
}

/** 物差しごとの相手の数（ステージは数えない） */
export function tagOpponents(): Record<MatchTag, number> {
  const c: Record<MatchTag, number> = {};
  for (const n of NPCS) for (const g of matchTags(GAME_DATA, n)) c[g] = (c[g] ?? 0) + 1;
  return c;
}

export const r2 = (x: number) => Math.round(x * 100) / 100;
const rate = (c: [number, number] | undefined) => (c ? c[0] / c[1] : 0);

/** 比べる相手（基準）との差。lift = 勝率の差、byTag = 物差しごとの差 − lift（minOpp 体未満の物差しは除く） */
export function diff(t: Tally, b: Tally, minOpp: number): { lift: number; byTag: Record<MatchTag, number> } {
  const opp = tagOpponents();
  const lift = t.w / t.n - b.w / b.n;
  const byTag: Record<MatchTag, number> = {};
  for (const g of Object.keys(t.tag).sort())
    if ((opp[g] ?? Infinity) >= minOpp) byTag[g] = r2(rate(t.tag[g]) - rate(b.tag[g]) - lift);
  return { lift: r2(lift), byTag };
}
