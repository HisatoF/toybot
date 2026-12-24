/**
 * ガレージの展示台（ADR-098）。自分のマシンを大きく立体で見せ、パーツや塗りを変えるとその場で形が変わる。
 * 試合と同じ形（vehicle.ts）を使うので、ガレージで見た姿がそのまま試合に出る。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { bake, box, chrome, cyl, disposeTree, mat } from './look';
import { setupStudio } from './studio';
import { spotTex, standTex } from './tex';
import { PACK_SCALE, buildVehicle, vehicleKeys, type VehicleRig } from './vehicle';
import { backPack } from './vehicle-packs';

/** パーツの付く場所 */
export type Mount = 'main' | 'sub' | 'device' | 'chassis';

/** つかんだパーツの姿。image は切り抜いた絵、box は付いたときに画面で占める場所（左・上・幅・高さの割合） */
export interface PartShot {
  image: HTMLCanvasElement;
  box: [number, number, number, number];
}

export class ShowroomView {
  readonly renderer: THREE.WebGLRenderer;
  private readonly cleanup: () => void;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
  private turntable = new THREE.Group();
  private rig: VehicleRig | null = null;
  private angle = -0.6;
  private spin = 0.25;
  private held = false;
  /** パーツを運んでいる間は、付く場所が逃げないように台も首振りも止める */
  private still = false;
  private t = 0;
  /** 組み替えたときの「ぽん」と弾む動き（1 で始まり 0 で止まる） */
  private pop = 0;
  private baseScale = 1;
  private modelHeight = 0;
  private armRadius = 0;
  private armHeight = 0;
  private keys: ReturnType<typeof vehicleKeys> | null = null;
  private trash: THREE.Material[] = [];

  constructor(canvas: HTMLCanvasElement, opts: { pixelRatio?: number } = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(opts.pixelRatio ?? 1);
    this.cleanup = setupStudio(this.renderer, this.scene, 'showroom');

    // 展示台: おもちゃの回転台（ゴムの台・銀の縁・工作マットの目盛りの面）
    const stand = new THREE.Group();
    const base = cyl(62, 67, 8, 36, mat('#263842', { rough: 0.8 }));
    base.position.y = -4;
    base.receiveShadow = true;
    stand.add(base);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(60.5, 1.5, 6, 48), chrome());
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.6;
    stand.add(trim);
    for (let k = 0; k < 12; k++) {
      const tick = box(5, 1.5, 1.5, mat('#FFC845'));
      const a = (k / 12) * Math.PI * 2;
      tick.position.set(Math.cos(a) * 64, 0.4, Math.sin(a) * 64);
      tick.rotation.y = -a;
      tick.castShadow = false;
      stand.add(tick);
    }
    this.turntable.add(bake(stand));
    const top = new THREE.Mesh(
      new THREE.CircleGeometry(59, 48),
      new THREE.MeshStandardMaterial({ map: standTex(), roughness: 0.75, metalness: 0 }),
    );
    top.rotation.x = -Math.PI / 2;
    top.position.y = 1.2;
    top.receiveShadow = true;
    this.turntable.add(top);
    this.scene.add(this.turntable);
    // 床: 明かりの当たる所だけ見えて、外は背景に溶ける
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(300, 48),
      new THREE.MeshBasicMaterial({ map: spotTex(), transparent: true, depthWrite: false }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -8;
    this.scene.add(floor);
  }

  /** 構成を載せ替える。R は体の半径（データの frames[大きさ].r） */
  setBuild(b: Build, R: number): void {
    const keys = vehicleKeys(b, R);
    // 作戦だけの変更でも小さく弾む動きは残し、同じ形・塗りなら車体はそのまま使う
    if (this.keys) {
      this.pop = keys.shape !== this.keys.shape ? 1 : Math.max(this.pop, 0.45);
      if (keys.appearance === this.keys.appearance) return;
    }
    const rig = buildVehicle(b, R, '#FFFFFF');
    if (this.rig) {
      // 前の車体を片付ける（組み替えるたびに GPU のメモリが溜まらないように。材質は次の描画のあと）
      disposeTree(this.rig.root, this.trash);
      this.turntable.remove(this.rig.root);
    }
    // 展示では大きさの違いが分かるように、半径をそのまま使いつつ全体を拡大して見せる
    this.rig = rig;
    rig.ring.visible = false;
    rig.root.position.y = 2;
    // 大きさの違いは残しつつ、重機が台からはみ出さず、バギーが小さすぎないように縮める
    this.baseScale = 1.6 * (17 / R) ** 0.7;
    rig.root.scale.setScalar(this.baseScale);
    // 台の後ろに回ったアンテナの先や旗まで入る高さを、載せ替えたときにだけ測る。
    rig.root.updateMatrixWorld(true);
    this.modelHeight = new THREE.Box3().setFromObject(rig.body, true).max.y;
    // 首振り・台の回転を含めた砲口（槍先）の通る円。視点は回転中に動かさない。
    const pivot = rig.turret.position;
    this.armRadius =
      (Math.hypot(pivot.x, pivot.z) + Math.max(...rig.muzzles.map((p) => Math.hypot(p.x, p.z)))) * this.baseScale;
    this.armHeight = (pivot.y + rig.barrel.position.y) * this.baseScale + rig.root.position.y;
    this.frameCamera();
    this.turntable.add(rig.root);
    this.keys = keys;
  }

