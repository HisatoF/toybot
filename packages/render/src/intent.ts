/**
 * 足元の「いまの動きの向き」の印（ADR-115 の描画）。作戦の移動（詰める・保つ・回り込む・離れる）を、
 * 床に置いた陣営の色の山形で見せる。記録の move と位置だけから決める。
 */
import * as THREE from 'three';

/** 山形（＞）1つ。+x を向く平たい形 */
function chevron(): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0.55, 0);
  s.lineTo(-0.15, 0.5);
  s.lineTo(-0.45, 0.5);
  s.lineTo(0.25, 0);
  s.lineTo(-0.45, -0.5);
  s.lineTo(-0.15, -0.5);
  s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(-Math.PI / 2);
  return g;
}

export class IntentMark {
  readonly group = new THREE.Group();
  private a: THREE.Mesh;
  private b: THREE.Mesh;
  private mat: THREE.MeshBasicMaterial;

  constructor(color: string) {
    this.mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, depthWrite: false });
    const g = chevron();
    this.a = new THREE.Mesh(g, this.mat);
    this.b = new THREE.Mesh(g, this.mat);
    this.a.renderOrder = this.b.renderOrder = 2;
    this.group.add(this.a, this.b);
    this.group.position.y = 0.9;
  }

  /**
   * move: 記録の移動の行動。toEnemy: 相手への角度、vel: 実際に動いている角度（回り込みの向きに使う）。
   * 角度はエンジンの角度（x 右・y 下）。R は体の半径。fade は 0〜1 の濃さ
   */
  set(move: string | null, toEnemy: number, vel: number | null, R: number, fade: number): void {
    let ang: number | null = null,
      two = false,
      bar = false;
    if (move === 'approach') ang = toEnemy;
    else if (move === 'retreat') ang = toEnemy + Math.PI;
    else if (move === 'strafe' && vel !== null) ang = vel;
    else if (move === 'keep') {
      ang = toEnemy;
      bar = true;
    }
    if (move === 'approach' || move === 'retreat') two = true;
    this.group.visible = ang !== null && fade > 0.02;
    if (ang === null) return;
    this.mat.opacity = 0.75 * fade;
    // 陣営の輪（半径 1.55〜1.8R）の外に置く
    const s = R * 0.8,
      d = R * 2.5;
    const place = (m: THREE.Mesh, off: number) => {
      m.position.set(Math.cos(ang!) * (d + off), 0, Math.sin(ang!) * (d + off));
      m.rotation.y = -ang!;
      m.scale.set(bar ? s * 0.35 : s, 1, bar ? s * 1.5 : s);
    };
    place(this.a, 0);
    place(this.b, bar ? -R * 0.35 : R * 0.45);
    this.b.visible = two || bar;
    this.a.visible = true;
  }
}
