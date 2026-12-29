/**
 * Herní třída Brány: zkoumání run přepínáním vstupů a vkládání run do kamenů (s točitými kameny).
 * Nad core/puzzles/gate.ts drží stav obvodu, pauzu se splněným obvodem a volnou hru po vyřešení;
 * text ukázky kroku skládá words/stepWords.ts (wireStep), desku kreslí ui/gate/Gate.svelte.
 */
import type { Rune } from '../../core/logic';
import {
  currentTask,
  hint,
  hintDone,
  initGate,
  nearestSolution,
  nextRune,
  nextSource,
  par as computePar,
  prevRune,
  setRune,
  setWire,
  shownTask,
  slotNodes,
  sockets,
  solutions,
  type GateConfig,
  test as runTest,
  toggleInput as flipInput,
  type GateEvent,
  type GateState,
  type GateTask,
} from '../../core/puzzles/gate';
import type { GateLevel } from '../../content/types';
import { RUNE_NAME, RUNE_RULE } from '../../content/runes';
import { BaseGame, type GameEvent } from './baseGame.svelte.ts';
import { wireStep } from '../words/stepWords';
import { tr } from '../../i18n';

/**
 * Co deska Brány právě ukazuje (pole mají význam jako v GateState). Během pauzy po splněné úloze
 * je to zamrzlý rozsvícený obvod, i když jádro už přešlo na další úlohu.
 */
export interface GateView {
  task: GateTask;
  /** Vstupy jako řádek tabulky (A je nejvyšší bit). */
  inputs: number;
  /** Runy v prázdných kamenech. */
  runes: Record<string, Rune>;
  /** Točité kameny: klíč „runa:vstup“ → zdroj světla. */
  wires: Record<string, string>;
  /** Zkoumání: řádky, které hráč už vyzkoušel. */
  tried: number[];
  /** Řádky, ve kterých lampa při poslední Zkoušce nesvítila správně. */
  failed: number[] | null;
  /** Deska brány je pod závojem (úloha s veilTarget před první Zkouškou). */
  veiled: boolean;
}

/** Reaktivní obal kolem Brány: zkoumání run a vkládání run do kamenů. */
export class GateGame extends BaseGame<GateLevel> {
  readonly kind = 'gate';

  state: GateState = $state(initGate());
  /**
   * Otevřený obvod, který během pauzy po splněné úloze zůstává vidět. Raw: úloha v něm je tatáž jako v zadání,
   * jinak by ji deska brala za novou a hotový obvod by se na začátku pauzy postavil znovu.
   */
  held: GateView | null = $state.raw(null);

  constructor(level: GateLevel, emit: (e: GameEvent) => void) {
    super(level, computePar, emit);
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

  /** Co je právě na desce: během pauzy splněný obvod, jinak rozpracovaná úloha. */
  get view(): GateView {
    if (this.holding && this.held) return this.held;
    const { inputs, runes, wires, tried, failed, tested, complete } = this.state;
    const task = shownTask(this.level.config, this.state);
    return { task, inputs, runes, wires, tried, failed, veiled: !!task.veilTarget && !tested && !complete };
  }

  /** Nápovědy aktuální úlohy, když má vlastní (zkoumání nebo větvení mezi řetězy); jinak null. Třetí jen u zkoumání. */
  get taskHints(): readonly (string | undefined)[] | null {
    return currentTask(this.level.config, this.state)?.hints ?? null;
  }

  /** Nápověda 3. stupně: vstup k přepnutí, nebo kámen a runa, která do něj patří. */
  get hintTarget(): ReturnType<typeof hint> {
    return this.playing && this.hintLevel >= 3 ? hint(this.level.config, this.state) : null;
  }

  /**
   * Ukázka kroku slovy: jaká runa patří do zvýrazněného kamene a proč, kam natočit točitý kámen
   * a proč (podle role runy v řešení, ke kterému ukázka míří), nebo že zbývá Zkouška.
   */
  get stepHint(): string | null {
    if (!this.playing || this.hintLevel < 3) return null;
    const task = currentTask(this.level.config, this.state);
    if (task?.mode !== 'slots') return null;
    const h = hint(this.level.config, this.state);
    if (!h) return tr('Obvod je hotový. Spusť Zkoušku.');
    if ('node' in h) return tr`Do zvýrazněného kamene patří ${RUNE_NAME[h.rune]}: ${RUNE_RULE[h.rune]}.`;
    if ('socket' in h) {
      const sol = nearestSolution(task, this.state);
      return sol ? wireStep(task.circuit, sol.wires, h.socket) : null;
    }
    return null;
  }

  /** Obvod je hotový a ukázka kroku ukazuje na Zkoušku. */
  get hintTest(): boolean {
    return this.hintLevel >= 3 && this.playing && currentTask(this.level.config, this.state)?.mode === 'slots' && !this.hintTarget;
  }

  get canUndo(): boolean {
    return false;
  }

  protected taskCount(cfg: GateConfig): number {
    return cfg.tasks.length;
  }

  protected sliceTasks(cfg: GateConfig, k: number): GateConfig {
    return { ...cfg, tasks: cfg.tasks.slice(0, k + 1) };
  }

  /** Vyřešený obvod: kameny osazené podle řešení, u zkoumání všechny kombinace vyzkoušené. */
  protected showSolved(): void {
    const cfg = this.level.config;
    const task = cfg.tasks[cfg.tasks.length - 1];
    const sol = task.mode === 'slots' ? solutions(task)[0] : undefined;
    const rows = Array.from({ length: 2 ** task.circuit.inputs.length }, (_, r) => r);
    this.state = {
      ...this.state,
      step: cfg.tasks.length,
      complete: true,
      inputs: 0,
      runes: sol?.runes ?? {},
      wires: sol?.wires ?? {},
      tried: task.mode === 'explore' ? rows : [0],
      failed: null,
    };
  }

  undo(): void {
    /* Brána nemá co vracet: runy jde kdykoli vyměnit a vstupy přepnout zpátky. */
  }

  /** Volná hra: stav, jako by poslední úloha běžela (najde kameny a vstupy obvodu na desce). */
  get #live(): GateState {
    return { ...this.state, step: this.level.config.tasks.length - 1, complete: false };
  }

