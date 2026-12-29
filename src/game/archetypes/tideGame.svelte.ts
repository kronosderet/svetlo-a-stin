/**
 * Herní třída Přílivu (2. patro): páky posunu, ±1 a převrácení, Dělení posunem s Potvrdit, Váhy Osudu
 * s omezenými tahy a Prázdná nádoba s kotoučem tipu a přitékajícími jedničkami.
 * Nad core/puzzles/tide.ts drží světlo, historii pro Zpět, zápisníky a časování přitékání;
 * text ukázky skládá words/stepWords.ts (tideStep), desku kreslí ui/tide/Tide.svelte.
 */
import {
  applyOp,
  awaitsConfirm,
  bestOp,
  bestTip,
  confirm as confirmTide,
  currentTarget,
  halvings,
  initTide,
  par as computePar,
  pathFits,
  pour as pourTide,
  pourValue,
  pull as pullLever,
  taskLimit,
  taskStart,
  type Spill,
  type TideConfig,
  type TideEvent,
  type TideOp,
  type TideState,
} from '../../core/puzzles/tide';
import { maxValue } from '../../core/bits';
import type { TideLevel } from '../../content/types';
import { BaseGame, type GameEvent } from './baseGame.svelte.ts';
import { settings } from '../settings.svelte.ts';
import { tideStep } from '../words/stepWords';

/** Jeden pokus s kotoučem (zápisník tipu): odkud, kolik jedniček, kam nádoba došla a jestli to byl cíl. */
export interface TipTry {
  from: number;
  count: number;
  to: number;
  hit: boolean;
}

/** Přetečení je to hlavní: na nule se tok jedniček chvíli zastaví (ms). */
const WRAP_MS = 320;
/** Po poslední jedničce chvíle klidu, než přijde výsledek (ms). */
const END_MS = 250;
/** Netrefa: kam nádoba došla, zůstane na krystalech, než se vrátí na start (ms). */
const MISS_MS = 1200;

/** Reaktivní obal kolem Přílivu: páky posunu, ±1 a převrať, v Dělení posunem i Potvrdit, v Prázdné nádobě kotouč s tipem. */
export class TideGame extends BaseGame<TideLevel> {
  readonly kind = 'tide';

  state: TideState = $state(null as unknown as TideState);
  /** Stavy před tahy pákou v rozpracované zkoušce (pro Zpět). */
  history: TideState[] = $state([]);
  /** Poslední tah pro animaci (n roste s každým tahem). */
  lastPull: { op: TideOp; spill: Spill; n: number } | null = $state(null);
  /** Páky použité v každé splněné zkoušce (zápisník). */
  trails: TideOp[][] = $state([]);
  /** Dosažený cíl, který během pauzy zůstává na krystalech. */
  held: { value: number; target: number; show?: string; start: number; trail: TideOp[] } | null = $state(null);
  /** Tip (II-13): počet na kotouči „Kolik jedniček?“. Začíná na nejmenším, ať nic neprozradí. */
  tip = $state(1);
  /** Jedničky, které právě přitékají: odkud, kolik, kolik už přiteklo a jestli ta poslední nádobu přelila. */
  pouring: { from: number; count: number; done: number; spill: boolean } | null = $state(null);
  /** Pokusy s kotoučem (zápisník tipu), i netrefy. */
  tries: TipTry[] = $state([]);
  #pourTimer: ReturnType<typeof setTimeout> | undefined;
  /** Číslice napsané na klávesnici od posledního otočení kotouče (dvojciferný počet). */
  #typed = '';

  constructor(level: TideLevel, emit: (e: GameEvent) => void) {
    super(level, computePar, emit);
    this.state = initTide(level.config);
    this.tip = level.config.tip?.min ?? 1;
  }

  get moves(): number {
    return this.state.moves;
  }

  get step(): number {
    return this.state.step;
  }

  /** Hráč může tahat pákami: běží hádanka, není pauza ani přitékání a zkouška zbývá. */
  get playing(): boolean {
    return this.phase === 'play' && !this.holding && !this.state.complete;
  }

  /** Co ukazují krystaly: při Přidej průběh přitékání, během pauzy dosažený cíl. */
  get value(): number {
    if (this.pouring) return pourValue(this.level.config, this.pouring.from, this.pouring.done).value;
    return this.holding && this.held ? this.held.value : this.state.value;
  }

  /** Požadovaná váha na kole či misce; null = všechno splněno. */
  get demand(): number | null {
    return this.holding && this.held ? this.held.target : this.target;
  }

