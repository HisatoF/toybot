/**
 * 画面の入口（段階2の縦切り）。起動するとガレージに入り（ADR-098）、リーグの次の相手へ挑む（ADR-096）。
 *
 * URL で観戦もできる: ?a=ドスコイ&b=ピョンタ&stage=blocks&seed=42 （a・b を付けると NPC どうしの観戦）
 * ?lang=en で英語、?dev=1 で fps・起動時間・描画回数を表示
 */
import type { Build, StageKey, Winner } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import { BattleScreen } from './battle';
import { TitleScreen } from './title';
import { GarageScreen, type NextMatch } from './garage';
import { chassisName, getLang, leagueName, lootLabel, partName, setLang, t, type Lang } from './i18n';
import { afterMatch, nextOpponent } from '@toybot/economy';
import { loadBuild, loadLang, loadProgress, loadWallet, saveBuild, saveLang, saveProgress, saveWallet } from './store';
import { buy, grantRewards, itemState, itemsOf, prize } from '@toybot/economy';
import type { ShopAccess } from './shop-access';
import { keepOwnedOpts, LOOT_MAX, rollDrop } from '@toybot/economy';
import { Pad } from './pad';
import { renderPadHints, routePad, type PadContext } from './padnav';
import { loadSettings, pixelRatioFor, settings, type Settings } from './settings';
import { GEAR_SVG, SettingsPanel } from './settings-ui';
import { sound } from './audio/player';

const q = new URLSearchParams(location.search);
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const dev = q.has('dev');
// Deck（1280×800）では細かさ 1。高解像度の画面でも 1.5 までに抑えて 60fps を守る（ADR-095）。設定で「軽め」なら 1
const pixelRatio = pixelRatioFor(loadSettings());

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
const npc = (name: string | null): Build | undefined => NPCS.find((n) => n.name === name);
const randomStage = (): StageKey => pick(Object.keys(GAME_DATA.stages));
const randomSeed = () => Math.floor(Math.random() * 1e9);

// 言語: URL > 保存 > 端末の言語
setLang((q.get('lang') || loadLang() || (navigator.language.startsWith('ja') ? 'ja' : 'en')) as Lang);

type Screen = 'title' | 'garage' | 'battle';
let screen: Screen = 'title';
const watching = q.has('a') || q.has('b');

// リーグの進み（勝ち抜き、ADR-096・103）
let progress = loadProgress();

// お金と持ち物（ADR-097）
const chassisOf = (b: Build) =>
  Object.entries(GAME_DATA.chassis).find(
    ([, c]) => c.frame === b.frame && c.legs === b.legs && c.defense === b.defense,
  )?.[0];
