import type { ActionKey, Build, Frame, FrameSize, GameData, JumpSpec, Part, SizeScale, Slot } from '@toybot/types';
import { SLOTS } from '@toybot/types';

/**
 * 対戦計算の中で使うパーツの見方。項目がすべてあるものとして扱う。
 * 実際には差し込み口ごとに無い項目は undefined なので、sim はパーツの種類（melee・sh・guard など）を
 * 確かめてから使う。試作の書き方をそのまま移したための型で、種類ごとの型に分けるのは次の段。
 */
export type ResolvedPart = { [K in keyof Part]-?: Exclude<Part[K], undefined> };

/** ガレージ・NPC・作戦の調整ツールで共用する装備の条件。隠れるための障害物はステージで決まる。 */
export const actUsable = (data: GameData, key: string, acts: readonly string[]): boolean =>
  !data.actions[key]?.need || key === 'hide' || acts.includes(key);

/** 構成から計算したマシンの性能 */
export interface MachineStats {
  f: Frame;
  /** 車体の大きさ */
  size: FrameSize;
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
  /** 出撃できるか（重量が上限以内か。ADR-184） */
  valid: boolean;
  /** 重量が上限を超えているか（超えると出撃できない） */
  overW: boolean;
  /** 出力が上限を超えているか（超えると rules.overOut の項目が減る。出撃はできる） */
  overO: boolean;
  /** 出力の足り具合（上限÷出力、超えていなければ 1）。減る項目にこの倍率がかかる */
  pow: number;
  noKB: boolean;
  /** 装甲: 1発ごとに受ける傷から引く固定値（大きさの装甲 ＋ パーツの装甲。0 = 装甲なし） */
  armor: number;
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
  // 燃える地面も、大きさに合わせて広さと傷が変わる（ADR-208）
  if (x.burn) x.burn = { ...x.burn, r: x.burn.r * k.splash, dmg: x.burn.dmg * k.dmg };
  // 子爆弾の散らばる輪と爆発の広さも、大きさに合わせる（傷は元の爆発の何倍かなので、そのまま付いてくる。ADR-209）
  if (x.bomblets)
    x.bomblets = { ...x.bomblets, ring: x.bomblets.ring * k.splash, radius: x.bomblets.radius * k.splash };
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

/**
 * エンチャント（ADR-131）を差し込み口のパーツに当て、使う出力を返す。
 * 能力の強化は威力・射程を伸ばすか再使用待ちを縮める。rules.ench.useOutput のときだけ出力を使う
 * （癖の追加はその癖の出力、能力・癖の強化は1枠 rules.ench.o）。重量は増えない
 */
function enchant(data: GameData, b: Build, p: Record<Slot, ResolvedPart>): number {
  let output = 0;
  const rule = data.rules.ench;
  for (const s of SLOTS) {
    const list = b.ench?.[s];
    if (!list?.length) continue;
    const e = { ...p[s] };
    for (const x of list) {
      if (rule?.useOutput) output += x.k === 'quirk' ? (data.quirks?.[x.q]?.o ?? 0) : rule.o;
      if (x.k !== 'stat') continue;
      const k = 1 + x.v;
      if (x.stat === 'dmg' && e.dmg) e.dmg *= k;
      if (x.stat === 'range' && e.range) e.range *= k;
      if (x.stat === 'cd' && e.cd) e.cd /= k;
    }
    p[s] = e;
  }
  return output;
}

/** rules.overOut が無いときの減る項目（ADR-184 の推奨: 足の速さと連射） */
const OVER_OUT = { spd: true, cd: true, dmg: false };

/** 出力が足りない分、武装の再使用待ちを伸ばし（cd）威力を下げる（dmg）。どちらを減らすかは rules.overOut */
function underpower(data: GameData, p: Record<Slot, ResolvedPart>, pow: number): void {
  const oo = data.rules.overOut ?? OVER_OUT;
  if (!oo.cd && !oo.dmg) return;
  for (const s of ['main', 'sub', 'device'] as const) {
    const e = { ...p[s] };
    if (oo.cd && e.cd) e.cd /= pow;
    if (oo.dmg && e.dmg) e.dmg *= pow;
    p[s] = e;
  }
}

export function stats(data: GameData, b: Build): MachineStats {
  const f = data.frames[b.frame],
    p = {} as Record<Slot, ResolvedPart>,
    fits: Slot[] = [];
  let weight = 0,
    output = 0,
    hp = f.hp,
    mul = 1,
    armor = f.armor ?? 0,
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
    if (e.armor) armor += e.armor;
    if (e.noKB) noKB = true;
  }
  // 追加オプションの癖も出力を使う（ADR-119）
  for (const list of Object.values(b.opts ?? {})) for (const k of list ?? []) output += data.quirks?.[k]?.o ?? 0;
  output += enchant(data, b, p);
  // 出力の超過（ADR-184）: 足りない割合だけ rules.overOut の項目が鈍る。出撃はできる
  const pow = output > f.ocap ? f.ocap / output : 1;
  if (pow < 1) underpower(data, p, pow);
  const oo = data.rules.overOut ?? OVER_OUT;
  const acts = SLOTS.map((s) => p[s].act).filter((a): a is ActionKey => Boolean(a));
  if (f.jump) acts.push('jump');
  // サブ武器を持っていれば、撃つ時を作戦で決められる（行動 sub。締めの一発のように自動で撃たない物は別の行動）
  if (p.sub.range && !p.sub.noAuto) acts.push('sub');
  // 着地の衝撃波は積んだ重さで変わる（重く積むほど広く強い）
  const jw = 0.7 + 0.6 * Math.min(1, weight / f.wcap),
    jump = f.jump
      ? Object.assign({}, f.jump, { rad: f.jump.rad * jw, kb: f.jump.kb * jw, dmg: f.jump.dmg * jw })
      : null;
  return {
    f,
    size: b.frame,
    p,
    fits,
    hp,
    spd: Math.round(f.spd * mul * (oo.spd ? pow : 1)),
    weight,
    output,
    wcap: f.wcap,
    ocap: f.ocap,
    valid: weight <= f.wcap,
    overW: weight > f.wcap,
    overO: pow < 1,
    pow,
    noKB,
    armor,
    acts,
    r: f.r,
    jump,
  };
}
