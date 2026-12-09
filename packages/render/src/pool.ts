import * as THREE from 'three';

/** 使い回す部品の入れ物（毎フレーム begin → take → end。使わなかった物は隠す） */
export class Pool {
  private items: THREE.Object3D[] = [];
  private used = 0;
  constructor(
    private parent: THREE.Object3D,
    private make: () => THREE.Object3D,
  ) {}
  begin(): void {
    this.used = 0;
  }
  take(): THREE.Object3D {
    let o = this.items[this.used];
    if (!o) {
      o = this.make();
      // 名前の付いた部品への手がかりを覚えておく（毎フレーム名前でたどらない）
      for (const c of o.children) if (c.name) o.userData[c.name] = c;
      this.items.push(o);
      this.parent.add(o);
    }
    o.visible = true;
    this.used++;
    return o;
  }
  end(): void {
    for (let i = this.used; i < this.items.length; i++) this.items[i].visible = false;
  }
}