  /** ドラッグで回す。dx は横に動かしたピクセル */
  drag(dx: number): void {
    this.held = true;
    this.angle += dx * 0.01;
  }
  release(): void {
    this.held = false;
  }

  resize(width: number, height: number): void {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.frameCamera();
  }

  /** 背負い物の載る場所（車体から見た位置）。専用の形の車体は、高さから見当をつける */
  private seat(rig: VehicleRig, mount: 'sub' | 'device'): THREE.Vector3 {
    if (rig.mounts) return rig.mounts[mount].clone();
    const high = (this.modelHeight / this.baseScale) * 0.45;
    if (mount === 'sub' && rig.port) return rig.port.clone();
    return new THREE.Vector3(-high * 0.6, high, mount === 'sub' ? -high * 0.4 : high * 0.4);
  }

  /** パーツの付く場所を、画面の左上から見た割合（0〜1）で返す。受け皿を重ねるのに使う */
  anchor(mount: Mount): [number, number] {
    const rig = this.rig;
    if (!rig) return [0.5, 0.5];
    const at =
      mount === 'main'
        ? rig.barrel.getWorldPosition(new THREE.Vector3())
        : mount === 'chassis'
          ? rig.body.localToWorld(new THREE.Vector3(0, (this.modelHeight / this.baseScale) * 0.3, 0))
          : rig.body.localToWorld(this.seat(rig, mount));
    at.project(this.camera);
    return [(at.x + 1) / 2, (1 - at.y) / 2];
  }

  /**
   * これから付けるパーツだけを、今の台と同じ向き・大きさ・明かりで描いて切り抜く（ガレージでつかんで運ぶ絵、ADR-300）。
   * 付く場所にそのまま重なる姿なので、離したときに本物と入れ替わって見える。b は付けた後の構成
   */
  lift(b: Build, R: number, mount: Mount): PartShot | null {
    const now = this.rig;
    if (!now) return null;
    this.still = true;
    const rig = buildVehicle(b, R, '#FFFFFF');
    rig.root.position.y = 2;
    rig.root.scale.setScalar(1.6 * (17 / R) ** 0.7);
    rig.body.position.copy(now.body.position);
    rig.turret.rotation.y = now.turret.rotation.y;
    let part: THREE.Object3D | null = mount === 'main' ? rig.barrel : rig.body;
    if (mount === 'sub' || mount === 'device') {
      part = backPack(b[mount], R);
      if (part) {
        part.scale.setScalar(PACK_SCALE);
        part.position.copy(this.seat(rig, mount)).y -= rig.mounts ? 0.3 * R : 0;
        rig.body.add(part);
      }
    }
    this.turntable.add(rig.root);
    this.turntable.updateMatrixWorld(true);
    const rest = this.scene.children.filter((o) => !(o instanceof THREE.Light) && o.visible);
    if (part) this.scene.attach(part);
    this.turntable.remove(rig.root);
    for (const o of rest) o.visible = false;
    try {
      return part && this.cut(part);
    } finally {
      for (const o of rest) o.visible = true;
      if (part) {
        this.scene.remove(part);
        disposeTree(part, this.trash);
      }
      // 台の絵は、同じコマの次の draw が描き直す
      disposeTree(rig.root, this.trash);
    }
  }

