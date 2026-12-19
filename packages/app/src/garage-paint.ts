/**
 * ガレージの「塗り」タブ: 名前・本体と模様の色・模様・エンブレム（ADR-054・055）。
 * 形は変わらず見た目だけ。触るとその場で展示台に出る。
 * 模様とエンブレムは名前の札ではなく、今の色で描いた絵の札から選ぶ。
 * 見た目の品（ADR-222・223）は、札に値段（コインか予想ポイント）を出す。今の色で描いた絵を見てから、
 * 押す → もう一度押すで買う（交換する）。足りなければ押せず、足りない数を札の下に出す。
 * 限定の品（順位の品 ADR-281、リーグ・称号の品と金ぴか・銀ぴか・銅ぴかの色 ADR-283）は買えない。手に入れるまでは
 * 錠前（順位の品は順位の旗も）を出し、押すと付けずに、その段の下に「入手先: 〔達成条件〕」を出す（店の札と同じ言い方、ADR-176）。
 */
import { drawEmblem, drawPattern } from '@toybot/render';
import type { Build } from '@toybot/types';
import { EMBLEM_KEYS, PATTERN_KEYS, emblemName, itemName, patternName, t, type UiKey } from './i18n';
import { NAME_MAX, nameFor } from './machines';
import type { LookAccess } from './reward-access';
import { h } from './dom';
import { pennant } from './rank-pennant';
import { LOCK_SVG } from './unlock-tag';
import { limitedColors, lookHint } from './look-hint';

/** 買う前の 1 回目に押した見た目の品（もう一度押すと買う） */
let armed: string | null = null;
/** 手に入れ方を出している限定の品（まだ持っていない物を押したとき） */
let hinted: string | null = null;

/** 塗りに使える色（黄色は溜めの光り用に外してある、ADR-055） */
const PAINTS = [
  '#F1EDE2',
  '#3A3F55',
  '#D9473B',
  '#3C7BD9',
  '#3BA55C',
  '#F08A3C',
  '#B45CD6',
  '#F2A7C3',
  '#7A5536',
  '#8FD3E8',
];

/** 選ぶ札の絵の高さ（画素。表示はこの半分で、細かい画面でもにじまない） */
const TILE = 112;

