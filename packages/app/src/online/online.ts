/**
 * オンラインの財布の窓口（ADR-125・126）。サーバーの URL があるときだけ使う（ないときは今まで通り手元だけ）。
 * 保存・ログイン・送信をまとめ、main.ts には「今の財布と進み」「確認待ちのコイン」「試合券」だけを見せる。
 */
import type { MatchKind, SoloState, StarMatch } from '@toybot/economy';
import type { Ench } from '@toybot/types';
import type { Build } from '@toybot/types';
import type { BattleRecord } from '@toybot/record';
import { httpApi, sync, type Api } from './client';
import type { BetResult, GhostCard, MatchView, PredictWeekView, RankedHome, RankedResult, Replay } from './predict-api';
import type { BoutReplay, CupHome } from './cup-api';
import {
  current,
  pendingCoins,
  sanitizeOnline,
  takeTicket,
  type OnlineState,
  type Queued,
  type TicketView,
} from './queue';

const PROD = 'https://toybot-api.tokotoko.uk';

interface Saved {
  token: string | null;
  state: OnlineState;
}

function load(key: string): Saved {
  try {
    const x = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Saved> | null;
    return { token: typeof x?.token === 'string' ? x.token : null, state: sanitizeOnline(x?.state) };
  } catch {
    return { token: null, state: sanitizeOnline(null) };
  }
}

export class Online {
  private saved: Saved;
  private key: string;
  private owner: boolean;
  private prod: boolean;
  private local: boolean;
  private api: Api;
  private busy: Promise<void> | null = null;
  /** 最後に試したときつながったか */
  connected = false;

