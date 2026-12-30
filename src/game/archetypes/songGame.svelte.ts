/**
 * Herní třída Zpěvu (Finále): údery řádků, čtení a zápis rozkazů, skládání a oprava písně, smyčka. Nad
 * core/puzzles/song.ts drží Zpět, přehrávání písně úder po úderu, pauzu se splněnou úlohou a ukázku kroku;
 * texty skládá words/songWords.ts, desku kreslí ui/song/Song.svelte.
 */
import {
  act,
  beatAt,
  canSing,
  currentTask,
  edit,
  hint,
  hintAction,
  initSong,
  par as computePar,
  run,
  shownTask,
  solvedBoard,
  songLength,
  songOn,
  type SongAction,
  type SongConfig,
  type SongEvent,
  type SongHint,
  type SongState,
  type SongTask,
} from '../../core/puzzles/song';
import type { SongLevel } from '../../content/types';
import { BaseGame, type GameEvent } from './baseGame.svelte.ts';
import { songStep } from '../words/songWords';

/** Co deska právě ukazuje: během pauzy splněná úloha, jinak rozpracovaná. */
export interface SongView {
  task: SongTask;
  board: SongState;
  /** Splněná úloha: deska zůstane chvíli vidět i s odpovědí. */
  done: boolean;
}

/** Přehrávání písně: kolik úderů už zaznělo. */
interface Playback {
  shown: number;
  total: number;
}

/** Reaktivní obal kolem Zpěvu. */
export class SongGame extends BaseGame<SongLevel> {
  readonly kind = 'song';

  state: SongState = $state.raw() as SongState;
  /** Desky rozpracované úlohy před tahy (pro Zpět). */
  history: SongState[] = $state.raw([]);
  /** Splněná úloha, která během pauzy zůstává vidět. */
  held: SongView | null = $state.raw(null);
  /** Píseň právě zní (deska mezitím nepřijímá tahy). */
  playback: Playback | null = $state.raw(null);
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(level: SongLevel, emit: (e: GameEvent) => void) {
    super(level, computePar, emit);
    this.state = initSong(level.config);
  }

  get moves(): number {
    return this.state.moves;
  }

  get step(): number {
    return this.state.step;
  }

  /** Hráč může na desce hrát: běží hádanka, píseň nezní, není pauza a nějaká úloha zbývá. */
  get playing(): boolean {
    return this.phase === 'play' && !this.holding && currentTask(this.level.config, this.state) !== null;
  }

  get view(): SongView {
    if (this.holding && this.held) return this.held;
    return { task: shownTask(this.level.config, this.state), board: this.state, done: this.state.complete };
  }

  /** Kolik úderů písně deska ukazuje. */
  get beats(): number {
    return this.playback?.shown ?? this.view.board.shown;
  }

  /** Úloha se dá vyhodnotit (Udeř, Porovnej, Zpívej). */
  get ready(): boolean {
    return (this.playing || this.free) && canSing(this.view.task, this.state);
  }

  /** Vlastní nápovědy úlohy, má-li je (čtení a zápis rozkazu v jedné komnatě). */
  get taskHints(): [string, string] | undefined {
    return shownTask(this.level.config, this.state).hints;
  }

  /** Co zvýrazní ukázka kroku; null = nic, nebo zbývá zazpívat. */
  get hintTarget(): SongHint | null {
    return this.playing && this.hintLevel >= 3 ? hint(this.level.config, this.state) : null;
  }

