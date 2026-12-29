/**
 * Postup hráče v localStorage: pečetě hotových komnat, statistiky pro přehled třídy, Strážce schodů,
 * přeložené záznamy Kodexu. Reaktivní objekt progress čtou mapa, komnata i Kodex; zapisuje se jen
 * funkcemi tohoto modulu (každá hned uloží). Starší číslování převádí migrate.ts, otevírání komnat
 * počítá unlock.ts a soubor s postupem (progressFile.ts, progressLink.svelte.ts) se napojuje přes onProgressSaved.
 */
import { LAYOUT, mergeCounts, mergeSeals, mergeStairs, migrateKodexIds, migrateLevelIds } from './migrate';
import { settings } from '../settings.svelte.ts';
import { emptyStats, type RoomStats, type StairsResult } from './roomStats';
import { unlockedIn } from './unlock';

const KEY = 'svetlo-stin.progress.v1';
/** Klíč z doby, kdy se hra jmenovala Lumen & Umbra; postup se z něj převezme. */
const LEGACY_KEY = 'lumen-umbra.progress.v1';

/** Tři pečetě komnaty (pravidla viz sealsOf v archetypes/baseGame.svelte.ts). */
export interface Seals {
  /** Komnata otevřená (vyřešená). */
  solved: boolean;
  /** Přesnost: ideální počet tahů a kvíz napoprvé. */
  skill: boolean;
  /** Odvaha: bez ukázky kroku. */
  pure: boolean;
}

/** Záznam hotové komnaty. Pečetě se sčítají přes pokusy: jednou získaná zůstane. */
export interface LevelRecord {
  seals: Seals;
}

export { emptyStats, type RoomStats, type StairsResult } from './roomStats';

/** Celý uložený postup; stejný tvar má i soubor s postupem (progressFile.ts). */
export interface ProgressData {
  /** Verze formátu; jiná se nenačte. */
  version: 1;
  /** Číslování komnat (viz migrate.ts). */
  layout: number;
  /** Hotové komnaty podle id („I-3“, „II-14“…). Neodehraná komnata tu chybí. */
  levels: Record<string, LevelRecord>;
  /** Statistiky komnat (i těch rozehraných). */
  stats: Record<string, RoomStats>;
  /**
   * Strážce schodů po patrech (klíč je číslice patra, do kterého schody vedou). Volitelné pole:
   * starší soubory ho nemají a starší verze hry ho přeskočí (docs/PLAN.md, kap. 11.6).
   */
  stairs?: Record<string, StairsResult>;
  /** Jméno, pod kterým postup uvidí učitel v přehledu třídy (nepovinné). */
  name: string;
  /** Přeložené (odemčené) záznamy Kodexu. */
  kodex: string[];
  /** Záznamy, které hráč už v Kodexu viděl. */
  seen: string[];
  /** Píseň, kterou hráč v poslední komnatě napsal Srdci (oktávy po řádcích). Volitelné pole: mají ho až ti, kdo hru dohráli. */
  song?: number[];
}

function empty(): ProgressData {
  return { version: 1, layout: LAYOUT, levels: {}, stats: {}, stairs: {}, name: '', kodex: [], seen: [] };
}

/** Načte postup z prohlížeče (i ze starého klíče) a převede staré číslování komnat; při chybě začne načisto. */
function load(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    if (data?.version !== 1) return empty();
    const loaded: ProgressData = { ...empty(), ...data };
    // Postup z novější verze hry (stejný prohlížeč, starší uložená verze): nepřevádět a nepřepsat starším číslem.
    if (typeof data.layout === 'number' && data.layout > LAYOUT) return loaded;
    if (data.layout !== LAYOUT) {
      // Postup ze staršího rozvržení komnat: komnaty dostanou nová čísla a hned se uloží.
      loaded.levels = migrateLevelIds(loaded.levels, data.layout, mergeSeals);
      loaded.stats = migrateLevelIds(loaded.stats, data.layout, mergeCounts);
      loaded.kodex = migrateKodexIds(loaded.kodex);
      loaded.seen = migrateKodexIds(loaded.seen);
      loaded.layout = LAYOUT;
      localStorage.setItem(KEY, JSON.stringify(loaded));
    }
    return loaded;
  } catch {
    return empty();
  }
}

/** Postup hráče (načtený při startu). Jen ke čtení: měnit ho přes funkce níže, ať se uloží. */
export const progress: ProgressData = $state(load());

/** Kdo chce vědět o každém uložení (průběžné ukládání do souboru s postupem). */
const saveListeners = new Set<() => void>();

/** Zavolá fn po každém uložení postupu; vrací funkci, která odběr zruší. */
export function onProgressSaved(fn: () => void): () => void {
  saveListeners.add(fn);
  return () => saveListeners.delete(fn);
}

/** Uloží postup do prohlížeče a dá vědět odběratelům (soubor s postupem). */
function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* úložiště nedostupné, postup vydrží do zavření stránky */
  }
  for (const fn of saveListeners) fn();
}

/** Obyčejná kopie postupu (pro zápis do souboru). */
export function progressSnapshot(): ProgressData {
  return $state.snapshot(progress) as ProgressData;
}

