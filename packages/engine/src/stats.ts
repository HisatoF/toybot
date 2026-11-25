import type { ActionKey, Build, Frame, FrameSize, GameData, JumpSpec, Part, SizeScale, Slot } from '@toybot/types';
import { SLOTS } from '@toybot/types';

/**
 * 対戦計算の中で使うパーツの見方。項目がすべてあるものとして扱う。
 * 実際には差し込み口ごとに無い項目は undefined なので、sim はパーツの種類（melee・sh・guard など）を
 * 確かめてから使う。試作の書き方をそのまま移したための型で、種類ごとの型に分けるのは次の段。
 */
export type ResolvedPart = { [K in keyof Part]-?: Exclude<Part[K], undefined> };

/** 構成から計算したマシンの性能 */
export interface MachineStats {
  f: Frame;
  /** 相性ボーナスと大きさの倍率を反映した、差し込み口ごとのパーツ */
  p: Record<Slot, ResolvedPart>;
  /** 相性の良い差し込み口 */
  fits: Slot[];
  hp: number;
  spd: number;
  weight: number;
  output: number;
  wcap: number;
  ocap: number;
  /** 出力が上限以内か */
  valid: boolean;
  /** 重量が上限を超えているか（超えると遅くなる） */
  overW: boolean;
  noKB: boolean;
  acts: ActionKey[];
  r: number;
  jump: JumpSpec | null;
}

/** 武装はマシンの大きさに合わせたサイズになる：Sは小さく速い弾、Lは大きく重い弾 */
export function sized(e: Part, z: FrameSize, scale: Record<FrameSize, SizeScale>): Part {
  const k = scale[z];
  if (!e || !e.name || e.name === 'なし' || z === 'M') return e;
  const x: Part = Object.assign({}, e);
  if (x.dmg) x.dmg = x.dmg * k.dmg;
  if (x.cd) x.cd = x.cd * k.cd;
  if (x.radius) x.radius = x.radius * k.splash;
  if (x.melee) x.range = (x.range as number) * k.size;
  if (x.trig == null && x.max) x.trig = 14 * k.size;
  if (x.sh) {
    x.sh = Object.assign({}, x.sh, { size: x.sh.size * k.size, spd: x.sh.spd * k.spd });
    if (x.sh.splash) x.sh.splash *= k.splash;
    if (x.sh.cluster)
      x.sh.cluster = Object.assign({}, x.sh.cluster, {
        size: x.sh.cluster.size * k.size,
        splash: x.sh.cluster.splash * k.splash,
      });
  }
  return x;
}

export function stats(data: GameData, b: Build): MachineStats {
  const f = data.frames[b.frame],
    p = {} as Record<Slot, ResolvedPart>,
    fits: Slot[] = [];
  let weight = 0,
    output = 0,
    hp = f.hp,
    mul = 1,
    noKB = false;
  for (const s of SLOTS) {
    const base = data.parts[s][b[s]];
    const hit = base.fit === b.frame;
    if (hit) fits.push(s);
    let e: Part = hit ? Object.assign({}, base, base.bonus) : base;
    if (s === 'main' || s === 'sub' || s === 'device') e = sized(e, b.frame, data.sizeScale);
    p[s] = e as ResolvedPart;
    weight += e.w;
    output += e.o;
    if (e.hp) hp += e.hp;
    if (e.mul) mul *= e.mul;
    if (e.noKB) noKB = true;
  }
  // 追加オプションの癖も出力を使う（ADR-119）
  for (const list of Object.values(b.opts ?? {})) for (const k of list ?? []) output += data.quirks?.[k]?.o ?? 0;
  const over = weight > f.wcap ? f.wcap / weight : 1;
  const acts = SLOTS.map((s) => p[s].act).filter((a): a is ActionKey => Boolean(a));
  if (f.jump) acts.push('jump');
  // 着地の衝撃波は積んだ重さで変わる（重く積むほど広く強い）
  const jw = 0.7 + 0.6 * Math.min(1, weight / f.wcap),
    jump = f.jump
      ? Object.assign({}, f.jump, { rad: f.jump.rad * jw, kb: f.jump.kb * jw, dmg: f.jump.dmg * jw })
      : null;
  return {
    f,
    p,
    fits,
    hp,
    spd: Math.round(f.spd * mul * over),
    weight,
    output,
    wcap: f.wcap,
    ocap: f.ocap,
    valid: output <= f.ocap,
    overW: weight > f.wcap,
    noKB,
    acts,
    r: f.r,
    jump,
  };
}
