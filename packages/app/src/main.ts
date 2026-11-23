/**
 * 縦切りの画面（段階2）: NPC どうしの試合を手元で計算し、記録を立体で再生する。
 * 流れは本番と同じ: 入力 → エンジンで計算 → 記録 → 描画（ADR-091）。
 *
 * URL で試合を選べる: ?a=ドスコイ&b=ピョンタ&stage=blocks&seed=42&lang=en&dev=1
 */
import type { Build, StageKey } from '@toybot/types';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import { BattleView, FPS } from '@toybot/render';
import { Hud } from './hud';
import { getLang, setLang, stageName, t, type Lang } from './i18n';

const q = new URLSearchParams(location.search);
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const canvas = $<HTMLCanvasElement>('view');
const dev = q.has('dev');
// Deck（1280×800）では細かさ 1。高解像度の画面でも 1.5 までに抑えて 60fps を守る（ADR-095）
const view = new BattleView(canvas, { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5) });
const hud = new Hud($('hud'), $('pops'), $('banner'));

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
const npc = (name: string | null): Build | undefined => NPCS.find((n) => n.name === name);

let rec: BattleRecord;
let pos = 0,
  post = 0,
  playing = true,
  speed = 1;

/** 試合を1つ計算して記録にし、再生の用意をする */
function newMatch(first = false): void {
  const a = (first && npc(q.get('a'))) || pick(NPCS);
  let b = (first && npc(q.get('b'))) || pick(NPCS);
  while (b.name === a.name && !(first && q.get('b'))) b = pick(NPCS);
  const stages = Object.keys(GAME_DATA.stages);
  const stage: StageKey = (first && q.get('stage')) || pick(stages);
  const seed = (first && Number(q.get('seed'))) || Math.floor(Math.random() * 1e9);
  const r = sim(GAME_DATA, a, b, stage, seed, true);
  rec = createRecord(
    { engineVersion: ENGINE_VERSION, a, b, stage, seed },
    { win: r.win, t: r.t, ko: r.ko },
    { frames: r.F, events: r.E },
  );
  const fr = GAME_DATA.frames;
  view.load({
    builds: [a, b],
    radii: [fr[a.frame].r, fr[b.frame].r],
    stage: GAME_DATA.stages[stage],
    frames: r.F,
    events: r.E,
    win: r.win,
  });
  hud.load({
    builds: [a, b],
    maxHp: [r.M[0].s.hp, r.M[1].s.hp],
    frameNames: [frameLabel(a), frameLabel(b)],
    actions: GAME_DATA.actions,
    win: r.win,
    ko: r.ko,
  });
  seek.max = String(r.F.length - 1);
  pos = 0;
  post = 0;
  playing = true;
  labels();
}
function frameLabel(b: Build): string {
  const st = rec?.input.stage ?? 'open';
  const fr = GAME_DATA.frames[b.frame].name;
  return `${getLang() === 'en' ? { S: 'S Buggy', M: 'M Armored car', L: 'L Dozer' }[b.frame] : fr} · ${stageName(st, GAME_DATA.stages[st]?.name ?? st)}`;
}

const seek = $<HTMLInputElement>('seek');
const playBtn = $<HTMLButtonElement>('playBtn');
const speedBtn = $<HTMLButtonElement>('speedBtn');
const nextBtn = $<HTMLButtonElement>('nextBtn');
const langBtn = $<HTMLButtonElement>('langBtn');
const clock = $('clock');

function labels(): void {
  const ended = pos >= view.frameCount - 1;
  playBtn.textContent = ended ? t('again') : playing ? t('pause') : t('play');
  nextBtn.textContent = t('next');
  langBtn.textContent = t('lang');
  document.title = t('title');
  if (rec) hud.relabel([frameLabel(rec.input.a), frameLabel(rec.input.b)]);
}

playBtn.onclick = () => {
  if (pos >= view.frameCount - 1) {
    pos = 0;
    post = 0;
    playing = true;
  } else playing = !playing;
  labels();
};
speedBtn.onclick = () => {
  speed = speed === 1 ? 2 : speed === 2 ? 4 : 1;
  speedBtn.textContent = `${speed}×`;
};
nextBtn.onclick = () => newMatch();
langBtn.onclick = () => {
  setLang(getLang() === 'ja' ? 'en' : 'ja');
  try {
    localStorage.setItem('toybot.lang', getLang());
  } catch {
    /* 保存できなくても動く */
  }
  labels();
};
seek.oninput = () => {
  pos = Number(seek.value);
  post = 0;
  playing = false;
  labels();
};

function fit(): void {
  const r = canvas.getBoundingClientRect();
  view.resize(Math.max(1, r.width), Math.max(1, r.height));
}
window.addEventListener('resize', fit);

// 言語: URL > 保存 > 端末の言語
let saved: string | null = null;
try {
  saved = localStorage.getItem('toybot.lang');
} catch {
  saved = null;
}
setLang(((q.get('lang') || saved || (navigator.language.startsWith('ja') ? 'ja' : 'en')) as Lang) ?? 'ja');

newMatch(true);
fit();

// 速さの計測（?dev=1 のときだけ表示）。起動から最初の描画までと、直近1秒の fps
const devEl = $('dev');
devEl.hidden = !dev;
let last = performance.now(),
  frames = 0,
  fpsAt = last,
  fps = 0,
  startup = 0;
const stats = { startupMs: 0, fps: 0, worstFrameMs: 0, drawCalls: 0, triangles: 0 };
(window as unknown as { __toybot: typeof stats }).__toybot = stats;

function tick(now: number): void {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
  stats.worstFrameMs = Math.max(stats.worstFrameMs, now - last);
  last = now;
  const end = view.frameCount - 1;
  if (playing) {
    if (pos < end) pos = Math.min(end, pos + dt * FPS * speed);
    else {
      post += dt;
      if (post > 3.5) {
        playing = false;
        labels();
      }
    }
  }
  view.draw(pos, pos >= end ? Math.max(post, 1e-3) : 0);
  hud.update(view, rec.frames!, pos, pos >= end ? Math.max(post, 1e-3) : 0);
  seek.value = String(Math.floor(pos));
  clock.textContent = (pos / FPS).toFixed(1);
  if (!startup) {
    startup = now; // ページを開いてから最初の描画まで
    stats.startupMs = Math.round(startup);
  }
  frames++;
  if (now - fpsAt >= 1000) {
    fps = (frames * 1000) / (now - fpsAt);
    stats.fps = Math.round(fps);
    stats.drawCalls = Math.max(stats.drawCalls, view.renderer.info.render.calls);
    stats.triangles = Math.max(stats.triangles, view.renderer.info.render.triangles);
    frames = 0;
    fpsAt = now;
    if (dev)
      devEl.textContent = `${fps.toFixed(0)} fps · start ${stats.startupMs} ms · ${stats.drawCalls} calls · seed ${rec.input.seed} · ${rec.input.stage}`;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