  /** part だけが見えている場面を描き、写っている所を切り抜く */
  private cut(part: THREE.Object3D): PartShot | null {
    const box = new THREE.Box3().setFromObject(part, true);
    const at = new THREE.Vector3();
    const xs: number[] = [],
      ys: number[] = [];
    for (let i = 0; i < 8; i++) {
      at.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
      at.project(this.camera);
      xs.push(Math.min(1, Math.max(0, (at.x + 1) / 2)));
      ys.push(Math.min(1, Math.max(0, (1 - at.y) / 2)));
    }
    const src = this.renderer.domElement;
    const x = Math.floor(Math.min(...xs) * src.width),
      y = Math.floor(Math.min(...ys) * src.height),
      w = Math.ceil(Math.max(...xs) * src.width) - x,
      h = Math.ceil(Math.max(...ys) * src.height) - y;
    if (w < 1 || h < 1) return null;
    this.renderer.render(this.scene, this.camera);
    const image = document.createElement('canvas');
    image.width = w;
    image.height = h;
    image.getContext('2d')!.drawImage(src, x, y, w, h, 0, 0, w, h);
    return { image, box: [x / src.width, y / src.height, w / src.width, h / src.height] };
  }

  /** 運んでいるパーツがマシンの上に来た間、入れ替わる物を隠す（null で戻す） */
  vacate(mount: Mount | null): void {
    const rig = this.rig;
    if (!rig) return;
    rig.root.visible = mount !== 'chassis';
    rig.barrel.visible = mount !== 'main';
    if (rig.subPack) rig.subPack.visible = mount !== 'sub';
  }

  /** 運び終えた。台を動かし始める */
  settle(): void {
    this.still = false;
    this.vacate(null);
  }

  private frameCamera(): void {
    // 通常は台の下に数値の板の余白を取る。背の高い機体だけ注視点を上げて少し引く。
    const tall = Math.max(0, this.modelHeight - 46);
    // 左右の視野に円が接する距離を求め、組み替え直後の弾みと高さのぶん余白を取る。
    const halfFov = Math.atan(Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect);
    const distance = (this.armRadius * 1.075) / Math.sin(halfFov) + (this.armHeight + 6) * 0.45;
    const fit = Math.max(1 + tall / 275, 1.1 / this.camera.aspect, distance / Math.hypot(120, 255));
    this.camera.position.set(0, 120 * fit, 255 * fit);
    this.camera.lookAt(0, -6 + tall * 0.67, 0);
    this.camera.updateProjectionMatrix();
  }

  draw(dt: number): void {
    if (this.still) dt = 0;
    this.t += dt;
    if (!this.held) this.angle += this.spin * dt;
    this.turntable.rotation.y = this.angle;
    if (this.rig) {
      // 待機中の小さな揺れと砲塔の首振り（生きているおもちゃに見せる）
      this.rig.body.position.y = Math.sin(this.t * 3) * 0.4 + 0.4;
      // 組み替えた直後: 少し縮んでから弾んで戻る（減衰するばね）
      if (this.pop > 0) {
        this.pop = Math.max(0, this.pop - dt * 1.6);
        const k = 1 - this.pop;
        const s = 1 - Math.exp(-k * 5) * Math.cos(k * 16) * 0.12 * (this.pop > 0 ? 1 : 0);
        this.rig.root.scale.setScalar(this.baseScale * s);
        this.rig.root.position.y = 2 + Math.max(0, Math.sin(k * Math.PI)) * 6 * this.pop;
      }
      this.rig.turret.rotation.y = Math.sin(this.t * 0.8) * 0.5;
      for (const w of this.rig.wheels) w.rotation.y = 0;
      // ホバーは浮いてゆらゆら揺れ、送風機がゆっくり回る
      if (this.rig.hover) {
        this.rig.body.position.y = 1.6 + Math.sin(this.t * 2.4) * 0.9;
        this.rig.body.rotation.x = Math.sin(this.t * 1.7) * 0.025;
      }
      for (const fan of this.rig.fans) fan.rotation.x = this.t * 9;
      // ぜんまいの鍵はゆっくり回り続ける（ぜんまいで動くおもちゃの印）
      this.rig.key.rotation.x = this.t * 1.6;
    }
    this.renderer.render(this.scene, this.camera);
    if (this.trash.length) {
      for (const mt of this.trash) mt.dispose();
      this.trash.length = 0;
    }
  }

  dispose(): void {
    for (const mt of disposeTree(this.scene, this.trash)) mt.dispose();
    this.trash.length = 0;
    this.cleanup();
  }
}
