/**
 * Hráč pro testy: odehraje kteroukoli část komnaty jen podle ukázky kroku, na začátku každé úlohy udělá
 * jednu chybu a zapíše všechno, co Echo řekne a co slyší čtečka. Hraje skutečnou hru (src/game/archetypes/)
 * přes obsluhu komnaty (src/ui/screens/level/) s náhradním rozhraním bez efektů.
 * Používá ho společný test textů (texts.test.ts) a test anglické verze (english.test.ts). Druhý hráč (wander)
 * hraje nejdřív náhodně a pak část dohraje podle ukázky kroku: test randomPlay.test.ts.
 */
import { vi } from 'vitest';
import { toBinaryString } from '../core/bits';
import { bestTip } from '../core/puzzles/tide';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import type { GameEvent } from '../game/archetypes/baseGame.svelte.ts';
import { CascadeGame } from '../game/archetypes/cascadeGame.svelte.ts';
import { Echo } from '../game/echo.svelte.ts';
import { GateGame } from '../game/archetypes/gateGame.svelte.ts';
import { InscriptionGame } from '../game/archetypes/inscriptionGame.svelte.ts';
import { HealerGame } from '../game/archetypes/healerGame.svelte.ts';
import { MosaicGame } from '../game/archetypes/mosaicGame.svelte.ts';
import { hintAction, shelfAt } from '../core/puzzles/mosaic';
import { SongGame } from '../game/archetypes/songGame.svelte.ts';
import { MachineGame } from '../game/archetypes/machineGame.svelte.ts';
import { MaskGame } from '../game/archetypes/maskGame.svelte.ts';
import { TableGame } from '../game/archetypes/tableGame.svelte.ts';
import { TideGame } from '../game/archetypes/tideGame.svelte.ts';
import { onAltar } from '../ui/screens/level/altarEvents';
import { onCascade } from '../ui/screens/level/cascadeEvents';
import { freshFlags, type LevelCtx } from '../ui/screens/level/context';
import { onGate, onTable } from '../ui/screens/level/gateEvents';
import { onInscription } from '../ui/screens/level/inscriptionEvents';
import { onMachine } from '../ui/screens/level/machineEvents';
import { onHealer } from '../ui/screens/level/healerEvents';
import { onMosaic } from '../ui/screens/level/mosaicEvents';
import { onSong } from '../ui/screens/level/songEvents';
import { onMask } from '../ui/screens/level/maskEvents';
import { onTide } from '../ui/screens/level/tideEvents';
import { slotNodes, sockets } from '../core/puzzles/gate';
import { slotNodes as machineSlots, sockets as machineSockets } from '../core/puzzles/machine';
import { RUNE_NAME } from '../content/runes';
import type { Rune } from '../core/logic';
import type { TideOp } from '../core/puzzles/tide';
import { seeded, type Rng } from '../core/random';
import type { PuzzleLevel } from '../content/types';

/** Pauza po splněné úloze (BaseGame.hold) je nejvýš 1,1 s. */
const HOLD_MS = 1500;
/** Zpěv celé písně (SongGame.sing) trvá nejvýš 3 s a kousek. */
const SONG_MS = 4000;

export type Game = AltarGame | InscriptionGame | CascadeGame | TideGame | GateGame | TableGame | MaskGame | MachineGame | MosaicGame | HealerGame | SongGame;

function createGame(level: PuzzleLevel, emit: (e: GameEvent) => void): Game {
  switch (level.kind) {
    case 'altar':
      return new AltarGame(level, emit);
    case 'inscription':
      return new InscriptionGame(level, emit);
    case 'cascade':
      return new CascadeGame(level, emit);
    case 'tide':
      return new TideGame(level, emit);
    case 'gate':
      return new GateGame(level, emit);
    case 'table':
      return new TableGame(level, emit);
    case 'mask':
      return new MaskGame(level, emit);
    case 'machine':
      return new MachineGame(level, emit);
    case 'mosaic':
      return new MosaicGame(level, emit);
    case 'healer':
      return new HealerGame(level, emit);
    case 'song':
      return new SongGame(level, emit);
  }
}

