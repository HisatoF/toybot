export interface GoldenCase {
  a: number;
  b: number;
  stage: string;
  seed: number;
}
export function fingerprint(x: unknown): string;
export function cases(npcCount: number): GoldenCase[];
