/**
 * 設定の窓。タイトルとガレージの歯車から開く。1行に1項目、選べる値をボタンで並べる
 * （パッドでも左右で選べる。プルダウンは使わない）。変えたらすぐ効き、すぐ保存する。
 */
import { getLang, t, type Lang, type UiKey } from './i18n';
import { focusEl } from './pad';
import { saveSettings, settings, type Settings } from './settings';

interface Row<V> {
  label: UiKey;
  /** 説明（1行） */
  note?: UiKey;
  /** 値と、その表示（描くたびに今の言語で作る） */
  options: [V, string][];
  get: () => V;
  set: (v: V) => void;
}

/** 歯車の絵（線の絵） */
export const GEAR_SVG =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

export interface SettingsHooks {
  /** 言語を変えた（画面の文字を描き直す） */
  setLang: (l: Lang) => void;
  /** 画質などが変わった（描画の細かさを変える） */
  changed: (s: Settings) => void;
}

export class SettingsPanel {
  private root = document.getElementById('settings')!;
  private box = document.createElement('div');
  private back: HTMLElement | null = null;

  constructor(private hooks: SettingsHooks) {
    this.box.className = 'setbox';
    this.box.setAttribute('role', 'dialog');
    this.box.setAttribute('aria-modal', 'true');
    this.root.append(this.box);
    // 外側を押したら閉じる
    this.root.addEventListener('mousedown', (e) => {
      if (e.target === this.root) this.close();
    });
    document.addEventListener('fullscreenchange', () => this.isOpen && this.render());
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** 中の要素（パッドの移動の範囲） */
  get el(): HTMLElement {
    return this.box;
  }

  open(): void {
    this.back = document.activeElement as HTMLElement | null;
    this.root.hidden = false;
    this.render();
    const on = this.box.querySelector<HTMLElement>('.seg button.on');
    if (on) focusEl(on);
  }

  close(): void {
    if (!this.isOpen) return;
    this.root.hidden = true;
    this.back?.focus({ preventScroll: true });
  }

  /** Esc で閉じる。開いている間は他の画面にキーを渡さない */
  key(e: KeyboardEvent): void {
    if (e.code === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  private rows(): Row<string | boolean>[] {
    const s = settings();
    const put = (patch: Partial<Settings>) => {
      const n = { ...settings(), ...patch };
      saveSettings(n);
      this.hooks.changed(n);
    };
    const rows: Row<string | boolean>[] = [
      {
        label: 'setLang',
        options: [
          ['ja', '日本語'],
          ['en', 'English'],
        ],
        get: () => getLang(),
        set: (v) => this.hooks.setLang(v as Lang),
      },
      {
        label: 'setQuality',
        note: 'setQualityNote',
        options: [
          ['high', t('optHigh')],
          ['low', t('optLow')],
        ],
        get: () => s.quality,
        set: (v) => put({ quality: v as Settings['quality'] }),
      },
      {
        label: 'setMotion',
        note: 'setMotionNote',
        options: [
          ['auto', t('optAuto')],
          ['on', t('optReduce')],
          ['off', t('optFull')],
        ],
        get: () => s.motion,
        set: (v) => put({ motion: v as Settings['motion'] }),
      },
      {
        label: 'setShake',
        options: [
          [true, t('optOn')],
          [false, t('optOff')],
        ],
        get: () => s.shake,
        set: (v) => put({ shake: v as boolean }),
      },
      {
        label: 'setIntent',
        note: 'setIntentNote',
        options: [
          [true, t('optOn')],
          [false, t('optOff')],
        ],
        get: () => s.intent,
        set: (v) => put({ intent: v as boolean }),
      },
    ];
    // 全画面: 使える環境だけ（Electron 版では窓の設定に置き換える）
    if (document.fullscreenEnabled)
      rows.splice(1, 0, {
        label: 'setFull',
        options: [
          [true, t('optOn')],
          [false, t('optOff')],
        ],
        get: () => !!document.fullscreenElement,
        set: (v) => {
          const p = v ? document.documentElement.requestFullscreen() : document.exitFullscreen();
          p.catch(() => undefined);
        },
      });
    return rows;
  }

  private render(): void {
    const head = document.createElement('div');
    head.className = 'sethead';
    const h = document.createElement('h2');
    h.textContent = t('settings');
    const x = document.createElement('button');
    x.className = 'ghost setclose';
    x.textContent = t('close');
    x.onclick = () => this.close();
    head.append(h, x);
    const list = document.createElement('div');
    list.className = 'setlist';
    for (const r of this.rows()) {
      const row = document.createElement('div');
      row.className = 'setrow';
      const lab = document.createElement('div');
      lab.className = 'setlab';
      const b = document.createElement('b');
      b.textContent = t(r.label);
      lab.append(b);
      if (r.note) {
        const n = document.createElement('small');
        n.textContent = t(r.note);
        lab.append(n);
      }
      const seg = document.createElement('div');
      seg.className = 'seg';
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-label', t(r.label));
      const cur = r.get();
      r.options.forEach(([v, name], i) => {
        const btn = document.createElement('button');
        btn.textContent = name;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(v === cur));
        if (v === cur) btn.className = 'on';
        btn.onclick = () => {
          r.set(v);
          this.render();
          // 描き直した後も同じ項目に焦点を残す
          const again = this.box.querySelectorAll<HTMLElement>('.setrow')[[...list.children].indexOf(row)];
          const tgt = again?.querySelectorAll<HTMLElement>('.seg button')[i];
          if (tgt) focusEl(tgt);
        };
        seg.append(btn);
      });
      row.append(lab, seg);
      list.append(row);
    }
    this.box.replaceChildren(head, list);
  }
}
