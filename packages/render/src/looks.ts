/**
 * 見た目の型の一覧。マシンの見た目は「データの名前 → 見た目」の表で決まり、表はここに並ぶ物で全部。
 *
 * | 何を           | データ（data）            | 見た目の表（render）            |
 * | -------------- | ------------------------- | ------------------------------- |
 * | 車体の大きさ   | frames                    | vehicle.ts の BODY              |
 * | 主武器         | parts.main                | vehicle-arms.ts の MAIN_LOOKS   |
 * | サブ武器・装置 | parts.sub・parts.device   | vehicle-packs.ts の PACK_LOOKS  |
 * | 足回り         | parts.legs                | vehicle-legs.ts の LEG_LOOKS    |
 * | 防御           | parts.defense             | vehicle-arms.ts の DEFENSE_LOOKS |
 * | 塗りの模様     | Build.paint.pat           | livery.ts の PATTERNS           |
 * | エンブレム     | Build.paint.em            | livery.ts の EMBLEMS            |
 * | 限定の色       | shop.looks の col.*（color） | metal-paint.ts の METAL_PAINTS（金属の塗り） |
 * | 特殊チップ     | specials                  | special-looks.ts の SPECIAL_LOOKS（絵と、効いている間の演出の種類） |
 * | マップ・小物   | stages・props             | mat-print.ts の THEMES・stationery.ts の OBSTACLE_LOOKS |
 * | 弾の形と出所   | parts の sh.shape         | props.ts の SHOT_MAKERS・shots.ts の SUB_SHAPES |
 *
 * render はデータを知らない（依存の向き）ので、表とデータが揃っているかは app のテスト
 * （app/src/looks.test.ts）が見る。足し方の手順は packages/render/README.md。
 * 見本は開発用の looks.html（vite で開いて /looks.html）。表から描くので、足した物はそのまま並ぶ
 */
import { EMBLEMS, PATTERNS } from './livery';
import { THEMES } from './mat-print';
import { SHOT_MAKERS } from './props';
import { SUB_SHAPES } from './shots';
import { SPECIAL_LOOKS } from './special-looks';
import { OBSTACLE_LOOKS } from './stationery';
import { BODY } from './vehicle';
import { DEFENSE_LOOKS, MAIN_LOOKS } from './vehicle-arms';
import { PACK_LOOKS } from './vehicle-packs';
import { LEG_LOOKS } from './vehicle-legs';

/** 見た目が登録してある名前（種類ごと） */
export const LOOK_KEYS = {
  frame: Object.keys(BODY),
  main: Object.keys(MAIN_LOOKS),
  pack: Object.keys(PACK_LOOKS),
  legs: Object.keys(LEG_LOOKS),
  defense: Object.keys(DEFENSE_LOOKS),
  pattern: Object.keys(PATTERNS),
  emblem: Object.keys(EMBLEMS),
  special: Object.keys(SPECIAL_LOOKS),
  stage: Object.keys(THEMES),
  shot: Object.keys(SHOT_MAKERS),
  subShot: [...SUB_SHAPES],
  /** 場の障害物（机の上の物。stationery.ts） */
  obstacle: Object.keys(OBSTACLE_LOOKS),
} as const;

export { BODY, DEFENSE_LOOKS, EMBLEMS, LEG_LOOKS, MAIN_LOOKS, PACK_LOOKS, PATTERNS };
