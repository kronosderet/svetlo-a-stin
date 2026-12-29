/**
 * Archetyp „Léčitel“ (Hlubší síně Archivu, V-8 až V-10, část V-15): deska s hlídači. Hlídač je krystal,
 * který se rozsvítí tak, aby ve své skupině svítil sudý počet krystalů. Úlohy jsou tří druhů:
 *  - guard: doplnit hlídače a potvrdit,
 *  - find:  po jedné prasklině najít převrácený krystal podle skupin, které se ozvou,
 *  - sort:  mezi přijatými oktávami označit ty, které prasklina poškodila, a potvrdit.
 * Skupiny určuje rozložení desky: row = oktáva s hlídačem vlevo, cross = 4 × 4 s hlídači řádků a sloupců,
 * circles = tři kruhy Hammingova kódu (7,4) s místy 1 až 7.
 * Čistě funkční: act() vrací nový stav a události, edit() jen změnu desky (volná hra).
 * Stav drží game/archetypes/healerGame.svelte.ts, kreslí ui/healer/, texty skládá game/words/healerWords.ts.
 */

export type HealerLayout = 'row' | 'cross' | 'circles';

/** Skupina, ve které má svítit sudý počet krystalů. */
export interface GuardGroup {
  cells: number[];
  /** Který z nich je hlídač. */
  guard: number;
}

const range = (n: number): number[] => Array.from({ length: n }, (_, k) => k);

/**
 * Skupiny podle rozložení. row: krystaly zleva, hlídač je první. cross: 0 až 15 data po řádcích, 16 až 19
 * hlídači řádků shora, 20 až 23 hlídači sloupců zleva. circles: index k je místo k + 1 a kruh hlídače
 * na místě 1, 2 nebo 4 tvoří místa, v jejichž čísle tahle váha svítí.
 */
export const GROUPS: Readonly<Record<HealerLayout, readonly GuardGroup[]>> = {
  row: [{ cells: range(8), guard: 0 }],
  cross: [
    ...range(4).map((r) => ({ cells: [...range(4).map((c) => r * 4 + c), 16 + r], guard: 16 + r })),
    ...range(4).map((c) => ({ cells: [...range(4).map((r) => r * 4 + c), 20 + c], guard: 20 + c })),
  ],
  circles: [1, 2, 4].map((w) => ({ cells: range(7).filter((k) => ((k + 1) & w) !== 0), guard: w - 1 })),
};

/** Kolik krystalů deska má. */
export const CELLS: Readonly<Record<HealerLayout, number>> = { row: 8, cross: 24, circles: 7 };
/** Místa zprávy v kruzích zleva, jako čtveřice krystalů: 7, 6, 5, 3 (indexy o jednu menší). */
export const MESSAGE = [6, 5, 4, 2] as const;

export const isGuard = (layout: HealerLayout, cell: number): boolean => GROUPS[layout].some((g) => g.guard === cell);
/** Kolik krystalů ve skupině svítí. */
export const lightsIn = (cells: readonly number[], group: GuardGroup): number => group.cells.reduce((n, k) => n + cells[k], 0);
/** Skupiny s lichým počtem světel: ty se ozvou. */
export const ringing = (layout: HealerLayout, cells: readonly number[]): number[] =>
  GROUPS[layout].flatMap((g, k) => (lightsIn(cells, g) % 2 ? [k] : []));
/** Deska s hlídači doplněnými podle ostatních krystalů. */
export function withGuards(layout: HealerLayout, data: readonly number[]): number[] {
  const out = range(CELLS[layout]).map((k) => (isGuard(layout, k) ? 0 : (data[k] ?? 0)));
  for (const g of GROUPS[layout]) out[g.guard] = lightsIn(out, g) % 2;
  return out;
}
const flip = (cells: readonly number[], cell: number): number[] => cells.map((c, k) => (k === cell ? 1 - c : c));

