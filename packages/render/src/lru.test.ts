import { MeshStandardMaterial, Texture } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { LruCache, RetainedLru } from './lru';
import { TextureCache } from './texture-cache';

describe('描画資源の使い回し', () => {
  it('取り出した物を残して古い物から外す。同じ値の再登録では捨てない', () => {
    const free = vi.fn();
    const cache = new LruCache<string, string>(2, free);
    cache.set('a', '');
    cache.set('b', 'B');
    expect(cache.get('a')).toBe('');
    cache.set('c', 'C');
    expect(cache.get('b')).toBeUndefined();
    expect(cache.size).toBe(2);
    cache.set('c', 'C');
    cache.set('c', 'D');
    cache.clear();
    expect(free.mock.calls).toEqual([['B'], ['C'], [''], ['D']]);
    expect(cache.size).toBe(0);
  });

  it('同じ名前で新しく作り直しても、表示中の古い物は最後の画面が返すまで有効', () => {
    const free = vi.fn();
    const cache = new RetainedLru<string, string>(1, free);
    const a = cache.acquire('stage', () => 'old');
    const b = cache.acquire('stage', () => 'unused');
    expect(a.value).toBe(b.value);
    cache.clear();
    const c = cache.acquire('stage', () => 'new');
    a.release();
    a.release();
    expect(free).not.toHaveBeenCalled();
    b.release();
    expect(free.mock.calls).toEqual([['old']]);
    c.release();
    cache.clear();
    expect(free.mock.calls).toEqual([['old'], ['new']]);
  });

  it('塗装を2台で共有しているとき、追い出された絵は両方の材質を片付けたあと1度だけ捨てる', () => {
    const cache = new TextureCache(1);
    const a = new MeshStandardMaterial(),
      b = new MeshStandardMaterial();
    const make = vi.fn(() => new Texture());
    cache.bind(a, 'stripe', make);
    cache.bind(b, 'stripe', make);
    expect(make).toHaveBeenCalledOnce();
    expect(b.map).toBe(a.map);
    const dispose = vi.spyOn(a.map!, 'dispose');
    a.dispose();
    cache.bind(new MeshStandardMaterial(), 'dot', make);
    expect(dispose).not.toHaveBeenCalled();
    b.dispose();
    b.dispose();
    expect(dispose).toHaveBeenCalledOnce();
  });
});
