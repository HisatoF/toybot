/**
 * 見立て（要件）と根拠から表を作る（ADR-121・132）。書き出し: part-evidence.md・chip-evidence.md
 * 根拠は書き出したばかりのファイルをその場で読む（import した JSON は起動時のままなので使わない）。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { GAME_DATA, NPCS } from '@toybot/data';
import { PART_PROFILES, matchTags } from '@toybot/data/analysis';
import type { ChipEvidence, MatchTag, PartEvidence, Slot } from '@toybot/types';
import { SIM_HEAD, TOO_CLOSE, simRow, tooClose } from './similar';

const DIR = 'packages/data/json/analysis';
/** 要件と逆に出ているとみなす差と、要件にない大きな傾向とみなす差 */
const GAP = 0.05,
  BIG = 0.12;
const pct = (x: number) => `${x > 0 ? '+' : ''}${Math.round(x * 100)}`;
const tagList = (xs: [string, number][], dmg: MatchTag[] = []) =>
  xs.map(([g, v]) => `${g}${dmg.includes(g) ? '＊' : ''} ${pct(v)}`).join('<br>');

interface PartFile {
  meta: {
    engine: string;
    seeds: number;
    opponents: number;
    tagOpponents: Record<MatchTag, number>;
    minOpponents: number;
    stages: string[];
    strength?: { seeds: number; chips: string[] };
  };
  parts: Record<string, PartEvidence>;
}
interface ChipFile {
  meta: { engine: string; seeds: number; minFire: number };
  chips: Record<string, ChipEvidence>;
}

/** 相手がまったく同じ顔ぶれになる物差し（frame.L と treads など）。どちらかを書けば要件にあるとみなす */
function aliases(tags: string[]): Record<MatchTag, MatchTag[]> {
  const sets: Record<MatchTag, string> = {};
  for (const g of tags)
    sets[g] = NPCS.filter((n) => matchTags(GAME_DATA, n).includes(g))
      .map((n) => n.name)
      .join();
  const alias: Record<MatchTag, MatchTag[]> = {};
  for (const g of tags) alias[g] = tags.filter((h) => h !== g && sets[h] === sets[g]);
  return alias;
}

function partReport(f: PartFile): number {
  const { meta } = f;
  const alias = aliases(Object.keys(meta.tagOpponents));
  const aliasNote = Object.entries(alias)
    .filter(([g, v]) => v.length && g < v[0])
    .map(([g, v]) => [g, ...v].join(' = '))
    .join('、');
  const few = Object.entries(meta.tagOpponents)
    .filter(([, v]) => v < meta.minOpponents)
    .map(([g, v]) => `${g}（${v}体）`)
    .join('、');
  const md: string[] = [
    `# パーツの根拠（自動対戦、エンジン ${meta.engine}）`,
    '',
    `> 生成物。手で直さない（\`npm run parts:profile\`）。相手 ${meta.opponents} 体 × ステージ ${meta.stages.length} × シード ${meta.seeds}。`,
    '> 伸び＝同じ大きさの標準の構成との勝率の差（ポイント）。得意・苦手＝物差しごとの伸び − 全体の伸びを、同じ枠のパーツの平均からのずれにしたもの（標準の構成のパーツの癖を持ち込まないため）。',
    '> 要件との差: **違反** は見立て（要件）と逆に出ているもの＝数値・挙動を直す宿題。要件にない は大きな傾向（±12以上）で、要件に足すか直すかを hisato が決める。',
    '> 標準の構成に入っているパーツ（※印）の伸びは、同じ枠のほかのパーツに替えたときの平均の裏返し。',
    '> ＊印の物差しは、標準の構成がその相手にほぼ全敗（全勝）で勝率が底（天井）に張り付くので、勝率の代わりに傷の取り分（与 ÷（与 + 被））の差で比べたもの。',
    '> 「〜と組んで測る」は、見立ての measureWith のパーツを一緒に積んだ構成どうしで比べたもの（組まないと意味が出ないパーツ）。',
    `> 相手の顔ぶれが同じ物差し（どちらかの要件で足りる）: ${aliasNote || 'なし'}。相手が ${meta.minOpponents} 体より少なく測っていない物差し: ${few || 'なし'}。`,
    '',
    '## 得意・苦手と要件との差',
    '',
    '| パーツ | 勝率 | 伸び | 与ダメ | 被ダメ | 命中 | 得意（測定） | 苦手（測定） | 要件との差（調整の宿題） |',
    '|---|---:|---:|---:|---:|---:|---|---|---|',
  ];
  const sc: string[] = [];
  let gaps = 0;
  for (const [key, e] of Object.entries(f.parts)) {
    const pr = PART_PROFILES[key] ?? { goodVs: [], badVs: [] };
    const sorted = Object.entries(e.byTag).sort((a, b) => b[1] - a[1]);
    const off: string[] = [];
    const dmg = e.shareTags ?? [];
    for (const g of pr.goodVs)
      if ((e.byTag[g] ?? 0) <= -GAP) off.push(`**違反** 得意 ${g}${dmg.includes(g) ? '＊' : ''} が ${pct(e.byTag[g])}`);
    for (const g of pr.badVs)
      if ((e.byTag[g] ?? 0) >= GAP) off.push(`**違反** 苦手 ${g}${dmg.includes(g) ? '＊' : ''} が ${pct(e.byTag[g])}`);
    const claimed = (g: MatchTag) =>
      [g, ...(alias[g] ?? [])].some((x) => pr.goodVs.includes(x) || pr.badVs.includes(x));
    for (const [g, v] of sorted) if (Math.abs(v) >= BIG && !claimed(g)) off.push(`要件にない ${g} ${pct(v)}`);
    const s = e.strength,
      want = PART_PROFILES[key]?.score;
    if (s && want && (s.best < (want.min ?? 0) || s.best > (want.max ?? 100)))
      off.push(`**違反** 強さ ${s.best}（要件 ${want.min ?? 0}〜${want.max ?? 100}）`);
    gaps += off.length;
    const name = `${GAME_DATA.parts[key.split('.')[0] as Slot][key.split('.')[1]].name}（${key}）${e.host ? '※' : ''}${
      e.measuredWith ? `<br>${e.measuredWith} と組んで測る` : ''
    }`;
    md.push(
      `| ${name} | ${Math.round(e.win * 100)}% | ${pct(e.lift)} | ${e.dealt} | ${e.taken} | ${
        e.hitRate == null ? '-' : `${Math.round(e.hitRate * 100)}%`
      } | ${tagList(sorted.filter(([, v]) => v >= GAP).slice(0, 3), dmg)} | ${tagList(
        sorted
          .filter(([, v]) => v <= -GAP)
          .slice(-3)
          .reverse(),
        dmg,
      )} | ${off.join('<br>')} |`,
    );
    const p = e.spec;
    if (s && p)
      sc.push(
        `| ${name} | **${s.best}** | ${s.mean} | ${s.spread} | ${s.bestChip} | ${p.hp} | ${p.spd} | ${p.dps} | ${p.range} | ${p.wRoom} | ${p.oRoom} |`,
      );
  }
  if (sc.length)
    md.push(
      '',
      '## 強さスコアとマシンスペック',
      '',
      `> 強さ＝試したチップのうち、いちばん合うチップでの全 NPC への勝率（0〜100、シード ${meta.strength?.seeds}）。平均＝試したチップの平均（扱いやすさ）。チップ次第＝合うチップと合わないチップの差。`,
      `> 試したチップ（足さないとき＋チップ1枚ずつの効き目で役割ごとの上位）: ${meta.strength?.chips.join('、')}。`,
      '> スペックはそのパーツを積んだ構成の机上の値。火力＝主武器＋副武器の1秒あたりの傷（外れ・連続ヒットは数えない）。余り＝上限 − 重さ・出力（負は超え）。',
      '',
      '| パーツ | 強さ | 平均 | チップ次第 | いちばん合うチップ | 耐久 | 速さ | 火力 | 射程 | 重さ余り | 出力余り |',
      '|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|',
      ...sc,
    );
  const close = tooClose(f.parts);
  md.push(
    '',
    '## 似たもの',
    '',
    `> 同じ枠で総合 ${TOO_CLOSE} 以上の組。要件＝得意・苦手の重なり、仕組み＝持っている仕組みの項目と弾の形の重なり、数値＝parts.json の数値の近さ、戦い方＝物差しごとの得意苦手の向きの近さ（0〜1）。役割がかぶっていないかを見る（\`npm run parts:similar -- <パーツ>\` で1つずつ）。`,
    '',
    ...(close.length ? [...SIM_HEAD, ...close.map(simRow)] : ['なし']),
  );
  writeFileSync(`${DIR}/part-evidence.md`, md.join('\n') + '\n');
  return gaps;
}

