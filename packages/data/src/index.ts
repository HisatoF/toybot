/**
 * @toybot/data — 車体・パーツ・チップ・NPC のデータ（JSON）と、その検証。
 * 使ってよい先: types だけ。
 * JSON は試作から scripts/extract-proto-data.cjs で書き出したもの。
 */
import type {
  ActionDef,
  Build,
  Chassis,
  ConditionDef,
  Frame,
  FrameSize,
  GameData,
  League,
  PartTable,
  Preset,
  ChipSet,
  Quirk,
  QuirkCombo,
  CupRule,
  Rules,
  Shop,
  SizeScale,
  Slot,
  Special,
  Stage,
  StageProp,
  AimKey,
} from '@toybot/types';
import { SLOTS, ROLES, AIM_KEYS, AIM_MAX } from '@toybot/types';
import frames from '../json/frames.json' with { type: 'json' };
import sizeScale from '../json/size-scale.json' with { type: 'json' };
import parts from '../json/parts.json' with { type: 'json' };
import chassis from '../json/chassis.json' with { type: 'json' };
import conditions from '../json/conditions.json' with { type: 'json' };
import actions from '../json/actions.json' with { type: 'json' };
import stages from '../json/stages.json' with { type: 'json' };
import props from '../json/props.json' with { type: 'json' };
import npcs from '../json/npcs.json' with { type: 'json' };
import presets from '../json/presets.json' with { type: 'json' };
import ghosts from '../json/ghosts.json' with { type: 'json' };
import defaultBuild from '../json/default-build.json' with { type: 'json' };
import rules from '../json/rules.json' with { type: 'json' };
import leagues from '../json/leagues.json' with { type: 'json' };
import shop from '../json/shop.json' with { type: 'json' };
import quirks from '../json/quirks.json' with { type: 'json' };
import quirkCombos from '../json/quirk-combos.json' with { type: 'json' };
import specials from '../json/specials.json' with { type: 'json' };
import coach from '../json/coach.json' with { type: 'json' };
import cup from '../json/cup.json' with { type: 'json' };
import aims from '../json/aims.json' with { type: 'json' };

/** 対戦計算に使うデータ一式 */
export const GAME_DATA: GameData = {
  frames: frames as Record<FrameSize, Frame>,
  sizeScale: sizeScale as Record<FrameSize, SizeScale>,
  parts: parts as unknown as PartTable,
  chassis: chassis as Record<string, Chassis>,
  conditions: conditions as Record<string, ConditionDef>,
  actions: actions as Record<string, ActionDef>,
  stages: stages as unknown as Record<string, Stage>,
  rules: rules as Rules,
  quirks: quirks as Record<string, Quirk>,
  quirkCombos: quirkCombos as QuirkCombo[],
  specials: specials as Record<string, Special>,
  props: props as Record<string, StageProp>,
};

export { buildTraits, traitFits, traitsOf, TRAITS } from './traits';

export const NPCS: readonly Build[] = npcs as Build[];
export const PRESETS: readonly Preset[] = presets as Preset[];
/** 見本の作戦の中身（直に書いた物か、元の NPC の作戦）。見つからなければ undefined */
export function presetChips(p: Preset): ChipSet | undefined {
  return p.chips ?? NPCS.find((n) => n.name === p.from)?.chips;
}
/** ゴースト対戦の相手に使う NPC の名前 */
export const GHOST_NAMES: readonly string[] = ghosts as string[];
export const DEFAULT_BUILD: Build = defaultBuild as Build;
/** 一人遊びのリーグ。下から順に勝ち上がる（ADR-096） */
export const LEAGUES: readonly League[] = leagues as League[];
/** 負けたときの直し方（チュートリアル、ADR-178）。fix があれば結果の札から付けて再戦できる */
export interface CoachFix {
  preset?: string;
  add?: { role: 'mv' | 'at' | 'df'; if: string; do: string }[];
  parts?: Partial<Pick<Build, 'main' | 'sub' | 'device'>>;
}
/** リーグ前半の相手ごとの案内。ヒントの文言は app の i18n-coach.ts、狙いの元は analysis/lessons.json（ADR-177） */
export const COACH: Readonly<Record<string, { fix?: CoachFix }>> = coach as Record<string, { fix?: CoachFix }>;
/** 店の品ぞろえと賞金（ADR-097） */
export const SHOP: Shop = shop as Shop;
/** 世界大会の開催・組み合わせ・報酬（ADR-183） */
export const CUP: CupRule = cup as CupRule;
/** チーム戦の狙い方の名前と説明（狙いの札の右側、ADR-201）。中身の決まりは engine の team.ts */
export const AIMS: Readonly<Record<AimKey, { name: string; note: string }>> = aims;

