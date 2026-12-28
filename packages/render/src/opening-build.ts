/**
 * 始まりの場面の「組み立て」（ADR-306）。箱から出たばかりのマシンは、主武器・サブ武器・ウィング・ぜんまいの鍵が外れていて、台紙の上に並んでいる。
 * 主武器とサブ武器は、ガレージで付け替える物と同じ（盾は車体と一組なので外さない）。鍵は最後の仕上げで、挿したらそのまま巻く。
 * 本物の部品（VehicleRig の砲塔・背負い物・ウィング・鍵）をそのまま外して置き、付けると元の場所へはまる。別の絵は作らない。
 *
 * 部品は車体の子のまま動かす（はまった後は、ふだんの機体と何も変わらない）。
 */
import * as THREE from 'three';
import { ease } from './camera-track';
import { INK, box, mat } from './look';
import { glowTex } from './tex';
import type { VehicleRig } from './vehicle';

export type OpeningPiece = 'main' | 'sub' | 'tail' | 'key';
/** 付け始めてから、はまるまでの秒 */
export const FIT_TIME = 0.24;

interface Loose {
  key: OpeningPiece;
  part: THREE.Object3D;
  home: { at: THREE.Vector3; turn: THREE.Quaternion };
  /** 台紙の上の置き場所と向き（世界の座標） */
  spot: THREE.Vector3;
  turn: THREE.Quaternion;
  /** 今の場所（世界の座標）と、付け始めた場所 */
  at: THREE.Vector3;
  from: THREE.Vector3 | null;
  fitted: boolean;
}

/** 部品の、まん中から下の端までの見た目の大きさ（名札を重ねない距離。体の半径に対する割合） */
export const PIECE_SIZE: Record<OpeningPiece, number> = { main: 0.72, sub: 0.68, tail: 0.62, key: 0.62 };

/** 置き場所: 箱のまん中からの [x, z]（体の半径に対する割合）、向き（y まわり）、寝かせる角度（x まわり）、床からの高さ */
const LAY: Record<OpeningPiece, { at: [number, number]; yaw: number; lie: number; up: number }> = {
  sub: { at: [-1.7, 2.35], yaw: 0.5, lie: 0, up: 0.02 },
  main: { at: [0.15, 2.75], yaw: -0.12, lie: 0, up: 0.02 },
  tail: { at: [3.3, -0.1], yaw: 1.25, lie: 0, up: 0.08 },
  key: { at: [2.75, 1.75], yaw: 0.9, lie: 0, up: 0.12 },
};

export class LooseParts {
  readonly keys: readonly OpeningPiece[];
  private readonly loose: Loose[];
  private readonly socket: THREE.Sprite;
  private held: { key: OpeningPiece; at: THREE.Vector3 } | null = null;
  private readonly v = new THREE.Vector3();
  private readonly q = new THREE.Quaternion();
  private readonly inv = new THREE.Quaternion();

  /** center = 台紙のまん中（床の高さ） */
  constructor(
    private readonly rig: VehicleRig,
    private readonly center: THREE.Vector3,
  ) {
    const parts: [OpeningPiece, THREE.Object3D | null | undefined][] = [
      ['main', rig.turret],
      ['sub', rig.subPack],
      ['tail', rig.tail],
      ['key', rig.key],
    ];
    // 左右のウィングを 1 本の軸でつなぎ、ひとつの部品に見せる（付けると車体の中に隠れる）
    if (rig.tail) {
      const bar = box(0.13 * rig.R, 0.12 * rig.R, 1.66 * rig.R, mat(INK));
      bar.position.set(-0.01 * rig.R, 0.06 * rig.R, 0);
      rig.tail.add(bar);
    }
    this.loose = parts.flatMap(([key, part]) => {
      if (!part) return [];
      const { at, yaw, lie, up } = LAY[key];
      const spot = new THREE.Vector3(at[0], up, at[1]).multiplyScalar(rig.R).add(center);
      const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(lie, yaw, 0, 'YXZ'));
      const home = { at: part.position.clone(), turn: part.quaternion.clone() };
      return [{ key, part, home, spot, turn, at: spot.clone(), from: null, fitted: false }];
    });
    this.keys = this.loose.map((l) => l.key);
    // 運んでいる部品の、はまる場所の光
    this.socket = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex(),
        color: '#9FF0E6',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.socket.scale.setScalar(rig.R * 1.7);
    rig.body.add(this.socket);
  }

  /** つかんで動かす（at = 世界の場所）。null で放す */
  hold(key: OpeningPiece | null, at?: THREE.Vector3): void {
    this.held = key && at ? { key, at: at.clone() } : null;
  }

  /** 今の場所（部品のまん中あたり。画面で触れる場所と名札に使う） */
  where(key: OpeningPiece, out: THREE.Vector3): THREE.Vector3 {
    const l = this.loose.find((x) => x.key === key)!;
    return out.copy(l.at).setY(l.at.y + this.rig.R * 0.25);
  }

  /** open = 箱のふたが飛んでからの秒、fit = 付け始めてからの秒（まだなら負。keys の順） */
  pose(open: number, fit: readonly number[], t: number, dt: number, calm: boolean): void {
    const { rig } = this,
      R = rig.R;
    rig.body.updateWorldMatrix(true, false);
    rig.body.getWorldQuaternion(this.inv).invert();
    let lit = 0;
    this.loose.forEach((l, i) => {
      if (l.fitted) return;
      const since = fit[i] ?? -1;
      if (since >= (calm ? 0 : FIT_TIME)) {
        l.part.position.copy(l.home.at);
        l.part.quaternion.copy(l.home.turn);
        l.fitted = true;
        return;
      }
      const held = this.held?.key === l.key ? this.held.at : null;
      if (since >= 0) {
        // はまる: 少し持ち上げてから、付く場所へ落とす
        l.from ??= l.at.clone();
        const v = ease(since / FIT_TIME);
        rig.body.localToWorld(l.at.copy(l.home.at));
        l.at.lerpVectors(l.from, l.at, v);
        l.at.y += 4 * v * (1 - v) * R * 0.75;
        this.q.copy(l.turn).premultiply(this.inv).slerp(l.home.turn, v);
      } else {
        const out = calm ? 1 : THREE.MathUtils.clamp((open - 0.4 - i * 0.13) / 0.55, 0, 1);
        if (out < 1) {
          // 箱の中から、壁を越えて台紙へ跳び出す
          this.v.copy(this.center).setY(this.center.y + R * 0.9);
          l.at.lerpVectors(this.v, l.spot, out);
          l.at.y += 4 * out * (1 - out) * R * 1.5;
        } else {
          this.v.copy(held ?? l.spot);
          if (!held && !calm) this.v.y += Math.max(0, Math.sin(t * 2.6 - i * 0.9)) * R * 0.1;
          l.at.lerp(this.v, calm ? 1 : 1 - Math.exp(-dt * (held ? 30 : 14)));
        }
        this.q.copy(l.turn).premultiply(this.inv);
      }
      l.part.position.copy(rig.body.worldToLocal(this.v.copy(l.at)));
      l.part.quaternion.copy(this.q);
      if (held) {
        this.socket.position.copy(l.home.at);
        lit = calm ? 0.7 : 0.55 + Math.sin(t * 7) * 0.2;
      }
    });
    this.socket.material.opacity = lit;
  }
}
