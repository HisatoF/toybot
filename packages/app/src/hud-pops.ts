/** 試合の記録から、命中の数字と短い合図を作る。描画の補間中は同じ行を使う。 */
import type { BattleEvent } from '@toybot/types';
import { FX_COLOR, impactOf, sameHit, specialFxOf, type BattleView } from '@toybot/render';
import { t } from './i18n';
import { specialName } from './special-text';

type Ev = BattleEvent & {
  hit?: boolean;
  boom?: boolean;
  g?: boolean;
  dmg?: number;
  ar?: boolean;
  crit?: boolean;
  rd?: boolean;
  kind?: string;
  special?: string;
  spEnd?: string;
  quiet?: boolean;
  sub?: boolean;
  charged?: number;
};

/** 副の特殊チップの合図を、主の合図より下げて出す量（px）。主の文字 1 行ぶん */
const SUB_POP_DROP = 24;

/** 発動名は効果の演出と同じ色。終了・無言の更新は回避の判定に渡さず、ほかの出来事だけ通常の表示に回す。 */
export function specialPop(ev: Pick<Ev, 'special' | 'spEnd' | 'quiet' | 'sub'>) {
  if (ev.spEnd !== undefined || (ev.special && ev.quiet)) return 'skip';
  if (!ev.special) return;
  const name = specialName(ev.special);
  return {
    text: ev.sub ? name : `${name}！`,
    color: FX_COLOR[specialFxOf(ev.special)],
    size: ev.sub ? 15 : 22,
    // 主と同時に効き始めても文字が重ならないよう、副は一段下に出す
    dy: ev.sub ? SUB_POP_DROP : 0,
  };
}

/** 読みの流れの文字の合図（読み勝ち → 撃ち返し → 読みクリティカル）。デザインの見本も同じ表から描く */
export const READ_POPS = {
  readWin: { color: '#9B8CFF', size: 22 },
  counterPop: { color: '#B9A8FF', size: 17 },
  readCritPop: { color: '#B9A8FF', size: 20 },
} as const;

interface Pop {
  text: string;
  color: string;
  size: number;
  life: number;
  dy?: number;
  shield?: boolean;
}

const CRIT_REPEAT = 10;
const CRIT_LIFE = 30;
// 表示中のクリティカルが連続の何発目かは、シークしても初撃を含めて判定する。
const HISTORY = Math.max(36, CRIT_LIFE + CRIT_REPEAT);

function damage(e: Ev, total: number, repeat: boolean): Pop | undefined {
  const shield = !!e.g;
  if (total <= 0) return shield ? { text: t('guardPop'), color: '#C9BCFF', size: 16, life: 20, shield } : undefined;
  if (e.crit)
    return {
      text: `${repeat ? '✦' : t(e.rd ? 'readCritPop' : 'critPop')} -${total}`,
      color: e.rd ? READ_POPS.readCritPop.color : '#FF8A5C',
      size: repeat ? 18 : READ_POPS.readCritPop.size,
      life: repeat ? 20 : CRIT_LIFE,
      shield,
    };
  const text = '-' + total;
  if (shield) return { text, color: '#C9BCFF', size: 17, life: 22, shield };
  if (e.ar) return { text, color: '#D5DFE6', size: 15, life: 18 };
  // 数字は合計、弾みと大きさは最も強かった 1 発に合わせる。
  const hit = impactOf(e);
  const color = e.kind === 'reflected' ? '#8FD3E8' : '#FFE08A';
  if (hit === 'heavy') return { text, color, size: 26, life: 28 };
  if (hit === 'solid') return { text, color, size: 21, life: 24 };
  return { text, color, size: 17, life: 20 };
}

function signal(e: Ev, counter: boolean): Pop | undefined {
  if (e.read && counter)
    return { text: `${t('readWin').replace(/[!！]$/, '')} → ${t('counterPop')}`, ...READ_POPS.counterPop, life: 36 };
  if (e.read) return { text: t('readWin'), ...READ_POPS.readWin, life: 36 };
  if (e.finish) return { text: `${t('finish')} ${e.n ?? ''}${t('hits')}`, color: '#FFC845', size: 20, life: 30 };
  if (e.launch) return { text: t('launched'), color: '#B8F0FF', size: 20, life: 30 };
  if (e.charged) return { text: `${t('chargedPop')} ×${e.charged}`, color: '#FFC845', size: 18, life: 24 };
  if (e.counter) return { text: t('counterPop'), ...READ_POPS.counterPop, dy: SUB_POP_DROP, life: 36 };
  if (e.out) return { text: t('outPop'), color: '#FF8A5C', size: 26, life: 36 };
  const chip = specialPop(e);
  if (chip && chip !== 'skip') return { ...chip, life: 36 };
}

