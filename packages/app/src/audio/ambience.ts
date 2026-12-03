/**
 * 試合の場の環境音（ADR-180）。場（stages.json の鍵）と机の時間帯（mood、render の MOODS の番号）から、
 * ループで重ねる音を決める（純粋な関数）。鳴らすのは player.ts の ambience()。
 *
 * 決まりごと:
 * - 舞台は「子ども部屋の机の上」（render/README.md）。どの場も部屋の音（時計の音）を土台にして、場の音を1つ重ねる
 * - 昼下がりは窓の外の鳥、夕方は鳥を下げて虫を少し、夜のあかりは虫だけ。決勝の舞台は昼下がりと同じ
 * - 小さく流す（効果音を邪魔しない）。音量は効果音の設定に従う
 * - 素材はどれも同じくらいの大きさ（約 -30 dBFS RMS）にそろえてあるので、gain がそのまま聞こえ方の差
 */
export type AmbFile = 'clock' | 'birds' | 'garden' | 'wind' | 'factory' | 'crickets';

export interface AmbLayer {
  /** public/sounds/amb/ のファイル名（拡張子なし） */
  file: AmbFile;
  gain: number;
}

/** 場ごとの音。鍵は stages.json と同じ（足したらここにも足す。ambience.test.ts が止める） */
export const STAGE_AMB: Record<string, AmbLayer[]> = {
  // ひらけた広場: 部屋の時計と、窓の外の鳥
  open: [
    { file: 'clock', gain: 0.25 },
    { file: 'birds', gain: 0.35 },
  ],
  // 障害物の多い庭: 外の音がいちばん近い
  blocks: [
    { file: 'clock', gain: 0.12 },
    { file: 'garden', gain: 0.5 },
  ],
  // 色鉛筆の通路: 静かな部屋で、時計がよく聞こえる
  corridor: [
    { file: 'clock', gain: 0.4 },
    { file: 'birds', gain: 0.15 },
  ],
  // おもちゃ工場のベルト: ベルトと機械の音
  factory: [
    { file: 'clock', gain: 0.12 },
    { file: 'factory', gain: 0.45 },
  ],
  // 積み木の町: 部屋の中で、時計と窓の外の鳥（崩れる音が聞こえるように静かめ）
  town: [
    { file: 'clock', gain: 0.3 },
    { file: 'birds', gain: 0.25 },
  ],
  // 机のはし: すきま風
  desk: [
    { file: 'clock', gain: 0.25 },
    { file: 'wind', gain: 0.4 },
  ],
};

/** 外の生き物の音（時間帯で入れ替える） */
const OUTSIDE = new Set<AmbFile>(['birds', 'garden']);

/** 場と時間帯から、重ねる音（同じファイルは1つにまとめる）。知らない場は部屋の時計だけ */
export function ambienceFor(stage: string, mood = 0): AmbLayer[] {
  const base = STAGE_AMB[stage] ?? [{ file: 'clock', gain: 0.25 }];
  const m = ((mood % 4) + 4) % 4;
  const out: AmbLayer[] = [];
  let outside = 0;
  for (const l of base) {
    if (!OUTSIDE.has(l.file)) out.push({ ...l });
    else {
      outside = Math.max(outside, l.gain);
      // 夕方は鳥を半分に、夜は鳥なし
      if (m === 1) out.push({ file: l.file, gain: l.gain * 0.5 });
      else if (m !== 2) out.push({ ...l });
    }
  }
  // 夕方は虫を少し、夜は外の音の代わりに虫（外の音がない場でも、夜は小さく）
  if (m === 1 && outside) out.push({ file: 'crickets', gain: outside * 0.4 });
  if (m === 2) out.push({ file: 'crickets', gain: Math.max(outside, 0.15) });
  return out;
}
