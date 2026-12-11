/**
 * デスクトップ版のセーブをファイル1つに写す（ADR-233）。main.ts より先に読む（index.html）。
 * 画面の各所は今までどおり localStorage を読み書きする。ここは toybot.* の値を、外側（Electron の save.cjs）の
 * ファイルと同じに保つだけ。起動時はファイルが正（Steam のクラウドで別の PC から来た分を使う）、
 * ファイルがまだなければ今の localStorage の中身で作る（引っ越し）。ブラウザ版は外側がないので何もしない。
 */
export interface HostSave {
  load(): Record<string, string> | null;
  write(items: Record<string, string>): void;
}

const PREFIX = 'toybot.';

const ours = (s: Storage): Record<string, string> => {
  const out: Record<string, string> = {};
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k?.startsWith(PREFIX)) out[k] = s.getItem(k) ?? '';
  }
  return out;
};

/** storage と host のファイルを合わせ、以後の書き込みをファイルへ写す。返すのは「今すぐ書く」関数（閉じる前用） */
export function bindSaveFile(host: HostSave, storage: Storage, wait = 300): () => void {
  const file = host.load();
  if (file) {
    for (const k of Object.keys(ours(storage))) if (!(k in file)) storage.removeItem(k);
    for (const [k, v] of Object.entries(file)) storage.setItem(k, v);
  } else host.write(ours(storage));

  let timer: ReturnType<typeof setTimeout> | undefined;
  const flush = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    host.write(ours(storage));
  };
  const later = () => {
    if (timer === undefined) timer = setTimeout(flush, wait);
  };
  // localStorage.setItem = … と書くと「setItem」という名前の値ができてしまうので、元の型の方を包む
  const proto = Object.getPrototypeOf(storage) as Storage;
  const { setItem, removeItem, clear } = proto;
  proto.setItem = function (this: Storage, k: string, v: string) {
    setItem.call(this, k, v);
    if (this === storage && k.startsWith(PREFIX)) later();
  };
  proto.removeItem = function (this: Storage, k: string) {
    removeItem.call(this, k);
    if (this === storage && k.startsWith(PREFIX)) later();
  };
  proto.clear = function (this: Storage) {
    clear.call(this);
    if (this === storage) later();
  };
  return flush;
}

const host = (globalThis as { toybotHost?: { save?: HostSave } }).toybotHost?.save;
if (host && typeof localStorage !== 'undefined') {
  const flush = bindSaveFile(host, localStorage);
  addEventListener('pagehide', flush);
}