const saved = loadBuild();
let wallet = loadWallet(itemsOf(saved, chassisOf(saved)));
// 拾い物の癖は、持っている物と合うときだけ付けたままにする（ADR-119）
const firstBuild = keepOwnedOpts(saved, wallet.loot ?? []);
// 勝ち抜き済みのリーグの癖パーツ（前の版から続けている人の分）
{
  const g = grantRewards(wallet, SHOP, [...Array(progress.league).keys()]);
  if (g.got.length) saveWallet((wallet = g.wallet));
}
/** 品物の表示名（chassis.<車体> / main.<主武器> など） */
function itemName(key: string): string {
  const [slot, k] = key.split('.');
  if (slot === 'chassis') return chassisName(k, GAME_DATA.chassis[k]?.name ?? k);
  const p = GAME_DATA.parts[slot as 'main' | 'sub' | 'device']?.[k];
  return partName(k, p?.name ?? k);
}
const shop: ShopAccess = {
  money: () => wallet.money,
  state: (k) => itemState(wallet, SHOP, k, progress.league),
  price: (k) => SHOP.items[k]?.price ?? 0,
  league: (k) => SHOP.items[k]?.league ?? 0,
  freePrize: () => prize(SHOP, progress.league, 0, 'free'),
  loot: () => wallet.loot ?? [],
  buy: (k) => {
    const w = buy(wallet, SHOP, k, progress.league);
    if (!w) return false;
    wallet = w;
    saveWallet(wallet);
    sound.play('buy');
    return true;
  },
};
function nextMatch(): NextMatch {
  const name = nextOpponent(progress, LEAGUES);
  const opp = (name && npc(name)) || pick(NPCS); // 全制覇の後はフリー対戦
  const league = name ? LEAGUES[progress.league] : null;
  return { opp, league, beaten: progress.beaten, retry: !!name && progress.lostTo === name };
}
type Kind = 'league' | 'free';
/** 勝敗で賞金と進みを更新し、結果の下に出す一言を返す。フリー対戦はリーグの進みに数えない（ADR-106） */
function onResult(win: Winner, kind: Kind): string | undefined {
  const coins = prize(SHOP, progress.league, win, kind);
  wallet = { ...wallet, money: wallet.money + coins };
  saveWallet(wallet);
  const got = coins > 0 ? `+${coins} ${t('coins')}` : undefined;
  const drop = win === 0 ? dropLoot(kind) : undefined;
  const note = kind === 'league' ? leagueNote(win) : undefined;
  return [got, drop, note].filter(Boolean).join(' · ') || undefined;
}
/** 勝つとときどき癖付きのパーツが落ちる（ADR-119・120）。落ちたら一言を返す */
function dropLoot(kind: Kind): string | undefined {
  const list = wallet.loot ?? [];
  const id = list.reduce((m, l) => Math.max(m, l.id), 0) + 1;
  const l = rollDrop(GAME_DATA, SHOP, progress.league, kind, Math.random, id);
  if (!l) return undefined;
  saveWallet((wallet = { ...wallet, loot: [...list, l].slice(-LOOT_MAX) }));
  return t('gotLoot') + lootLabel(l);
}
/** フリー対戦の相手: 今のリーグの誰か（制覇後は全員から） */
function freeOpponent(): Build {
  const lg = LEAGUES[progress.league];
  return (lg && npc(pick(lg.npcs))) || pick(NPCS);
}
function leagueNote(win: Winner): string | undefined {
  if (nextOpponent(progress, LEAGUES) === null) return undefined;
  const cleared = progress.league;
  const o = afterMatch(progress, LEAGUES, win);
  progress = o.progress;
  saveProgress(progress);
  if (o.champion || o.promotedTo) {
    // 勝ち抜いたリーグの癖パーツをもらう（ADR-109）
    const g = grantRewards(wallet, SHOP, [cleared]);
    if (g.got.length) saveWallet((wallet = g.wallet));
    const gift = g.got.length ? ` · ${t('gotReward')}${g.got.map(itemName).join('・')}` : '';
    if (o.champion) return t('champion') + gift;
    // 1周目を抜けたら2周目（改）の始まりとして知らせる（ADR-118）
    const lap2 = o.promotedTo!.lap === 2 && LEAGUES[cleared].lap !== 2 ? t('lap2') : '';
    return lap2 + leagueName(o.promotedTo!.key, o.promotedTo!.name) + t('promoted') + gift;
  }
  const lg = LEAGUES[progress.league];
  if (!lg) return undefined;
  if (win !== 0) return t('tryAgain');
  return `${t('toPromote')}${lg.npcs.length - progress.beaten}${t('people')}`;
}

const battle = new BattleScreen(pixelRatio, () => {
  if (watching || watchFromTitle) watchMatch(false);
  else show('garage');
});
const garage = new GarageScreen(pixelRatio, firstBuild, saveBuild, nextMatch(), shop, (me, kind) => {
  // 制覇後は大きいボタンもフリー対戦
  const k: Kind = kind === 'free' || nextOpponent(progress, LEAGUES) === null ? 'free' : 'league';
  battle.start({
    a: me,
    b: k === 'league' ? nextMatch().opp : freeOpponent(),
    stage: randomStage(),
    seed: randomSeed(),
    mine: true,
    onResult: (win) => onResult(win, k),
  });
  show('battle');
});

// タイトル画面（起動して最初）。?a= の観戦や ?skip で直接入るときは出さない
const title = new TitleScreen(
  pixelRatio,
  () => show('garage'),
  () => {
    watchFromTitle = true;
    watchMatch(false);
  },
);
/** タイトルの「観戦」から入った（次へで別の試合、Esc でタイトルへ） */
let watchFromTitle = false;

function watchMatch(first: boolean): void {
  const a = (first && npc(q.get('a'))) || pick(NPCS);
  let b = (first && npc(q.get('b'))) || pick(NPCS);
  while (b.name === a.name && !(first && q.get('b'))) b = pick(NPCS);
  const stage = (first && q.get('stage')) || randomStage();
  const seed = (first && Number(q.get('seed'))) || randomSeed();
  battle.start({ a, b, stage, seed });
  show('battle');
}

function show(s: Screen): void {
  if (screen === 'battle' && s === 'garage') garage.setNext(nextMatch());
  screen = s;
  if (s !== 'battle') watchFromTitle = false;
  $('homeBtn').hidden = !watchFromTitle;
  $('titleScr').hidden = s !== 'title';
  $('garageScr').hidden = s !== 'garage';
  $('battleScr').hidden = s !== 'battle';
  // 切り替えは短くふわっと出す（動きを減らす設定なら CSS 側で止める）
  const el = $(`${s}Scr`);
  el.classList.remove('enter');
  void el.offsetWidth;
  el.classList.add('enter');
  labels();
  fit();
  if (s !== 'battle') sound.music('menu');
  if (s === 'title') title.focus();
}