/** Společné texty úlohy. */
interface TaskBase {
  /** Zadání úlohy nad deskou. */
  say: string;
  /** Vlastní nápovědy (1. a 2. stisk), když část skládá různé druhy úloh; jinak platí nápovědy části. */
  hints?: readonly [string, string];
  /** Úloha, kterou brána přidala na konec části (značku dává BaseGame.addExtraTask). */
  extra?: true;
}
interface BoardTask extends TaskBase {
  layout: HealerLayout;
  /** Správná deska i s hlídači. */
  good: number[];
}
/** Doplnit hlídače: ostatní krystaly svítí, hlídači začínají ve tmě. */
export interface GuardTask extends BoardTask {
  mode: 'guard';
}
/** Najít převrácený krystal. silent: skupiny se neozvou samy, hráč světla spočítá. */
export interface FindTask extends BoardTask {
  mode: 'find';
  flaw: number;
  silent?: boolean;
  /** Po chybně označeném krystalu přidá velká brána ještě jedny kruhy: sedm krystalů by šlo proklikat (DD-09). */
  retry?: true;
}
/** Označit poškozené oktávy (rozložení row, hlídač vlevo). */
export interface SortTask extends TaskBase {
  mode: 'sort';
  boards: number[][];
}
export type HealerTask = GuardTask | FindTask | SortTask;

export interface HealerConfig {
  tasks: HealerTask[];
  /** Zásoba pro zkoušku navíc tam, kde úlohy vyprávějí příběh a nemají se opakovat (V-15: adresa záznamu). */
  spare?: HealerTask[];
}

/** Rozehraný Léčitel (neměnný; každý tah vrací nový). */
export interface HealerState {
  step: number;
  /** guard, find: krystaly desky. */
  cells: number[];
  /** sort: označené oktávy (0 a 1). */
  marks: number[];
  /** find: krystaly, které hráč už zkusil a poškozené nejsou. */
  tried: number[];
  /** guard: skupiny, které se ozvaly po posledním potvrzení. */
  rang: number[];
  moves: number;
  mistakes: number;
  complete: boolean;
}

/** Tah: dotek krystalu (u sort oktávy), nebo potvrzení. */
export type HealerAction = { do: 'touch'; at: number } | { do: 'confirm' };

export type HealerEvent =
  | { type: 'guard'; cell: number; on: boolean }
  | { type: 'mark'; board: number; on: boolean }
  /** Volná hra: hráč převrátil krystal a sleduje, kdo se ozve. */
  | { type: 'flip'; cell: number; on: boolean }
  | { type: 'pick'; cell: number; correct: boolean }
  | { type: 'wrong' }
  | { type: 'step'; index: number }
  | { type: 'complete' };

type Result = { state: HealerState; events: HealerEvent[] };

/** Je oktáva poškozená? Pozná se podle lichého počtu světel. */
export const damaged = (board: readonly number[]): boolean => ringing('row', board).length > 0;

export const currentTask = (cfg: HealerConfig, st: HealerState): HealerTask | null => (st.complete ? null : (cfg.tasks[st.step] ?? null));
/** Úloha na desce: po dokončení zůstává poslední. */
export const shownTask = (cfg: HealerConfig, st: HealerState): HealerTask => cfg.tasks[Math.min(st.step, cfg.tasks.length - 1)];

/** Deska na začátku úlohy. */
function start(task: HealerTask | undefined): Pick<HealerState, 'cells' | 'marks' | 'tried' | 'rang'> {
  const base = { cells: [] as number[], marks: [] as number[], tried: [], rang: [] };
  if (task?.mode === 'guard') return { ...base, cells: task.good.map((c, k) => (isGuard(task.layout, k) ? 0 : c)) };
  if (task?.mode === 'find') return { ...base, cells: flip(task.good, task.flaw) };
  if (task?.mode === 'sort') return { ...base, marks: task.boards.map(() => 0) };
  return base;
}

/** Vyřešená deska úlohy. */
export function solvedBoard(task: HealerTask): Partial<HealerState> {
  return task.mode === 'sort' ? { marks: task.boards.map((b) => Number(damaged(b))) } : { cells: [...task.good], tried: [], rang: [] };
}

