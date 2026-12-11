import { describe, expect, it, vi } from 'vitest';
import { bindSaveFile, type HostSave } from './save-file';

/** 型ごと包むので、試しごとに新しい型の Storage を作る */
function fakeStorage(init: Record<string, string> = {}): Storage {
  class S {
    m = new Map(Object.entries(init));
    get length() {
      return this.m.size;
    }
    key(i: number) {
      return [...this.m.keys()][i] ?? null;
    }
    getItem(k: string) {
      return this.m.get(k) ?? null;
    }
    setItem(k: string, v: string) {
      this.m.set(k, v);
    }
    removeItem(k: string) {
      this.m.delete(k);
    }
    clear() {
      this.m.clear();
    }
  }
  return new S() as unknown as Storage;
}
const fakeHost = (file: Record<string, string> | null) => {
  const writes: Record<string, string>[] = [];
  const host: HostSave = { load: () => file, write: (x) => void writes.push({ ...x }) };
  return { host, writes };
};

describe('デスクトップ版のセーブのファイル（ADR-233）', () => {
  it('ファイルがまだなければ、今の toybot.* の値でファイルを作る（引っ越し）', () => {
    const s = fakeStorage({ 'toybot.build.v1': '{"a":1}', other: 'x' });
    const { host, writes } = fakeHost(null);
    bindSaveFile(host, s);
    expect(writes).toEqual([{ 'toybot.build.v1': '{"a":1}' }]);
  });

  it('ファイルがあればそれが正: 中身を写し、ファイルにない toybot.* は消す（ほかの名前は触らない）', () => {
    const s = fakeStorage({ 'toybot.build.v1': 'old', 'toybot.tips.v1': '[]', other: 'x' });
    bindSaveFile(fakeHost({ 'toybot.build.v1': 'new' }).host, s);
    expect(s.getItem('toybot.build.v1')).toBe('new');
    expect(s.getItem('toybot.tips.v1')).toBeNull();
    expect(s.getItem('other')).toBe('x');
  });

  it('書き込みはまとめて少し後にファイルへ。閉じる前は今すぐ書ける', () => {
    vi.useFakeTimers();
    const s = fakeStorage();
    const { host, writes } = fakeHost({});
    const flush = bindSaveFile(host, s, 300);
    s.setItem('toybot.settings.v1', '1');
    s.setItem('toybot.settings.v1', '2');
    s.setItem('other', 'x');
    expect(writes).toEqual([]);
    vi.advanceTimersByTime(300);
    expect(writes).toEqual([{ 'toybot.settings.v1': '2' }]);
    s.removeItem('toybot.settings.v1');
    flush();
    expect(writes.at(-1)).toEqual({});
    vi.useRealTimers();
  });
});
