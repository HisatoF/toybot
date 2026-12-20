/**
 * マシンの小さな絵（札に出す姿）。試合と同じ形（vehicle.ts）を、斜め上から1枚だけ描いて画像にする。
 * 描く場所は1つを使い回す（札ごとに描画の窓を作らない）。勝敗予想の札などで使う（ADR-128）。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { DEFAULT_PAINT, bake, disposeTree } from './look';
import { LruCache } from './lru';
import { setupStudio } from './studio';
import { buildTurret, buildVehicle, vehicleKeys } from './vehicle';
import { backPack } from './vehicle-packs';
import { obstacle } from './stationery';

const FOCUS = new THREE.Vector3(0, 6, 0);

/**
 * 札の枠の四辺に平行な面を、カメラ側ほど狭くなるように傾けて頂点に当てる。
 * 長いパーツや尾びれを含めて収める。影と陣営の輪は大きさの判定に使わない。
 */
function fit(
  model: THREE.Group,
  camera: THREE.PerspectiveCamera,
  { subject = model, angle = -0.65, fill = 0.84, maxScale = Infinity } = {},
): THREE.Group {
  const root = new THREE.Group().add(model);
  root.rotation.y = angle;
  root.updateMatrixWorld(true);
  const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * fill;
  const view = new THREE.Matrix4().makeRotationFromQuaternion(camera.quaternion).transpose();
  const local = new THREE.Matrix4();
  const p = new THREE.Vector3();
  let left = -Infinity,
    right = -Infinity,
    up = -Infinity,
    down = -Infinity;
  subject.traverseVisible((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    local.multiplyMatrices(view, part.matrixWorld);
    const points = part.geometry.attributes.position;
    for (let i = 0; i < points.count; i++) {
      p.fromBufferAttribute(points, i).applyMatrix4(local);
      const depth = p.z * slope;
      left = Math.max(left, depth - p.x);
      right = Math.max(right, depth + p.x);
      down = Math.max(down, depth - p.y);
      up = Math.max(up, depth + p.y);
    }
  });
  const limit = (2 * slope * camera.position.distanceTo(FOCUS)) / Math.max(left + right, up + down);
  const scale = Math.min(maxScale, limit);
  root.scale.setScalar(scale);
  root.position
    .set(left - right, down - up, 0)
    .multiplyScalar(scale * 0.5)
    .applyQuaternion(camera.quaternion)
    .add(FOCUS);
  return root;
}

export class PortraitMaker {
  private renderer: THREE.WebGLRenderer;
  private readonly cleanup: () => void;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 1, 1000);
  /** 店の品と対戦相手を使い回しつつ、組み替えた車体の PNG が増え続けないようにする（絵のサイズごと）。 */
  private cache = new LruCache<string, string>(96);
  /** 1つ前に描いた車体の材質（次に描いたあとで捨てる。続けて描く間はシェーダーを作り直さない） */
  private trash: THREE.Material[] = [];

  /** size は絵の一辺（CSS のピクセル）。pixelRatio で細かさを上げる */
  constructor(
    private size = 240,
    pixelRatio = 2,
  ) {
    const canvas = document.createElement('canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(size, size, false);
    this.renderer.setClearColor(0x000000, 0);
    this.cleanup = setupStudio(this.renderer, this.scene, 'portrait');
    this.camera.position.set(0, 108, 172);
    this.camera.lookAt(FOCUS);
  }

  /** 組み立てと撮影は初回だけ。画像にし終えたら形を片付ける。 */
  private capture(id: string, build: () => THREE.Group | null): string {
    const hit = this.cache.get(id);
    if (hit !== undefined) return hit;
    const root = build();
    let url = '';
    if (root) {
      this.scene.add(root);
      try {
        this.renderer.render(this.scene, this.camera);
        url = this.renderer.domElement.toDataURL('image/png');
      } finally {
        this.scene.remove(root);
        for (const mt of this.trash) mt.dispose();
        this.trash = disposeTree(root);
      }
    }
    this.cache.set(id, url);
    return url;
  }

  /** 構成の絵（PNG の data URL）。R は体の半径、side は陣営の色。 */
  draw(b: Build, R: number, side: string): string {
    return this.capture(vehicleKeys(b, R).appearance, () => {
      const rig = buildVehicle(b, R, side);
      rig.ring.visible = false;
      // 同時発射の左右の針の間に、鼻先の番号札と操縦士の顔が見える向き。
      rig.turret.rotation.y = rig.paired ? -0.08 : 0.35;
      return fit(rig.root, this.camera, { subject: rig.body, fill: 0.9, maxScale: 1.45 * (17 / R) ** 0.9 });
    });
  }

  /** 主武器の札。車体の模様や印は砲塔に載らないので、塗りの2色だけを見る。 */
  drawMain(b: Build, R: number, _side: string): string {
    const { c1, c2 } = b.paint ?? DEFAULT_PAINT;
    return this.capture(JSON.stringify(['main', b.main, b.frame, R, c1, c2]), () => {
      const { turret } = buildTurret(b, R);
      turret.rotation.y = 0.35;
      return fit(turret, this.camera, { fill: 0.9 });
    });
  }

  /** 背負い物の札。表にない名前は空の文字列（呼ぶ側で線の絵に戻す）。 */
  drawPack(key: string): string {
    return this.capture(JSON.stringify(['pack', key]), () => {
      const pack = backPack(key, 17);
      return pack ? fit(bake(pack), this.camera) : null;
    });
  }

  /** 障害物の見本。r は当たりの半径。 */
  drawProp(key: string, r = 30, i = 0): string {
    return this.capture(JSON.stringify(['prop', key, r, i]), () =>
      fit(obstacle(key, 0, 0, r, i), this.camera, { angle: -0.4 }),
    );
  }

  get px(): number {
    return this.size;
  }

  dispose(): void {
    this.cache.clear();
    for (const mt of disposeTree(this.scene, this.trash)) mt.dispose();
    this.trash.length = 0;
    this.cleanup();
  }
}