export function initHealer(cfg: HealerConfig): HealerState {
  return { step: 0, ...start(cfg.tasks[0]), moves: 0, mistakes: 0, complete: false };
}

/** Volná hra: jde převrátit kterýkoli krystal, skupiny se ozývají samy. Nic se nepočítá. */
export function edit(task: HealerTask, st: HealerState, at: number): { state: HealerState; event: HealerEvent } | null {
  if (task.mode === 'sort' || at < 0 || at >= st.cells.length) return null;
  const cells = flip(st.cells, at);
  return { state: { ...st, cells, rang: [] }, event: { type: 'flip', cell: at, on: cells[at] === 1 } };
}

function advance(cfg: HealerConfig, st: HealerState, events: HealerEvent[]): Result {
  events.push({ type: 'step', index: st.step });
  const step = st.step + 1;
  if (step < cfg.tasks.length) return { state: { ...st, ...start(cfg.tasks[step]), step }, events };
  events.push({ type: 'complete' });
  return { state: { ...st, step, complete: true }, events };
}

/** Tah hráče. Hlídače a značky nastavuje zdarma a tah je potvrzení; při hledání je tah každý zkoušený krystal. */
export function act(cfg: HealerConfig, st: HealerState, a: HealerAction): Result {
  const none: Result = { state: st, events: [] };
  const task = currentTask(cfg, st);
  if (!task) return none;
  if (a.do === 'confirm') {
    if (task.mode === 'find') return none;
    const next = { ...st, moves: st.moves + 1 };
    if (!hint(cfg, st)) return advance(cfg, next, []);
    const rang = task.mode === 'guard' ? ringing(task.layout, st.cells) : [];
    return { state: { ...next, rang, mistakes: st.mistakes + 1 }, events: [{ type: 'wrong' }] };
  }
  if (task.mode === 'sort') {
    if (a.at < 0 || a.at >= task.boards.length) return none;
    const marks = flip(st.marks, a.at);
    return { state: { ...st, marks }, events: [{ type: 'mark', board: a.at, on: marks[a.at] === 1 }] };
  }
  if (task.mode === 'guard') {
    if (!isGuard(task.layout, a.at)) return none;
    const cells = flip(st.cells, a.at);
    return { state: { ...st, cells, rang: [] }, events: [{ type: 'guard', cell: a.at, on: cells[a.at] === 1 }] };
  }
  if (a.at < 0 || a.at >= st.cells.length || st.tried.includes(a.at)) return none;
  const correct = a.at === task.flaw;
  const events: HealerEvent[] = [{ type: 'pick', cell: a.at, correct }];
  const moves = st.moves + 1;
  if (correct) return advance(cfg, { ...st, moves, cells: flip(st.cells, a.at) }, events);
  return { state: { ...st, moves, mistakes: st.mistakes + 1, tried: [...st.tried, a.at] }, events };
}

/** Nejmenší možný počet tahů: na každou úlohu jeden. */
export const par = (cfg: HealerConfig): number => cfg.tasks.length;

/** Co ukázka kroku zvýrazní: krystal (cell), nebo oktávu (board). Null = všechno sedí a zbývá potvrdit. */
export type HealerHint = { cell: number } | { board: number };
export function hint(cfg: HealerConfig, st: HealerState): HealerHint | null {
  const task = currentTask(cfg, st);
  if (!task) return null;
  if (task.mode === 'find') return { cell: task.flaw };
  if (task.mode === 'sort') {
    const board = task.boards.findIndex((b, k) => Number(damaged(b)) !== st.marks[k]);
    return board < 0 ? null : { board };
  }
  const wrong = GROUPS[task.layout].find((g) => st.cells[g.guard] !== task.good[g.guard]);
  return wrong ? { cell: wrong.guard } : null;
}

/** Tah, který provede ukázaný krok. */
export const hintAction = (h: HealerHint): HealerAction => ({ do: 'touch', at: 'cell' in h ? h.cell : h.board });
