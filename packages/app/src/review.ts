/**
 * 試合の振り返り（結果の札に出す）。負けた理由が分かって組み直せるように、記録から2つを取り出す:
 * - 何にやられたか: 受けたダメージを、相手のどのパーツ・行動から受けたかで分ける
 * - 作戦の働き: 自分のチップ1枚ずつが、試合の何割の時間で選ばれたか（効果が続いた時間とは別）
 * - 攻撃が止められた所（ADR-237）: 撃った弾の行方・構えと装甲で減った傷・撃てなかった時間。エンジンが数えた内訳（stop）から
 * 対戦の計算はしない。記録（毎フレームの「選ばれたチップの番号」と命中の出来事）だけを読む。
 */
import type { Contribution, UnusedChip } from '@toybot/engine';
import { contributionView, type ContributionView } from './contribution';
import { chipReason } from './chip-reason';
import { GAME_DATA } from '@toybot/data';
import type { BattleRecord } from '@toybot/record';
import type { BattleEvent, Build, FrameRecord, Role, StopIdle, StopShot, StopTally } from '@toybot/types';
import { ROLES } from '@toybot/types';
import { actionName, condName, partName, t } from './i18n';

/** 受けたダメージの出どころ1つ: 相手のどの口（主武器・サブ・装置・足回り）か、ジャンプ・はね返しか。足回りは、噴射の跡の火（ADR-282） */
export interface Hurt {
  from: 'main' | 'sub' | 'device' | 'legs' | 'jump' | 'reflect' | 'pin';
  dmg: number;
  /** 受けたダメージ全体に占める割合（0〜1） */
  share: number;
}
/** チップ1枚の働き */
export interface ChipUse {
  role: Role;
  /** その役割の中で上から何枚目か（0 から） */
  n: number;
  if: string;
  do: string;
  /** 試合の時間のうち、このチップが選ばれていた割合（0〜1） */
  share: number;
  /** 前の対戦の判断を集計できていて、一度も選ばれなかったときだけ。 */
  unused?: UnusedChip;
}
/**
 * 攻撃が止められた所の 1 行（ADR-237）。kind ごとに割合の分母が違う:
 * hit・miss = 撃った物の数のうち、cut = 当てた傷（減らされる前）のうち、idle = 試合の時間のうち
 */
export interface StopRow {
  kind: 'hit' | 'miss' | 'cut' | 'idle';
  key: StopShot | StopIdle | 'cut';
  share: number;
}
export interface Review {
  contribution?: { me: Build; tally: Contribution; total: number };
  hurt: Hurt[];
  chips: ChipUse[];
  /** 攻撃が止められた所。エンジンの内訳がない記録（古い記録など）にはない */
  stop?: StopRow[];
}

/** 外れ・撃てない時間は、これより小さい割合なら出さない（目立つ所だけ） */
const STOP_MIN = 0.05;
/** 外れの理由は多い順にいくつまで出すか */
const STOP_MISSES = 2;

/** 内訳と左右の命中率は、行方が確定した攻撃だけを同じ分母で数える。 */
export function shotCounts(stop?: StopTally) {
  const shot = stop?.shot ?? {};
  return { hits: shot.hit ?? 0, shots: Object.values(shot).reduce((n, x) => n + (x ?? 0), 0) };
}

/**
 * 止められた内訳を、結果の札に出す行にする: 当たり・多い外れ 2 つ・構えと装甲で減った傷・いちばん長く撃てなかった理由。
 * dealt = 実際に通った傷、t = 試合の秒数
 */
export function stopRows(st: StopTally, dealt: number, t: number): StopRow[] {
  const { shots, hits } = shotCounts(st);
  const rows: StopRow[] = [];
  if (shots) {
    rows.push({ kind: 'hit', key: 'hit', share: hits / shots });
    const misses = (Object.entries(st.shot) as [StopShot, number][])
      .filter(([k, n]) => k !== 'hit' && n / shots >= STOP_MIN)
      .sort((a, b) => b[1] - a[1])
      .slice(0, STOP_MISSES);
    for (const [key, n] of misses) rows.push({ kind: 'miss', key, share: n / shots });
  }
  const cut = st.cut.guard + st.cut.armor;
  if (cut > 0 && cut / (dealt + cut) >= STOP_MIN) rows.push({ kind: 'cut', key: 'cut', share: cut / (dealt + cut) });
  const idle = (Object.entries(st.idle) as [StopIdle, number][]).sort((a, b) => b[1] - a[1])[0];
  if (idle && t > 0 && idle[1] / t >= STOP_MIN)
    rows.push({ kind: 'idle', key: idle[0], share: Math.min(1, idle[1] / t) });
  return rows;
}

