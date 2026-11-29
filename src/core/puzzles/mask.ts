/**
 * Archetyp „Maska“: bitové operace s celou oktávou. Ve stěně svítí nápis, hráč pod ním rozsvěcí
 * masku a runa (AND, OR, XOR) z nich krystal po krystalu skládá výsledek.
 *  - cíl: výsledek musí vypadat tak, jak žádá oltář,
 *  - klíč (šifra): maska musí být nastavená na daný klíč; výsledek je pak rozšifrovaná zpráva.
 * Čistě funkční: každá operace vrací nový stav a seznam událostí pro UI.
 * Stav drží game/archetypes/maskGame.svelte.ts, kreslí ui/gate/Mask.svelte, události ozvučuje
 * ui/screens/level/maskEvents.ts; úlohy píše content/act3.ts a generators3.ts.
 */
import { flipBit, isBitSet, popcount } from '../bits';

/** Runa, která skládá nápis s maskou. */
export type MaskOp = 'and' | 'or' | 'xor';

/** Jedna úloha Masky: nápis, runa a buď cíl (target), nebo klíč šifry (key). */
export interface MaskTask {
  /** Nápis ve stěně. */
  value: number;
  op: MaskOp;
  /** Jak má vypadat výsledek. */
  target?: number;
  /** Šifra: maska musí být tenhle klíč (místo cíle). */
  key?: number;
  /** Krátké zadání úlohy („Nech svítit jen pravou čtveřici.“). */
  say?: string;
  /** Šifra: ve stěně je čitelná zpráva a výsledkem je šifra (jinak naopak). */
  encrypt?: boolean;
  /**
   * Maska zůstane z minulé úlohy. Když už úlohu splní (stejný klíč, nebo obecná maska na novém
   * nápisu), úloha se vyřeší sama, jakmile se objeví: hráč vidí, že tentýž klíč šifru zase odemkne
   * a že maska ze zadání platí pro každý nápis.
   */
  carry?: boolean;
  /**
   * Maska, kterou zadání popisuje („pravá čtveřice“ = 0000 1111). Ideál se počítá podle ní,
   * takže pečeť přesnosti dostane i ten, kdo masku nastaví přesně podle zadání.
   */
  ideal?: number;
}

/** Zadání Masky: šířka řady (oktáva = 8) a úlohy po sobě. */
export interface MaskConfig {
  bits: number;
  tasks: MaskTask[];
}

/** Rozehraná Maska (neměnná; každý tah vrací novou). */
export interface MaskState {
  /** Index aktuální úlohy. */
  step: number;
  /** Rozsvícené krystaly masky. */
  mask: number;
  moves: number;
  complete: boolean;
}

/** Co se při tahu stalo; UI podle toho hraje zvuky, Echo mluví a čtečka hlásí. */
export type MaskEvent =
  /** index: úloha, ve které se krystal přepnul (když ji přepnutí vyřeší, stav už ukazuje další). */
  | { type: 'toggle'; bit: number; on: boolean; result: number; index: number }
  | { type: 'step'; index: number; result: number }
  | { type: 'complete' };

type Result = { state: MaskState; events: MaskEvent[] };

/** Výsledek runy op na nápisu value a masce mask, krystal po krystalu. */
export function applyMask(op: MaskOp, value: number, mask: number): number {
  return op === 'and' ? value & mask : op === 'or' ? value | mask : value ^ mask;
}

/** Úloha, která se právě řeší (po dokončení null). */
export function currentTask(cfg: MaskConfig, st: MaskState): MaskTask | null {
  return st.complete ? null : (cfg.tasks[st.step] ?? null);
}

/** Úloha, kterou je vidět: aktuální, po dokončení ta poslední. */
export function shownTask(cfg: MaskConfig, st: MaskState): MaskTask {
  return cfg.tasks[Math.min(st.step, cfg.tasks.length - 1)];
}

/** Výchozí stav: první úloha, maska ve tmě. */
export function initMask(): MaskState {
  return { step: 0, mask: 0, moves: 0, complete: false };
}

/** Je úloha splněná touhle maskou? */
export function solved(task: MaskTask, mask: number): boolean {
  if (task.key !== undefined) return mask === task.key;
  return applyMask(task.op, task.value, mask) === task.target;
}

/**
 * Maska, která úlohu splní a od dané masky se liší co nejméně (krystaly, na kterých nezáleží,
 * nechá, jak jsou). Null, když úloha řešení nemá.
 */