  /** Ukázka kroku s důvodem. */
  get stepHint(): string | null {
    const h = this.hintTarget;
    return h && songStep(this.view.task, this.state, h);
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

  protected taskCount(cfg: SongConfig): number {
    return cfg.tasks.length;
  }

  protected sliceTasks(cfg: SongConfig, k: number): SongConfig {
    return { ...cfg, tasks: cfg.tasks.slice(0, k + 1) };
  }

  protected showSolved(): void {
    const cfg = this.level.config;
    const task = cfg.tasks[cfg.tasks.length - 1];
    this.state = { ...initSong({ tasks: [task] }), ...solvedBoard(task), moves: this.state.moves, mistakes: this.state.mistakes, step: cfg.tasks.length, complete: true };
  }

  /** Úder řádku (F-0). */
  beat(line: number): void {
    this.do({ do: 'beat', line });
  }

  /** Jeden úder písně, jen k poslechu (oprava písně, volná hra). */
  next(): void {
    this.do({ do: 'next' });
  }

  setTip(value: number): void {
    this.do({ do: 'tip', value });
  }

  /** Kotouč tipu o jedna víc nebo méně, za krajem dokola. */
  nudgeTip(delta: number): void {
    this.setTip((this.state.tip + delta + 16) % 16);
  }

  /** Číslice z klávesnice: s předchozí tvoří číslo do patnácti, jinak začne nové. */
  typeTip(digit: number): void {
    const two = this.state.tip * 10 + digit;
    this.setTip(two <= 15 ? two : digit);
  }

  toggle(bit: number): void {
    this.do({ do: 'toggle', bit });
  }

  /** Vybere řádek, jehož oktávu chce hráč měnit. */
  select(line: number): void {
    this.do({ do: 'line', line });
  }

  placeCard(card: number): void {
    this.do({ do: 'card', card });
  }

  takeBack(slot: number): void {
    this.do({ do: 'back', slot });
  }

  addLine(): void {
    this.do({ do: 'add' });
  }

  dropLine(): void {
    this.do({ do: 'drop' });
  }

  pick(option: number): void {
    this.do({ do: 'pick', option });
  }

  /** Delší vlastní píseň Srdce přijalo a hráč se rozhoduje, jestli zkusí kratší. */
  get offered(): boolean {
    return this.playing && this.state.offer === 'open';
  }

  /** Zkusit kratší: píseň zůstane na desce a hráč ji mění dál. */
  shorter(): void {
    this.do({ do: 'shorter' });
  }

  /** Nechat takhle: delší píseň platí. */
  keep(): void {
    this.do({ do: 'keep' });
  }

  /**
   * Zpívej: píseň zazní úder po úderu a teprve potom se vyhodnotí, takže výsledek nepředběhne tóny. Úloha
   * s jediným rozkazem (Udeř, Porovnej) se vyhodnotí hned. Se zklidněným pohybem zní stejně rychle: poslech
   * není animace, vypne se jen stah Srdce (CSS).
   */
  sing(): void {
    if (!this.ready || this.playback) return;
    const task = this.view.task;
    const lines = songOn(task, this.state);
    if (!lines) return this.do({ do: 'sing' });
    const r = run(lines);
    const total = songLength(r);
    const gap = Math.max(200, Math.min(430, 3000 / Math.max(1, total)));
    this.holding = true;
    // Držená deska z minulé úlohy by zakryla tu, která právě zní.
    this.held = null;
    this.playback = { shown: 0, total };
    const tick = () => {
      const shown = this.playback?.shown ?? total;
      const beat = shown < total ? beatAt(r, shown) : undefined;
      if (!beat) return this.#sung();
      this.playback = { shown: shown + 1, total };
      const event: SongEvent = { type: 'beat', from: beatAt(r, shown - 1)?.heart ?? 0, ...beat, part: true };
      this.emit({ kind: 'song', event, state: this.state });
      this.#timer = setTimeout(tick, gap);
    };
    this.#timer = setTimeout(tick, gap / 2);
  }

  /** Píseň dozněla: vyhodnotí se, ve volné hře jen zůstane na desce. */
  #sung(): void {
    const total = this.playback?.total ?? 0;
    this.stop();
    if (this.free) {
      this.state = { ...this.state, shown: total };
      this.emit({ kind: 'song', event: { type: 'heard' }, state: this.state });
    } else this.do({ do: 'sing' });
  }

  /** Přerušené přehrávání (deska zmizela): další úder už nezazní. */
  stop(): void {
    clearTimeout(this.#timer);
    if (!this.playback) return;
    this.playback = null;
    this.holding = false;
  }

  /** Odchod z komnaty: kromě pauzy po splněné úloze zruší i znějící píseň. */
  dispose(): void {
    super.dispose();
    this.stop();
  }

  /** Provede tah, který ukazuje ukázka kroku (používají ho testy). */
  follow(h: SongHint): void {
    const a = hintAction(h);
    if (a.do === 'sing') this.sing();
    else this.do(a);
  }

  do(action: SongAction): void {
    const cfg = this.level.config;
    if (this.playback) return;
    if (this.free) {
      // Volná hra: deska se mění dál, nic se nepočítá.
      const free = edit(shownTask(cfg, this.state), this.state, action, true);
      if (!free) return;
      this.state = free.state;
      this.emit({ kind: 'song', event: free.event, state: this.state });
      return;
    }
    if (!this.playing) return;
    const shown = this.hintTarget;
    const before = this.state;
    const r = act(cfg, before, action);
    if (r.events.length === 0) return;
    if (r.events.some((e) => e.type === 'step')) {
      this.hintLevel = 0;
      this.history = [];
      const task = shownTask(cfg, before);
      this.held = { task, board: { ...before, ...solvedBoard(task), ...kept(task, before) }, done: true };
      this.hold();
    } else {
      // Poslech, vyhodnocení a rozhodnutí o délce se nevrací, vrátit jde každá změna desky.
      if (!KEPT.includes(action.do)) this.history = [...this.history, before];
      // Jeden krok na stisk (R2): až zvýrazněný prvek ukazuje, co ukázka chtěla, další krok chce další stisk.
      if (shown && same(hintAction(shown), action)) this.hintLevel = 2;
      // Nalezený rozkaz je splněný díl úlohy: na další se nápověda ptá od začátku.
      if (r.events.some((e) => e.type === 'found')) {
        this.hintLevel = 0;
        this.history = [];
      }
    }
    this.state = r.state;
    for (const event of r.events) this.emit({ kind: 'song', event, state: r.state });
    if (r.state.complete) this.solve();
  }
}

/** Tahy, které desku nemění: Zpět je přeskočí. */
const KEPT: readonly SongAction['do'][] = ['sing', 'next', 'pick', 'shorter', 'keep'];

/** Je to tah, který ukázka kroku chtěla? */
const same = (a: SongAction, b: SongAction): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Co hráč napsal, zůstane po splnění na desce, i když úloha má víc řešení. */
const kept = (task: SongTask, st: SongState): Partial<SongState> =>
  task.mode === 'write' || task.mode === 'fix' || task.mode === 'return' || task.mode === 'own' ? { lines: st.lines, at: st.at, ...(task.mode === 'write' ? {} : { shown: songLength(run(st.lines)) }) } : {};
