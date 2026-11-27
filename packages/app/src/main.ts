/**
 * 画面の入口。タイトルからホーム（行き先を選ぶ画面、ADR-137）に入り、ガレージで組み（ADR-098）、対戦でリーグの次の相手へ挑む（ADR-096）。
 *
 * URL で観戦もできる: ?a=ドスコイ&b=ピョンタ&stage=blocks&seed=42 （a・b を付けると NPC どうしの観戦）
 * ?lang=en で英語、?dev=1 で fps・起動時間・描画回数と、場外のあるステージの「ふち」の帯を表示
 */
import type { Build, StageKey, Winner } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import { BattleScreen } from './battle';
import { TitleScreen } from './title';
import { GarageScreen, type NextMatch } from './garage';
import { MenuScreens, type MenuPlace } from './menu-screens';
import { newCount } from './shop-screen';
import { chassisName, getLang, leagueName, lootLabel, partName, setLang, t, type Lang } from './i18n';
import { loadBuild, loadLang, loadProgress, loadWallet, saveBuild, saveLang, saveProgress, saveWallet } from './store';
import {
  buy,
  enchant,
  scrap,
  locksOf,
  slotsAt,
  chassisOf as chassisOfData,
  grantRewards,
  itemState,
  itemsOf,
  keepOwnedOpts,
  nextOpponent,
  prize,
  rollSpecialSub,
  specialRollCost,
  specialSubOf,
  settleSolo,
  shardsOf,
  startWallet,
  type Outcome,
} from '@toybot/economy';
import type { ShopAccess } from './shop-access';
import { Pad } from './pad';
import { renderPadHints, routePad, type PadContext } from './padnav';
import { loadSettings, motionReduced, pixelRatioFor, settings, type Settings } from './settings';
import { GEAR_SVG, SettingsPanel } from './settings-ui';
import { applyZoom } from './fit-zoom';
import { sound } from './audio/player';
import { guidePlayed } from './guide';
import { debugView, fxMotion } from '@toybot/render';
import { Online } from './online/online';
import { PredictPanel } from './predict';
import { RankPanel } from './ranked';
import { rngF } from '@toybot/engine';
import type { BattleRecord } from '@toybot/record';

const q = new URLSearchParams(location.search);
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const dev = q.has('dev');
// デバッグ用の表示: 場外のあるステージの「ふち」（自分からは入らない帯）をマットに描く
debugView.rim = dev;
// Deck（1280×800）では細かさ 1。高解像度の画面でも 1.5 までに抑えて 60fps を守る（ADR-095）。設定で「軽め」なら 1
const pixelRatio = pixelRatioFor(loadSettings());

const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
const npc = (name: string | null): Build | undefined => NPCS.find((n) => n.name === name);
const randomStage = (): StageKey => pick(Object.keys(GAME_DATA.stages));
const randomSeed = () => Math.floor(Math.random() * 1e9);

// 言語: URL > 保存 > 端末の言語
setLang((q.get('lang') || loadLang() || (navigator.language.startsWith('ja') ? 'ja' : 'en')) as Lang);

type Screen = 'title' | MenuPlace | 'garage' | 'battle';
const isMenu = (s: Screen): s is MenuPlace => s === 'home' || s === 'versus' || s === 'watch';
let screen: Screen = 'title';
const watching = q.has('a') || q.has('b');

// リーグの進み（勝ち抜き、ADR-096・103）
let progress = loadProgress();