  /** Přepne vstup obvodu (index zleva, A = 0); při zkoumání tím hráč zkouší další řádek. */
  toggleInput(index: number): void {
    if (this.free) {
      // Volná hra: vstupy se přepínají a lampa ukazuje, co k ní doteče. Nic se nepočítá.
      const n = this.view.task.circuit.inputs.length;
      if (index < 0 || index >= n) return;
      const inputs = this.state.inputs ^ (1 << (n - 1 - index));
      this.state = { ...this.state, inputs };
      this.emit({ kind: 'gate', event: { type: 'input', index, on: ((inputs >> (n - 1 - index)) & 1) === 1 }, state: this.state });
      return;
    }
    if (!this.playing) return;
    this.#apply(flipInput(this.level.config, $state.snapshot(this.state) as GateState, index));
  }

  /** Dotek na kámen: další runa z nabídky; back (šipka vlevo, Shift) předchozí. */
  cycleRune(node: string, back = false): void {
    const step = back ? prevRune : nextRune;
    const rune = step(this.level.config, this.free ? this.#live : this.state, node);
    if (rune) this.placeRune(node, rune);
  }

  /** Runa vybraná z nabídky pod deskou (kámen s mnoha runami) nebo dotekem na kámen. */
  placeRune(node: string, rune: Rune): void {
    if (this.free) {
      const slot = slotNodes(this.view.task.circuit).find((s) => s.id === node);
      if (!slot?.choices?.includes(rune) || this.state.runes[node] === rune) return;
      this.state = { ...this.state, runes: { ...this.state.runes, [node]: rune } };
      this.emit({ kind: 'gate', event: { type: 'rune', node, rune }, state: this.state });
      return;
    }
    if (!this.playing) return;
    this.#apply(setRune(this.level.config, $state.snapshot(this.state) as GateState, node, rune));
  }

  /** Dotek na točitý kámen: pootočí ho k dalšímu zdroji světla. */
  cycleWire(key: string): void {
    const source = nextSource(this.level.config, this.free ? this.#live : this.state, key);
    if (source) this.chooseWire(key, source);
  }

  /** Zdroj vybraný v nabídce pod deskou (malý displej), nebo další v pořadí po dotyku na kámen. */
  chooseWire(key: string, source: string): void {
    if (this.free) {
      const seat = sockets(this.view.task.circuit).find((s) => s.key === key);
      if (!seat?.choices.includes(source) || this.state.wires[key] === source) return;
      this.state = { ...this.state, wires: { ...this.state.wires, [key]: source } };
      this.emit({ kind: 'gate', event: { type: 'wire', key, source }, state: this.state });
      return;
    }
    if (!this.playing) return;
    this.#apply(setWire(this.level.config, $state.snapshot(this.state) as GateState, key, source));
  }

  /** Zkouška: obvod projde všechny řádky tabulky a lampa se porovná se zadáním. */
  test(): void {
    if (!this.playing) return;
    this.#apply(runTest(this.level.config, $state.snapshot(this.state) as GateState));
  }

  /** Výsledek tahu z jádra: upraví nápovědu, splněnou úlohu podrží na desce a pošle události. */
  #apply(r: { state: GateState; events: GateEvent[] }): void {
    if (r.events.length === 0) return;
    // Ukázka kroku dá jeden krok na jeden stisk (R2): po provedeném kroku se stupeň vrátí na 2.
    if (hintDone(this.hintTarget, r.state, r.events)) this.hintLevel = 2;
    if (r.events.some((e) => e.type === 'step')) {
      this.hintLevel = 0;
      // Splněný obvod chvíli zůstane rozsvícený, než přijde další (jádro už vstupy i runy vynulovalo).
      const before = this.state;
      const tried = r.events.find((e): e is Extract<GateEvent, { type: 'tried' }> => e.type === 'tried');
      this.held = {
        task: shownTask(this.level.config, before),
        inputs: tried ? tried.row : before.inputs,
        runes: before.runes,
        wires: before.wires,
        tried: tried ? [...before.tried, tried.row] : before.tried,
        failed: null,
        // Splněná úloha prošla Zkouškou: deska je odhalená.
        veiled: false,
      };
      this.hold();
    }
    this.state = r.state;
    for (const event of r.events) this.emit({ kind: 'gate', event, state: r.state });
    if (r.state.complete) this.solve();
  }
}
