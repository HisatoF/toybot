/**
 * マシンの小さな絵（札に出す姿）。試合と同じ形（vehicle.ts）を、斜め上から1枚だけ描いて画像にする。
 * 描く場所は1つを使い回す（札ごとに描画の窓を作らない）。勝敗予想の札などで使う（ADR-128）。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { setupRenderer } from './look';
import { buildVehicle } from './vehicle';

export class PortraitMaker {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 1, 1000);
  private cache = new Map<string, string>();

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
    this.cache.set(key, url);
    return url;
  }

  get px(): number {
    return this.size;
  }

  dispose(): void {
    this.renderer.dispose();
  }
}
