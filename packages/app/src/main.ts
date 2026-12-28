/**
 * 画面の入口。タイトルからホーム（行き先を選ぶ画面、ADR-137）に入り、ガレージで組み（ADR-098）、対戦でリーグの次の相手へ挑む（ADR-096）。
 * URL で観戦もできる: ?a=ドスコイ&b=ピョンタ&stage=blocks&seed=42 （a・b を付けると NPC どうしの観戦）
 * ?lang=en で英語、?dev=1 で fps・起動時間・描画回数と、場外のあるステージの「ふち」の帯・主武器の向きのガイドを表示
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import { BattleScreen } from './battle';
import { TitleScreen } from './title';
import { GarageScreen, type NextMatch } from './garage';
import { MenuScreens, type MenuPlace } from './menu-screens';
import { ScreenFlow, MenuFocus, type Screen } from './screen-flow';
import { newCount, showcase } from './shop-screen';
import { getLang, platformLang, setLang, t, type Lang } from './i18n';
import { loadBuild, loadLang, loadProgress, loadWallet, saveLang, saveProgress, saveWallet } from './store';
import { pick, watchSetup } from './watch-build';
import type { BattleRecord } from '@toybot/record';
import { soloMatch, soloSettings, type Kind, type Rival } from './solo-match';
import { keepMachine, MachineMenu } from './machine-menu';
import { chassisOf as chassisOfData, grantRewards, itemsOf, keepOwnedOpts, startWallet } from '@toybot/economy';
import { walletShop } from './wallet-shop';
import { firstWinScene } from './first-win';
import { leagueScene } from './league-show';
import { chapterScene, firstLook, leagueStory } from './league-story';
import { firstNote, OpeningScreen } from './opening';
import { FIRST_SEED, firstBuildFor, type Plan } from './opening-flow';
import { guideOpened, isFirstTime } from './guide';
import { Pad } from './pad';
import { renderPadHints, routePad, type PadContext } from './padnav';
import { loadSettings, motionReduced, pixelRatioFor, settings, type Settings } from './settings';
import { labelSettingsButtons, SettingsPanel } from './settings-ui';
import { applyZoom } from './fit-zoom';
import { devStats } from './dev-stats';
import { extraModes } from './extra-modes';
import { TipsPanel } from './tips-panel';
import { sound } from './audio/player';
import { leagueMusic, menuMusic } from './audio/scene-music';
import { soloResult } from './solo-result';
import { choose, matchOf } from './league-pick';
import { leagueCoach, type Lesson } from './coach-lesson';
import { restoreTrial } from './trial-changes';
import { debugView, fxMotion, OPENING_MOOD } from '@toybot/render';
import { Online } from './online/online';
import { PredictPanel } from './predict';
import { onlinePanels } from './online-panels';
import { $ } from './dom';

const q = new URLSearchParams(location.search);
const dev = q.has('dev');
// デバッグ用の表示: 場外のあるステージの「ふち」（自分からは入らない帯）をマットに描く
debugView.rim = dev;
// Deck（1280×800）では細かさ 1。高解像度の画面でも 1.5 までに抑えて 60fps を守る（ADR-095）。設定で「軽め」なら 1
const pixelRatio = pixelRatioFor(loadSettings());

// 言語: ?lang= → 設定で選んだ言語 → 配信先の言語（Steam のゲームの言語・OS、ADR-179）
setLang((q.get('lang') || loadLang() || platformLang()) as Lang);

const isMenu = (s: Screen): s is MenuPlace => s === 'home' || s === 'play' || s === 'versus' || s === 'watch';
let screen: Screen = 'title';
const flow = new ScreenFlow(),
  menuFocus = new MenuFocus();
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
const shop = walletShop(
  () => wallet,
  (w) => saveWallet((wallet = w)),
  () => progress.league,
  online,
);
// 次の試合（星のリーグでは選んだ相手、ADR-217。league-pick.ts）。全制覇の後はフリー対戦
const nextMatch = (): NextMatch => matchOf(progress, () => pick(NPCS));
/** 最後に自分で戦った試合の種類（結果カードの「次の試合」で同じ種類をもう一度） */
let lastKind: Kind = 'league';
/** 試合の「戻る」の行き先（自分の試合は組み直すのでガレージ、予想の窓から見た試合は予想・観戦） */
let backTo: Screen = 'garage';
/** ランクマッチ・世界大会の試合から戻ったら、その窓をもう一度開く */
let rankBack: { open: () => Promise<void> } | null = null;
/** ガレージへ渡す、直前の試合の相手と勝ち負け */
const fought = ({ input, result }: BattleRecord): Rival => ({ ...input, lost: result.win !== 0 });
const battle = new BattleScreen(
  pixelRatio,
  (target, restore) => {
    if (watching || watchFromMenu) watchMatch(false);
    else {
      if (backTo === 'garage' && battle.rec) garage.afterMatch(fought(battle.rec), target, battle.trial, restore);
      show(backTo);
      if (backTo === 'garage') garage.focusEditor(target);
    }
    const p = rankBack;
    rankBack = null;
    void p?.open();
  },
  () => {
    shownNext = null;
    garage.setNext(garageNext());
    // リーグ戦で勝ったら、表で勝ち上がりと次の相手を見せる。挑むか組み直すかは、そこで選ぶ（ADR-189・308）
    if (lastKind === 'league' && menus.pending) {
      menus.openCompletedTournament();
      show('versus');
    } else startFight(garage.build, lastKind, battle.rec?.input);
  },
);
/** 結果の札の案内（ADR-178）: 直して同じ相手と再戦、または店へ */
const coachGo = {
  retry: (b: Build, lesson: Lesson) => {
    garage.replaceBuild(b);
    startFight(garage.build, 'league', undefined, lesson);
  },
  restore: (old: Build) => {
    const b = restoreTrial(old, garage.build, wallet);
    if (!b || !battle.rec) return;
    garage.replaceBuild(b);
    garage.afterMatch(fought(battle.rec), undefined, battle.trial);
    show('garage');
    garage.focusEditor();
  },
  shop: (item: string) => (garage.shopItem(item), show('garage'), garage.focusEditor()),
};
/** 始まりの場面から続けて入る初戦（ADR-306）。渡した作戦と、机とカメラを引き継ぐ手続き */
type FirstFight = { plan: Plan; opening: () => void };
/** 自分の試合を始める。制覇後は大きいボタンもフリー対戦 */
function startFight(me: Build, kind: Kind, previous?: Rival, lesson?: Lesson, first?: FirstFight): void {
  const { kind: k, b, stage, rematch } = soloMatch(kind, progress.league, garageNext(), previous);
  if (k === 'league') menus.beginLeagueMatch();
  lastKind = k;
  if (screen !== 'garage') garage.go('garage');
  backTo = first ? 'home' : 'garage';
  // 練習は試合券を使わない。比較試運転は案内の試合数にも含めない。
  const ticket = k !== 'practice' && online?.ready ? online.take() : null;
  const options = soloSettings(k, previous, ticket, !!online?.ready);
  // リーグの物語（ADR-312）: 机の上の様子と、まだ見ていなければ試合の前の場面
  const lg = LEAGUES[progress.league];
  const tale = k === 'league' && !first ? leagueStory(progress.league, garageNext()) : undefined;
  const chapter = tale?.chapter && firstLook(lg, tale.chapter) ? tale.chapter : undefined;
  battle.start({
    a: me,
    rematch,
    b,
    stage,
    ...options,
    toLeague:
      k === 'practice' && garageNext().league && b.name === garageNext().opp.name
        ? () => startFight(garage.build, 'league')
        : undefined,
    mine: true,
    mood: progress.league,
    story: tale?.state,
    before: chapter && ((view) => chapterScene(view, lg, chapter)),
    // 場面ごとの BGM（ADR-173）: 1周目・改・リーグの最後の相手で変える。フリー対戦は 1周目の曲
    music: k === 'free' ? 'battle' : leagueMusic(lg, garageNext().beaten),
    // 初戦は 1 回だけ。見どころのある試合を選んでおき、夜の机のまま、終わったら初めてホームへ
    ...(first && {
      opening: first.opening,
      seed: ticket?.seed ?? FIRST_SEED[first.plan],
      mood: OPENING_MOOD,
      backLabel: t('opHome'),
    }),
    onResult: (win, rec, run) => {
      if (options.compare) return t('practiceNote');
      const out = soloResult({ wallet, progress }, k, ticket, online, rec, run);
      if (typeof out === 'string')
        return lesson ? { note: out, coach: leagueCoach(rec, run, wallet, coachGo, lesson) } : out;
      const before = progress;
      saveWallet((wallet = out.state.wallet));
      if (out.state.progress !== before) saveProgress((progress = out.state.progress));
      if (k === 'league' && win === 0) menus.won(LEAGUES[before.league], out.outcome);
      const coach = k === 'league' ? leagueCoach(rec, run, wallet, coachGo, lesson, progress.lostRun) : undefined;
      if (first) out.note = firstNote(first.plan, win === 0);
      // 初めて勝った後（ADR-310）と、リーグの優勝（ADR-311）には、結果の札の前に短い場面を挟む
      const won = out.leagueWin?.cleared;
      const after = won ? leagueScene(battle.view, won) : first && win === 0 ? firstWinScene(battle.view) : undefined;
      return { ...out, coach, after, wearer: { build: () => garage.build, equip: (patch) => garage.set(patch) } };
    },
  });
  show('battle');
}
// 勝ち抜き戦（試作）とチーム戦（2 対 2）の画面（extra-modes.ts）。試合から戻る先は、その画面
const { runScr, teamScr } = extraModes({
  battle,
  mine: () => garage.build,
  wallet: () => wallet,
  league: () => progress.league,
  toBattle: (back) => ((backTo = back), show('battle')),
  home: () => show('play'),
  garage: () => (garage.enter('garage'), show('garage')),
});
/** 勝ち抜き戦・チーム戦の画面を出しているなら、その画面 */
const sideScr = () => (screen === 'run' ? runScr : screen === 'team' ? teamScr : null);
const garage = new GarageScreen(
  pixelRatio,
  firstBuild,
  keepMachine,
  nextMatch(),
  shop,
  startFight,
  back,
  () => wallet,
  () => flow.garage,
);
const mach = new MachineMenu(garage, () => wallet);
// ホーム・対戦（戦い方を選ぶ）・リーグ戦・予想と観戦（menu-screens.ts）
const menus = new MenuScreens({
  // 最初の持ち物（値段 0 の品）より増えたか（店で買った）
  bought: () => wallet.owned.length > startWallet(SHOP, []).owned.length,
  build: () => garage.build,
  team: () => teamScr.pair(),
  next: () => garageNext(),
  money: () => wallet.money,
  newCount: () => newCount(shop),
  showcase: () => showcase(shop),
  price: (k) => shop.price(k),
  freePrize: () => shop.freePrize(),
  leagueParent: () => flow.league,
  go: (d, step) => {
    if (d === 'settings') panel.open();
    else if (d === 'garage' || d === 'shop') {
      garage.enter(d, step === 'read' ? 'chips' : undefined);
      show('garage');
      if (step === 'read') garage.focusEditor();
    } else show(d);
  },
  fight: (k) => startFight(garage.build, k),
  choose: (name) => (choose(name), (shownNext = null), garage.setNext(garageNext()), menus.render('versus')),
  // 勝敗予想はオンラインのときだけ（ADR-123）
  predict: online ? () => void predict?.open() : null,
  ranked: online ? () => void rank?.open() : null,
  cup: online ? () => void cup?.open() : null,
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
const title = new TitleScreen(pixelRatio, enterGame, () => startsOpening());
// 始まりの場面（ADR-306）: 初めて遊ぶ人だけ、題名の次に出してそのまま初戦へ。?opening でいつでも見られる
const opening = new OpeningScreen({
  view: battle.view,
  scene: () => ({
    me: garage.build,
    foe: garageNext().opp,
    stage: garageNext().league?.stage ?? 'open',
    music: 'battle',
  }),
  fight: (plan, handOver) => {
    guideOpened();
    garage.replaceBuild(firstBuildFor(garage.build, plan));
    startFight(garage.build, 'league', undefined, undefined, { plan, opening: handOver });
  },
  skip: () => (guideOpened(), show('home')),
});
const startsOpening = (): boolean => q.has('opening') || isFirstTime(progress);
/** 題名を出る動きが終わった後に呼ばれる（title.ts） */
function enterGame(): void {
  if (!startsOpening()) return show('home');
  show('battle');
  opening.start();
}
/** 「予想・観戦」から NPC どうしの観戦に入った（次へで別の試合、Esc・「予想・観戦へ」で戻る） */
let watchFromMenu = false;

function watchMatch(first: boolean): void {
  battle.start(watchSetup(q, first, progress.league));
  show('battle');
}

function show(s: Screen): void {
  if (isMenu(screen)) menuFocus.leave(screen);
  flow.visit(screen, s);
  if (screen === 'battle' && s !== 'battle') {
    sound.duck(1);
    shownNext = null;
    garage.setNext(garageNext());
  }
  if (screen === 'garage' && s !== 'garage') garage.leave();
  screen = s;
  if (s !== 'battle') watchFromMenu = false;
  $('homeBtn').hidden = !watchFromMenu;
  for (const k of ['title', 'home', 'play', 'versus', 'watch', 'run', 'team', 'garage', 'battle'] as const)
    $(`${k}Scr`).hidden = s !== k;
  // 切り替えは短くふわっと出す（動きを減らす設定なら CSS 側で止める）
  const el = $(`${s}Scr`);
  el.classList.remove('enter');
  void el.offsetWidth;
  el.classList.add('enter');
  labels();
  fit();
  if (isMenu(s)) menuFocus.enter(s, menus.first(s));
  if (s !== 'battle') {
    sound.music(menuMusic(s));
    sound.ambience(null);
  }
  if (s === 'title') title.focus();
}

function labels(): void {
  document.title = t('title');
  labelSettingsButtons();
  $('homeBtn').textContent = t('toWatch');
  $('homeBtn').onclick = () => show('watch');
  battle.labels();
  opening.labels();
  if (screen === 'garage') garage.render();
  if (isMenu(screen)) menus.render(screen);
  else sideScr()?.render();
  title.labels();
  tips.labels();
}
// 設定の窓（タイトルとガレージの歯車から）
function applySettings(s: Settings): void {
  const pr = pixelRatioFor(s);
  battle.view.renderer.setPixelRatio(pr);
  garage.view.renderer.setPixelRatio(pr);
  title.view.renderer.setPixelRatio(Math.min(pr, 1));
  battle.view.shakeScale = title.view.shakeScale = s.shake ? 1 : 0;
  battle.view.showIntent = s.intent;
  battle.view.showAimGuide = s.aimGuide || dev;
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
// ランクマッチ（ADR-150）と世界大会（ADR-183）の窓（オンラインのときだけ）。サーバーが計算した試合を再生し、戻ると窓をもう一度開く
const { rank, cup } = onlinePanels(
  online,
  () => garage.build,
  (r, note, mine, back, backKey) => {
    backTo = 'versus';
    rankBack = back;
    battle.startReplay(r, note, mine, backKey);
    show('battle');
  },
);
// ヒント集の窓（どの画面でも、歯車の横の i から。tips-panel.ts、ADR-170）
const tips = new TipsPanel($('tipsModal'));
/** 開いている窓（先に書いた窓が上。どれも開いていなければ設定の窓） */
const modal = () => [mach, tips, rank, cup, predict].find((w) => w?.isOpen) ?? panel;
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
  if (modal().isOpen) return menuFocus.dialog(e, modal());
  if (e.repeat && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
  if (screen === 'battle') {
    // 予想・観戦からの観戦は Esc で予想・観戦へ戻る
    if (opening.on) opening.key(e);
    else if (watchFromMenu && e.code === 'Escape') show('watch');
    else battle.key(e);
  } else if (screen === 'title') title.key(e);
  else if (e.code === 'Escape' && !(e.target instanceof HTMLInputElement)) back();
  else if (screen === 'garage') garage.key(e);
  else if (isMenu(screen)) menuFocus.key(e, screen, menus.first(screen));
});

// ゲームパッド: 毎フレーム読んで画面ごとの操作に振り分ける（padnav.ts）
const padCtx: PadContext = {
  watching,
  screen: () => (opening.on ? 'opening' : screen),
  settingsOpen: () => modal().isOpen,
  settingsEl: () => modal().el,
  openSettings: () => panel.open(),
  closeSettings: () => modal().close(),
  start: () => title.leave(),
  back,
  cycleTab: (d) => garage.cycleTab(d),
  cycleSlot: (d) => garage.cycleSlot(d),
  fight: () => (isMenu(screen) ? menus.start(screen) : sideScr() ? sideScr()!.first()?.click() : garage.fight()),
  first: () => (isMenu(screen) ? menus.first(screen) : ((opening.on ? opening : sideScr())?.first() ?? null)),
};
const pad = new Pad((on) => document.documentElement.classList.toggle('pad-mode', on));
applySettings(settings());
if (watching) watchMatch(true);
else show(q.has('skip') ? 'home' : 'title');

/** Esc・パッドの B は下見などを閉じてから、開いた場所へ戻る。 */
function back(): void {
  if (screen === 'garage' && garage.closePopup()) return;
  if (screen === 'versus' && menus.closeScout()) return;
  show(flow.parent(screen));
}

// ?perf=1 だけなら開発用ガイドを足さず、普段の描画で測る。
const frameStats = devStats($('dev'), dev, q.get('perf') === '1', { battle, garage, title });

function tick(now: number): void {
  const dt = frameStats.begin(now);
  const presses = pad.poll(dt);
  if (presses.length) {
    sound.unlock(); // パッドのボタンでも音を鳴らし始める
    routePad(presses, padCtx);
  }
  renderPadHints(pad.active, padCtx);
  if (screen === 'garage') garage.tick(dt);
  else if (screen === 'title') title.tick(dt);
  else if (opening.on) opening.tick(dt, pad.holds('a'));
  else if (screen === 'battle') battle.tick(dt, frameStats.profile);
  frameStats.end(screen);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
// つながれば送り待ちを送り、試合券を補う（つながらなくても遊べる）
void online?.flush();
