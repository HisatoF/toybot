import type { MeshStandardMaterial, Texture } from 'three';
import { RetainedLru } from './lru';

/** 画面専用の材質に絵を貼り、材質を使い終わったときに一度だけ返す。 */
export function bindTexture(material: MeshStandardMaterial, texture: Texture, release = () => texture.dispose()): void {
  material.map = texture;
  const onDispose = () => {
    material.removeEventListener('dispose', onDispose);
    release();
  };
  material.addEventListener('dispose', onDispose);
}

/** 塗装の絵を共有する。別の画面でまだ使っている絵は、最後の材質を捨てた時に解放する。 */
export class TextureCache {
  private entries: RetainedLru<string, Texture>;

  constructor(capacity: number) {
    this.entries = new RetainedLru(capacity, (t) => t.dispose());
  }

  bind(material: MeshStandardMaterial, key: string, create: () => Texture): void {
    const { value, release } = this.entries.acquire(key, create);
    bindTexture(material, value, release);
  }
}
