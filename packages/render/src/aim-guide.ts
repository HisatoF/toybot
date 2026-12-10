/**
 * 開発用: 主武器が向いている方向のガイド（ADR-227）。設定「主武器の向き（開発用）」か ?dev=1 のときだけ出す。
 * 床に、砲（腕）の向きの線・撃てる向きの扇（±arc 度、長さは届く距離）・狙う相手への細い線を置く。
 * 相手が扇の内にいれば黄色、外なら灰色（エンジンの発射角の判定と同じ。撃てる・振れる向きか）。
 * 角度はエンジンの角度（x 右・y 下）。rig.root に付けるので、位置は車体の真ん中からの差で置く。
 */
import * as THREE from 'three';

/** ガイドの形（マシンごと）。range = 届く距離（近接は相手の半径を足す前）、arc = 撃てる向きの半角（度）、melee = 近接主武器 */
export interface AimGuideSpec {
  range: number;
  arc: number;
  melee: boolean;
}

/** 相手が扇の内（撃てる・振れる向き）と外の色。デザインの見本（design.html）も同じ値を読む */
export const AIM_GUIDE_COLORS = { in: '#FFD23A', out: '#9AA0A6' } as const;
const IN = AIM_GUIDE_COLORS.in,
  OUT = AIM_GUIDE_COLORS.out;

export class AimGuide {
  readonly group = new THREE.Group();
  private fan: THREE.Mesh;
  private face: THREE.Mesh;
  private toFoe: THREE.Mesh;
  private fanMat = new THREE.MeshBasicMaterial({
    color: IN,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    depthTest: false,
  });
  private lineMat = new THREE.MeshBasicMaterial({
    color: IN,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    depthTest: false,
  });
  private foeMat = new THREE.MeshBasicMaterial({
    color: '#FFFFFF',
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });

  constructor(private spec: AimGuideSpec) {
    const a = (spec.arc * Math.PI) / 180;
    // 扇は +x を真ん中に、半径 1 で作り、毎フレーム届く距離へ伸ばす
    const fg = new THREE.CircleGeometry(1, 24, -a, 2 * a);
    fg.rotateX(-Math.PI / 2);
    this.fan = new THREE.Mesh(fg, this.fanMat);
    // 線は +x へ長さ 1 の細い板（太さは毎フレーム R に合わせる）
    const bar = () => {
      const g = new THREE.PlaneGeometry(1, 1);
      g.translate(0.5, 0, 0);
      g.rotateX(-Math.PI / 2);
      return g;
    };
    this.face = new THREE.Mesh(bar(), this.lineMat);
    this.toFoe = new THREE.Mesh(bar(), this.foeMat);
    for (const m of [this.fan, this.face, this.toFoe]) m.renderOrder = 10;
    this.group.add(this.fan, this.toFoe, this.face);
    this.group.position.y = 1.2;
    this.group.visible = false;
  }

  /** face: 砲の向き、toFoe: 相手への角度、dist: 相手までの距離、foeR: 相手の半径、R: 自分の半径。face が null なら隠す */
  set(show: boolean, face: number | null, toFoe: number, dist: number, foeR: number, R: number): void {
    this.group.visible = show && face !== null;
    if (!this.group.visible || face === null) return;
    const reach = this.spec.range + (this.spec.melee ? foeR : 0);
    let off = Math.abs(toFoe - face) % (2 * Math.PI);
    if (off > Math.PI) off = 2 * Math.PI - off;
    const ok = off <= (this.spec.arc * Math.PI) / 180,
      col = ok ? IN : OUT;
    this.fanMat.color.set(col);
    this.lineMat.color.set(col);
    this.fan.rotation.y = -face;
    this.fan.scale.setScalar(reach);
    this.face.rotation.y = -face;
    this.face.scale.set(Math.max(reach, R * 2.2), 1, R * 0.12);
    this.toFoe.rotation.y = -toFoe;
    this.toFoe.scale.set(dist, 1, R * 0.05);
  }
}
