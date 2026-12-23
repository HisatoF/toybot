/**
 * デザインの見本ページの「パーツの一覧・詳しくの札・癖の欄」。
 * 本番と同じ PartPicker・detailSheet をそのまま見本のお店（固定の持ち物と拾い物）で描くので、
 * 一覧や札を直せばここも同じに変わる（見本用の組み立てを二重に持たない）。
 */
import { DEFAULT_BUILD, LEAGUES, NPCS } from '@toybot/data';
import type { ItemState, Loot } from '@toybot/economy';
import { PartPicker, type PickerHost } from './picker';
import type { ShopAccess } from './shop-access';
import { shopTabs, showcase } from './shop-screen';
import { condShelf, renderChips } from './chips';
import { renderHead } from './nav';
import { MenuScreens } from './menu-screens';
import { leagueStage, scoutCard } from './scout';
import { bracket } from './bracket';
import { starBoard, starCount, starHead } from './star-board';
import { starView } from './star-view';
import { demoEnd } from './demo-end';
import { renderTournamentEnd } from './tournament-end';
import { TipsPanel } from './tips-panel';
import { GEAR_SVG } from './settings-ui';
import { $, h } from './dom';
import { sizeTag } from './size-tag';

/** 見本の拾い物: 化ける組が揃った物（エンチャント付き）、癖1つの物、癖2つの物 */
const LOOT: Loot[] = [
  {
    id: 1,
    slot: 'main',
    part: 'scatter',
    opts: ['taikuu', 'renda'],
    ench: [
      { k: 'stat', stat: 'dmg', v: 0.12 },
      { k: 'plus', q: 'taikuu' },
    ],
  },
  { id: 2, slot: 'main', part: 'rifle', opts: ['mikiri'] },
  { id: 3, slot: 'main', part: 'hammer', opts: ['gyakujo', 'kokoroe'] },
];
const STATE: Record<string, ItemState> = {
  'main.blaster': 'owned',
  'main.none': 'owned',
  'main.scatter': 'buy',
  'main.hammer': 'reward',
  'special.guts': 'owned',
  'special.opening': 'buy',
  'special.brace': 'buy',
};
/** 見本のお店: 主武器と特殊チップの一部は店に並ぶ・まだ並ばない（錠前と入手先）。ほかは持っている */
const stateOf = (k: string): ItemState =>
  STATE[k] ?? (k.startsWith('main.') || k.startsWith('special.') ? 'locked' : 'owned');

const shop: ShopAccess = {
  money: () => 120,
  pending: () => 0,
  state: stateOf,
  price: () => 150,
  league: () => 2,
  buy: () => false,
  freePrize: () => 60,
  loot: () => LOOT,
  shards: () => 5,
  enchSlots: () => 2,
  locks: () => 1,
  scrap: () => false,
  looks: { state: () => 'free', price: () => 0, money: () => 200, points: () => 0, buy: () => false },
  lockCost: () => 30,
  tradeLock: () => false,
  enchant: async () => null,
  specialSub: () => undefined,
  specialRollCost: () => 0,
  rollSpecial: async () => null,
};

/** 一覧（listId があれば）と、詳しくの札を1枚（open の行を開いた状態） */
function demo(listId: string | null, sheetId: string, open: string): void {
  const host: PickerHost = {
    build: { ...DEFAULT_BUILD },
    shop,
    set: () => draw(),
    render: () => draw(),
    preview: () => {},
  };
  const picker = new PartPicker(host);
  picker.openDetail(open);
  const draw = () => {
    const list = picker.arms();
    if (listId) $(listId).replaceChildren(...list);
    const s = picker.sheet();
    $(sheetId).replaceChildren(...(s ? [s.el] : []));
  };
  draw();
}

/** 店の画面: 上の段（行き先）と下の段（棚）、一覧は並んでいる品とこれから並ぶ品 */
function demoShop(): void {
  const host: PickerHost = {
    build: { ...DEFAULT_BUILD },
    shop,
    set: () => draw(),
    render: () => draw(),
    preview: () => {},
  };
  const picker = new PartPicker(host);
  picker.shopMode = true;
  const draw = () => {
    $('dsShopTabs').replaceChildren(...shopTabs('arms', () => {}));
    $('dsShop').replaceChildren(...picker.arms());
  };
  draw();
  renderHead($('dsShopHead'), 'shop', () => {});
  // 「チップ」の棚（特殊チップ。読みチップは最初から全部持っているので並ばない、ADR-176）
  const shelf = () => $('dsShelf').replaceChildren(...condShelf(shop, shelf, () => false));
  shelf();
}

