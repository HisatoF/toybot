/** 1 対 1 の振り返り。ダメージはすべて命中の判定時の値で、表示用に丸める前に足す。 */
export interface Contribution {
  /** 与えたダメージの内訳。着地・押し込み・はね返しなどは other にまとめる。 */
  dealt: Record<'main' | 'sub' | 'device' | 'legs' | 'other', number>;
  /** 設置を終えた回数。溜め中に中断された分は含まない。 */
  placed: number;
  /** 地雷・ばね床・砲台の命中回数。燃える地面の継続ダメージは含まない。 */
  deviceHits: number;
  /** 自分の構えで減らした量。もんしょうシールドの踏み込みも含む。 */
  guarded: number;
  /** 自分の装甲で減らした量。 */
  armored: number;
  /** 自分の攻撃が相手の装甲で減った量。そのうち主武器の分が enemyMainArmor。 */
  enemyArmor: number;
  enemyMainArmor: number;
  /** ジャスト防御後のクリティカルで通常の命中より増えた量。装甲を無視した分を含む。 */
  readBonus: number;
}

export function newContribution(): Contribution {
  return {
    dealt: { main: 0, sub: 0, device: 0, legs: 0, other: 0 },
    placed: 0,
    deviceHits: 0,
    guarded: 0,
    armored: 0,
    enemyArmor: 0,
    enemyMainArmor: 0,
    readBonus: 0,
  };
}

/** 傷を与えた側の集計。火は元の装備に帰属させる。 */
export function countDamage(
  c: Contribution,
  kind: string,
  damage: number,
  armor: number,
  via?: keyof Contribution['dealt'],
): void {
  c.enemyArmor += armor;
  if (kind === 'main' || kind === 'mortar') {
    c.dealt.main += damage;
    c.enemyMainArmor += armor;
  } else if (kind === 'mine' || kind === 'turret') {
    c.dealt.device += damage;
    c.deviceHits++;
  } else if (kind === 'burn' && via) c.dealt[via] += damage;
  else if (kind === 'missile' || kind === 'net' || kind === 'wire' || kind === 'bomb' || kind === 'finish')
    c.dealt.sub += damage;
  else c.dealt.other += damage;
}
