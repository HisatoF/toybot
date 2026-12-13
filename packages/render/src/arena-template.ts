/** 対戦場のひな形。タイトルと試合で同じひな形を同時に使うことがある。 */
import * as THREE from 'three';
import { RetainedLru } from './lru';

export interface ArenaParts {
  group: THREE.Group;
  /** ひな形だけの絵。全体で共有する影や帯の元絵は含めない。 */
  textures: readonly THREE.Texture[];
}

class Template {
  private owned = new Set<{ dispose(): void }>();

  constructor(readonly parts: ArenaParts) {
    for (const texture of parts.textures) this.owned.add(texture);
    parts.group.traverse((o) => {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
      if (!(o instanceof THREE.Mesh)) return;
      if (o instanceof THREE.InstancedMesh) this.owned.add(o);
      this.share(o.geometry);
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) this.share(m);
    });
  }

  /** もともと共有の材質は look.ts が持つ。ここで作った物だけ、写しを片付ける disposeTree の対象から外す。 */
  private share(resource: THREE.BufferGeometry | THREE.Material): void {
    if (resource.userData.shared) return;
    resource.userData.shared = true;
    this.owned.add(resource);
  }

  dispose(): void {
    for (const resource of this.owned) resource.dispose();
  }
}

// 2048四方の絵が大きいので、直近2件を残す。外れた場面も、再生中の画面がある間は有効。
const templates = new RetainedLru<string, Template>(2, (t) => t.dispose());

export function copyArena(id: string, assemble: () => ArenaParts): { group: THREE.Group; dispose: () => void } {
  const { value, release } = templates.acquire(id, () => new Template(assemble()));
  return { group: value.parts.group.clone(true), dispose: release };
}