/**
 * 構成がデータに照らして正しいかを調べ、問題の一覧を返す（空なら正しい）。
 * サーバーでの構成の検証（不正対策）にも同じものを使う。
 */
export function validateBuild(b: Build, data: GameData = GAME_DATA): string[] {
  const errs: string[] = [];
  if (!data.frames[b.frame]) errs.push(`${b.name}: 大きさ ${b.frame} がない`);
  for (const s of SLOTS) if (!data.parts[s][b[s]]) errs.push(`${b.name}: ${s} のパーツ ${b[s]} がない`);
  // 重量の上限を超えた構成は出撃できない（ADR-184。出力の超過は鈍るだけで出られる）
  const frame = data.frames[b.frame];
  if (frame && SLOTS.every((s) => data.parts[s][b[s]])) {
    const w = SLOTS.reduce((t, s) => {
      const e = data.parts[s][b[s]];
      return t + (e.fit === b.frame && e.bonus?.w != null ? e.bonus.w : e.w);
    }, 0);
    if (w > frame.wcap) errs.push(`${b.name}: 重量 ${w} が上限 ${frame.wcap} を超えている`);
  }
  let total = 0;
  for (const role of ROLES) {
    const list = b.chips?.[role];
    if (!Array.isArray(list)) {
      errs.push(`${b.name}: 役割 ${role} のチップ列がない`);
      continue;
    }
    total += list.length;
    for (const c of list) {
      if (!data.conditions[c.if]) errs.push(`${b.name}: 条件 ${c.if} がない`);
      const act = data.actions[c.do];
      if (!act) errs.push(`${b.name}: 行動 ${c.do} がない`);
      else if (act.role !== role)
        errs.push(`${b.name}: 行動 ${c.do} は役割 ${act.role} のもの（${role} に置かれている）`);
    }
  }
  // 狙いの札（チーム戦、ADR-201）: 無くてよい。あるなら上限まで、知っている条件と狙い方だけ
  if (b.aims !== undefined) {
    if (!Array.isArray(b.aims)) errs.push(`${b.name}: 狙いの札が列でない`);
    else {
      if (b.aims.length > AIM_MAX) errs.push(`${b.name}: 狙いの札が ${b.aims.length} 枚（上限 ${AIM_MAX}）`);
      for (const c of b.aims) {
        if (!data.conditions[c?.if]) errs.push(`${b.name}: 狙いの札の条件 ${c?.if} がない`);
        if (!AIM_KEYS.includes(c?.to)) errs.push(`${b.name}: 狙い方 ${c?.to} がない`);
      }
    }
  }
  // 追加オプション（ADR-119・120）: 枠ごとに最大2つ、知っている癖だけ
  for (const [s, list] of Object.entries(b.opts ?? {})) {
    if (!SLOTS.includes(s as Slot)) errs.push(`${b.name}: 枠 ${s} がない`);
    if (!Array.isArray(list)) continue;
    if (list.length > 2) errs.push(`${b.name}: ${s} の癖が ${list.length} 個（上限 2）`);
    for (const q of list) if (!data.quirks?.[q]) errs.push(`${b.name}: 癖 ${q} がない`);
  }
  if (b.special !== undefined && !data.specials?.[b.special]) errs.push(`${b.name}: 特殊チップ ${b.special} がない`);
  // サイズの技（ADR-216）は、その大きさの車体にだけ付けられる。副にはならない
  const spf = b.special !== undefined ? data.specials?.[b.special]?.frame : undefined;
  if (spf && spf !== b.frame) errs.push(`${b.name}: 特殊チップ ${b.special} は ${spf} の車体だけ`);
  if (b.specialSub !== undefined && data.specials?.[b.specialSub]?.tech)
    errs.push(`${b.name}: サイズの技 ${b.specialSub} は副にできない`);
  // 副の効き目は、主を付けているときだけ。主とは別の物
  if (b.specialSub !== undefined) {
    if (b.special === undefined || !data.specials?.[b.specialSub])
      errs.push(`${b.name}: 特殊チップの副 ${b.specialSub} がない（主 ${b.special ?? 'なし'}）`);
    else if (b.specialSub === b.special) errs.push(`${b.name}: 特殊チップの主と副が同じ（${b.special}）`);
  }
  if (total > data.rules.maxChips) errs.push(`${b.name}: チップが ${total} 枚（上限 ${data.rules.maxChips}）`);
  return errs;
}