/** Nahradí postup v prohlížeči jiným (načteným ze souboru). */
export function replaceProgress(data: ProgressData): void {
  progress.levels = data.levels;
  progress.stats = data.stats;
  progress.stairs = data.stairs ?? {};
  progress.name = data.name;
  progress.kodex = data.kodex;
  progress.seen = data.seen;
  progress.song = data.song;
  save();
}

/** Píseň, kterou hráč napsal Srdci v poslední komnatě: zpívá ji epilog a mapa ji ukáže i později. */
export function recordSong(lines: readonly number[]): void {
  progress.song = [...lines];
  save();
}

/** Jméno pro přehled třídy. */
export function setName(name: string): void {
  progress.name = name.trim().slice(0, 40);
  save();
}

/** Hráč vstoupil do komnaty (přehled třídy pak ukáže, kde se zasekl). */
export function recordEntry(levelId: string): void {
  const st = progress.stats[levelId] ?? emptyStats();
  progress.stats[levelId] = { ...st, entered: st.entered + 1 };
  save();
}

/** Nápověda se zapíše hned: přehled třídy pak ukáže i nápovědy těch, kdo komnatu nedokončili. */
export function recordHint(levelId: string, step: boolean): void {
  const st = progress.stats[levelId] ?? emptyStats();
  progress.stats[levelId] = { ...st, hints: st.hints + 1, stepHints: st.stepHints + (step ? 1 : 0) };
  save();
}

/** Co recordResult potřebuje z výsledku komnaty (LevelResult z baseGame; počty jsou nepovinné). */
export interface ResultForRecord {
  seals: Seals;
  moves?: number;
  par?: number;
  hintsUsed?: number;
  stepHints?: number;
  quizMistakes?: number;
}

/**
 * Hotová komnata: připíše statistiky (kroky nad ideál, chyby v kvízu), přidá pečetě k těm dřívějším
 * a přeloží záznam Kodexu, který komnata odemyká. Nápovědy se zapsaly už průběžně (recordHint).
 */
export function recordResult(levelId: string, result: ResultForRecord, kodexId?: string): void {
  const st = progress.stats[levelId] ?? emptyStats();
  progress.stats[levelId] = {
    ...st,
    solved: st.solved + 1,
    extra: st.extra + Math.max(0, (result.moves ?? 0) - (result.par ?? 0)),
    quizMistakes: st.quizMistakes + (result.quizMistakes ?? 0),
  };
  const prev = progress.levels[levelId];
  progress.levels[levelId] = {
    seals: {
      solved: true,
      skill: result.seals.skill || !!prev?.seals.skill,
      pure: result.seals.pure || !!prev?.seals.pure,
    },
  };
  if (kodexId && !progress.kodex.includes(kodexId)) progress.kodex.push(kodexId);
  save();
}

/** Strážce schodů do patra `floor` (číslice patra): kolik z `total` otázek hráč trefil napoprvé. */
export function recordStairs(floor: string, clean: number, total: number): void {
  const fresh: StairsResult = { clean, total, tries: 1 };
  const prev = progress.stairs?.[floor];
  progress.stairs = { ...progress.stairs, [floor]: prev ? mergeStairs(prev, fresh) : fresh };
  save();
}

/** Komnata je hotová (aspoň jednou vyřešená). */
export function isCompleted(id: string): boolean {
  return !!progress.levels[id];
}

/**
 * Základní cesta se otevírá po jedné komnatě, Hlubší síně po bráně patra (viz unlock.ts).
 * Hotová komnata je vždy otevřená, takže brána prošlá dřívější zkratkou zůstane otevřená i s tím, co otevřela.
 */
export function isUnlocked(id: string): boolean {
  // Učitelský režim (PIN v Nastavení) otevře všechno, ať jde ukázat kterákoli komnata.
  return settings.teacher || unlockedIn(id, isCompleted);
}

/** Hráč už má hotovou aspoň jednu komnatu (titulní obrazovka pak nabídne Pokračovat). */
export function hasStarted(): boolean {
  return Object.keys(progress.levels).length > 0;
}

/** Počet získaných pečetí (ve vybraných komnatách, nebo ve všech). */
export function sealCount(ids?: string[]): number {
  return Object.entries(progress.levels)
    .filter(([id]) => !ids || ids.includes(id))
    .reduce((sum, [, r]) => sum + Number(!!r.seals?.solved) + Number(!!r.seals?.skill) + Number(!!r.seals?.pure), 0);
}

/** Přeložené záznamy Kodexu, které hráč ještě neotevřel (Kodex je zvýrazní). */
export function unseenKodex(): string[] {
  return progress.kodex.filter((k) => !progress.seen.includes(k));
}

/** Všechny přeložené záznamy označí jako viděné (při otevření Kodexu). */
export function markKodexSeen(): void {
  const fresh = unseenKodex();
  if (fresh.length === 0) return;
  progress.seen.push(...fresh);
  save();
}

/** Smaže celý postup v prohlížeči (Nastavení). Číslování komnat zůstane aktuální. */
export function resetProgress(): void {
  const e = empty();
  progress.levels = e.levels;
  progress.stats = e.stats;
  progress.stairs = e.stairs;
  progress.name = e.name;
  progress.kodex = e.kodex;
  progress.seen = e.seen;
  progress.song = undefined;
  save();
}
