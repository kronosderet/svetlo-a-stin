/**
 * Herní třída Léčitele (Hlubší síně Archivu): doplnit hlídače, najít prasklinu, označit poškozené
 * oktávy. Nad core/puzzles/healer.ts drží Zpět, pauzu se splněnou úlohou a ukázku kroku; texty skládá
 * words/healerWords.ts, desku kreslí ui/healer/Healer.svelte. Ve velké bráně přidá podobnou úlohu i po
 * chybně označeném krystalu.
 */
import {
  act,
  currentTask,
  edit,
  hint,
  initHealer,
  par as computePar,
  shownTask,
  solvedBoard,
  type HealerAction,
  type HealerConfig,
  type HealerHint,
  type HealerState,
  type HealerTask,
} from '../../core/puzzles/healer';
import type { HealerLevel } from '../../content/types';
import { BaseGame, type GameEvent } from './baseGame.svelte.ts';
import { healerStep } from '../words/healerWords';

/** Co deska právě ukazuje: během pauzy splněná úloha, jinak rozpracovaná. */
export interface HealerView {
  task: HealerTask;
  board: HealerState;
  done: boolean;
}

/** Reaktivní obal kolem Léčitele. */
export class HealerGame extends BaseGame<HealerLevel> {
  readonly kind = 'healer';

  state: HealerState = $state.raw() as HealerState;
  /** Desky rozpracované úlohy před tahy (pro Zpět). */
  history: HealerState[] = $state.raw([]);
  /** Splněná úloha, která během pauzy zůstává vidět. */
  held: HealerView | null = $state.raw(null);

  constructor(level: HealerLevel, emit: (e: GameEvent) => void) {
    super(level, computePar, emit);
    this.state = initHealer(level.config);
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

  get view(): HealerView {
    if (this.holding && this.held) return this.held;
    return { task: shownTask(this.level.config, this.state), board: this.state, done: this.state.complete };
  }

  /** Co zvýrazní ukázka kroku; null = nic, nebo zbývá potvrdit. */
  get hintTarget(): HealerHint | null {
    return this.playing && this.hintLevel >= 3 ? hint(this.level.config, this.state) : null;
  }

  /** Ukázka kroku s důvodem. */
  get stepHint(): string | null {
    const h = this.hintTarget;
    return h && healerStep(this.view.task, this.state, h);
  }

  /** Nápovědy úlohy, když je má: v části s více druhy úloh by nápovědy části radily k jiné úloze. */
  get taskHints(): readonly (string | undefined)[] | null {
    return this.view.task.hints ?? null;
  }

  get canUndo(): boolean {
    return this.playing && this.history.length > 0;
  }

  /** Zpět vrátí poslední změnu desky, tahy se počítají dál. */
  undo(): void {
    if (!this.canUndo) return;
    const { moves, mistakes } = this.state;
    this.state = { ...this.history[this.history.length - 1], moves, mistakes };
    this.history = this.history.slice(0, -1);
  }

  protected taskCount(cfg: HealerConfig): number {
    return cfg.tasks.length;
  }

  protected sliceTasks(cfg: HealerConfig, k: number): HealerConfig {
    return { ...cfg, tasks: cfg.tasks.slice(0, k + 1) };
  }

  protected showSolved(): void {
    const cfg = this.level.config;
    this.state = { ...this.state, ...solvedBoard(cfg.tasks[cfg.tasks.length - 1]), step: cfg.tasks.length, complete: true };
  }

  /** Dotek krystalu, u úlohy s oktávami dotek celé oktávy. */
  touch(at: number): void {
    this.#do({ do: 'touch', at });
  }

  confirm(): void {
    this.#do({ do: 'confirm' });
  }

  #do(action: HealerAction): void {
    const cfg = this.level.config;
    if (this.free) {
      const free = action.do === 'touch' ? edit(shownTask(cfg, this.state), this.state, action.at) : null;
      if (!free) return;
      this.state = free.state;
      this.emit({ kind: 'healer', event: free.event, state: this.state });
      return;
    }
    if (!this.playing) return;
    const shown = this.hintTarget;
    const before = this.state;
    const task = currentTask(cfg, before);
    const r = act(cfg, before, action);
    if (r.events.length === 0) return;
    if (r.events.some((e) => e.type === 'step')) {
      this.hintLevel = 0;
      this.history = [];
      const done = shownTask(cfg, before);
      this.held = { task: done, board: { ...before, ...solvedBoard(done) }, done: true };
      this.hold();
    } else {
      if (action.do === 'touch' && r.state.moves === before.moves) this.history = [...this.history, before];
      // Jeden krok na stisk (R2): po provedeném kroku chce další ukázka další stisk.
      if (shown && action.do === 'touch' && action.at === ('cell' in shown ? shown.cell : shown.board)) this.hintLevel = 2;
    }
    this.state = r.state;
    // Sedm krystalů by šlo proklikat: po chybném přijdou v bráně ještě jedny kruhy, nejvýš jednou (DD-09).
    if (task?.mode === 'find' && task.retry && r.events.some((e) => e.type === 'pick' && !e.correct)) this.addExtraTask();
    for (const event of r.events) this.emit({ kind: 'healer', event, state: r.state });
    if (r.state.complete) this.solve();
  }
}