/** Počet krystalů hádanky, jak ho počítá obrazovka komnaty (Level.svelte). */
function bitsOf(l: PuzzleLevel): number {
  if (l.kind === 'cascade') return l.config.width;
  if (l.kind === 'gate' || l.kind === 'table') return l.config.tasks[0].circuit.inputs.length;
  if (l.kind === 'mask') return l.config.bits;
  if (l.kind === 'mosaic' || l.kind === 'healer') return 8;
  if (l.kind === 'song') return 4;
  if (l.kind === 'machine') return l.config.tasks[0].machine.inputs.length;
  return l.config.bits;
}

/** Náhradní rozhraní komnaty: efekty nic nedělají, repliky Echa a hlášení čtečce se zapíšou do out. */
function recorder(level: () => PuzzleLevel, out: string[]): LevelCtx {
  const echo = new Echo();
  const say = echo.say.bind(echo);
  const add = echo.add.bind(echo);
  echo.say = (lines, tone) => {
    out.push(...lines);
    say(lines, tone);
  };
  echo.add = (lines) => {
    out.push(...lines);
    add(lines);
  };
  return {
    level,
    bits: () => bitsOf(level()),
    echo,
    readOn: () => {},
    announce: (text) => out.push(text),
    words: (mask) => toBinaryString(mask, bitsOf(level())),
    failFx: () => {},
    stepFx: () => {},
    puff: () => {},
    centerOf: () => ({ x: 0, y: 0 }),
    stage: () => undefined,
    pulse: () => {},
    wobble: () => {},
    said: freshFlags(),
  };
}

function handle(ctx: LevelCtx, e: GameEvent, out: string[]) {
  switch (e.kind) {
    case 'altar':
      return onAltar(ctx, e.event, e.state);
    case 'inscription':
      return onInscription(ctx, e.event, e.state);
    case 'cascade':
      return onCascade(ctx, e.event, e.state);
    case 'tide':
      return onTide(ctx, e.event, e.state);
    case 'gate':
      return onGate(ctx, e.event, e.state);
    case 'table':
      return onTable(ctx, e.event, e.state);
    case 'mask':
      return onMask(ctx, e.event, e.state);
    case 'machine':
      return onMachine(ctx, e.event, e.state);
    case 'mosaic':
      return onMosaic(ctx, e.event, e.state);
    case 'healer':
      return onHealer(ctx, e.event, e.state);
    case 'song':
      return onSong(ctx, e.event, e.state);
    case 'settled':
      out.push(e.text);
      return;
  }
}

/** Úloha, ve které hra je (u cílů Dílny i s pořadím cíle, u plynoucího nápisu s krystalem). */
const taskKey = (g: Game): string => `${g.step}:${g.kind === 'machine' ? g.state.goal : g.kind === 'inscription' ? g.state.passed : g.kind === 'song' ? g.state.found.length : 0}`;

/** Čtení nápisu: kotouče nastaví číslicemi z klávesnice. */
function setDial(g: InscriptionGame, value: number) {
  for (const d of value.toString(g.radix).padStart(g.wheels, '0')) g.typeDigit(parseInt(d, g.radix));
}

