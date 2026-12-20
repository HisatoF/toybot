// Wiki の「一覧」のうち、データ（packages/data/json）から作るページ。入口は wiki-gen.mjs。
// 載せない物: パーツの見立てと根拠（マスクデータ。使ってよいのは tools だけ）。ここでは読み込まない。
import { join } from 'node:path';
import { GEN_MARK, ROOT, headCard, read, table } from './wiki-lib.mjs';
import { traitBody } from './wiki-traits.mjs';

const DATA = 'packages/data/json/';
const json = (name) => JSON.parse(read(join(ROOT, DATA, name)));
const src = (...names) => names.map((n) => DATA + n);
export const code = (s) => '`' + s + '`';
const AUDIENCE = '数値や名前を確かめたい人（作る人・調整する人）';

/**
 * 決まりの数値の説明（rules.json の鍵 → 何の値か）。型の説明（packages/types の Rules）から写した物だけ。
 * rules.json から消えた鍵が残っていると、wiki-check.mjs が止める。
 */
export const RULE_LABELS = {
  justWindow: '「直後」の長さ（秒）',
  'loose.friction': '動く障害物: 滑りの止まりやすさ（1/秒。大きいほどすぐ止まる）',
  'loose.push': '動く障害物: 体当たりの速さが伝わる割合',
  'loose.blast': '動く障害物: 爆発の真ん中で付く速さ（px/秒）',
  'loose.shot': '動く障害物: 弾の傷 1 あたりの速さ（px/秒）',
  'loose.max': '動く障害物: 速さの上限（px/秒）',
  guardMax: '構えの最長時間（秒）',
  'team.mateFar': 'チーム戦の条件「味方と離れている」とみなす距離',
  'team.bothNear': 'チーム戦の条件「敵が 2 台とも近い」とみなす距離',
  'team.weakBand': 'チーム戦の狙い「弱っている敵」へ替える線（今の相手より、耐久の割合がこれだけ少ないとき）',
  'team.reach': 'チーム戦の狙いの札で選べる敵の遠さ（近い敵までの距離 + これ以内の敵だけ）',
  'team.wary': 'チーム戦の守りで、自分を狙っているもう 1 台の敵で成り立っても使う条件（防御のチップだけ）',
  'drive.back': '車体の向きとバック: バックの速さ（前進に対する割合）',
  'drive.fwdDeg': '車体の向きとバック: 進む向きが車体の向きからこの角度（度）までなら、前進の速さのまま',
  'drive.backDeg': '車体の向きとバック: この角度（度）を越えたらバックの扱い（間はなめらかに落ちる）',
  'drive.hold': '車体の向きとバック: 向きを変えずに下がってよい長さ（秒）。越えたら向きを変えて前進する',
  'drive.nudge':
    '車体の向きとバック: 向きを変えずに下がるのは、動きたい強さがこれより弱いときだけ（半歩下がる・間合いの手直し）',
  'drive.turn': '車体の向きとバック: 車体が向きを変える速さ（砲塔の旋回の速さ turn の何倍か）',
  maxChips: '作戦チップの枚数の上限（合計）',
  'defaultAction.mv': 'どのチップも当てはまらないときの移動',
  'defaultAction.at': 'どのチップも当てはまらないときの攻撃',
  'defaultAction.df': 'どのチップも当てはまらないときの防御',
  betTake: '賭け試合の胴元の取り分',
  lead: '弾を撃つとき、相手の動きをどれだけ先読みして狙うか（0 = 今いる所、1 = 当たる時に居る所）',
  dodgeThrough: '回避ダッシュの無敵でもかわせない弾（net = 網、hack = ハッキング弾、splash = 爆風）',
  'burn.every': '燃える地面: 触れている間に傷を受ける間隔（秒。触れた瞬間にまず 1 回）',
  'burn.margin': '燃える地面: 作戦チップで動くマシンが、敵の炎の縁から空けて通る幅',
  slowNoDodge: '網やワイヤーで鈍っている間は、回避ダッシュを出せない',
  'leap.mul': '跳び込みで、跳ぶ距離がふだんの何倍まで伸びるか',
  'leap.cd': '跳び込みのあと、次に跳べるまでの待ちが何倍になるか',
  'lob.spd': '物陰越しの締め（山なりの弾）の速さの倍率',
  'readThreat.dodgeAt': 'ジャスト防御を受け付ける秒数。「敵が溜め中」の盾と回避を始める目安',
  'counter.reset': 'ジャスト防御で主武器・サブ武器・踏み込みの再使用待ちを解除する',
  'crit.chance': '武器に critChance がない旧データの既定値',
  'crit.mul': 'クリティカルで与える傷の倍率（相手の装甲は無視する）',
  'crit.kinds': 'クリティカルの対象になる命中の種類（自分で撃った・殴った分）',
  'crit.read': 'ジャスト防御からこの秒数のあいだ、対象の武器の命中は必ずクリティカル',
  'subCharge.perSec': 'ため撃ち: 1 秒待つごとに、傷と押す距離が増える割合',
  'subCharge.max': 'ため撃ち: 増える割合の上限（1 なら最大 2 倍）',
  specialSub: '特殊チップの副の強さ（主の効き目に対する割合）',
  armorMin: '装甲（固定値）で引いても、元の傷のこの割合は必ず通る',
  'ringOut.throw.base': '打ち上げ（掬い上げ）で相手が飛ぶ距離の基準',
  'ringOut.throw.min': '飛ぶ距離にかける重さの比（打ち上げた側 ÷ 相手）の下限',
  'ringOut.throw.max': '飛ぶ距離にかける重さの比の上限',
  'ringOut.throw.recoil': '打ち上げた側が軽いとき、反動で自分が下がる割合',
  'ench.plus': 'エンチャント: オプションの強化の倍率',
  'ench.o': 'エンチャント: 1 枠が使う出力',
  'ench.useOutput': 'エンチャント: 付いた分が出力を使うか',
};

