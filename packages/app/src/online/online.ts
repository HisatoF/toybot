/**
 * オンラインの財布の窓口（ADR-125・126）。サーバーの URL があるときだけ使う（ないときは今まで通り手元だけ）。
 * 保存・ログイン・送信をまとめ、main.ts には「今の財布と進み」「確認待ちのコイン」「試合券」だけを見せる。
 */
import type { MatchKind, SoloState } from '@toybot/economy';
import type { BattleRecord } from '@toybot/record';
import { httpApi, sync, type Api } from './client';
import {
  current,
  pendingCoins,
  sanitizeOnline,
  takeTicket,
  type OnlineState,
  type Queued,
  type TicketView,
} from './queue';

const KEY = 'toybot.online.v1';

interface Saved {
  token: string | null;
  state: OnlineState;
}

function load(): Saved {
  try {
    const x = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Saved> | null;
    return { token: typeof x?.token === 'string' ? x.token : null, state: sanitizeOnline(x?.state) };
  } catch {
    return { token: null, state: sanitizeOnline(null) };
  }
}

export class Online {
  private saved = load();
  private api: Api;
  private busy: Promise<void> | null = null;
  /** 最後に試したときつながったか */
  connected = false;

  constructor(
    base: string,
    /** 確定や確認待ちが変わったら呼ぶ（画面を描き直す） */
    private onChange: () => void,
  ) {
    this.api = httpApi(base, () => this.saved.token);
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
  addMatch(ticket: TicketView, kind: MatchKind, rec: BattleRecord): void {
    const record: BattleRecord = { format: rec.format, version: rec.version, input: rec.input, result: rec.result };
    this.push({ type: 'match', ticket, kind, record });
  }
  addBuy(key: string): void {
    this.push({ type: 'buy', key });
  }

  /** ログインして（まだなら）送り待ちを送り、券を補う。重ねて呼ばれたら前のが終わるのを待つ */
  flush(): Promise<void> {
    if (this.busy) return this.busy;
    this.busy = (async () => {
      try {
        if (!this.saved.token) await this.login();
        if (!this.saved.token) return;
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

  private async login(): Promise<void> {
    try {
      // 手元用のログイン（Steam の認証に置き換える、ADR-092）
      const r = await this.api.call('POST', '/login', { name: 'player' });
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
      localStorage.setItem(KEY, JSON.stringify(this.saved));
    } catch {
      // 保存できなくても遊べる
    }
  }
}