/** Jedna chyba na začátku úlohy: prázdná deska potvrzená, Zkouška bez kamenů, jiný krystal nebo páka. */
function spoil(g: Game) {
  switch (g.kind) {
    case 'cascade':
    case 'table':
      if (g.kind === 'table' && g.view.task.mode === 'identify') {
        const task = g.view.task;
        return g.pick(task.choices.find((r) => r !== task.answer)!);
      }
      return g.confirm();
    case 'inscription':
      return g.reading ? g.confirm() : g.toggle(0);
    case 'gate':
      return g.view.task.mode === 'explore' ? g.toggleInput(0) : g.test();
    case 'machine':
      return g.view.task.mode === 'build' ? g.test() : g.toggleInput(0);
    case 'tide':
      // Tip na kotouči (II-13): jedna jednička navíc a jedna méně, ať zazní obě hlášky po netrefě.
      if (g.level.config.tip) {
        const n = (bestTip(g.level.config, g.state) ?? 2) - 1;
        g.setTip(n);
        g.pour();
        // Přitékání, netrefa a návrat nádoby na start.
        vi.advanceTimersByTime(5000);
        g.setTip(n + 2);
        return g.pour();
      }
      // Dělení posunem (F2): i předčasné Potvrdit, ať hláška po chybném potvrzení projde pravidly.
      if (g.level.config.confirm) g.confirm();
      return g.pull(g.level.config.ops[0]);
    case 'altar':
    case 'mask':
      return g.toggle(0);
    case 'healer': {
      const task = g.view.task;
      if (task.mode === 'find') return g.touch((task.flaw + 1) % task.good.length);
      if (g.settledHint) g.touch(0);
      return g.confirm();
    }
    case 'song': {
      const task = g.view.task;
      if (task.mode === 'beat') return g.beat(task.lines.length - 1);
      if (task.mode === 'why') {
        // Píseň doznít a pak zkusit špatnou možnost.
        g.sing();
        vi.advanceTimersByTime(SONG_MS);
        return g.pick((task.correct + 1) % task.options.length);
      }
      if (task.mode === 'order') task.cards.slice(0, task.slots).forEach((_, k) => g.placeCard(k));
      if (task.mode === 'fix') g.next();
      g.sing();
      return vi.advanceTimersByTime(SONG_MS);
    }
    case 'mosaic': {
      const task = g.view.task;
      if (task.mode === 'choice') return g.pick((task.correct + 1) % task.options.length);
      if (task.mode === 'decode') return g.leaf(task.codes.findIndex((x) => x.char !== task.text[0]));
      if (task.mode === 'estimate') {
        // Špatný základ, pak správný základ se špatným výsledkem: zazní oba důvody.
        g.choose('size', (task.base + 1) % task.bases.length);
        g.choose('depth', (task.value + 1) % task.values.length);
        g.confirm();
        g.choose('size', task.base);
        return g.confirm();
      }
      if (task.mode === 'walk') return g.go(task.shelves.findIndex((x) => x.at !== task.start && x.at !== shelfAt(task, task.start).next));
      if (task.mode === 'draw') return g.paint(task.target.length - 1);
      return g.confirm();
    }
  }
}

/** Hráč se dotkne prvku, který ukázka kroku zvýraznila. */
function act(g: Game) {
  switch (g.kind) {
    case 'altar':
      // Tichý krok ve slepé uličce: ukázka poslala ke Zpět.
      if (g.hintTarget === null && /(Zpět|Undo)\.$/.test(g.stepHint ?? '')) return g.undo();
      return g.toggle(g.hintTarget!);
    case 'inscription':
      if (!g.reading) return g.toggle(g.hintTarget!);
      // U plynoucího nápisu váha všeho, co zatím prošlo, ne celý nápis.
      setDial(g, g.dialTarget!);
      return g.confirm();
    case 'cascade':
      return g.toggle(g.hintCell!);
    case 'tide': {
      const op = g.hintOp;
      if (op) return g.pull(op);
      if (g.hintTip !== null) {
        g.setTip(g.hintTip);
        return g.pour();
      }
      if (/(Zpět|Undo)\.$/.test(g.stepHint ?? '')) return g.undo();
      return g.pull(g.level.config.ops[0]);
    }
    case 'gate': {
      const h = g.hintTarget;
      if (!h) return g.test();
      if ('input' in h) return g.toggleInput(h.input);
      if ('node' in h) return g.cycleRune(h.node);
      return g.cycleWire(h.socket);
    }
    case 'table': {
      const h = g.hintTarget!;
      return 'rune' in h ? g.pick(h.rune) : g.toggleCell(h.row);
    }
    case 'mask':
      return g.toggle(g.hintTarget!);
    case 'healer': {
      const h = g.hintTarget!;
      return g.touch('cell' in h ? h.cell : h.board);
    }
    case 'song':
      g.follow(g.hintTarget!);
      return vi.advanceTimersByTime(g.playback ? SONG_MS : 0);
    case 'mosaic': {
      const a = hintAction(g.state, g.hintTarget!);
      if (a.do === 'paint') return g.paint(a.cell);
      if (a.do === 'set') return g.set(a.index, a.value);
      if (a.do === 'choose') return g.choose(a.param, a.index);
      if (a.do === 'color') return g.setColor(a.value);
      if (a.do === 'pick') return g.pick(a.option);
      if (a.do === 'go') return g.go(a.shelf);
      if (a.do === 'leaf') return g.leaf(a.leaf);
      return g.confirm();
    }
    case 'machine': {
      const h = g.hintTarget;
      if (!h) return g.test();
      if ('input' in h) return g.toggleInput(h.input);
      if ('pulse' in h) return g.pulse();
      if ('node' in h) return g.cycleRune(h.node);
      return g.cycleWire(h.socket);
    }
  }
}

