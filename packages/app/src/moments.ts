/**
 * 試合の山場（実況の札に出す）。記録の耐久の動きだけから決める:
 * 先制・逆転・追い上げ・どちらもあとわずか。対戦の計算はしない（再生位置から引けるので、巻き戻しても同じ）。
 * 2,208 試合の記録では 64% が優勢の入れ替わりなしだった一方、接戦（勝った側の残り 25% 未満）は 41%。
 * 「差が詰まった」「入れ替わった」を言葉で拾って、起伏を目に見えるようにする。
 */
export type MomentKind = 'first' | 'turn' | 'chase' | 'clutch';
export interface Moment {
  /** 起きたフレーム */
  f: number;
  kind: MomentKind;
  /** 主役の側（0=A・1=B）。どちらでもなければ -1 */
  side: 0 | 1 | -1;
}

const FPS = 30;
/** 優勢と見なす耐久の割合の差（これ未満は互角） */
const EDGE = 0.05;
/** 札と札の間（同じ時に重ねない） */
const GAP = 2 * FPS;

/**
 * hp は毎フレームの [A の耐久, B の耐久]、max は最大の耐久。山場を起きた順に返す
 */
export function momentsOf(hp: readonly (readonly [number, number])[], max: readonly [number, number]): Moment[] {
  const out: Moment[] = [];
  const push = (f: number, kind: MomentKind, side: 0 | 1 | -1) => {
    const last = out[out.length - 1];
    // 直前の札と近すぎるときは、逆転だけ上書きで通す（いちばん伝えたい出来事）
    if (last && f - last.f < GAP) {
      if (kind === 'turn') out[out.length - 1] = { f, kind, side };
      return;
    }
    out.push({ f, kind, side });
  };
  const diff = (f: number) => hp[f][0] / max[0] - hp[f][1] / max[1];
  let lead = 0; // 1: A が優勢、-1: B が優勢、0: まだ互角
  let first = false,
    clutch = false,
    lastChase = -1e9;
  for (let f = 1; f < hp.length; f++) {
    const d = diff(f);
    if (!first && (hp[f][0] < hp[0][0] || hp[f][1] < hp[0][1])) {
      first = true;
      push(f, 'first', hp[f][1] < hp[0][1] ? 0 : 1);
    }
    const now = d > EDGE ? 1 : d < -EDGE ? -1 : lead;
    if (now !== lead) {
      if (lead !== 0) push(f, 'turn', now === 1 ? 0 : 1);
      lead = now;
    }
    // 追い上げ: 負けている側が、4 秒で差を 2 割ぶん詰めた（まだ入れ替わってはいない）
    const back = f - 4 * FPS;
    if (back >= 0 && lead !== 0 && f - lastChase > 6 * FPS) {
      const was = diff(back) * lead,
        is = d * lead;
      if (was - is >= 0.2 && is > 0) {
        lastChase = f;
        push(f, 'chase', lead === 1 ? 1 : 0);
      }
    }
    if (!clutch && hp[f][0] > 0 && hp[f][1] > 0 && hp[f][0] / max[0] < 0.25 && hp[f][1] / max[1] < 0.25) {
      clutch = true;
      push(f, 'clutch', -1);
    }
  }
  return out;
}

/** 再生位置 i で出す山場（出してから life フレームの間）。なければ null。age は 0〜1 */
export function momentAt(ms: readonly Moment[], i: number, life = 48): { m: Moment; age: number } | null {
  for (let k = ms.length - 1; k >= 0; k--) {
    const m = ms[k];
    if (m.f > i) continue;
    return i - m.f < life ? { m, age: (i - m.f) / life } : null;
  }
  return null;
}