/** 命中の種類（記録の kind）が、相手のどこから来たか。ここにない種類はサブ武器 */
const SOURCE: Record<string, Hurt['from']> = {
  main: 'main',
  // 主武器の山なりの砲撃（ADR-208）
  mortar: 'main',
  mine: 'device',
  turret: 'device',
  spring: 'device',
  quake: 'jump',
  pin: 'pin',
  reflected: 'reflect',
  reflect: 'reflect',
};
/** 記録の1台ぶん（frame-record.ts の並び）で、役割ごとの「選ばれたチップの番号」が入っている位置 */
const RULE_AT: Record<Role, number> = { mv: 6, at: 7, df: 8 };

/**
 * side（0=A・1=B）から見た振り返り。me はその側の構成（チップの中身を読む）。
 * 記録にフレームや出来事が無ければ（結果だけの記録）、中身は空
 */
export function reviewOf(
  frames: FrameRecord[] | undefined,
  events: BattleEvent[] | undefined,
  me: Build,
  side: 0 | 1,
  /** エンジンが数えた、自分の攻撃が止められた内訳と試合の秒数（ADR-237）。なければ「止められた所」は出さない */
  stop?: StopTally,
  t = 0,
): Review {
  const by = new Map<Hurt['from'], number>();
  let total = 0;
  for (const e of (events ?? []) as (BattleEvent & {
    hit?: boolean;
    dmg?: number;
    kind?: string;
    via?: Hurt['from'];
  })[]) {
    if (!e.hit || !e.dmg || e.from !== 1 - side) continue;
    // 燃える地面の傷（ADR-208）は、火を付けた武装の枠（via）に数える
    const src = (e.kind === 'burn' && e.via) || (SOURCE[e.kind ?? ''] ?? 'sub');
    by.set(src, (by.get(src) ?? 0) + e.dmg);
    total += e.dmg;
  }
  const hurt = [...by.entries()]
    .map(([from, dmg]) => ({ from, dmg, share: total ? dmg / total : 0 }))
    .sort((a, b) => b.dmg - a.dmg);

  const key = side === 0 ? 'a' : 'b';
  const chips: ChipUse[] = [];
  // フレームがあるときだけ集計する。全札が 0% でも「出番なし」という記録になる。
  if (frames?.length) {
    for (const role of ROLES) {
      const count = new Array<number>(me.chips[role].length).fill(0);
      for (const f of frames) {
        const k = f[key][RULE_AT[role]] as number;
        if (k >= 0 && k < count.length) count[k]++;
      }
      me.chips[role].forEach((c, i) => chips.push({ role, n: i, if: c.if, do: c.do, share: count[i] / frames.length }));
    }
  }
  let dealt = 0;
  for (const e of (events ?? []) as (BattleEvent & { hit?: boolean; dmg?: number })[])
    if (e.hit && e.dmg && e.from === side) dealt += e.dmg;
  return { hurt, chips, ...(stop ? { stop: stopRows(stop, dealt, t) } : {}) };
}

/** 最後の自分の試合の振り返り（ガレージの作戦タブで、チップごとの出番を出す。chip-cards.ts） */
let last: Review | null = null;
/** 振り返りを覚えておく。null なら前の試合の出番を消す。 */
export const keepReview = (r: Review | null): Review | null => (last = r);