/** Deska sedí a ukázka kroku řekla, co zbývá: potvrdit, nebo spustit Zkoušku. */
function finish(g: Game, where: string) {
  switch (g.kind) {
    case 'cascade':
    case 'table':
    case 'inscription':
    case 'tide':
    case 'mosaic':
    case 'healer':
      return g.confirm();
    case 'gate':
    case 'machine':
      return g.test();
    case 'song':
      g.sing();
      return vi.advanceTimersByTime(g.playback ? SONG_MS : 0);
    default:
      throw new Error(`${where}: ${g.kind} nemá co potvrdit`);
  }
}

/**
 * Odehraje část podle ukázky kroku a vrátí všechno, co Echo řeklo a co slyšela čtečka. Potřebuje falešné
 * hodiny (vi.useFakeTimers). look dostane hru na začátku každé úlohy, po chybě a v kvízu (třeba k vykreslení desky).
 */
export function play(part: PuzzleLevel, seed: number, where: string, look: (g: Game) => void = () => {}): string[] {
  const out: string[] = [];
  const random = vi.spyOn(Math, 'random').mockImplementation(seeded(9100 + seed));
  try {
    let current: Game | null = null;
    const ctx = recorder(() => current?.level ?? part, out);
    const g = createGame(part, (e) => handle(ctx, e, out));
    current = g;
    let spoiled = '';
    for (let guard = 0; g.phase === 'play'; guard++) {
      if (guard > 5000) throw new Error(`${where}: hra podle ukázky kroku nedošla do konce`);
      if (g.holding) {
        vi.advanceTimersByTime(HOLD_MS);
        continue;
      }
      if (taskKey(g) !== spoiled) {
        spoiled = taskKey(g);
        look(g);
        spoil(g);
        look(g);
        continue;
      }
      if (g.hintLevel < 3) {
        const before = g.hintLevel;
        g.useHint();
        if (g.hintLevel === before) finish(g, where);
        continue;
      }
      if (g.stepHint) out.push(g.stepHint);
      look(g);
      act(g);
      if (g.stepHint) out.push(g.stepHint);
    }
    while (g.phase === 'quiz') {
      look(g);
      g.answer(g.question!.correct);
      g.continueQuiz();
    }
    look(g);
    return out;
  } finally {
    random.mockRestore();
  }
}

/* ───────────── náhodný hráč ───────────── */

/** Konec náhodného hraní: co o hře po dohrání platí (hlídá randomPlay.test.ts). */
export interface Wandered {
  game: Game;
  /** Kolikrát hra oznámila výsledek. */
  solved: number;
  /** Výsledek a tahy ve chvíli dohrání, zapsané jako text. */
  result: string;
  /** Totéž po náhodné volné hře, listování úlohami a dlouhé pauze. */
  after: string;
}

