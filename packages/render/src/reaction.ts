/** 被弾と発射の瞬間に車体へ重ねる動き。時刻は記録のフレーム数で、決着後も進む。 */
import { incoming } from './impact';
import type { PlaybackIndex } from './playback-index';
import { foeOf } from './team';

const REST = { pitch: 0, roll: 0, squash: 0, barrel: 0, flash: 0 } as const;

/** 打撃時に沈み、ばねが一度だけ反対側へ返って止まる。止め絵でも接触が伝わるよう初めから力を掛ける。 */
function spring(t: number): number {
  if (t >= 1) return 0;
  if (t < 0.12) return 1 - 0.25 * (1 - t / 0.12) ** 2;
  const u = (t - 0.12) / 0.88;
  return (1 - 4 * u) * (1 - u) ** 2;
}

/** 砲身はすぐ引き、車体は少し遅れて傾く。連射中は前の反動を積み増さない。 */
export function reactionAt(
  index: PlaybackIndex,
  k: number,
  clock: number,
  head: number,
  radius: number,
  main: string,
  calm: boolean,
) {
  let hit = 0,
    angle = 0,
    flash = 0,
    kick = 0,
    shot = 0,
    barrel = 0;
  const poses = index.pose[k].poses;
  for (let f = Math.min(Math.floor(clock), poses.length - 1); f >= 0 && clock - f < 10; f--) {
    const { contact, fire } = poses[f];
    if (!contact && !fire) continue;
    const age = clock - f,
      s = index.snapAt[k][f];
    if (contact) {
      flash = Math.max(flash, 1 - age / 6);
      const force = contact.weight * spring(age / (6 + 4 * contact.weight));
      if (!calm && Math.abs(force) > Math.abs(hit)) {
        hit = force;
        angle = incoming(index.evAt[f], contact.event, radius, s) - head;
      }
    }
    if (calm || !fire || age >= 7) continue;
    const sub = !!fire.kind && fire.kind !== 'main';
    const power =
      sub || fire.beam ? 0.38 : main === 'cannon' || main === 'mortar' ? 1 : main === 'gatling' ? 0.48 : 0.72;
    if (!sub) barrel = Math.max(barrel, power * (1 - age / 7) ** 2);
    const force = power * spring(age / 7);
    if (Math.abs(force) <= Math.abs(kick)) continue;
    kick = force;
    // 車体と異なる向きに撃った場合も、発射時の向きに対する反動を保つ。
    const row = index.frames[f],
      foe = row[foeOf(row, k)];
    const aim =
      fire.beam && fire.ex != null && fire.ey != null
        ? Math.atan2(fire.ey - s.y, fire.ex - s.x)
        : s.aim
          ? Math.atan2(s.aim[1] - s.y, s.aim[0] - s.x)
          : (s.face ?? Math.atan2(foe.y - s.y, foe.x - s.x));
    shot = (sub ? (s.sface ?? index.head[k][f]) : aim) - head;
  }
  if (!hit && !kick && !barrel) return flash ? { ...REST, flash } : REST;
  // 同時に撃ち合ったときは被弾を主役にし、体が傾きすぎないようにする。
  const tilt = hit * 0.21,
    recoil = kick * 0.095 * (1 - Math.abs(hit));
  return {
    pitch: Math.cos(angle) * tilt + Math.cos(shot) * recoil,
    roll: -Math.sin(angle) * tilt - Math.sin(shot) * recoil,
    squash: hit * 0.43,
    barrel,
    flash,
  };
}