function labels(): void {
  document.title = t('title');
  for (const b of document.querySelectorAll<HTMLButtonElement>('.setBtn')) {
    b.innerHTML = GEAR_SVG;
    if (!b.classList.contains('icon')) b.append(t('settings'));
    b.title = t('settings');
    b.setAttribute('aria-label', t('settings'));
  }
  $('homeBtn').textContent = t('toTitle');
  $('homeBtn').onclick = () => show('title');
  for (const b of document.querySelectorAll<HTMLButtonElement>('.langBtn')) b.textContent = t('lang');
  battle.labels();
  garage.render();
  title.labels();
}
for (const b of document.querySelectorAll<HTMLButtonElement>('.langBtn'))
  b.onclick = () => {
    setLang(getLang() === 'ja' ? 'en' : 'ja');
    saveLang(getLang());
    labels();
  };

// 設定の窓（タイトルとガレージの歯車から）
function applySettings(s: Settings): void {
  const pr = pixelRatioFor(s);
  battle.view.renderer.setPixelRatio(pr);
  garage.view.renderer.setPixelRatio(pr);
  title.view.renderer.setPixelRatio(Math.min(pr, 1));
  battle.view.shakeScale = title.view.shakeScale = s.shake ? 1 : 0;
  battle.view.showIntent = s.intent;
  title.view.showIntent = false;
  sound.setVolumes(s);
  fit();
}
const panel = new SettingsPanel({
  setLang: (l) => {
    setLang(l);
    saveLang(l);
    labels();
  },
  changed: applySettings,
});
for (const b of document.querySelectorAll<HTMLButtonElement>('.setBtn')) b.onclick = () => panel.open();
// ボタンを押したときの軽い音（どの画面のボタンでも）
document.addEventListener('click', (e) => {
  if ((e.target as Element | null)?.closest?.('button')) sound.play('click');
});

function fit(): void {
  if (screen === 'garage') garage.resize();
  else if (screen === 'title') title.resize();
  else battle.resize();
}
window.addEventListener('resize', fit);
// キーボード: 試合ではスペース・矢印・Enter・Esc（battle.ts）、ガレージでは 1〜4 でタブ
window.addEventListener('keydown', (e) => {
  if (panel.isOpen) return panel.key(e);
  if (e.repeat && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
  if (screen === 'battle') {
    // タイトルの観戦は Esc でタイトルへ戻る
    if (watchFromTitle && e.code === 'Escape') show('title');
    else battle.key(e);
  } else if (screen === 'title') title.key(e);
  else if (e.code === 'Escape' && !(e.target instanceof HTMLInputElement)) {
    if (!garage.closePopup()) show('title');
  } else garage.key(e);
});

// ゲームパッド: 毎フレーム読んで画面ごとの操作に振り分ける（padnav.ts）
const padCtx: PadContext = {
  screen: () => screen,
  settingsOpen: () => panel.isOpen,
  settingsEl: () => panel.el,
  openSettings: () => panel.open(),
  closeSettings: () => panel.close(),
  start: () => show('garage'),
  back: () => {
    if (!garage.closePopup()) show('title');
  },
  cycleTab: (d) => garage.cycleTab(d),
  cycleSlot: (d) => garage.cycleSlot(d),
  fight: () => garage.fight(),
};
const pad = new Pad((on) => document.documentElement.classList.toggle('pad-mode', on));

applySettings(settings());
if (watching) watchMatch(true);
else show(q.has('skip') ? 'garage' : 'title');

// 速さの計測（?dev=1 のときだけ表示）。起動から最初の描画までと、直近1秒の fps
const devEl = $('dev');
devEl.hidden = !dev;
const stats = { startupMs: 0, fps: 0, worstFrameMs: 0, drawCalls: 0, triangles: 0 };
(window as unknown as { __toybot: typeof stats }).__toybot = stats;
let last = performance.now(),
  frames = 0,
  fpsAt = last;

function tick(now: number): void {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
  if (stats.startupMs) stats.worstFrameMs = Math.max(stats.worstFrameMs, now - last);
  last = now;
  const presses = pad.poll(dt);
  if (presses.length) {
    sound.unlock(); // パッドのボタンでも音を鳴らし始める
    routePad(presses, padCtx);
  }
  renderPadHints(pad.active, padCtx);
  if (screen === 'garage') garage.tick(dt);
  else if (screen === 'title') title.tick(dt);
  else battle.tick(dt);
  if (!stats.startupMs) stats.startupMs = Math.round(now); // ページを開いてから最初の描画まで
  frames++;
  if (now - fpsAt >= 1000) {
    stats.fps = Math.round((frames * 1000) / (now - fpsAt));
    const info = (screen === 'garage' ? garage.view : screen === 'title' ? title.view : battle.view).renderer.info
      .render;
    stats.drawCalls = Math.max(stats.drawCalls, info.calls);
    stats.triangles = Math.max(stats.triangles, info.triangles);
    frames = 0;
    fpsAt = now;
    if (dev)
      devEl.textContent = `${stats.fps} fps · start ${stats.startupMs} ms · ${stats.drawCalls} calls · ${screen}`;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