// お金と持ち物（ADR-097）
const chassisOf = (b: Build) => chassisOfData(GAME_DATA, b);
const saved = loadBuild();
let wallet = loadWallet(itemsOf(saved, chassisOf(saved)));
// 拾い物の癖は、持っている物と合うときだけ付けたままにする（ADR-119）
// オンライン（ADR-125・126）: サーバーの URL があるときだけ。財布と進みの正はサーバー、手元は確定＋確認待ち
const SERVER = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_SERVER_URL;
const online = SERVER ? new Online(SERVER, () => fromOnline(true)) : null;
/** オンラインの今の財布と進みを手元に写す */
function fromOnline(redraw: boolean): void {
  const now = online?.now();
  if (!now) return;
  wallet = now.wallet;
  progress = now.progress;
  saveWallet(wallet);
  saveProgress(progress);
  // 呼ばれるのは起動後の送信や買い物の後だけ（garage はもうある）
  if (redraw) {
    garage.render();
    shownNext = null;
    garage.setNext(garageNext());
    if (isMenu(screen)) menus.render(screen);
  }
}
fromOnline(false);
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
  pending: () => online?.pending() ?? 0,
  buy: (k) => {
    const w = buy(wallet, SHOP, k, progress.league);
    if (!w) return false;
    wallet = w;
    saveWallet(wallet);
    if (online?.ready) online.addBuy(k);
    sound.play('buy');
    return true;
  },
  shards: () => shardsOf(wallet),
  locks: () => locksOf(wallet),
  enchSlots: () => slotsAt(SHOP, progress.league),
  scrap: (id) => {
    const w = scrap(wallet, SHOP, id);
    if (!w) return false;
    saveWallet((wallet = w));
    if (online?.ready) online.addScrap(id);
    return true;
  },
  specialSub: (k) => specialSubOf(wallet, k),
  specialRollCost: () => specialRollCost(SHOP),
  // 特殊チップの副の抽選も、オンラインならサーバーが決める
  rollSpecial: async (k) => {
    if (online) {
      const got = await online.rollSpecial(k);
      if (got) sound.play('buy');
      return got;
    }
    const x = rollSpecialSub(wallet, SHOP, GAME_DATA, k, Math.random);
    if (!x) return null;
    saveWallet((wallet = x.wallet));
    sound.play('buy');
    return x.sub;
  },
  // 抽選はオンラインならサーバーが決める（ADR-131）。サーバーがない版だけ手元で引く
  enchant: async (id, lock) => {
    if (online) {
      const ench = await online.enchant(id, lock);
      if (ench) sound.play('buy');
      return ench;
    }
    const x = enchant(wallet, SHOP, GAME_DATA, id, lock, progress.league, Math.random);
    if (!x) return null;
    saveWallet((wallet = x.wallet));
    sound.play('buy');
    return x.ench;
  },
};
function nextMatch(): NextMatch {
  const name = nextOpponent(progress, LEAGUES);
  const opp = (name && npc(name)) || pick(NPCS); // 全制覇の後はフリー対戦
  const league = name ? LEAGUES[progress.league] : null;
  return { opp, league, beaten: progress.beaten, retry: !!name && progress.lostTo === name };
}
/** practice は練習試合（賞金・進みなし。作戦をすぐ確かめる） */
type Kind = 'league' | 'free' | 'practice';
type Ticket = NonNullable<ReturnType<Online['take']>>;
/** 勝敗で賞金・ドロップ・進みを更新し、結果の下に出す一言を返す。計算は economy の settleSolo（サーバーと同じ、ADR-127） */
function onResult(
  win: Winner,
  kind: Kind,
  ticket: Ticket | null,
  rec: BattleRecord,
): string | { note?: string; promo?: string } | undefined {
  guidePlayed();
  if (kind === 'practice') return t('practiceNote');
  // オンラインでは試合券がないと賞金なし（つながると補充される）
  if (online?.ready && !ticket) return t('noTicket');
  const before = progress;
  const rand = ticket ? rngF(ticket.dropSeed) : Math.random;
  const x = settleSolo({ wallet, progress }, GAME_DATA, SHOP, LEAGUES, win, kind, rand);
  if (online && ticket) online.addMatch(ticket, kind, rec);
  saveWallet((wallet = x.state.wallet));
  if (x.state.progress !== before) saveProgress((progress = x.state.progress));
  const got = x.coins > 0 ? `+${x.coins} ${t('coins')}` : undefined;
  const drop = x.drop ? t('gotLoot') + lootLabel(x.drop) : undefined;
  const note = x.outcome ? leagueNote(win, before.league, x.outcome, x.rewards) : undefined;
  // 昇格・制覇は結果の札の上に大きく出す
  const o = x.outcome;
  const promo = o?.champion
    ? t('champion')
    : o?.promotedTo
      ? leagueName(o.promotedTo.key, o.promotedTo.name) + t('promoted')
      : undefined;
  return { note: [got, drop, note].filter(Boolean).join(' · ') || undefined, promo };
}
/** フリー対戦の相手: 今のリーグの誰か（制覇後は全員から） */
function freeOpponent(): Build {
  const lg = LEAGUES[progress.league];
  return (lg && npc(pick(lg.npcs))) || pick(NPCS);
}
function leagueNote(win: Winner, cleared: number, o: Outcome, rewards: string[]): string | undefined {
  if (o.champion || o.promotedTo) {
    // 勝ち抜いたリーグの癖パーツ（ADR-109）
    const gift = rewards.length ? ` · ${t('gotReward')}${rewards.map(itemName).join('・')}` : '';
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

/** 最後に自分で戦った試合の種類（結果カードの「次の試合」で同じ種類をもう一度） */
let lastKind: Kind = 'league';
/** 試合の「戻る」の行き先（自分の試合は組み直すのでガレージ、予想の窓から見た試合は予想・観戦） */
let backTo: Screen = 'garage';
/** ランクマッチの試合から戻ったら、成績の窓をもう一度開く */
let rankBack = false;
const battle = new BattleScreen(
  pixelRatio,
  () => {
    if (watching || watchFromMenu) watchMatch(false);
    else show(backTo);
    if (rankBack) {
      rankBack = false;
      void rank?.open();
    }
  },
  () => {
    shownNext = null;
    garage.setNext(garageNext());
    startFight(garage.build, lastKind);
  },
);
/** 自分の試合を始める。制覇後は大きいボタンもフリー対戦 */
function startFight(me: Build, kind: Kind): void {
  const k: Kind =
    kind === 'practice' ? kind : kind === 'free' || nextOpponent(progress, LEAGUES) === null ? 'free' : 'league';
  lastKind = kind;
  backTo = 'garage';
  // 練習試合は試合券を使わない（賞金も進みも変わらない）。相手は次の相手
  const ticket = k !== 'practice' && online?.ready ? online.take() : null;
  battle.start({
    a: me,
    b: k === 'free' ? freeOpponent() : nextMatch().opp,
    // リーグ戦（と、その練習）は、リーグごとに決まったステージ。フリー対戦はランダム
    stage: k === 'free' ? randomStage() : (LEAGUES[progress.league]?.stage ?? randomStage()),
    seed: ticket?.seed ?? randomSeed(),
    mine: true,
    mood: progress.league,
    onResult: (win, rec) => onResult(win, k, ticket, rec),
  });
  show('battle');
}
const garage = new GarageScreen(pixelRatio, firstBuild, saveBuild, nextMatch(), shop, startFight, () => show('home'));
// ホーム・対戦・予想と観戦（menu-screens.ts）
const menus = new MenuScreens({
  // 最初の持ち物（値段 0 の品）より増えたか（店で買った）
  bought: () => wallet.owned.length > startWallet(SHOP, []).owned.length,
  build: () => garage.build,
  next: () => garageNext(),
  money: () => wallet.money,
  newCount: () => newCount(shop),
  freePrize: () => shop.freePrize(),
  go: (d) => {
    if (d === 'garage' || d === 'shop') {
      garage.enter(d);
      show('garage');
    } else show(d);
  },
  fight: (k) => startFight(garage.build, k),
  // 勝敗予想はオンラインのときだけ（ADR-123）
  predict: online ? () => void predict?.open() : null,
  ranked: online ? () => void rank?.open() : null,
  watch: () => {
    watchFromMenu = true;
    watchMatch(false);
  },
});
/** 今の次の試合（全制覇の後の相手が描くたびに変わらないよう、ガレージと同じ物を使う） */
let shownNext: NextMatch | null = null;
function garageNext(): NextMatch {
  return (shownNext ??= nextMatch());
}

// タイトル画面（起動して最初）。?a= の観戦や ?skip で直接入るときは出さない
const title = new TitleScreen(pixelRatio, () => show('home'));
// 初めての起動では言語を1度だけ聞く（あとは設定の中で変える、ADR-137）
if (!loadLang() && !q.get('lang'))
  title.askLang((l) => {
    saveLang(l);
    labels();
  });
/** 「予想・観戦」から NPC どうしの観戦に入った（次へで別の試合、Esc・「予想・観戦へ」で戻る） */
let watchFromMenu = false;

function watchMatch(first: boolean): void {
  const a = (first && npc(q.get('a'))) || pick(NPCS);
  let b = (first && npc(q.get('b'))) || pick(NPCS);
  while (b.name === a.name && !(first && q.get('b'))) b = pick(NPCS);
  const stage = (first && q.get('stage')) || randomStage();
  const seed = (first && Number(q.get('seed'))) || randomSeed();
  battle.start({ a, b, stage, seed, mood: Number(q.get('mood')) || progress.league });
  show('battle');
}

function show(s: Screen): void {
  if (screen === 'battle' && s !== 'battle') {
    shownNext = null;
    garage.setNext(garageNext());
  }
  if (screen === 'garage' && s !== 'garage') garage.leave();
  screen = s;
  if (s !== 'battle') watchFromMenu = false;
  $('homeBtn').hidden = !watchFromMenu;
  for (const k of ['title', 'home', 'versus', 'watch', 'garage', 'battle'] as const) $(`${k}Scr`).hidden = s !== k;
  if (isMenu(s)) menus.render(s);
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
  $('homeBtn').textContent = t('toWatch');
  $('homeBtn').onclick = () => show('watch');
  battle.labels();
  garage.render();
  if (isMenu(screen)) menus.render(screen);
  title.labels();
}
// 設定の窓（タイトルとガレージの歯車から）
function applySettings(s: Settings): void {
  const pr = pixelRatioFor(s);
  battle.view.renderer.setPixelRatio(pr);
  garage.view.renderer.setPixelRatio(pr);
  title.view.renderer.setPixelRatio(Math.min(pr, 1));
  battle.view.shakeScale = title.view.shakeScale = s.shake ? 1 : 0;
  battle.view.showIntent = s.intent;
  fxMotion.calm = motionReduced();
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

// 勝敗予想の窓（オンラインのときだけ、ADR-123）。終わった試合はここから観戦する
const predict = online
  ? new PredictPanel(online, {
      build: loadBuild,
      watch: (r, note) => {
        backTo = 'watch';
        battle.startReplay(r, note);
        show('battle');
      },
    })
  : null;
// ランクマッチの窓（オンラインのときだけ）。サーバーが計算した試合を、自分の試合として再生する
const rank = online
  ? new RankPanel(online, {
      build: () => garage.build,
      watch: (r, note) => {
        backTo = 'versus';
        rankBack = true;
        battle.startReplay(r.replay, note, true);
        show('battle');
      },
    })
  : null;
/** 開いている窓（ランクマッチ・予想が上） */
const modal = () => (rank?.isOpen ? rank : predict?.isOpen ? predict : panel);
// ボタンを押したときの軽い音（どの画面のボタンでも）
document.addEventListener('click', (e) => {
  if ((e.target as Element | null)?.closest?.('button')) sound.play('click');
});

function fit(): void {
  applyZoom();
  if (screen === 'garage') garage.resize();
  else if (screen === 'title') title.resize();
  else if (screen === 'battle') battle.resize();
}
window.addEventListener('resize', fit);
// キーボード: 試合ではスペース・矢印・Enter・Esc（battle.ts）、ガレージでは 1〜4 でタブ
window.addEventListener('keydown', (e) => {
  if (modal().isOpen) return modal().key(e);
  if (e.repeat && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
  if (screen === 'battle') {
    // 予想・観戦からの観戦は Esc で予想・観戦へ戻る
    if (watchFromMenu && e.code === 'Escape') show('watch');
    else battle.key(e);
  } else if (screen === 'title') title.key(e);
  else if (e.code === 'Escape' && !(e.target instanceof HTMLInputElement)) back();
  else if (screen === 'garage') garage.key(e);
});

// ゲームパッド: 毎フレーム読んで画面ごとの操作に振り分ける（padnav.ts）
const padCtx: PadContext = {
  screen: () => screen,
  settingsOpen: () => modal().isOpen,
  settingsEl: () => modal().el,
  openSettings: () => panel.open(),
  closeSettings: () => modal().close(),
  start: () => show('home'),
  back,
  cycleTab: (d) => garage.cycleTab(d),
  cycleSlot: (d) => garage.cycleSlot(d),
  fight: () => (isMenu(screen) ? menus.start(screen) : garage.fight()),
  first: () => (isMenu(screen) ? menus.first(screen) : null),
};
const pad = new Pad((on) => document.documentElement.classList.toggle('pad-mode', on));

applySettings(settings());
if (watching) watchMatch(true);
else show(q.has('skip') ? 'home' : 'title');

/** Esc・パッドの B: 開いている物を閉じ、無ければ1つ上へ（ガレージ・対戦・予想と観戦 → ホーム → タイトル） */
function back(): void {
  if (screen === 'garage' && garage.closePopup()) return;
  show(screen === 'home' ? 'title' : 'home');
}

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
  else if (screen === 'battle') battle.tick(dt);
  if (!stats.startupMs) stats.startupMs = Math.round(now); // ページを開いてから最初の描画まで
  frames++;
  if (now - fpsAt >= 1000) {
    stats.fps = Math.round((frames * 1000) / (now - fpsAt));
    const info = (screen === 'garage' ? garage.view : screen === 'battle' ? battle.view : title.view).renderer.info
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
// つながれば送り待ちを送り、試合券を補う（つながらなくても遊べる）
void online?.flush();
