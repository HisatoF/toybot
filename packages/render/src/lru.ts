/** 最近使った順に残す。容量を超えた時・値を入れ替えた時・全消去時に、外れた値を持ち主に返す。 */
export class LruCache<K, V> {
  private entries = new Map<K, V>();

  constructor(
    private capacity: number,
    private onEvict?: (value: V) => void,
  ) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
  }

  get size(): number {
    return this.entries.size;
  }

  get(key: K): V | undefined {
    if (!this.entries.has(key)) return undefined;
    const value = this.entries.get(key)!;
    this.entries.delete(key);
    this.entries.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    if (this.entries.has(key)) {
      const previous = this.entries.get(key)!;
      this.entries.delete(key);
      if (previous !== value) this.onEvict?.(previous);
    }
    this.entries.set(key, value);
    if (this.size > this.capacity) {
      const [oldest, old] = this.entries.entries().next().value!;
      this.entries.delete(oldest);
      this.onEvict?.(old);
    }
  }

  clear(): void {
    if (this.onEvict) for (const value of this.entries.values()) this.onEvict(value);
    this.entries.clear();
  }
}

interface Retained<V> {
  value: V;
  refs: number;
}

/** キャッシュが1つ、使っている画面がそれぞれ1つ持つ。最後の1つが外れたときだけ解放する。 */
export class RetainedLru<K, V> {
  private entries: LruCache<K, Retained<V>>;

  constructor(
    capacity: number,
    private dispose: (value: V) => void,
  ) {
    this.entries = new LruCache(capacity, (entry) => this.release(entry));
  }

  private release(entry: Retained<V>): void {
    if (--entry.refs === 0) this.dispose(entry.value);
  }

  acquire(key: K, create: () => V): { value: V; release: () => void } {
    let entry = this.entries.get(key);
    if (!entry) {
      entry = { value: create(), refs: 1 };
      this.entries.set(key, entry);
    }
    entry.refs++;
    let released = false;
    return {
      value: entry.value,
      release: () => {
        if (released) return;
        released = true;
        this.release(entry);
      },
    };
  }

  clear(): void {
    this.entries.clear();
  }
}
