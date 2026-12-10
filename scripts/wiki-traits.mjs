// Wiki の「一覧-挙動のタグ」の中身（ADR-206）。入口は wiki-pages.mjs。
// タグの当て方は packages/data/src/traits.ts と同じ決まりを写した物
// （同じ結果になることを packages/data/src/traits.test.ts が確かめる。片方だけ直すと、そこで止まる）。
// このファイルは何も読み込まない（テストからそのまま使えるように）。

const read = (part, path) => path.split('.').reduce((v, k) => (v && typeof v === 'object' ? v[k] : undefined), part);
const num = (part, path) => {
  const v = read(part, path);
  return typeof v === 'number' ? v : null;
};

/** そのタグが、このスロットのこのパーツに付くか */
export function traitFits(t, slot, part) {
  if (t.slots && !t.slots.includes(slot)) return false;
  if (t.any && !t.any.some((p) => !!read(part, p))) return false;
  if (t.all && !t.all.every((p) => !!read(part, p))) return false;
  if (t.not && t.not.some((p) => !!read(part, p))) return false;
  if (t.min && !Object.entries(t.min).some(([p, v]) => (num(part, p) ?? -Infinity) >= v)) return false;
  if (t.max && !Object.entries(t.max).some(([p, v]) => (num(part, p) ?? Infinity) <= v)) return false;
  if (t.is && !Object.entries(t.is).every(([p, v]) => read(part, p) === v)) return false;
  return true;
}

/** パーツに付く挙動のタグ（決まりの並びの順） */
export const traitsOf = (traits, slot, part) => (part ? traits.filter((t) => traitFits(t, slot, part)) : []);

const SLOTS = { main: '主武器', sub: 'サブ武器', device: '装置', legs: '足回り', defense: '防御' };

/** タグの決まりを言葉にする（「aim・lwind のどれかがある」） */
export function ruleText(t, code) {
  const names = (xs) => xs.map(code).join('・');
  const out = [];
  if (t.slots) out.push(`${t.slots.map((s) => SLOTS[s]).join('・')}だけ`);
  if (t.any) out.push(t.any.length > 1 ? `${names(t.any)} のどれかがある` : `${names(t.any)} がある`);
  if (t.all) out.push(`${names(t.all)} がある`);
  if (t.not) out.push(`${names(t.not)} がない`);
  for (const [p, v] of Object.entries(t.min ?? {})) out.push(`${code(p)} が ${v} 以上`);
  for (const [p, v] of Object.entries(t.max ?? {})) out.push(`${code(p)} が ${v} 以下`);
  for (const [p, v] of Object.entries(t.is ?? {})) out.push(`${code(p)} が ${code(String(v))}`);
  return out.join('、');
}

/** ページの本文。table・code は wiki-lib.mjs・wiki-pages.mjs の物を渡す */
export function traitBody(traits, parts, { table, code }) {
  const all = Object.keys(SLOTS).flatMap((slot) =>
    Object.entries(parts[slot] ?? {})
      .filter(([k]) => k !== 'none')
      .map(([key, part]) => ({ slot, key, part, traits: traitsOf(traits, slot, part) })),
  );
  const none = all.filter((p) => !p.traits.length);
  return `
タグは、パーツがどう振る舞うかを短い言葉にした物（溜め・追尾 など）。作戦を組むときの手がかりとして、
ガレージの一覧の札・詳しくの札の「特徴」・作戦タブの「パーツの特徴」に、青い札で出す。
パーツにタグの名前は書かない。下の「付く決まり」をパーツの数値・仕組み（${code('packages/data/json/parts.json')}）に当てて決まるので、
パーツを足す・数値を変えると、タグも自動で付く・外れる。タグを足す・変える手順は [手引き-パーツを足す](手引き-パーツを足す.md)。

## タグ

並びが、札に出す順。

${table(
  ['鍵', '名前', '作戦を組むときの手がかり', '付く決まり', '付くパーツ'],
  traits.map((t) => [
    code(t.key),
    t.name,
    t.d,
    ruleText(t, code),
    all
      .filter((p) => p.traits.includes(t))
      .map((p) => p.part.name)
      .join('・'),
  ]),
)}

## パーツごとのタグ

${table(
  ['スロット', '鍵', '名前', 'タグ'],
  all
    .filter((p) => p.traits.length)
    .map((p) => [SLOTS[p.slot], code(p.key), p.part.name, p.traits.map((t) => t.name).join('・')]),
)}

タグの付かないパーツ: ${none.length ? none.map((p) => p.part.name).join('・') : 'なし'}。
`;
}