/** ガレージの「作戦」タブ: 見本の作戦（どれも選べる。足りないパーツは札で出す、ADR-176）と自分で組む */
function demoTactics(): void {
  let b = { ...DEFAULT_BUILD, device: 'mine' };
  const draw = () =>
    $('dsTactics').replaceChildren(
      ...renderChips(
        b,
        (c) => {
          b = { ...b, chips: c };
          draw();
        },
        shop,
        draw,
        undefined,
        undefined,
        (aims) => {
          b = { ...b, aims };
          draw();
        },
      ),
    );
  draw();
}

/** ホームと「対戦」（本番の MenuScreens を見本の進みで描く）と、行き先の画面の見出し */
function demoNav(): void {
  const lg = LEAGUES[0];
  const opp = NPCS.find((n) => n.name === lg.npcs[1]) ?? NPCS[0];
  const menus = new MenuScreens({
    bought: () => false,
    build: () => DEFAULT_BUILD,
    team: () => [NPCS[0], NPCS[1]],
    next: () => ({ opp, league: lg, beaten: 1, retry: false }),
    money: () => 200,
    newCount: () => 3,
    showcase: () => showcase(shop),
    price: (k) => shop.price(k),
    freePrize: () => 60,
    go: () => {},
    fight: () => {},
    choose: () => {},
    predict: null,
    ranked: null,
    cup: null,
    watch: () => {},
  });
  menus.render('home');
  menus.render('play');
  renderHead($('dsHead'), 'shop', () => {});
  const next = { opp, league: lg, beaten: 1, retry: false };
  $('dsBracket').replaceChildren(bracket(next, DEFAULT_BUILD));
  const previewScout = (open: boolean) => {
    const box = $('dsScout');
    box.replaceChildren(leagueStage(next, DEFAULT_BUILD, open, () => previewScout(!open)));
    if (open)
      box.append(
        scoutCard(next, {
          close: () => previewScout(false),
          tactics: () => $('dsTactics').scrollIntoView(),
          practice: () => $('dsResult').scrollIntoView(),
        }),
      );
  };
  previewScout(true);
  // 人数が少ないリーグ: 回戦が減り、札が大きくなる（人数から大きさを計算、ADR-141）
  const small = { ...lg, npcs: lg.npcs.slice(0, 3) };
  $('dsBracketS').replaceChildren(bracket({ opp, league: small, beaten: 1, retry: false }, DEFAULT_BUILD));
  // 星のリーグの表（ADR-217）: 見本の進み（何人かに星、2 人目を選んでいる、いま付いた星が光る）と、昇格戦に挑める形
  const rc = LEAGUES.findIndex((l) => l.stars);
  const names = LEAGUES[rc].npcs;
  const empty = starView({ league: rc, beaten: 0, lostTo: null }, null)!;
  const end = $('dsTournamentEnd');
  const preview = () =>
    end.replaceChildren(
      ...renderTournamentEnd(
        LEAGUES[rc - 1],
        { opp, league: LEAGUES[rc], beaten: 0, retry: false, stars: empty },
        DEFAULT_BUILD,
        () => end.replaceChildren(starBoard(empty, () => {})),
      ),
    );
  preview();
  $('dsDemoEnd').replaceChildren(demoEnd({ store: () => {}, garage: () => {}, free: () => {}, ok: true }));
  const stars = { [names[0]]: 7, [names[1]]: 3, [names[2]]: 1, [names[3]]: 5 };
  const v = starView({ league: rc, beaten: 0, lostTo: null, stars }, names[1], { name: names[1], bits: 2 })!;
  $('dsStars').replaceChildren(starBoard(v, () => {}, true));
  const open = { ...stars, [names[4]]: 7, [names[5]]: 3 };
  const v2 = starView({ league: rc, beaten: 0, lostTo: null, stars: open }, null)!;
  $('dsStarsOpen').replaceChildren(starBoard(v2, () => {}));
  $('dsStarBits').replaceChildren(starHead(v), starCount(v), starCount(v2));
}

demo('dsList', 'dsSheetQuirk', 'loot:1');
/** マシンの大きさの札（ADR-280）: 名前の横に添える 3 つ */
function demoSizeTags(): void {
  $('dsSizeTags').replaceChildren(
    ...(['S', 'M', 'L'] as const).map((z) => {
      const b = h('b', 'ds-sizename', NPCS.find((n) => n.frame === z)?.name ?? z);
      b.append(' ', sizeTag(z));
      return b;
    }),
  );
}

demoShop();
demoSizeTags();
demoTactics();
demoNav();
// ヒント集（本番の TipsPanel をそのまま、ページの中に開いた形で）
for (const b of document.querySelectorAll<HTMLElement>('.ds-tips .setBtn')) b.innerHTML = GEAR_SVG;
new TipsPanel($('tipsModal')).render();
demo(null, 'dsSheetPlain', 'main.scatter');