  constructor(
    base: string,
    /** 確定や確認待ちが変わったら呼ぶ（画面を描き直す） */
    private onChange: () => void,
  ) {
    const origin = new URL(base).origin;
    const host = (globalThis as { toybotHost?: { ownerAvailable?: () => boolean } }).toybotHost;
    this.prod = origin === PROD;
    this.owner = this.prod && !!host?.ownerAvailable?.();
    this.local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname);
    this.key = 'toybot.online.v1.' + (this.owner ? 'owner' : origin);
    this.saved = load(this.key);
    this.api = httpApi(base, () => (this.owner ? null : this.saved.token));
  }

  /** 一度でもつながって確定を受け取ったか（それまでは手元の財布を使う） */
  get ready(): boolean {
    return !!this.saved.state.confirmed;
  }
  /** 今の財布と進み（確定＋確認待ち） */
  now(): SoloState | null {
    return current(this.saved.state);
  }
  pending(): number {
    return pendingCoins(this.saved.state);
  }
  tickets(): number {
    return this.saved.state.tickets.length;
  }

  /** 次の試合の券を取り出す。なければ null（その試合は賞金なし） */
  take(): TicketView | null {
    const x = takeTicket(this.saved.state);
    this.saved.state = x.state;
    this.save();
    return x.ticket;
  }
  /** 遊んだ試合を送り待ちに足す（フレームは送らない） */
  addMatch(ticket: TicketView, kind: MatchKind, rec: BattleRecord, star?: StarMatch): void {
    const record: BattleRecord = { format: rec.format, version: rec.version, input: rec.input, result: rec.result };
    // 遊んだ時刻は戦績の記録で「オフラインで遊んだか」を見分けるのに使う（ADR-133）
    this.push({ type: 'match', ticket, kind, record, playedAt: Date.now(), ...(star?.facts ? { star } : {}) });
  }
  addBuy(key: string): void {
    this.push({ type: 'buy', key });
  }
  /** 見た目の品の買い物・交換（ADR-222・223）を送り待ちに足す */
  addLook(key: string): void {
    this.push({ type: 'look', key });
  }
  /** かけらと固定シールの交換（ADR-219）を送り待ちに足す */
  addLock(): void {
    this.push({ type: 'lock' });
  }
  /** 分解（ADR-131）を送り待ちに足す */
  addScrap(loot: number): void {
    this.push({ type: 'scrap', loot });
  }
  /**
   * エンチャント（ADR-131）。抽選はサーバーが決めるので、つながっているときだけできる。
   * 先に送り待ちを送ってから頼み、受け取った確定に差し替える。できなければ null
   */
  async enchant(loot: number, lock: number[]): Promise<Ench[] | null> {
    await this.flush();
    if (!this.connected || this.saved.state.queue.length) return null;
    try {
      const r = await this.api.call('POST', '/enchant', { loot, lock });
      if (r.status !== 200) return null;
      const x = r.body as { save: SoloState; ench: Ench[] };
      this.saved.state = { ...this.saved.state, confirmed: x.save };
      this.save();
      this.onChange();
      return x.ench;
    } catch {
      this.connected = false;
      return null;
    }
  }

  /** 予想ポイントで予想専用の品と交換する（ADR-222）。サーバーが確かめる。できたら true */
  async tradePoints(key: string): Promise<boolean> {
    await this.flush();
    if (!this.connected || this.saved.state.queue.length) return false;
    try {
      const r = await this.api.call('POST', '/predict/trade', { key });
      if (r.status !== 200) return false;
      this.saved.state = { ...this.saved.state, confirmed: r.body as SoloState };
      this.save();
      this.onChange();
      return true;
    } catch {
      this.connected = false;
      return false;
    }
  }

  /** 特殊チップの副を引く。抽選はサーバーが決める。送り待ち（買い物など）を先に送ってから頼む。できなければ null */
  async rollSpecial(key: string): Promise<string | null> {
    await this.flush();
    if (!this.connected || this.saved.state.queue.length) return null;
    try {
      const r = await this.api.call('POST', '/special-roll', { key });
      if (r.status !== 200) return null;
      const x = r.body as { save: SoloState; sub: string };
      this.saved.state = { ...this.saved.state, confirmed: x.save };
      this.save();
      this.onChange();
      return x.sub;
    } catch {
      this.connected = false;
      return null;
    }
  }

  /** ログインして（まだなら）送り待ちを送り、券を補う。重ねて呼ばれたら前のが終わるのを待つ */
  flush(): Promise<void> {
    if (this.busy) return this.busy;
    this.busy = (async () => {
      try {
        if (!this.owner && !this.saved.token) await this.login();
        if (!this.owner && !this.saved.token) return;
        const r = await sync(this.api, this.saved.state);
        this.connected = r.online;
        this.saved.state = r.state;
        if (r.rejected) console.warn(`サーバーに断られた試合・買い物: ${r.rejected}`);
        this.save();
        this.onChange();
      } finally {
        this.busy = null;
      }
    })();
    return this.busy;
  }

  /** 賭け試合の一覧（新しい順）。つながらなければ null */
  async matches(): Promise<MatchView[] | null> {
    await this.flush();
    return this.get<MatchView[]>('GET', '/matches');
  }
  /** 週の予想ランキング（ADR-222）。つながらなければ null */
  async predictWeek(): Promise<PredictWeekView | null> {
    return this.get<PredictWeekView>('GET', '/predict/week');
  }
  /** 予想の 1 票（無料、1 試合に 1 票。ADR-222） */
  async vote(id: string, side: 0 | 1): Promise<{ ok: true; match: MatchView } | { ok: false; error: string }> {
    await this.flush();
    try {
      const r = await this.api.call('POST', `/matches/${id}/bets`, { side });
      if (r.status !== 200)
        return { ok: false, error: (r.body as { error?: string } | null)?.error ?? String(r.status) };
      const x = r.body as BetResult;
      this.saved.state = { ...this.saved.state, confirmed: x.save };
      this.save();
      this.onChange();
      return { ok: true, match: x.match };
    } catch {
      this.connected = false;
      return { ok: false, error: 'offline' };
    }
  }
  /** ランクマッチの入口（自分の成績と上位の人）。つながらなければ null */
  async ranked(): Promise<RankedHome | null> {
    await this.flush();
    return this.get<RankedHome>('GET', '/ranked');
  }
  /**
   * ランクマッチを1試合する。相手・ステージ・種はサーバーが決めて計算し、再生用の記録とレートの動きを返す。
   * 買い物などの送り待ちを先に送ってから（サーバーの持ち物で構成を確かめるため）
   */
  async playRanked(build: Build): Promise<{ ok: true; result: RankedResult } | { ok: false; error: string }> {
    await this.flush();
    try {
      const r = await this.api.call('POST', '/ranked/play', { build });
      this.connected = true;
      if (r.status !== 200)
        return { ok: false, error: (r.body as { error?: string } | null)?.error ?? String(r.status) };
      const x = r.body as RankedResult;
      // 勝ってコインが入ったら、確定を差し替える（ADR-221）
      if (x.save && !this.saved.state.queue.length) {
        this.saved.state = { ...this.saved.state, confirmed: x.save };
        this.save();
        this.onChange();
      }
      return { ok: true, result: x };
    } catch {
      this.connected = false;
      return { ok: false, error: 'offline' };
    }
  }
  /** 世界大会の入口（今の回の成績・エントリー・最近の試合・報酬）。つながらなければ null（ADR-183） */
  async cup(): Promise<CupHome | null> {
    await this.flush();
    return this.get<CupHome>('GET', '/cup');
  }
  /**
   * 世界大会にエントリーする（build）・取り下げる（null）。エントリーは今の構成を写して出す。
   * 買い物などの送り待ちを先に送ってから（サーバーの持ち物で構成を確かめるため）
   */
  async cupEntry(build: Build | null): Promise<{ ok: true; home: CupHome } | { ok: false; error: string }> {
    await this.flush();
    try {
      const r = await this.api.call('POST', `/cup/${build ? 'entry' : 'leave'}`, build ? { build } : {});
      this.connected = true;
      if (r.status !== 200)
        return { ok: false, error: (r.body as { error?: string } | null)?.error ?? String(r.status) };
      return { ok: true, home: r.body as CupHome };
    } catch {
      this.connected = false;
      return { ok: false, error: 'offline' };
    }
  }
  /** 見た印（新しい試合・報酬の知らせを消す）。報酬でコインが増えているので確定を取り直す */
  async cupSeen(): Promise<void> {
    await this.get('POST', '/cup/seen');
    await this.refresh();
  }
  cupReplay(id: string): Promise<BoutReplay | null> {
    return this.get<BoutReplay>('GET', `/cup/bouts/${id}/replay`);
  }
  /** 自分のマシンをゴーストとして登録する（チップは見せない、ADR-049） */
  async registerGhost(build: Build): Promise<GhostCard | null> {
    await this.flush();
    return this.get<GhostCard>('POST', '/ghost', { build });
  }
  /** 今登録しているゴースト */
  async myGhost(): Promise<GhostCard | null> {
    const me = await this.get<{ ghost: GhostCard | null }>('GET', '/me');
    return me?.ghost ?? null;
  }
  /** 終わった試合の観戦用の記録 */
  replay(id: string): Promise<Replay | null> {
    return this.get<Replay>('GET', `/matches/${id}/replay`);
  }
  /** 配当でサーバーのコインが変わったかもしれないので、確定を取り直す（送り待ちがないときだけ） */
  async refresh(): Promise<void> {
    const me = await this.get<{ account: { save: SoloState } }>('GET', '/me');
    if (me && !this.saved.state.queue.length) {
      this.saved.state = { ...this.saved.state, confirmed: me.account.save };
      this.save();
      this.onChange();
    }
  }

  private async get<T>(method: string, path: string, body?: unknown): Promise<T | null> {
    try {
      const r = await this.api.call(method, path, body);
      this.connected = true;
      return r.status === 200 ? (r.body as T) : null;
    } catch {
      this.connected = false;
      return null;
    }
  }

  private async login(): Promise<void> {
    try {
      // 名前だけの仮ログインはループバック専用。Steam の券は本番だけに送る。
      const ticket = this.prod ? await steamTicket() : null;
      if (!this.local && !ticket) return;
      const r = ticket
        ? await this.api.call('POST', '/login/steam', { ticket })
        : await this.api.call('POST', '/login', { name: 'player' });
      if (r.status === 200) {
        this.saved.token = (r.body as { token: string }).token;
        this.save();
      }
    } catch {
      this.connected = false;
    }
  }
  private push(q: Queued): void {
    this.saved.state = { ...this.saved.state, queue: [...this.saved.state.queue, q] };
    this.save();
    this.onChange();
    void this.flush();
  }
  private save(): void {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.saved));
    } catch {
      // 保存できなくても遊べる
    }
  }
}

/** Electron の preload が出す Steam の券（window.toybotHost.steam.webTicket）。Steam がないときや取れないときは null */
export async function steamTicket(
  host: unknown = (globalThis as { toybotHost?: unknown }).toybotHost,
): Promise<string | null> {
  const steam = (host as { steam?: { webTicket?: () => Promise<string | null> } } | undefined)?.steam;
  try {
    return (await steam?.webTicket?.()) ?? null;
  } catch {
    return null;
  }
}
