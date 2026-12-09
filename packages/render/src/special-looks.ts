/**
 * 特殊チップの見た目（データの名前 → 絵と、効いている間の演出の種類）。
 * hisato:「全部同じアイコンなので、メインの特性に応じたアイコンがついているといいのではないか。」
 *        「VFXにもオーラ以外のバリエーションがあると思う。（チップの効果とイメージが連動するような見せ方だと良い。
 *          例えば攻撃力アップなら炎のオーラや剣のアイコンがVFXとして浮いているなど）
 *          敵と味方で色分ける必要はない（視覚的に効果が見えればよい）」
 *
 * - icon: チップの絵（線の絵、24×24 の SVG の中身）。ガレージ・店の札と、試合中にマシンのまわりに浮かぶ絵の両方で使う
 * - fx: 効いている間の演出の種類（fx-aura.ts・fx-machines.ts）
 *     flame = 炎のオーラ（与える傷が増える）／ spark = 赤い炎ときらめき（クリティカル）／ shield = 守りの殻（受ける傷が減る）／
 *     wind = 渦を巻く風（再使用が速くなる）／ heal = 緑の光が立ちのぼる（回復）
 * - 色は陣営で分けない。演出の種類ごとに 1 色（FX_COLOR）
 *
 * 絵は Lucide（https://lucide.dev、v1.82.0）の物をそのまま使っている（各行のかっこの中が Lucide での名前）。
 * ライセンスは ISC License（target だけ Feather 由来で MIT License）。全文はアプリに同梱する
 * packages/app/public/licenses/lucide.txt。設定の窓の「クレジット」にも出す（ICON_CREDITS）。
 * チップを足したら、同じ名前でこの表に 1 つ足す（抜けは packages/app/src/looks.test.ts が止める）。
 */
export type SpecialFx = 'flame' | 'spark' | 'shield' | 'wind' | 'heal';

export interface SpecialLook {
  fx: SpecialFx;
  icon: string;
}

export const SPECIAL_LOOKS: Record<string, SpecialLook> = {
  // 底力（flame）
  guts: {
    fx: 'flame',
    icon: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>',
  },
  // ふんばり（anchor）
  brace: {
    fx: 'shield',
    icon: '<path d="M12 6v16"/><path d="m19 13 2-1a9 9 0 0 1-18 0l2 1"/><path d="M9 11h6"/><circle cx="12" cy="4" r="2"/>',
  },
  // 巻き直し（rotate-ccw）
  rewind: {
    fx: 'heal',
    icon: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  },
  // 中盤のねばり（shield-half）
  steady: {
    fx: 'shield',
    icon: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 22V2"/>',
  },
  // ロケットスタート（rocket）
  opening: {
    fx: 'wind',
    icon: '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"/><path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"/>',
  },
  // 追い込み（hourglass）
  late: {
    fx: 'flame',
    icon: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  },
  // 負けん気（trending-up）
  grit: {
    fx: 'wind',
    icon: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  },
  // 読みの波（waves）
  flow: {
    fx: 'flame',
    icon: '<path d="M2 12q2.5 2 5 0t5 0 5 0 5 0"/><path d="M2 19q2.5 2 5 0t5 0 5 0 5 0"/><path d="M2 5q2.5 2 5 0t5 0 5 0 5 0"/>',
  },
  // 急所ねらい（target）
  keen: {
    fx: 'spark',
    icon: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  },
  // かえし刃（swords）
  counter: {
    fx: 'flame',
    icon: '<path d="m13 19 6-6"/><path d="M14.5 17.5 3.586 6.586A2 2 0 013 5.172V3h2.172a2 2 0 011.414.586L17.5 14.5"/><path d="m14.828 6.172 2.586-2.586A2 2 0 0118.828 3H21v2.172a2 2 0 01-.586 1.414l-2.586 2.586"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="m5 14 4 4"/><path d="m5 21-2-2"/><path d="M7.5 16.5 4 20"/>',
  },
  // すりぬけ（wind）
  slip: {
    fx: 'flame',
    icon: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
  },
  // いかり（angry）
  rage: {
    fx: 'wind',
    icon: '<path d="M15 12v-1.584"/><path d="M17 10a5 5 0 00-3 1"/><path d="M7 10a5 5 0 013 1"/><path d="M9 12v-1.584"/><path d="M9 17a5 5 0 016.001 0"/><circle cx="12" cy="12" r="10"/>',
  },
  // そら狙い（telescope）
  skyhunt: {
    fx: 'flame',
    icon: '<path d="m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44"/><path d="m13.56 11.747 4.332-.924"/><path d="m16 21-3.105-6.21"/><path d="M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z"/><path d="m6.158 8.633 1.114 4.456"/><path d="m8 21 3.105-6.21"/><circle cx="12" cy="13" r="2"/>',
  },
  // わな師（snail）
  trap: {
    fx: 'flame',
    icon: '<path d="M2 13a6 6 0 1 0 12 0 4 4 0 1 0-8 0 2 2 0 0 0 4 0"/><circle cx="10" cy="13" r="8"/><path d="M2 21h12c4.4 0 8-3.6 8-8V7a2 2 0 1 0-4 0v6"/><path d="M18 3 19.1 5.2"/><path d="M22 3 20.9 5.2"/>',
  },
  // 身がまえ（eye。相手の溜めを見て構える）
  windbreak: {
    fx: 'shield',
    icon: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  },
  // サイズの技（ADR-216）
  // クイックドリフト（iteration-cw）
  drift: {
    fx: 'wind',
    icon: '<path d="M4 10a8 8 0 1 1 8 8H4"/><path d="m8 22-4-4 4-4"/>',
  },
  // 砲撃態勢（castle）
  siege: {
    fx: 'flame',
    icon: '<path d="M10 5V3"/><path d="M14 5V3"/><path d="M15 21v-3a3 3 0 0 0-6 0v3"/><path d="M18 3v8"/><path d="M18 5H6"/><path d="M22 11H2"/><path d="M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9"/><path d="M6 3v8"/>',
  },
  // 適応（dna）
  adapt: {
    fx: 'shield',
    icon: '<path d="m10 16 1.5 1.5"/><path d="m14 8-1.5-1.5"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="m16.5 10.5 1 1"/><path d="m17 6-2.891-2.891"/><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="m20 9 .891.891"/><path d="M3.109 14.109 4 15"/><path d="m6.5 12.5 1 1"/><path d="m7 18 2.891 2.891"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/>',
  },
};

