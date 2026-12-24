/**
 * 音を鳴らす（Web Audio）。効果音と BGM を別の音量の流れに分け、設定の「全体×各項目」で大きさを決める。
 *
 * 決まりごと:
 * - ブラウザは人が操作するまで音を出させないので、最初のクリック・キー・パッドで鳴らし始める（BGM はその時に始まる）
 * - ファイルは初めて使うときに読む。読めない音は黙って鳴らさない（素材が揃う前でも画面は動く）
 * - 同じ音は SoundDef.gap の間は重ねない。命中などは少し高さを揺らして同じ音の繰り返しに聞こえにくくする
 * - 画面が隠れたら止め、戻ったら続ける
 * - 試合の場の環境音（ambience.ts）はループで重ね、効果音の音量に従う。BGM を下げるときは一緒に下げる
 */
import type { AmbLayer } from './ambience';
import { MUSIC, SOUNDS, type MusicKey, type SoundKey } from './sounds';

const DIR = 'sounds/';
/** BGM の切り替えのつなぎ（秒） */
const FADE = 0.8;
/** 高さを揺らす音 */
const WOBBLE = new Set<SoundKey>([
  'fire',
  'fireRocket',
  'fireCannon',
  'throw',
  'hit',
  'hitBig',
  'hitHuge',
  'crit',
  'pin',
  'ricochet',
  'boom',
  'bounce',
  'dash',
  'dodge',
  'click',
]);
/** 環境音の入りと切り替えのつなぎ（秒） */
const AMB_FADE = 1.2;

export interface Volumes {
  master: number;
  bgm: number;
  se: number;
}

interface Track {
  key: MusicKey;
  src: AudioBufferSourceNode | null;
  gain: GainNode;
}

export class SoundPlayer {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private bgmBus!: GainNode;
  private seBus!: GainNode;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private lastAt = new Map<SoundKey, number>();
  private track: Track | null = null;
  /** 今の環境音（鳴らし始める前に頼まれた分も持っておく） */
  private ambBus!: GainNode;
  private amb: { key: string; layers: AmbLayer[]; srcs: AudioBufferSourceNode[]; gain: GainNode } | null = null;
  private wantAmb: AmbLayer[] | null = null;
  /** 鳴らし始める前に頼まれた BGM（鳴らし始めたら流す） */
  private wantMusic: MusicKey | null = null;
  private vol: Volumes = { master: 100, bgm: 50, se: 75 };
  /** 結果カードなどで BGM を下げる割合（1 = そのまま） */
  private duckBy = 1;

  constructor() {
    // 画面のない場（テスト）では、読み込んでも何もしない
    if (typeof window === 'undefined') return;
    const unlock = () => this.unlock();
    for (const ev of ['pointerdown', 'keydown'] as const) window.addEventListener(ev, unlock, { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else void this.ctx.resume();
    });
  }