/** Jeden náhodný tah: cokoli, co hra hráči nabízí, i mimo rozsah a ve špatnou chvíli. */
function anyMove(g: Game, rng: Rng): void {
  const n = (max: number) => Math.floor(rng() * max);
  // Občas i prvek, který na desce není: nesmí to vadit.
  const at = (count: number) => n(count + 2) - 1;
  const one = <T>(items: readonly T[]): T | undefined => items[n(items.length)];
  switch (g.kind) {
    case 'altar':
      return g.toggle(at(g.level.config.bits));
    case 'inscription': {
      const moves = [() => g.toggle(at(g.level.config.bits)), () => g.typeDigit(n(g.radix)), () => g.nudge(at(g.wheels), n(2) ? 1 : -1), () => g.eraseDigit(), () => g.confirm()];
      return one(moves)!();
    }
    case 'cascade': {
      if (n(4) === 0) return g.confirm();
      const row = one(['result', 'carry', 'copy'] as const)!;
      return g.toggle((row === 'copy' ? { row: 'result', column: n(g.level.config.width) } : { row, column: at(g.level.config.width) }) as Parameters<CascadeGame['toggle']>[0]);
    }
    case 'tide': {
      const cfg = g.level.config;
      if (cfg.tip) return one([() => g.typeTip(n(10)), () => g.nudgeTip(n(2) ? 1 : -1), () => g.setTip(n(20)), () => g.eraseTip(), () => g.pour()])!();
      if (cfg.confirm && n(3) === 0) return g.confirm();
      return g.pull(one<TideOp>(['shl', 'shr', 'inc', 'dec', 'not'])!);
    }
    case 'gate': {
      const { circuit } = g.view.task;
      const slot = one(slotNodes(circuit));
      const seat = one(sockets(circuit));
      const moves = [() => g.toggleInput(at(circuit.inputs.length)), () => g.test()];
      if (slot) moves.push(() => g.cycleRune(slot.id, n(2) === 0), () => g.placeRune(slot.id, one(slot.choices ?? [])!));
      if (seat) moves.push(() => g.cycleWire(seat.key), () => g.chooseWire(seat.key, one(seat.choices)!));
      return one(moves)!();
    }
    case 'table':
      if (g.view.task.mode === 'identify') return g.pick(one(Object.keys(RUNE_NAME) as Rune[])!);
      return n(5) === 0 ? g.confirm() : g.toggleCell(at(2 ** g.view.task.circuit.inputs.length));
    case 'mask':
      return g.toggle(at(g.level.config.bits));
    case 'machine': {
      const { machine } = g.view.task;
      const slot = one(machineSlots(machine));
      const seat = one(machineSockets(machine));
      const moves = [() => g.toggleInput(at(machine.inputs.length)), () => g.pulse(), () => g.resetMemory(), () => g.test()];
      if (slot) moves.push(() => g.cycleRune(slot.id, n(2) === 0), () => g.cycleRune(slot.id));
      if (seat) moves.push(() => g.cycleWire(seat.key), () => g.chooseWire(seat.key, one(seat.choices)!));
      return one(moves)!();
    }
    case 'healer':
      return n(5) === 0 ? g.confirm() : g.touch(at(16));
    case 'mosaic': {
      const moves = [
        () => g.paint(at(64)),
        () => g.set(at(8), n(16)),
        () => g.choose(n(2) ? 'size' : 'depth', at(4)),
        () => g.setColor(n(2 ** 24)),
        () => g.pick(at(4)),
        () => g.go(at(8)),
        () => g.leaf(at(8)),
        () => g.confirm(),
      ];
      return one(moves)!();
    }
    case 'song': {
      const moves = [
        () => g.beat(at(4)),
        () => g.next(),
        () => g.setTip(n(16)),
        () => g.nudgeTip(n(2) ? 1 : -1),
        () => g.toggle(at(8)),
        () => g.select(at(4)),
        () => g.placeCard(at(6)),
        () => g.takeBack(at(4)),
        () => g.addLine(),
        () => g.dropLine(),
        () => g.pick(at(4)),
        () => g.sing(),
      ];
      return one(moves)!();
    }
  }
}