type Row = Pop & { event: BattleEvent; x: number; y: number; follow?: number };
type Around = readonly { e: BattleEvent }[];

/** 記録はコマ順。同じ発生元・相手・効果の同時命中だけをまとめ、元の記録には書き込まない。 */
export function popRows(events: Around): Row[] {
  const rows: Row[] = [];
  let merged: Set<number> | undefined;
  for (let i = 0; i < events.length; i++) {
    if (merged?.has(i)) continue;
    const e = events[i].e as Ev;
    const follow = e.charged || e.special ? e.from : undefined;
    if (follow === undefined && (typeof e.tx !== 'number' || typeof e.ty !== 'number')) continue;
    let pop: Pop | undefined,
      event = e;
    if (e.hit === true && !e.boom && typeof e.dmg === 'number') {
      let total = e.dmg;
      for (let j = i + 1; j < events.length && events[j].e.f === e.f; j++) {
        const b = events[j].e as Ev;
        if (typeof b.dmg !== 'number' || !sameHit(e, b)) continue;
        (merged ??= new Set()).add(j);
        total += b.dmg;
        if (b.dmg > event.dmg!) event = b;
      }
      // 同じ機体へのクリティカルが続くときは、最初の文字を残し、後続を星で示す。
      let repeat = false;
      if (e.crit) {
        for (let j = i - 1; j >= 0 && e.f - events[j].e.f <= CRIT_REPEAT; j--) {
          const prev = events[j].e;
          if (prev.hit && prev.crit && !prev.boom && prev.from === e.from && prev.to === e.to && !!prev.rd === !!e.rd) {
            repeat = true;
            break;
          }
        }
      }
      pop = damage(event, total, repeat);
    } else if (e.hit === false) {
      // 読み勝ちと回避は同じ位置に二重表示しない。近接の空振りには攻撃元の座標がない。
      if (events.some(({ e: b }) => b.f === e.f && b.read && b.tx === e.tx && b.ty === e.ty)) continue;
      const miss = e.kind === 'main' && e.sx === undefined && e.sy === undefined;
      pop = { text: t(miss ? 'missed' : 'dodged'), color: '#F3F1EA', size: 14, life: 20 };
    } else {
      // 読み勝ちの直後に押し戻されていても、同じコマに同じ台の待ちが消えたら一つの合図にする。
      let counter = !!e.counter;
      if (e.read || e.counter) {
        for (let j = i + 1; j < events.length && events[j].e.f === e.f; j++) {
          const b = events[j].e;
          if (b.from !== e.from || !(b.read || b.counter)) continue;
          (merged ??= new Set()).add(j);
          if (b.read && !event.read) event = b;
          if (b.counter) counter = true;
        }
      }
      pop = signal(event, counter);
    }
    const point = event.read ? event : e;
    if (pop) rows.push({ ...pop, event, x: Number(point.tx ?? 0), y: Number(point.ty ?? 0), follow });
  }
  return rows;
}

export class PopTrack {
  private frame = -1;
  private count = 0;
  private rows: Row[] = [];

  reset() {
    this.frame = -1;
    this.rows = [];
  }

  at(view: BattleView, clock: number, count: number) {
    const f = Math.floor(clock);
    if (f !== this.frame || count !== this.count) {
      const rows = popRows(view.eventsAround(f, HISTORY));
      this.rows = rows.filter(({ event, life }, i) => {
        if (f - event.f >= life) return false;
        if (!event.read && !event.counter) return true;
        // 次の読みか読みクリティカルに引き継ぐ。短い後続の数字が消えた後も、先の合図は復活させない。
        for (let j = i + 1; j < rows.length; j++) {
          const next = rows[j].event;
          if (next.from !== event.from || next.f === event.f) continue;
          if (next.read || next.counter || (next.hit && next.crit && next.rd)) return false;
        }
        return true;
      });
      this.frame = f;
      this.count = count;
    }
    return this.rows;
  }
}