export const page = (purpose, sources, body) =>
  [
    GEN_MARK,
    '',
    headCard(purpose, AUDIENCE, sources, '自動生成（元になるファイルから作り直す）'),
    '',
    body.trim(),
    '',
  ].join('\n');

/** そのほかの値（表の列にしていない、数や真偽の値）を 鍵=値 で並べる。入れ子の値は載せない */
const rest = (o, shown) =>
  Object.entries(o)
    .filter(
      ([k, v]) => !shown.includes(k) && (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string'),
    )
    .map(([k, v]) => code(`${k}=${v}`))
    .join(' ');
const kv = (o) =>
  Object.entries(o ?? {})
    .map(([k, v]) => code(`${k}=${typeof v === 'object' ? JSON.stringify(v) : v}`))
    .join(' ');

/** データから作る一覧のページ（ファイル名 → 中身）。ファイルには書かない */
export function dataPages() {
  const frames = json('frames.json');
  const scale = json('size-scale.json');
  const chassis = json('chassis.json');
  const parts = json('parts.json');
  const conds = json('conditions.json');
  const acts = json('actions.json');
  const presets = json('presets.json');
  const aims = json('aims.json');
  const specials = json('specials.json');
  const quirks = json('quirks.json');
  const combos = json('quirk-combos.json');
  const stages = json('stages.json');
  const props = json('props.json');
  /** 障害物が何か（机の上の物の名前を、同じ物はまとめて「消しゴム 2・ハサミ 2」のように） */
  const propNames = (keys = []) => {
    const n = new Map();
    for (const k of keys) n.set(k, (n.get(k) ?? 0) + 1);
    // 衝撃で動く物（重さ mass が付いた物）には「動く」と添える
    return (
      [...n].map(([k, c]) => `${props[k]?.name ?? k} ${c}${props[k]?.mass ? '（動く）' : ''}`).join('・') || '名前なし'
    );
  };
  const leagues = json('leagues.json');
  const npcs = json('npcs.json');
  const shop = json('shop.json');
  const rules = json('rules.json');
  const out = new Map();

  const league = (i) => leagues[i]?.name ?? `リーグ ${i}`;
  /** 店での手に入れ方（鍵 → 「0 コイン・ブリキリーグから」）。店にない物は空 */
  const buy = (key) => {
    const it = shop.items[key];
    if (!it) return '';
    if (it.reward != null) return `${league(it.reward)}を勝ち抜くともらえる`;
    return it.price === 0 && it.league === 0 ? '最初から持っている' : `${it.price} コイン・${league(it.league)}から`;
  };
  const partName = (slot, key) => parts[slot]?.[key]?.name ?? key;

  // ---- 車体と大きさ
  out.set(
    '一覧-車体と大きさ.md',
    page(
      '車体（大きさ・足回り・防御の組）と、大きさごとの基本の値を確かめる',
      src('frames.json', 'size-scale.json', 'chassis.json', 'parts.json', 'shop.json'),
      `
## 大きさ（小型・中型・大型）

${table(
  ['鍵', '名前', '特徴', '耐久', '装甲', '速さ', '重量の上限', '出力の上限', '体の半径'],
  Object.entries(frames).map(([k, f]) => [code(k), f.name, f.trait, f.hp, f.armor, f.spd, f.wcap, f.ocap, f.r]),
)}

武装は車体の大きさに合わせて変わる（M が基準の 1 倍）。

${table(
  ['大きさ', '威力', '間隔', '弾の速さ', '弾の大きさ・近接の射程', '爆風の半径'],
  Object.entries(scale).map(([k, s]) => [code(k), `×${s.dmg}`, `×${s.cd}`, `×${s.spd}`, `×${s.size}`, `×${s.splash}`]),
)}

## 車体

${table(
  ['鍵', '名前', '大きさ', '足回り', '防御', '説明', '店'],
  Object.entries(chassis).map(([k, c]) => [
    code(k),
    c.name,
    c.frame,
    partName('legs', c.legs),
    partName('defense', c.defense),
    c.d,
    buy(`chassis.${k}`),
  ]),
)}

## 足回り

車体ごとに決まっていて、単体では売っていない。

${table(
  ['鍵', '名前', '重量', '出力', '向き', '向きが合うと', '説明', 'そのほかの値'],
  Object.entries(parts.legs).map(([k, p]) => [
    code(k),
    p.name,
    p.w,
    p.o,
    p.fit,
    p.bt,
    p.d,
    rest(p, ['name', 'w', 'o', 'fit', 'bt', 'd']),
  ]),
)}

## 防御

${table(
  ['鍵', '名前', '重量', '出力', '向き', '向きが合うと', '説明', 'そのほかの値'],
  Object.entries(parts.defense).map(([k, p]) => [
    code(k),
    p.name,
    p.w,
    p.o,
    p.fit,
    p.bt,
    p.d,
    rest(p, ['name', 'w', 'o', 'fit', 'bt', 'd']),
  ]),
)}
`,
    ),
  );

  // ---- パーツ（主武器・サブ武器・装置）
  const SHOWN = ['name', 'dmg', 'critChance', 'range', 'cd', 'w', 'o', 'fit', 'bt', 'd'];
  const partTable = (slot) =>
    table(
      [
        '鍵',
        '名前',
        '威力',
        ...(slot === 'device' ? [] : ['基礎クリティカル率']),
        '射程',
        '間隔',
        '重量',
        '出力',
        '向き',
        '向きが合うと',
        '説明',
        '店',
        'そのほかの値',
      ],
      Object.entries(parts[slot]).map(([k, p]) => [
        code(k),
        p.name,
        p.dmg,
        ...(slot === 'device' ? [] : [p.critChance == null ? '' : `${Number((p.critChance * 100).toFixed(1))}%`]),
        p.range,
        p.cd,
        p.w,
        p.o,
        p.fit,
        p.bt,
        p.d,
        buy(`${slot}.${k}`),
        rest(p, SHOWN),
      ]),
    );
  out.set(
    '一覧-パーツ.md',
    page(
      '主武器・サブ武器・装置の名前・数値・説明・店での値段を確かめる',
      src('parts.json', 'shop.json'),
      `
数値は M の車体に付けたときの値（大きさでの変わり方は [一覧-車体と大きさ](一覧-車体と大きさ.md)）。
「向き」は相性のよい車体の大きさで、合うと「向きが合うと」の利点が付く。
弾の形や速さ（${code('sh')}）・利点の中身（${code('bonus')}）は ${code(DATA + 'parts.json')} を見る。
強み・弱みの見立て（マスクデータ）は、この Wiki には載せない。
挙動のタグ（溜め・追尾 など）は [一覧-挙動のタグ](一覧-挙動のタグ.md)。

## 主武器

${partTable('main')}

## サブ武器

${partTable('sub')}

## 装置

${partTable('device')}
`,
    ),
  );

  // ---- パーツの挙動のタグ（ADR-206）
  out.set(
    '一覧-挙動のタグ.md',
    page(
      'パーツの挙動のタグ（溜め・追尾 など）と、どのパーツに付くかを確かめる',
      src('traits.json', 'parts.json'),
      traitBody(json('traits.json'), parts, { table, code }),
    ),
  );

  // ---- 作戦チップ（条件 × 行動）
  const ROLE = { mv: '移動', at: '攻撃', df: '防御' };
  out.set(
    '一覧-作戦チップ.md',
    page(
      '作戦チップ（もし◯◯なら → △△する）で選べる条件・行動と、見本の作戦を確かめる',
      src('conditions.json', 'actions.json', 'aims.json', 'presets.json', 'rules.json', 'shop.json'),
      `
作戦は「条件 × 行動」のチップを、役割（移動・攻撃・防御）ごとに上から並べる。上ほど優先。
付けられるのは合計 ${rules.maxChips} 枚まで（${code('rules.maxChips')}）。
どのチップも当てはまらないときの行動: ${Object.entries(rules.defaultAction)
        .map(([r, a]) => `${ROLE[r]} = ${a ? acts[a].name : 'なし'}`)
        .join('、')}。

## 条件

${table(
  ['鍵', '名前', '仲間', '手に入れ方'],
  Object.entries(conds).map(([k, c]) => [code(k), c.name, c.g, buy(`cond.${k}`) || '最初から使える']),
)}

## 行動

${table(
  ['鍵', '名前', '役割', '要る物', '補足'],
  Object.entries(acts).map(([k, a]) => [code(k), a.name, ROLE[a.role], a.need ?? '', a.note ?? '']),
)}

## 狙い方（チーム戦の狙いの札）

チーム戦だけで使う札「もし〔条件〕▷ 狙う〔相手〕」の、右側に選べる物（ADR-201）。条件は上の表の物がどれも使える。
仲間「チーム」の条件は、チーム戦でしか成り立たない。決まりは [遊びの決まり](遊びの決まり.md) の「チーム戦の作戦」。

${table(
  ['鍵', '名前', '説明'],
  Object.entries(aims).map(([k, a]) => [code(k), a.name, a.note]),
)}

## 見本の作戦

ガレージの作戦タブの「見本」に並び、どれも最初から選べる（ADR-176）。今のパーツでは一部の行動が空振りする見本は「パーツが足りない見本」の中にたたむ（ADR-191）。中身は元の NPC の作戦か、見本だけの作戦（${code('chips')} を直に書いた物）。
付けていないパーツが要る行動は、試合で飛ばされる（札に「パーツ: …」と出る）。

${table(
  ['名前', '説明', '元の NPC'],
  presets.map((p) => [p.name, p.d, p.from ?? '（見本だけ）']),
)}
`,
    ),
  );

  // ---- 特殊チップとオプション（癖、コードでは quirks）
  out.set(
    '一覧-特殊チップとオプション.md',
    page(
      '特殊チップと、パーツのオプション（きっかけ × 効き目）の名前・数値・説明を確かめる',
      src('specials.json', 'quirks.json', 'quirk-combos.json', 'rules.json', 'shop.json'),
      `
どちらも「きっかけ（when）が来たら、効き目（eff）が v 倍」という同じ仕組み。

## 特殊チップ

移動・攻撃・防御とは別の枠に 1 枚だけ付ける。1 枚は 主（そのまま効く）＋ オプション（別の 1 種類が弱く効く）。
オプションの強さは主の ${rules.specialSub} 倍ぶん（${code('rules.specialSub')}。倍率は 1 からの差を縮める）。
オプションは引いて決める。引くたびに ${shop.specialRoll} コイン（${code('shop.specialRoll')}。最初の 1 回も無料にしない）。

${table(
  ['鍵', '名前', 'きっかけ', '秒', '効き目', '値', '説明', '店'],
  Object.entries(specials).map(([k, s]) => [
    code(k),
    s.name,
    code(s.when),
    s.dur,
    code(s.eff),
    s.v,
    s.d,
    buy(`special.${k}`),
  ]),
)}

## パーツのオプション

拾ったパーツに付いている（コードでは ${code('quirks')}）。付けると出力を使う。

${table(
  ['鍵', '名前', 'きっかけ', '秒', '効き目', '値', '使う出力', '説明'],
  Object.entries(quirks).map(([k, q]) => [code(k), q.name, code(q.when), q.dur ?? '', code(q.eff), q.v, q.o, q.d]),
)}

## 化ける組

2 つがそろうと、両方の効き目が大きくなる組。

${table(
  ['名前', '組', '説明'],
  combos.map((c) => [c.name, `${quirks[c.a]?.name ?? c.a} ＋ ${quirks[c.b]?.name ?? c.b}`, c.d]),
)}
`,
    ),
  );

  // ---- ステージとリーグ
  const SIDE = { left: '左', right: '右', top: '上', bottom: '下' };
  out.set(
    '一覧-ステージとリーグ.md',
    page(
      'ステージの仕掛けと、リーグの並び（相手・ステージ・賞金）を確かめる',
      src('stages.json', 'props.json', 'leagues.json', 'shop.json'),
      `
## ステージ

${table(
  ['鍵', '名前', '障害物', '動く床', '場外'],
  Object.entries(stages).map(([k, s]) => [
    code(k),
    s.name,
    s.obs.length ? `${s.obs.length} 個（${propNames(s.props)}）` : 'なし',
    s.belts ? `${s.belts.length} 本` : 'なし',
    s.fall
      ? `あり（ふちの幅 ${s.fall}。ガードレール: ${(s.rails ?? []).map((x) => SIDE[x]).join('・') || 'なし'}）`
      : 'なし',
  ]),
)}

## リーグ

リーグ戦は、リーグごとに決まったステージで戦う。

${table(
  ['順', '鍵', '名前', 'ステージ', '相手', '賞金（リーグ戦）', '賞金（フリー対戦）', 'そのほかの値'],
  leagues.map((l, i) => [
    i + 1,
    code(l.key),
    l.name,
    stages[l.stage]?.name ?? l.stage,
    l.npcs.join('・'),
    shop.prize.league[i] ?? '',
    shop.prize.free[i] ?? '',
    rest(l, ['key', 'name', 'stage']),
  ]),
)}
`,
    ),
  );

  // ---- NPC
  const where = (name) =>
    leagues
      .filter((l) => l.npcs.includes(name))
      .map((l) => l.name)
      .join('・');
  out.set(
    '一覧-NPC.md',
    page(
      '相手（NPC）の構成と、出るリーグを確かめる',
      src('npcs.json', 'leagues.json', 'parts.json'),
      `
全部で ${npcs.length} 体。作戦チップの中身は ${code(DATA + 'npcs.json')} を見る（表には枚数だけ載せる）。

${table(
  [
    '名前',
    '型',
    '大きさ',
    '主武器',
    'サブ武器',
    '装置',
    '足回り',
    '防御',
    '作戦（移動・攻撃・防御の枚数）',
    '出るリーグ',
  ],
  npcs.map((n) => [
    n.name,
    n.tip ?? '',
    n.frame,
    partName('main', n.main),
    partName('sub', n.sub),
    partName('device', n.device),
    partName('legs', n.legs),
    partName('defense', n.defense),
    `${n.chips.mv.length}・${n.chips.at.length}・${n.chips.df.length}`,
    where(n.name),
  ]),
)}
`,
    ),
  );

  // ---- 店と賞金
  const KIND = {
    chassis: '車体',
    main: '主武器',
    sub: 'サブ武器',
    device: '装置',
    cond: '作戦の条件',
    special: '特殊チップ',
  };
  const itemName = (key) => {
    const [kind, k] = key.split('.');
    if (kind === 'chassis') return chassis[k]?.name ?? k;
    if (kind === 'cond') return conds[k]?.name ?? k;
    if (kind === 'special') return specials[k]?.name ?? k;
    return partName(kind, k);
  };
  out.set(
    '一覧-店と賞金.md',
    page(
      '店の値段・並ぶリーグ・賞金・工作の値を確かめる',
      src('shop.json', 'leagues.json'),
      `
最初の所持金は ${shop.startMoney} コイン。特殊チップの副の引き直しは ${shop.specialRoll} コイン。

## 品

${table(
  ['種類', '品', '鍵', '値段', '手に入る所'],
  Object.entries(shop.items).map(([key, it]) => [
    KIND[key.split('.')[0]] ?? key.split('.')[0],
    itemName(key),
    code(key),
    it.reward != null ? '' : it.price,
    it.reward != null ? `${league(it.reward)}を勝ち抜くともらえる` : `${league(it.league)}から店に並ぶ`,
  ]),
)}

## 賞金

${table(
  ['リーグ', 'リーグ戦', 'フリー対戦'],
  leagues.map((l, i) => [l.name, shop.prize.league[i] ?? '', shop.prize.free[i] ?? '']),
)}

## 工作（エンチャント）

値の意味は ${code('packages/types')} の型（Shop）を見る。

${kv(shop.craft)}
`,
    ),
  );

  // ---- 決まりの数値（rules.json をそのまま並べる。説明は分かっている物だけ付ける）
  const flat = (o, pre = '') =>
    Object.entries(o).flatMap(([k, val]) =>
      val && typeof val === 'object' && !Array.isArray(val) ? flat(val, `${pre}${k}.`) : [[`${pre}${k}`, val]],
    );
  const rows = flat(rules);
  out.set(
    '一覧-決まりの数値.md',
    page(
      '対戦の決まりの、今の数値を確かめる',
      src('rules.json'),
      `
決まりの中身は [遊びの決まり](遊びの決まり.md)。ここは今の値だけを並べる。
説明の全文は ${code('packages/types/src/index.ts')} の ${code('Rules')}・${code('MotionRules')} にある。

${table(
  ['鍵', '値', '何の値か'],
  rows.map(([k, val]) => [
    code(k),
    Array.isArray(val) ? val.join('・') : val === null ? 'なし' : String(val),
    RULE_LABELS[k] ?? (k.startsWith('motion.') ? '動き方（MotionRules の説明を見る）' : ''),
  ]),
)}
`,
    ),
  );

  return out;
}