/** Náhodná chvíle: tah, Zpět, stisk Nápovědy, nebo pauza (krátká, i delší než zpěv písně). */
function anyMoment(g: Game, rng: Rng): void {
  const dice = rng();
  if (dice < 0.72) anyMove(g, rng);
  else if (dice < 0.82) g.undo();
  else if (dice < 0.88) g.useHint();
  else vi.advanceTimersByTime([40, 400, HOLD_MS, SONG_MS][Math.floor(rng() * 4)]);
}

/**
 * Hráč, který nejdřív zkouší, co ho napadne (steps náhodných chvil), pak část dohraje podle ukázky kroku,
 * v kvízu tipuje, dokud netrefí, a nakonec si ve volné hře dál zkouší. Vyhodí chybu, když hra uvízne, ubere tahy
 * nebo když ukázka kroku nic neřekne. Potřebuje falešné hodiny (vi.useFakeTimers).
 */
export function wander(part: PuzzleLevel, seed: number, where: string, steps = 40): Wandered {
  const rng = seeded(seed);
  const random = vi.spyOn(Math, 'random').mockImplementation(seeded(seed + 1));
  try {
    const out: string[] = [];
    let current: Game | null = null;
    let solved = 0;
    const ctx = recorder(() => current?.level ?? part, out);
    const g = createGame(part, (e) => {
      if (e.kind === 'solved') solved++;
      handle(ctx, e, out);
    });
    current = g;
    let moves = 0;
    const count = () => {
      if (g.moves < moves) throw new Error(`${where}: tahy klesly z ${moves} na ${g.moves}`);
      moves = g.moves;
    };
    for (let k = 0; k < steps && g.phase === 'play'; k++) {
      anyMoment(g, rng);
      count();
    }
    for (let guard = 0; g.phase === 'play'; guard++) {
      if (guard > 5000) throw new Error(`${where}: z rozehrané desky ukázka kroku k řešení nedovede`);
      if (g.holding) vi.advanceTimersByTime(SONG_MS);
      else if (g.hintLevel < 3) {
        const before = g.hintLevel;
        g.useHint();
        if (g.hintLevel === before) finish(g, where);
        // Totéž, co po třetím stisku řekne Echo (Level.svelte): ukázka kroku, jinak třetí nápověda.
        const hints: readonly (string | undefined)[] = ('taskHints' in g && g.taskHints) || part.hints;
        if (g.hintLevel >= 3 && !(g.stepHint ?? hints[2])) throw new Error(`${where}: ukázka kroku bere pečeť a nic neřekne`);
      } else if (g.settledHint) finish(g, where);
      else act(g);
      count();
    }
    while (g.phase === 'quiz') {
      g.answer(Math.floor(rng() * g.question!.options.length));
      g.continueQuiz();
    }
    const shown = () => JSON.stringify([g.result, g.phase, g.moves]);
    const result = shown();
    for (let k = 0; k < steps; k++) {
      if (k % 7 === 6) g.freeShow(Math.floor(rng() * g.freeCount));
      else anyMoment(g, rng);
    }
    vi.advanceTimersByTime(60_000);
    // Odchod uprostřed tahu, jako obrazovka komnaty: desky zastaví zpěv a přitékání, hra své časovače.
    anyMove(g, rng);
    (g as { stop?: () => void }).stop?.();
    (g as { stopPour?: () => void }).stopPour?.();
    g.dispose();
    const said = out.length;
    vi.advanceTimersByTime(60_000);
    if (out.length !== said) throw new Error(`${where}: po odchodu z komnaty hra ještě mluví: ${out.slice(said).join(' | ')}`);
    return { game: g, solved, result, after: shown() };
  } finally {
    random.mockRestore();
  }
}