  /** 人が操作した（パッドのボタンもここを呼ぶ）。初回だけ音の準備をする */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume();
      return;
    }
    const AC =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.bgmBus = ctx.createGain();
    this.seBus = ctx.createGain();
    this.bgmBus.connect(this.master);
    this.ambBus = ctx.createGain();
    this.seBus.connect(this.master);
    this.ambBus.connect(this.seBus);
    this.master.connect(ctx.destination);
    this.applyVolumes();
    // 初撃も車体の反応と重なるよう、命中の全段と受けの音を先に読む
    this.preload(['click', 'fire', 'hit', 'hitBig', 'hitHuge', 'guard', 'read', 'intro', 'go']);
    if (this.wantMusic) this.music(this.wantMusic);
    if (this.wantAmb) this.ambience(this.wantAmb);
  }

  setVolumes(v: Volumes): void {
    this.vol = { ...v };
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // 人の耳に合わせて二乗にする（25% でもちゃんと小さく聞こえる）
    const curve = (p: number) => (p / 100) ** 2;
    this.master.gain.setTargetAtTime(curve(this.vol.master), now, 0.03);
    this.bgmBus.gain.setTargetAtTime(curve(this.vol.bgm) * this.duckBy, now, 0.15);
    this.seBus.gain.setTargetAtTime(curve(this.vol.se), now, 0.03);
    this.ambBus.gain.setTargetAtTime(0.5 + 0.5 * this.duckBy, now, 0.15);
  }

  private load(file: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(file);
    if (!p) {
      const ctx = this.ctx!;
      p = fetch(DIR + file)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null);
      this.buffers.set(file, p);
    }
    return p;
  }

  /** 絵にぴったり合わせる音は先に読む。区間を分けた音も、ファイルごとに一度だけ展開する。 */
  preload(keys: readonly SoundKey[]): void {
    if (!this.ctx || !this.vol.master || !this.vol.se) return;
    for (const key of keys) for (const file of SOUNDS[key].files) void this.load(file);
  }

  /**
   * 効果音を鳴らす。pan は左右（-1〜1）、vol は大きさ（SoundDef.gain に掛ける）、rate は再生速度。
   * 鳴らし始める前・音量0・間が空いていないときは何もしない
   */
  play(key: SoundKey, pan = 0, vol = 1, rate = 1): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.vol.master === 0 || this.vol.se === 0) return;
    const def = SOUNDS[key];
    const now = ctx.currentTime;
    if (now - (this.lastAt.get(key) ?? -1) < def.gap) return;
    this.lastAt.set(key, now);
    const file = def.files[Math.floor(Math.random() * def.files.length)];
    void this.load(file).then((buf) => {
      if (!buf || !this.ctx) return;
      // 読み込みに時間がかかって遅れた音は鳴らさない（絵とずれるため）
      if (this.ctx.currentTime - now > 0.25) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate * (WOBBLE.has(key) ? 0.94 + Math.random() * 0.12 : 1);
      const g = this.ctx.createGain();
      const start = this.ctx.currentTime;
      const gain = def.gain * vol;
      // 頭を詰めた音は 2 ms だけ立ち上げ、打音の手前でのクリックを避ける。
      if (def.offset) {
        g.gain.setValueAtTime(0, start);
        g.gain.linearRampToValueAtTime(gain, start + 0.002);
      } else g.gain.value = gain;
      if (def.tail) {
        g.gain.setValueAtTime(gain, start + def.tail * 0.6);
        g.gain.linearRampToValueAtTime(0, start + def.tail);
      }
      let out: AudioNode = g;
      if (pan) {
        const p = this.ctx.createStereoPanner();
        p.pan.value = Math.max(-1, Math.min(1, pan));
        g.connect(p);
        out = p;
      }
      src.connect(g);
      out.connect(this.seBus);
      src.start(start, def.offset ?? 0);
      if (def.tail) src.stop(start + def.tail);
    });
  }

  /** BGM を切り替える（null で止める）。同じ曲なら続ける */
  music(key: MusicKey | null): void {
    this.wantMusic = key;
    const ctx = this.ctx;
    if (!ctx || this.track?.key === key) return;
    const now = ctx.currentTime;
    const old = this.track;
    if (old) {
      old.gain.gain.setTargetAtTime(0, now, FADE / 3);
      old.src?.stop(now + FADE * 2);
    }
    this.track = null;
    if (!key) return;
    const def = MUSIC[key];
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.bgmBus);
    const track: Track = { key, src: null, gain };
    this.track = track;
    void this.load(def.file).then((buf) => {
      if (!buf || this.track !== track || !this.ctx) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start();
      track.src = src;
      gain.gain.setTargetAtTime(def.gain, this.ctx.currentTime, FADE / 3);
    });
  }

  /** 試合の場の環境音を切り替える（null・空で止める）。同じ重ね方なら続ける */
  ambience(layers: AmbLayer[] | null): void {
    const list = layers?.length ? layers : null;
    this.wantAmb = list;
    const ctx = this.ctx;
    const key = list ? list.map((l) => `${l.file}:${l.gain}`).join(',') : '';
    if (!ctx || (this.amb?.key ?? '') === key) return;
    const now = ctx.currentTime;
    const old = this.amb;
    if (old) {
      old.gain.gain.setTargetAtTime(0, now, AMB_FADE / 3);
      for (const s of old.srcs) s.stop(now + AMB_FADE * 2);
    }
    this.amb = null;
    if (!list) return;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ambBus);
    const amb = { key, layers: list, srcs: [] as AudioBufferSourceNode[], gain };
    this.amb = amb;
    gain.gain.setTargetAtTime(1, now, AMB_FADE / 3);
    for (const l of list)
      void this.load(`amb/${l.file}.ogg`).then((buf) => {
        if (!buf || this.amb !== amb || !this.ctx) return;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const g = this.ctx.createGain();
        g.gain.value = l.gain;
        src.connect(g);
        g.connect(gain);
        // 毎回同じ所から始めない（同じ場が続いても同じ鳴り方に聞こえないように）
        src.start(0, Math.random() * buf.duration);
        amb.srcs.push(src);
      });
  }

  /** BGM を一時的に下げる（結果のジングルを聞かせるときなど）。1 で戻す */
  duck(by: number): void {
    this.duckBy = by;
    this.applyVolumes();
  }
}

/** 画面のどこからでも使う1つだけの再生係 */
export const sound = new SoundPlayer();
