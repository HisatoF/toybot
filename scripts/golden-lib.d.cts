export interface GoldenCase {
  /** NPC の名前 */
  a: string;
  b: string;
  /** 2 対 2 のときの、a と b それぞれの味方 */
  mates?: [string, string];
  stage: string;
  seed: number;
}
export function fingerprint(x: unknown): string;
export function cases(npcNames: readonly string[], stageKeys: readonly string[]): GoldenCase[];