  /** Co ukazuje kolo: vlastní nápis úlohy (÷ 8, −3), jinak cílová váha; null = hotovo. */
  get demandShown(): number | string | null {
    if (this.holding && this.held) return this.held.show ?? this.held.target;
    const t = this.state.complete ? null : this.level.config.tasks[this.state.step];
    return t ? (t.show ?? t.target) : null;
  }

  /**
   * Miska zbytku: světla, která v aktuální zkoušce spadla přes pravý okraj (při samých posunech vpravo).
   * Nejvýš tolik krystalů, kolik má řada: s Potvrdit (II-11) jde páku tahat i po nule.
   */
  get remainder(): { bits: number; value: number } {
    const start = this.holding && this.held ? this.held.start : taskStart(this.level.config, this.state.step);
    const bits = Math.min(halvings(this.holding && this.held ? this.held.trail : this.state.trail), this.level.config.bits);
    return { bits, value: start & ((1 << bits) - 1) };
  }

  /** Cílová váha rozpracované zkoušky (bez pauzy); null = hotovo. */
  get target(): number | null {
    return currentTarget(this.level.config, this.state);
  }

  /** Kolik tahů ještě Osud dovolí (jen Váhy Osudu). */
  get movesLeft(): number | null {
    const limit = taskLimit(this.level.config, this.state);
    return limit === null ? null : limit - this.state.taskMoves;
  }

  /** Kolik tahů Osud na zkoušku dává (null mimo Váhy Osudu). */
  get limit(): number | null {
    return taskLimit(this.level.config, this.state);
  }

  /**
   * Páka zvýrazněná nápovědou 3. stupně. Ve Vahách Osudu žádná, když se nejkratší cesta do zbylých
   * tahů nevejde: misky se stejně vrátí a ukázka kroku řekne cestu od začátku zkoušky.
   */
  get hintOp(): TideOp | null {
    if (!this.playing || this.hintLevel < 3 || !pathFits(this.level.config, this.state)) return null;
    return bestOp(this.level.config, this.state);
  }

  /** Počet, který ukázka kroku chce na kotouči (jen tip, II-13). */
  get hintTip(): number | null {
    return this.playing && this.hintLevel >= 3 ? bestTip(this.level.config, this.state) : null;
  }

  /**
   * Ukázka kroku s důvodem: nejkratší cesta k cíli a její první páka, na cíli s Potvrdit „Stačí potvrdit.“,
   * s tipem kolik jedniček nastavit a proč.
   */
  get stepHint(): string | null {
    return this.playing && this.hintLevel >= 3 ? tideStep(this.level.config, this.state) : null;
  }

  /** Potvrdit (II-11): světlo váží, kolik zkouška žádá, a chybí jen potvrzení. */
  get awaiting(): boolean {
    return this.playing && awaitsConfirm(this.level.config, this.state);
  }

  /** Ukázka kroku ukazuje na Potvrdit (páku nezvýrazní). */
  get hintConfirm(): boolean {
    return this.hintLevel >= 3 && this.awaiting;
  }

  /** Ve Vahách Osudu se tahy nevracejí. */
  get canUndo(): boolean {
    return this.playing && !this.level.config.strict && this.history.length > 0;
  }

  /** Tah pákou: světlo se pohne, na cíli se zkouška splní (s Potvrdit až potvrzením). */
  pull(op: TideOp): void {
    // S tipem páky na desce nejsou (ani klávesa +).
    if (this.level.config.tip) return;
    if (this.free) {
      // Volná hra: páky dál posouvají světlo, nic se nepočítá.
      if (!this.level.config.ops.includes(op)) return;
      const from = this.state.value;
      const { value, spill } = applyOp(op, from, this.level.config.bits);
      this.state = { ...this.state, value };
      this.lastPull = { op, spill, n: (this.lastPull?.n ?? 0) + 1 };
      this.emit({ kind: 'tide', event: { type: 'pull', op, from, to: value, spill }, state: this.state });
      return;
    }
    if (!this.playing) return;
    const shown = this.hintOp;
    const before = $state.snapshot(this.state) as TideState;
    const { state, events } = pullLever(this.level.config, before, op);
    if (events.length === 0) return;
    const fresh = events.some((e) => e.type === 'step' || e.type === 'reset');
    this.history = fresh ? [] : [...this.history, before];
    // Jeden krok na stisk (R2): po zvýrazněné páce ukáže další páku až další stisk (splněná zkouška nuluje níž).
    if (shown === op) this.hintLevel = 2;
    const pulled = events[0].type === 'pull' ? events[0] : null;
    if (pulled) this.lastPull = { op, spill: pulled.spill, n: (this.lastPull?.n ?? 0) + 1 };
    this.#apply(state, events);
  }