/** 演出の種類ごとの色（陣営では分けない）。黄そのもの（溜めの合図）と紫（読みの合図）は使わない */
export const FX_COLOR: Record<SpecialFx, string> = {
  flame: '#FF8A3D',
  spark: '#FF5A4D',
  shield: '#6EC8FF',
  wind: '#7CE8C8',
  heal: '#8BEA7A',
};

/**
 * 絵の素材の記録（音の credits.ts と同じ考え方: 出どころ・ライセンス・取得日を残す）。
 * 特殊チップの絵に加えて、数値の印・パーツの絵・ガレージのタブの絵（app の stat-icons.ts・part-icons.ts・garage.ts）も含む
 */
export const ICON_CREDITS = [
  {
    title: 'Lucide',
    author: 'Lucide Icons and Contributors',
    url: 'https://lucide.dev',
    license: 'ISC License',
    got: '2026-11-27',
    icons: [
      'flame',
      'anchor',
      'rotate-ccw',
      'shield-half',
      'rocket',
      'hourglass',
      'trending-up',
      'waves',
      'target',
      'swords',
      'wind',
      'angry',
      'telescope',
      'snail',
      'eye',
      // 数値の印・パーツの絵・タブの絵（2026-11-28 に足した分）
      'ban',
      'bomb',
      'brush',
      'car',
      'circle-dot-dashed',
      'cpu',
      'crosshair',
      'drill',
      'fishing-hook',
      'grid-3x3',
      'hammer',
      'heart',
      'laser',
      'person-standing',
      'radio-tower',
      'rocket',
      'shield',
      'sparkle',
      'square-terminal',
      'timer',
      'weight',
      'zap',
      // ヒント集の入口の絵（2026-12-02）
      'info',
      // サイズの技の絵（2026-12-09、ADR-216）
      'iteration-cw',
      'castle',
      'dna',
    ],
  },
  {
    title: 'Tabler Icons',
    author: 'Paweł Kuna',
    url: 'https://tabler.io/icons',
    license: 'MIT License',
    got: '2026-11-28',
    icons: ['boom', 'wheel', 'jetpack'],
  },
];

/** 表に無いチップの演出（データだけ足したときに、画面が崩れないように） */
export const specialFxOf = (key: string): SpecialFx => SPECIAL_LOOKS[key]?.fx ?? 'flame';

/** チップの絵を SVG の文字列で返す（無ければ null。呼ぶ側が別の印に切り替える） */
export function specialIconSvg(key: string, size = 22): string | null {
  const p = SPECIAL_LOOKS[key]?.icon;
  if (!p) return null;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