function chipReport(f: ChipFile): void {
  const cname = (k: string) => GAME_DATA.conditions[k.split('>')[0]].name;
  const aname = (k: string) => GAME_DATA.actions[k.split('>')[1]].name;
  const rows = Object.entries(f.chips).sort((a, b) => b[1].lift - a[1].lift);
  const md = [
    `# AIチップ1枚ずつの効き目（自動対戦、エンジン ${f.meta.engine}）`,
    '',
    `> 生成物。手で直さない（\`npm run parts:profile\`）。標準の構成のその役割の一番上に1枚だけ足し、足さないときとの勝率の差（ポイント）。シード ${f.meta.seeds}。`,
    `> 発動＝1回でも発動した試合の割合。${Math.round(f.meta.minFire * 100)}% 未満は空振り（条件が成り立たない・行動が使えない）として強さスコアのチップには選ばない。替えたパーツ＝行動を動かすために標準の構成から替えたもの。`,
    '',
    '| チップ | 条件 | 行動 | 伸び | 発動 | 回/試合 | 替えたパーツ | 得意（測定） | 苦手（測定） |',
    '|---|---|---|---:|---:|---:|---|---|---|',
    ...rows.map(([k, e]) => {
      const s = Object.entries(e.byTag).sort((a, b) => b[1] - a[1]);
      return `| ${k} | ${cname(k)} | ${aname(k)} | ${pct(e.lift)} | ${Math.round(e.fireRate * 100)}% | ${e.fires} | ${e.needs} | ${tagList(
        s.filter(([, v]) => v >= GAP).slice(0, 2),
      )} | ${tagList(
        s
          .filter(([, v]) => v <= -GAP)
          .slice(-2)
          .reverse(),
      )} |`;
    }),
  ];
  writeFileSync(`${DIR}/chip-evidence.md`, md.join('\n') + '\n');
}

/** 表を書き出し、要件との差の件数を返す文言 */
export function report(): string {
  const parts = JSON.parse(readFileSync(`${DIR}/part-evidence.json`, 'utf8')) as PartFile;
  const chips = JSON.parse(readFileSync(`${DIR}/chip-evidence.json`, 'utf8')) as ChipFile;
  const gaps = partReport(parts);
  if (Object.keys(chips.chips).length) chipReport(chips);
  return `書き出し: ${DIR}/part-evidence.md・chip-evidence.md（要件との差 ${gaps} 件）`;
}