  /**
   * Potvrdit (jen s confirm, II-11): na shodě uzavře zkoušku, jinak hláška, kolik posunů dělitel
   * chce. Chybné potvrzení světlo nehne, Zpět dál vrací poslední tah pákou.
   */
  confirm(): void {
    if (!this.playing) return;
    const { state, events } = confirmTide(this.level.config, $state.snapshot(this.state) as TideState);
    if (events.length === 0) return;
    if (events.some((e) => e.type === 'step')) this.history = [];
    this.#apply(state, events);
  }

  /** Kotouč tipu jde nastavit při hře i ve volné hře (ne během přitékání). */
  #tipOpen(): boolean {
    return !!this.level.config.tip && (this.playing || this.free);
  }

  /** Nastaví počet na kotouči (oříznutý do rozsahu kotouče). */
  setTip(n: number): void {
    const t = this.level.config.tip;
    if (!t || !this.#tipOpen()) return;
    this.#typed = '';
    this.tip = Math.max(t.min, Math.min(t.max, Math.trunc(n)));
  }

  /** Kotouč tipu o jedna víc nebo méně; za krajem rozsahu pokračuje z druhého konce jako válec. */
  nudgeTip(delta: number): void {
    const t = this.level.config.tip;
    if (!t || !this.#tipOpen()) return;
    this.#typed = '';
    const size = t.max - t.min + 1;
    this.tip = t.min + ((((this.tip - t.min + delta) % size) + size) % size);
  }

  /**
   * Číslice z klávesnice: s předchozí napsanou tvoří dvojciferný počet, když se vejde do kotouče,
   * jinak začne nový („2“, „0“ = 20; „2“, „5“ = 5). Samotná nula počet nezmění.
   */
  typeTip(digit: number): void {
    const t = this.level.config.tip;
    if (!t || !this.#tipOpen()) return;
    for (const s of [(this.#typed + digit).slice(-2), String(digit)]) {
      const n = Number(s);
      this.#typed = s;
      if (n >= t.min && n <= t.max) {
        this.tip = n;
        return;
      }
    }
  }

  /** Smaže poslední číslici počtu (Backspace); bez číslic vrátí kotouč na nejmenší počet. */
  eraseTip(): void {
    const t = this.level.config.tip;
    if (!t || !this.#tipOpen()) return;
    const s = (this.#typed || String(this.tip)).slice(0, -1);
    const n = Number(s);
    this.#typed = s;
    this.tip = s && n >= t.min && n <= t.max ? n : t.min;
  }

  /**
   * Přidej (jen s tip, II-13): jedničky z kotouče přitečou jedna po druhé jedním tahem. Pak se
   * zkouška splní, nebo Echo porovná tip se skutečností a nádoba se vrátí na start.
   */
  pour(): void {
    const cfg = this.level.config;
    if (!cfg.tip || this.pouring) return;
    const count = this.tip;
    this.#typed = '';
    if (this.free) {
      // Volná hra: jedničky přitečou a nádoba zůstane, kde skončila. Nic se nepočítá.
      const from = this.state.value;
      const { value, wraps } = pourValue(cfg, from, count);
      this.emit({ kind: 'tide', event: { type: 'pour', count, from, to: value, wraps }, state: this.state });
      this.#flow(from, count, () => {
        this.#endPour();
        this.state = { ...this.state, value };
      });
      return;
    }
    if (!this.playing) return;
    const shown = this.hintTip;
    const before = $state.snapshot(this.state) as TideState;
    const { state, events } = pourTide(cfg, before, count);
    if (events.length === 0) return;
    this.history = [];
    // Jeden krok na stisk (R2): ukázaný počet je hotový krok, další ukáže až další stisk.
    if (shown === count) this.hintLevel = 2;
    const [first, ...rest] = events;
    this.emit({ kind: 'tide', event: first, state: before });
    this.#flow(before.value, count, () => this.#settle(state, rest));
  }

  /** Jedničky přitékají po jedné (s omezeným pohybem naráz); po poslední a chvíli klidu zavolá done. */
  #flow(from: number, count: number, done: () => void): void {
    const cfg = this.level.config;
    const quick = settings.reducedMotion;
    // Celé přitékání trvá zhruba 1,5 s bez ohledu na počet, jedna jednička ne déle než 150 ms.
    const gap = quick ? 0 : Math.max(60, Math.min(150, 1500 / count));
    this.holding = true;
    this.pouring = { from, count, done: 0, spill: false };
    const drip = () => {
      const p = this.pouring;
      if (!p) return;
      const n = quick ? count : p.done + 1;
      const { value, wraps } = pourValue(cfg, from, n);
      // Jednička přelila nádobu, když přitekla na samá světla (s omezeným pohybem: kdykoli cestou).
      const spill = quick ? wraps > 0 : pourValue(cfg, from, n - 1).value === maxValue(cfg.bits);
      this.pouring = { from, count, done: n, spill };
      this.emit({ kind: 'tide', event: { type: 'drip', value, spill }, state: this.state });
      if (n < count) this.#pourTimer = setTimeout(drip, gap + (spill ? WRAP_MS : 0));
      else this.#pourTimer = setTimeout(done, quick ? 0 : END_MS + (spill ? WRAP_MS : 0));
    };
    this.#pourTimer = setTimeout(drip, gap);
  }

  /**
   * Konec přitékání. Splněná zkouška jde jako po páce (pauza s cílem na krystalech). Netrefa: Echo
   * hned porovná tip se skutečností, nádoba chvíli ukazuje, kam došla, a pak se vrátí na start (reset).
   */
  #settle(state: TideState, events: TideEvent[]): void {
    const p = this.pouring;
    const at = events.findIndex((e) => e.type === 'reset');
    if (p) this.tries = [...this.tries, { from: p.from, count: p.count, to: pourValue(this.level.config, p.from, p.count).value, hit: at < 0 }];
    if (at < 0) {
      this.#endPour();
      this.#apply(state, events);
      return;
    }
    this.state = state;
    for (const event of events.slice(0, at)) this.emit({ kind: 'tide', event, state });
    this.#pourTimer = setTimeout(
      () => {
        this.#endPour();
        for (const event of events.slice(at)) this.emit({ kind: 'tide', event, state });
      },
      settings.reducedMotion ? 350 : MISS_MS,
    );
  }

  /** Konec přitékání: zruší časovač a pustí desku zpátky do hry. */
  #endPour(): void {
    clearTimeout(this.#pourTimer);
    this.pouring = null;
    this.holding = false;
  }

  /** Přerušené přitékání (deska zmizela): jedničky už nedotečou a žádná další událost nepřijde. */
  stopPour(): void {
    if (this.pouring) this.#endPour();
  }

  /** Odchod z komnaty uprostřed přitékání: další jednička už nepřiteče a netrefa se neohlásí. */
  dispose(): void {
    this.stopPour();
    super.dispose();
  }

  /** Přeskočená část („Desku znám“) během přitékání: jedničky už nedotečou. */
  skip(): void {
    this.stopPour();
    super.skip();
  }

  /** Splněná zkouška zůstane chvíli na krystalech (zápisník, miska), pak události pro obrazovku. */
  #apply(state: TideState, events: TideEvent[]): void {
    for (const e of events) {
      if (e.type !== 'step') continue;
      this.hintLevel = 0;
      this.trails = [...this.trails, e.trail];
      this.held = {
        value: e.target,
        target: e.target,
        show: this.level.config.tasks[e.index].show,
        start: taskStart(this.level.config, e.index),
        trail: e.trail,
      };
      this.hold();
    }
    this.state = state;
    for (const event of events) this.emit({ kind: 'tide', event, state });
    if (state.complete) this.solve();
  }

  protected taskCount(cfg: TideConfig): number {
    return cfg.tasks.length;
  }

  protected sliceTasks(cfg: TideConfig, k: number): TideConfig {
    return { ...cfg, tasks: cfg.tasks.slice(0, k + 1) };
  }

  /** Vyřešená zkouška: světlo váží přesně tolik, kolik žádala. */
  protected showSolved(): void {
    const cfg = this.level.config;
    const task = cfg.tasks[cfg.tasks.length - 1];
    this.state = { ...this.state, step: cfg.tasks.length, complete: true, value: task.target, trail: [], taskMoves: 0 };
  }

  undo(): void {
    if (!this.canUndo) return;
    // Ukázka kroku bez páky poslala ke Zpět (k cíli cesta nevedla): jeden krok na stisk i tady (R2).
    if (this.hintLevel >= 3 && !this.hintOp) this.hintLevel = 2;
    // Světlo se vrátí, ale tah pákou se do počtu tahů počítá dál.
    this.state = { ...this.history[this.history.length - 1], moves: this.state.moves };
    this.history = this.history.slice(0, -1);
  }
}
