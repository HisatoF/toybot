/**
 * マシンの小さな絵（札に出す姿）。試合と同じ形（vehicle.ts）を、斜め上から1枚だけ描いて画像にする。
 * 描く場所は1つを使い回す（札ごとに描画の窓を作らない）。勝敗予想の札などで使う（ADR-128）。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { disposeTree, setupRenderer } from './look';
import { buildVehicle } from './vehicle';
import { backPack } from './vehicle-packs';
import { obstacle } from './stationery';

export class PortraitMaker {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 1, 1000);
  private cache = new Map<string, string>();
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
    setupRenderer(this.renderer, this.scene, 0.5);
    this.scene.add(new THREE.HemisphereLight('#F4F7FF', '#2B3A44', 1.6));
    const key = new THREE.DirectionalLight('#FFF1DC', 2.4);
    key.position.set(-60, 140, 90);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight('#9FD8FF', 1.2);
    rim.position.set(80, 60, -120);
    this.scene.add(rim);
    this.camera.position.set(0, 108, 172);
    this.camera.lookAt(0, 6, 0);
  }

  /** 構成の絵（PNG の data URL）。R は体の半径、side は陣営の色。同じ構成は描き直さない */
  draw(b: Build, R: number, side: string): string {
    const key = JSON.stringify([b.frame, b.main, b.sub, b.device, b.legs, b.defense, b.paint ?? null, side, R]);
    const hit = this.cache.get(key);
    if (hit) return hit;
    const rig = buildVehicle(b, R, side);
    rig.ring.visible = false;
    // 大きさの違いは少し残しつつ、どの車体も札に収まるように
    rig.root.scale.setScalar(1.45 * (17 / R) ** 0.9);
    rig.root.rotation.y = -0.65;
    rig.turret.rotation.y = 0.35;
    this.scene.add(rig.root);
    this.renderer.render(this.scene, this.camera);
    const url = this.renderer.domElement.toDataURL('image/png');
    this.scene.remove(rig.root);
    this.release(rig.root);
    this.cache.set(key, url);
    return url;
  }

  /**
   * 主武器だけの絵（店の札でパーツを主役に見せる）。同じ形の砲塔と砲身だけを残し、札いっぱいに寄せて描く
   */
  drawMain(b: Build, R: number, side: string): string {
    const key = JSON.stringify(['main', b.main, b.paint ?? null, side, R]);
    const hit = this.cache.get(key);
    if (hit) return hit;
    const rig = buildVehicle(b, R, side);
    rig.ring.visible = false;
    for (const c of rig.root.children) c.visible = c === rig.body;
    for (const c of rig.body.children) c.visible = c === rig.turret;
    rig.root.rotation.y = -0.65;
    rig.turret.rotation.y = 0.35;
    // 砲塔と砲身が札いっぱいに収まるよう、大きさと位置を合わせる
    rig.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rig.turret);
    const size = box.getSize(new THREE.Vector3());
    const k = 92 / Math.max(size.x, size.z, size.y * 1.6);
    rig.root.scale.setScalar(k);
    rig.root.updateMatrixWorld(true);
    const c = new THREE.Box3().setFromObject(rig.turret).getCenter(new THREE.Vector3());
    rig.root.position.set(-c.x, 6 - c.y, -c.z);
    this.scene.add(rig.root);
    this.renderer.render(this.scene, this.camera);
    const url = this.renderer.domElement.toDataURL('image/png');
    this.scene.remove(rig.root);
    this.release(rig.root);
    this.cache.set(key, url);
    return url;
  }

  /**
   * サブ武器・装置（背負い物）だけの絵（店の札で、品そのものを立体で見せる）。
   * 形は PACK_LOOKS の表から。表にない名前は空の文字列（呼ぶ側で線の絵に戻す）
   */
  drawPack(key: string): string {
    const id = JSON.stringify(['pack', key]);
    const hit = this.cache.get(id);
    if (hit !== undefined) return hit;
    const pack = backPack(key, 17);
    if (!pack) {
      this.cache.set(id, '');
      return '';
    }
    const root = new THREE.Group();
    root.add(pack);
    root.rotation.y = -0.65;
    // 札いっぱいに収まるよう、大きさと位置を合わせる
    root.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(pack).getSize(new THREE.Vector3());
    root.scale.setScalar(84 / Math.max(size.x, size.z, size.y * 1.25));
    root.updateMatrixWorld(true);
    const c = new THREE.Box3().setFromObject(pack).getCenter(new THREE.Vector3());
    root.position.set(-c.x, 6 - c.y, -c.z);
    this.scene.add(root);
    this.renderer.render(this.scene, this.camera);
    const url = this.renderer.domElement.toDataURL('image/png');
    this.scene.remove(root);
    this.release(root);
    this.cache.set(id, url);
    return url;
  }

  /** 場の障害物（机の上の物。stationery.ts）だけの絵（開発用の見本ページで、形を確かめる）。r = 当たりの半径 */
  drawProp(key: string, r = 30, i = 0): string {
    const id = JSON.stringify(['prop', key, r, i]);
    const hit = this.cache.get(id);
    if (hit !== undefined) return hit;
    const prop = obstacle(key, 0, 0, r, i);
    const root = new THREE.Group();
    root.add(prop);
    root.rotation.y = -0.4;
    root.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(prop).getSize(new THREE.Vector3());
    root.scale.setScalar(84 / Math.max(size.x, size.z, size.y * 1.25));
    root.updateMatrixWorld(true);
    const c = new THREE.Box3().setFromObject(prop).getCenter(new THREE.Vector3());
    root.position.set(-c.x, 6 - c.y, -c.z);
    this.scene.add(root);
    this.renderer.render(this.scene, this.camera);
    const url = this.renderer.domElement.toDataURL('image/png');
    this.scene.remove(root);
    this.release(root);
    this.cache.set(id, url);
    return url;
  }

  /** 描き終えた車体の GPU のメモリを返す（絵は画像にしてあるので、形はもう要らない） */
  private release(root: THREE.Object3D): void {
    for (const mt of this.trash) mt.dispose();
    this.trash = disposeTree(root);
  }

  get px(): number {
    return this.size;
  }

  dispose(): void {
    this.renderer.dispose();
  }
}
