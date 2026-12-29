/**
 * Herní třída Mozaiky (patro V): kreslení do mřížky, výšky měření, police, krátký zápis, míchání barev
 * a předpovědi. Nad core/puzzles/mosaic.ts drží Zpět, pauzu se splněnou úlohou a ukázku kroku;
 * texty skládá words/mosaicWords.ts, desku kreslí ui/mosaic/Mosaic.svelte. V bráně patra přidá podobnou
 * úlohu i po chybné volbě v závěrečném rozhodnutí.
 */
import {
  act,
  currentTask,
  edit,
  hint,
  initMosaic,
  par as computePar,
  shownTask,
  solvedBoard,
  type MosaicAction,
  type MosaicConfig,
  type MosaicEvent,
  type MosaicHint,
  type MosaicState,
  type MosaicTask,
} from '../../core/puzzles/mosaic';
import { channelOf, nearestLevel } from '../../core/media';
import type { MosaicLevel } from '../../content/types';
import { BaseGame, type GameEvent } from './baseGame.svelte.ts';
import { MIX_LOOK, mixHint, mosaicStep } from '../words/mosaicWords';

/** Co deska právě ukazuje: během pauzy splněná úloha, jinak rozpracovaná. */
export interface MosaicView {
  task: MosaicTask;
  board: MosaicState;
  /** Splněná úloha: deska zůstane chvíli vidět i s tím, co se před potvrzením tajilo. */
  done: boolean;
}

/** Reaktivní obal kolem Mozaiky. */
export class MosaicGame extends BaseGame<MosaicLevel> {
  readonly kind = 'mosaic';

  state: MosaicState = $state.raw() as MosaicState;
  /** Desky rozpracované úlohy před tahy (pro Zpět). */
  history: MosaicState[] = $state.raw([]);
  /** Splněná úloha, která během pauzy zůstává vidět. */
  held: MosaicView | null = $state.raw(null);

  constructor(level: MosaicLevel, emit: (e: GameEvent) => void) {
    super(level, computePar, emit);
    this.state = initMosaic(level.config);
  }

  get moves(): number {
    return this.state.moves;
  }

  get step(): number {
    return this.state.step;
  }

  /** Hráč může na desce hrát: běží hádanka, není pauza a nějaká úloha zbývá. */
  get playing(): boolean {
    return this.phase === 'play' && !this.holding && currentTask(this.level.config, this.state) !== null;
  }

  get view(): MosaicView {
    if (this.holding && this.held) return this.held;
    return { task: shownTask(this.level.config, this.state), board: this.state, done: this.state.complete };
  }

  /** Co zvýrazní ukázka kroku; null = nic, nebo zbývá potvrdit. */
  get hintTarget(): MosaicHint | null {
    return this.playing && this.hintLevel >= 3 ? hint(this.level.config, this.state) : null;
  }

  /** Ukázka kroku s důvodem. */
  get stepHint(): string | null {
    const h = this.hintTarget;
    return h && mosaicStep(this.view.task, this.state, h);
  }

  /**
   * Nápovědy úlohy, když je má: v části s více druhy úloh by nápovědy části radily k jiné úloze. Míchání okem je
   * skládá: druhá řekne barvu slovy, a ta je podle losu. Jinak platí nápovědy komnaty.
   */
  get taskHints(): readonly (string | undefined)[] | null {
    const task = this.view.task;
    if (task.hints) return task.hints;
    return task.mode === 'mix' && !task.blind ? [MIX_LOOK, mixHint(task)] : null;
  }

  get canUndo(): boolean {
    return this.playing && this.history.length > 0;
  }

  /** Zpět vrátí poslední změnu desky, tahy se počítají dál. */
  undo(): void {
    if (!this.canUndo) return;
    const { moves, mistakes, strays } = this.state;
    this.state = { ...this.history[this.history.length - 1], moves, mistakes, strays };
    this.history = this.history.slice(0, -1);
  }

  protected taskCount(cfg: MosaicConfig): number {
    return cfg.tasks.length;
  }

  protected sliceTasks(cfg: MosaicConfig, k: number): MosaicConfig {
    return { ...cfg, tasks: cfg.tasks.slice(0, k + 1) };
  }