export function paintPanel(b: Build, set: (patch: Partial<Build>) => void, looks?: LookAccess): HTMLElement[] {
  const p = b.paint!;
  const out: HTMLElement[] = [];
  out.push(h('div', 'group', t('name')));
  const input = h('input', 'name') as HTMLInputElement;
  input.maxLength = NAME_MAX;
  input.value = b.name;
  // マシンは名前で見分けるので、控えのマシンとかぶる名前には番号を付ける（machines.ts、ADR-198）
  input.onchange = () => set({ name: nameFor(input.value) });
  out.push(input);
  const lockIcon = () => {
    const i = h('i', 'lockic');
    i.innerHTML = LOCK_SVG;
    return i;
  };
  const showHint = (key: string) => {
    hinted = hinted === key ? null : key;
    armed = null;
    set({ paint: { ...p } });
  };
  // 押した限定の品がこの段にあれば、段の下に「入手先: 〔達成条件〕」
  const hintLine = (keys: string[]) => {
    if (!hinted || !keys.includes(hinted)) return;
    const note = h('p', 'lhint');
    note.append(lockIcon(), `${itemName(hinted)} · ${lookHint(hinted)}`);
    out.push(note);
  };
  const swatches = (key: 'c1' | 'c2', label: UiKey) => {
    out.push(h('div', 'group', t(label)));
    const row = h('div', 'swrow');
    for (const c of PAINTS) {
      const sw = h('button', 'sw' + (p[key] === c ? ' on' : '')) as HTMLButtonElement;
      sw.style.background = c;
      sw.setAttribute('aria-label', c);
      sw.onclick = () => set({ paint: { ...p, [key]: c } });
      row.append(sw);
    }
    // 限定の色（金属の塗り）は本体の色だけ。手に入れるまでは錠前を付け、押すと手に入れ方を出す
    if (key === 'c1')
      for (const m of limitedColors()) {
        const st = looks?.state(m.key) ?? 'owned';
        const sw = h(
          'button',
          'sw metal' + (p.c1 === m.color ? ' on' : '') + (st === 'earn' ? ' locked' : ''),
        ) as HTMLButtonElement;
        sw.style.setProperty('--metal', m.color);
        sw.setAttribute('aria-label', m.name);
        sw.title = m.name;
        if (st === 'earn') sw.append(lockIcon());
        sw.onclick = () => (st === 'earn' ? showHint(m.key) : set({ paint: { ...p, c1: m.color } }));
        row.append(sw);
      }
    out.push(row);
    if (key === 'c1') hintLine(limitedColors().map((m) => m.key));
  };
  swatches('c1', 'body');
  swatches('c2', 'accent');
  // 模様とエンブレムは、マシンに付くのと同じ絵（render の drawPattern・drawEmblem）を今の色で札に描いて選ぶ
  const tiles = (
    label: UiKey,
    keys: string[],
    cur: string,
    name: (k: string) => string,
    k2: 'pat' | 'em',
    w: number,
    draw: (c: CanvasRenderingContext2D, k: string) => void,
  ) => {
    out.push(h('div', 'group', t(label)));
    const row = h('div', 'tilerow');
    for (const k of keys) {
      const key = `${k2}.${k}`;
      const st = looks?.state(key) ?? 'free';
      const lock = st === 'coins' || st === 'points' || st === 'rank';
      const earn = st === 'earn';
      const btn = h(
        'button',
        `ptile pt-${k2}` + (cur === k ? ' on' : '') + (lock || earn ? ' locked' : '') + (armed === key ? ' armed' : ''),
      ) as HTMLButtonElement;
      btn.setAttribute('aria-pressed', String(cur === k));
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = TILE;
      const c = cv.getContext('2d');
      if (c) draw(c, k);
      btn.append(cv, h('span', '', name(k)));
      btn.onclick = () => set({ paint: { ...p, [k2]: k } });
      if (st === 'rank' && looks) {
        // 順位の限定品（ADR-281）: 買えない。錠前と順位の旗（季節のカードと同じ絵）を出し、押すと段の下に手に入れ方
        const tag = h('span', 'lprice');
        tag.append(lockIcon(), pennant(`top${looks.price(key)}`, 18));
        btn.append(tag);
        btn.classList.add('rank');
        btn.title = t('lookRankHow').replace('{0}', String(looks.price(key)));
        btn.onclick = () => showHint(key);
      } else if (earn) {
        // リーグ・称号の限定品（ADR-283）: 買えない。錠前を出し、押すと段の下に手に入れ方
        const tag = h('span', 'lprice');
        tag.append(lockIcon());
        btn.append(tag);
        btn.title = lookHint(key);
        btn.onclick = () => showHint(key);
      } else if (lock && looks) {
        // 値段の札（コインは丸、予想ポイントは桃色のひし形）。1 回目で「買う」に変わり、2 回目で買って付ける
        const price = looks.price(key);
        const have = st === 'coins' ? looks.money() : looks.points();
        const tag = h('span', 'lprice' + (have < price ? ' bad' : ''));
        tag.append(h('i', st === 'coins' ? 'coin' : 'pt'), String(price));
        if (armed === key) tag.prepend(t(st === 'coins' ? 'lookBuy' : 'lookTrade'), ' ');
        btn.append(tag);
        btn.disabled = have < price;
        btn.title = have < price ? `${t('lookShort')}${price - have}` : '';
        btn.onclick = () => {
          if (armed !== key) {
            armed = key;
            return set({ paint: { ...p } });
          }
          armed = null;
          if (looks.buy(key)) set({ paint: { ...p, [k2]: k } });
        };
      }
      row.append(btn);
    }
    out.push(row);
    hintLine(keys.map((k) => `${k2}.${k}`));
  };
  tiles('pattern', PATTERN_KEYS, p.pat, patternName, 'pat', TILE * 2, (c, k) =>
    drawPattern(c, TILE * 2, TILE, k, p.c1, p.c2),
  );
  tiles('emblem', EMBLEM_KEYS, p.em, emblemName, 'em', TILE, (c, k) => {
    c.fillStyle = p.c1;
    c.fillRect(0, 0, TILE, TILE);
    drawEmblem(c, TILE, k, p.c2, b.name);
  });
  out.push(h('p', 'note', t('paintNote')));
  return out;
}