/** 観戦では自分の記録を変えない。チーム戦では 1 対 1 の内訳を出せないので、前回分も残さない。 */
export function reviewForMatch(
  rec: BattleRecord,
  mine: boolean,
  stop?: StopTally,
  unused?: readonly UnusedChip[],
  contribution?: Review['contribution'],
): Review | null {
  if (!mine) return null;
  if (rec.input.mates || !rec.frames?.length) return keepReview(null);
  const review = reviewOf(rec.frames, rec.events, rec.input.a, 0, stop, rec.result.t);
  if (contribution) review.contribution = contribution;
  for (const reason of unused ?? []) {
    const row = review.chips.find((c) => c.role === reason.role && c.n === reason.n);
    if (row?.share === 0) row.unused = reason;
  }
  return keepReview(review);
}

type Rule = Pick<ChipUse, 'if' | 'do'>;
/** 前の試合で同じ札が選ばれた時間の割合。同じ条件・行動を複数並べたときは、同じ札の中で上から何枚目かで照合する。 */
export function lastUse(role: Role, c: Rule, earlier: readonly Rule[] = []): number | undefined {
  return lastChip(role, c, earlier)?.share;
}
export function lastChip(role: Role, c: Rule, earlier: readonly Rule[] = []): ChipUse | undefined {
  const same = (x: Rule) => x.if === c.if && x.do === c.do;
  const n = earlier.filter(same).length;
  return last?.chips.filter((x) => x.role === role && same(x))[n];
}

/** 結果とガレージで同じ割合を示す。一瞬だけ選ばれた札にも 0% と書かない。 */
export function percent(share: number): string {
  return share > 0 && share < 0.005 ? '<1%' : Math.round(share * 100) + '%';
}

/** 結果の札に出す形（訳した名前と割合）。hurt は多い順に上位3つ、chips は役割ごとに上から */
export interface ReviewView {
  contribution?: ContributionView;
  hurt: { name: string; share: number }[];
  /** key・n = どの札か（役割と、その中で上から何枚目か。押すと作戦タブのその札へ） */
  chips: { role: string; key: Role; n: number; text: string; share: number; reason?: ReturnType<typeof chipReason> }[];
  /** 攻撃が止められた所（kind で棒の色を変える）。なければ出さない */
  stop?: { kind: StopRow['kind']; name: string; share: number }[];
}
/** 止められた所の行の名前（i18n-play.ts の鍵） */
const STOP_NAME = {
  hit: 'rvsHit',
  dodge: 'rvsDodge',
  range: 'rvsRange',
  out: 'rvsOut',
  wall: 'rvsWall',
  prop: 'rvsProp',
  air: 'rvsAir',
  aim: 'rvsAim',
  cut: 'rvsCut',
  far: 'rvsFar',
  turn: 'rvsTurn',
  los: 'rvsLos',
} as const;

/** 振り返りを、画面に出す名前にする。opp は相手の構成（どのパーツに削られたかの名前に使う） */
export function reviewView(rv: Review, opp: Build): ReviewView {
  const { parts, conditions, actions } = GAME_DATA;
  const part = (slot: 'main' | 'sub' | 'device' | 'legs') =>
    partName(opp[slot], parts[slot][opp[slot]]?.name ?? opp[slot]);
  const name = (h: Hurt) => {
    if (h.from === 'jump') return t('rvJump');
    if (h.from === 'reflect') return t('rvReflect');
    if (h.from === 'pin') return t('rvPin');
    return part(h.from);
  };
  const role = { mv: t('roleMv'), at: t('roleAt'), df: t('roleDf') };
  return {
    ...(rv.contribution
      ? { contribution: contributionView(rv.contribution.me, rv.contribution.tally, rv.contribution.total) }
      : {}),
    hurt: rv.hurt.slice(0, 3).map((h) => ({ name: name(h), share: h.share })),
    chips: rv.chips.map((c) => ({
      role: role[c.role],
      key: c.role,
      n: c.n,
      text: `${condName(c.if, conditions[c.if]?.name ?? c.if)} → ${actionName(c.do, actions[c.do]?.name ?? c.do)}`,
      share: c.share,
      ...(c.unused ? { reason: chipReason(c.unused) } : {}),
    })),
    ...(rv.stop ? { stop: rv.stop.map((s) => ({ kind: s.kind, name: t(STOP_NAME[s.key]), share: s.share })) } : {}),
  };
}