  protected showSolved(): void {
    const cfg = this.level.config;
    this.state = { ...this.state, ...solvedBoard(cfg.tasks[cfg.tasks.length - 1]), step: cfg.tasks.length, complete: true };
  }

  /**
   * Tah jednou rukou přes víc sloupců (HD-30): všechny výšky, které cestou nastaví, vrátí jediné Zpět.
   * null = netáhne se, false = táhne a deska před tahem ještě není v historii.
   */
  #stroke: boolean | null = null;
  startStroke(): void {
    this.#stroke = false;
  }
  endStroke(): void {
    this.#stroke = null;
  }

  /** Dotek bodu mřížky: barva se posune o jednu. */
  paint(cell: number): void {
    this.#do({ do: 'paint', cell });
  }

  /** Výška měření, nebo délka úseku krátkého zápisu. */
  set(index: number, value: number): void {
    this.#do({ do: 'set', index, value });
  }

  /** Police: volba jemnosti nebo počtu krystalů. */
  choose(param: 'size' | 'depth', index: number): void {
    this.#do({ do: 'choose', param, index });
  }

  setColor(value: number): void {
    this.#do({ do: 'color', value });
  }

  pick(option: number): void {
    this.#do({ do: 'pick', option });
  }

  /** Chůze po policích: další police. */
  go(shelf: number): void {
    this.#do({ do: 'go', shelf });
  }

  /** Strom kódů: písmeno na listu (čtení), nebo posun písmene blíž ke kořeni (sázení). */
  leaf(leaf: number): void {
    this.#do({ do: 'leaf', leaf });
  }

  confirm(): void {
    this.#do({ do: 'confirm' });
  }

  #do(action: MosaicAction): void {
    const cfg = this.level.config;
    if (this.free) {
      // Volná hra: deska se mění dál, nic se nepočítá.
      const free = edit(shownTask(cfg, this.state), this.state, action);
      if (!free) return;
      this.state = free.state;
      this.emit({ kind: 'mosaic', event: free.event, state: this.state });
      return;
    }
    if (!this.playing) return;
    const shown = this.hintTarget;
    const before = this.state;
    const task = currentTask(cfg, before);
    const r = act(cfg, before, action);
    if (r.events.length === 0) return;
    if (r.events.some((e: MosaicEvent) => e.type === 'step')) {
      this.hintLevel = 0;
      this.history = [];
      // Deska s tahem zmizí i s prstem, který na ní ještě leží: konec tahu už nepřijde.
      this.#stroke = null;
      const done = shownTask(cfg, before);
      this.held = { task: done, board: { ...before, ...solvedBoard(done) }, done: true };
      this.hold();
    } else {
      if ((r.state.moves === before.moves || action.do === 'paint') && this.#stroke !== true) this.history = [...this.history, before];
      if (this.#stroke === false) this.#stroke = true;
      // Jeden krok na stisk (R2): až zvýrazněný prvek ukazuje, co ukázka chtěla, další krok chce další stisk.
      if (shown && this.#reached(shown, r.state)) this.hintLevel = 2;
    }
    this.state = r.state;
    // Rozhodnutí brány by šlo proklikat: po chybné volbě přijde ještě jednou s jinými čísly, nejvýš jednou (DD-09).
    if (task?.mode === 'choice' && task.retry && r.events.some((e) => e.type === 'pick' && !e.correct)) this.addExtraTask();
    for (const event of r.events) this.emit({ kind: 'mosaic', event, state: r.state });
    if (r.state.complete) this.solve();
  }

  /** Ukazuje zvýrazněný prvek už to, co ukázka kroku chtěla? */
  #reached(h: MosaicHint, st: MosaicState): boolean {
    if ('cell' in h) return st.cells[h.cell] === h.color;
    if ('param' in h) return st[h.param] === h.choice;
    // Síla platí za nejbližší z pěti (HD-17): u F0 už světlo sedí, i když ukázka jmenovala FF.
    if ('channel' in h) return nearestLevel(channelOf(st.color, h.channel)) === h.value;
    if ('option' in h) return false;
    if ('shelf' in h || 'leaf' in h) return true;
    return st.values[h.index] === h.value;
  }
}