/** データ全体の整合性（車体・見本・ゴーストが存在するパーツや NPC を指しているか） */
export function validateData(data: GameData = GAME_DATA): string[] {
  const errs: string[] = [];
  for (const [k, c] of Object.entries(data.chassis)) {
    if (!data.frames[c.frame]) errs.push(`車体 ${k}: 大きさ ${c.frame} がない`);
    if (!data.parts.legs[c.legs]) errs.push(`車体 ${k}: 足回り ${c.legs} がない`);
    if (!data.parts.defense[c.defense]) errs.push(`車体 ${k}: 防御 ${c.defense} がない`);
  }
  for (const s of SLOTS)
    for (const [k, p] of Object.entries(data.parts[s])) {
      if (
        (s === 'main' || s === 'sub') &&
        k !== 'none' &&
        !(typeof p.critChance === 'number' && p.critChance >= 0 && p.critChance <= 1)
      )
        errs.push(`パーツ ${s}.${k}: critChance は 0〜1 の数値で指定する`);
      if (p.act && !data.actions[p.act]) errs.push(`パーツ ${s}.${k}: 行動 ${p.act} がない`);
      if (p.fit && !data.frames[p.fit]) errs.push(`パーツ ${s}.${k}: 相性の大きさ ${p.fit} がない`);
    }
  // ステージ: 障害物が何か（props）は、障害物と同じ数で、どれも机の上の物の一覧（props.json）にある
  for (const [k, st] of Object.entries(data.stages)) {
    if (st.props && st.props.length !== st.obs.length)
      errs.push(`ステージ ${k}: props は ${st.props.length} 個、障害物は ${st.obs.length} 個`);
    for (const p of st.props ?? []) if (!data.props?.[p]) errs.push(`ステージ ${k}: 机の上の物 ${p} がない`);
  }
  const names = new Set(NPCS.map((n) => n.name));
  for (const p of PRESETS) {
    if (!p.chips === !p.from) errs.push(`見本 ${p.name}: from か chips のどちらか一方を書く`);
    if (p.from && !names.has(p.from)) errs.push(`見本 ${p.name}: NPC ${p.from} がない`);
    if (!p.chips) continue;
    const all = (['mv', 'at', 'df'] as const).flatMap((r) => p.chips![r].map((c) => [r, c] as const));
    if (all.length > data.rules.maxChips) errs.push(`見本 ${p.name}: チップが ${data.rules.maxChips} 枚を超える`);
    for (const [r, c] of all) {
      if (!data.conditions[c.if]) errs.push(`見本 ${p.name}: 条件 ${c.if} がない`);
      if (data.actions[c.do]?.role !== r) errs.push(`見本 ${p.name}: ${r} に行動 ${c.do} は置けない`);
    }
  }
  for (const g of GHOST_NAMES) if (!names.has(g)) errs.push(`ゴースト: NPC ${g} がない`);
  // リーグ: どの NPC もちょうど1つのリーグに入る
  const seen = new Set<string>();
  for (const l of LEAGUES) {
    if (l.npcs.length === 0) errs.push(`リーグ ${l.key}: 相手がいない`);
    // リーグ戦は、リーグごとに決まったステージで戦う
    if (!data.stages[l.stage]) errs.push(`リーグ ${l.key}: ステージ ${l.stage} がない`);
    for (const n of l.npcs) {
      if (!names.has(n)) errs.push(`リーグ ${l.key}: NPC ${n} がない`);
      if (seen.has(n)) errs.push(`リーグ ${l.key}: NPC ${n} が2つのリーグにいる`);
      seen.add(n);
    }
    // 星のリーグ（ADR-217）: 最後の相手（昇格戦）のほかは全員に課題が 2 つ。要る星は集められる数まで
    if (l.stars) {
      const regs = l.npcs.slice(0, -1);
      for (const n of regs) if (!l.stars.tasks[n]) errs.push(`リーグ ${l.key}: ${n} に星の課題がない`);
      for (const n of Object.keys(l.stars.tasks))
        if (!regs.includes(n)) errs.push(`リーグ ${l.key}: 課題の ${n} は星の相手でない`);
      if (l.stars.need < 1 || l.stars.need > regs.length * 3) errs.push(`リーグ ${l.key}: 要る星 ${l.stars.need}`);
      // 組（ADR-295）: 全員がどこかの組に入り、前の組までの星だけで次の組と昇格戦が開く
      let n = 0;
      for (const g of l.stars.groups ?? []) {
        if (g.at > n * 3 || (n === 0 && g.at !== 0)) errs.push(`リーグ ${l.key}: 組を開く星 ${g.at} が集められない`);
        n += g.n;
      }
      if (l.stars.groups && n !== regs.length) errs.push(`リーグ ${l.key}: 組の人数 ${n} が相手の数と違う`);
      (l.stars.goals ?? []).forEach((g, i, all) => {
        if (g.at < 1 || g.at > regs.length * 3 || g.at <= (all[i - 1]?.at ?? 0))
          errs.push(`リーグ ${l.key}: 節目の星 ${g.at} がおかしい`);
        if (g.item && SHOP.items[g.item]?.reward !== LEAGUES.indexOf(l))
          errs.push(`リーグ ${l.key}: 節目の品 ${g.item} は、このリーグの勝ち抜きの品（reward）にする`);
      });
    }
  }
  // 店: 車体と武装・装置はすべて店の品物になっている。品物は実在する
  const want = [
    ...Object.keys(data.chassis).map((k) => `chassis.${k}`),
    ...(['main', 'sub', 'device'] as const).flatMap((s) => Object.keys(data.parts[s]).map((k) => `${s}.${k}`)),
    // 相手を読む条件は店で買う（ADR-063・097）
    ...Object.entries(data.conditions)
      .filter(([, c]) => c.g === '読む')
      .map(([k]) => `cond.${k}`),
    // 特殊チップ（1枚だけ付ける切り札）も店で買う
    ...Object.keys(data.specials ?? {}).map((k) => `special.${k}`),
  ];
  for (const k of want) if (!SHOP.items[k]) errs.push(`店: ${k} の値段がない`);
  for (const [k, it] of Object.entries(SHOP.items)) {
    if (!want.includes(k)) errs.push(`店: ${k} はない品物`);
    if (it.league < 0 || it.league >= LEAGUES.length) errs.push(`店: ${k} のリーグ ${it.league} がない`);
    // 癖パーツ（ADR-109）: そのリーグを勝ち抜くともらえる。値段は付けない
    if (it.reward != null && (it.reward !== it.league || it.price !== 0))
      errs.push(`店: ${k} は勝ち抜きの報酬なので league と reward を揃え、値段は 0 にする`);
  }
  for (const w of ['league', 'free'] as const)
    if (SHOP.prize[w].length !== LEAGUES.length) errs.push(`店: 賞金 ${w} の数がリーグの数と違う`);
  // 世界大会の報酬（回の終わり・日ごと）: 段は上から狭い順（順位 → 割合 → 全員）
  for (const [nm, cw] of [
    ['回の終わり', CUP.rewards],
    ['日ごと', CUP.daily.rewards],
  ] as const) {
    if (!cw.length || cw.at(-1)!.place != null || cw.at(-1)!.pct != null)
      errs.push(`世界大会（${nm}）: 最後の報酬は全員の段にする`);
    cw.forEach((r, i) => {
      const p = cw[i - 1];
      if (p?.place != null && r.place != null && r.place <= p.place)
        errs.push(`世界大会（${nm}）: 順位の段は上から順に`);
      if (p?.pct != null && r.place != null) errs.push(`世界大会（${nm}）: 割合の段のあとに順位の段は置けない`);
    });
  }
  return errs;
}