export function closestMask(task: MaskTask, bits: number, current: number): number | null {
  const full = 2 ** bits - 1;
  if (task.key !== undefined) return task.key;
  const t = task.target ?? 0;
  const v = task.value;
  if (task.op === 'xor') return v ^ t;
  if (task.op === 'and') {
    // Kde nápis mlčí, výsledek mlčí vždy: cíl tam musí mlčet a na masce nezáleží.
    if (t & ~v & full) return null;
    return (current & ~v & full) | t;
  }
  // OR: kde nápis svítí, výsledek svítí vždy: cíl tam musí svítit a na masce nezáleží.
  if (v & ~t & full) return null;
  return (current & v) | (t & ~v & full);
}

/** Hráč přepnul krystal masky; splní-li tím úlohu, rovnou přijde další (není co potvrzovat). */
export function toggle(cfg: MaskConfig, st: MaskState, bit: number): Result {
  const task = currentTask(cfg, st);
  if (!task || bit < 0 || bit >= cfg.bits) return { state: st, events: [] };
  const mask = flipBit(st.mask, bit);
  const result = applyMask(task.op, task.value, mask);
  const events: MaskEvent[] = [{ type: 'toggle', bit, on: isBitSet(mask, bit), result, index: st.step }];
  const next = { ...st, mask, moves: st.moves + 1 };
  if (!solved(task, mask)) return { state: next, events };
  return advance(cfg, next, events, result);
}

/** Splněná úloha: další přijde s prázdnou maskou, nebo s maskou z minulé úlohy (carry). */
function advance(cfg: MaskConfig, st: MaskState, events: MaskEvent[], result: number): Result {
  events.push({ type: 'step', index: st.step, result });
  const step = st.step + 1;
  if (step >= cfg.tasks.length) {
    events.push({ type: 'complete' });
    return { state: { ...st, step, complete: true }, events };
  }
  return { state: { ...st, step, mask: cfg.tasks[step].carry ? st.mask : 0 }, events };
}

/**
 * Úloha s maskou z minulé úlohy, kterou ta maska už splní (tentýž klíč): vyřeší se sama.
 * Hra ji zavolá po pauze, ve které zůstal vidět předchozí výsledek.
 */
export function arrive(cfg: MaskConfig, st: MaskState): Result {
  const task = currentTask(cfg, st);
  if (!task?.carry || !solved(task, st.mask)) return { state: st, events: [] };
  return advance(cfg, st, [], applyMask(task.op, task.value, st.mask));
}

/** Rozšifrovaná zpráva (Tajná řeč): klíč, úlohy, které ji odemykají, a kódy jejích písmen (ASCII). */
export interface CipherWord {
  key: number;
  tasks: number[];
  codes: number[];
}

/**
 * Zprávy v šifře: písmena se stejným klíčem patří k jedné zprávě. U úlohy s neznámým klíčem
 * rozhoduje klíč, který z ní vyjde (šifra ⊻ písmeno). Šifrování písmene do zprávy nepatří.
 * Bez úlohy s klíčem (Masky) žádná zpráva není.
 */
export function cipherWords(cfg: MaskConfig): CipherWord[] {
  if (!cfg.tasks.some((t) => t.key !== undefined)) return [];
  const words: CipherWord[] = [];
  cfg.tasks.forEach((t, k) => {
    if (t.op !== 'xor' || t.encrypt) return;
    const key = t.key ?? (t.target === undefined ? null : t.value ^ t.target);
    if (key === null) return;
    let word = words.find((w) => w.key === key);
    if (!word) words.push((word = { key, tasks: [], codes: [] }));
    word.tasks.push(k);
    word.codes.push(t.value ^ key);
  });
  return words;
}

/**
 * Ideál: u každé úlohy jen krystaly masky, které opravdu musí svítit (nebo maska ze zadání).
 * Úloha s maskou z minulé úlohy počítá jen krystaly, které je potřeba přepnout.
 */
export function par(cfg: MaskConfig): number {
  let sum = 0;
  let prev = 0;
  for (const t of cfg.tasks) {
    const start = t.carry ? prev : 0;
    const goal = t.ideal ?? closestMask(t, cfg.bits, start) ?? start;
    sum += popcount(goal ^ start);
    prev = goal;
  }
  return sum;
}

/**
 * Nápověda 3. stupně: krystal masky, který se liší od nejbližšího řešení (od nejtěžšího).
 * Když zadání masku popisuje („pravá čtveřice“), vede nápověda k ní.
 */
export function hintBit(cfg: MaskConfig, st: MaskState): number | null {
  const task = currentTask(cfg, st);
  if (!task) return null;
  const goal = task.ideal ?? closestMask(task, cfg.bits, st.mask);
  if (goal === null) return null;
  const diff = goal ^ st.mask;
  for (let i = cfg.bits - 1; i >= 0; i--) if (isBitSet(diff, i)) return i;
  return null;
}
