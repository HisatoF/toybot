/**
 * 音の素材の記録（ADR-116）。1ファイル（または1つの素材集）に1件。
 * 表として読むものは public/sounds/LICENSES.md、ここは設定の窓の「クレジット」に出すための同じ中身。
 * credit が true（CC-BY など表記が必要）のものは必ず画面に出す。CC0 も感謝として並べる。
 */
export interface SoundCredit {
  /** 素材名（配布元での名前） */
  title: string;
  /** 作者 */
  author: string;
  /** 配布元の URL */
  url: string;
  /** ライセンス（例: CC0 1.0、CC BY 4.0） */
  license: string;
  /** 取得日（YYYY-MM-DD） */
  got: string;
  /** 使っているファイル（public/sounds/ から） */
  files: string[];
  /** クレジット表記がライセンスの条件か */
  credit: boolean;
}

export const SOUND_CREDITS: SoundCredit[] = [];
