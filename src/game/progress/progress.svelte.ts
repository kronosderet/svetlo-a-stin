/**
 * Postup hráče v localStorage: pečetě hotových komnat, statistiky pro přehled třídy, Strážce schodů,
 * přeložené záznamy Kodexu. Reaktivní objekt progress čtou mapa, komnata i Kodex; zapisuje se jen
 * funkcemi tohoto modulu (každá hned uloží). Starší číslování převádí migrate.ts, otevírání komnat
 * počítá unlock.ts a soubor s postupem (progressFile.ts, progressLink.svelte.ts) se napojuje přes onProgressSaved.
 *
 * Hra může běžet ve více kartách naráz a úložiště mají společné. Každá změna proto nejdřív převezme, co
 * zapsaly ostatní (sync a merge.ts), teprve pak se zapíše. Co přibylo v jiné kartě, dorazí i událostí storage.
 * Smazání a načtení souboru se neslučují: začínají nové období (EPOCH_KEY) a ostatní karty svůj starý
 * postup zahodí.
 */
import { untrack } from 'svelte';
import { mergeStairs } from './migrate';
import { emptyProgress, isBlank, joinProgress, readStored, sameProgress } from './merge';
import { settings } from '../settings.svelte.ts';
import { emptyStats, type RoomStats, type StairsResult } from './roomStats';
import { unlockedIn } from './unlock';

const KEY = 'svetlo-stin.progress.v1';
/** Klíč z doby, kdy se hra jmenovala Lumen & Umbra; postup se z něj převezme. */
const LEGACY_KEY = 'lumen-umbra.progress.v1';
/**
 * Období postupu: náhodná značka, kterou změní jen smazání postupu a načtení souboru. Karta podle ní pozná,
 * jestli v úložišti něco chybí schválně, nebo to přepsala jiná karta. Do postupu ani do souboru nepatří.
 */
const EPOCH_KEY = 'svetlo-stin.progress.epoch';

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

/** Text pod klíčem, nebo null, když tam nic není nebo je úložiště nedostupné. */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Zapíše text pod klíč; false, když to nejde (plné nebo nedostupné úložiště). */
function put(key: string, text: string): boolean {
  try {
    localStorage.setItem(key, text);
    return true;
  } catch {
    return false;
  }
}

/** Text postupu, který tahle karta v úložišti naposledy viděla nebo zapsala. */
let known: string | null = null;
/** Období, do kterého postup v téhle kartě patří. */
let epoch: string | null = null;

/** Načte postup z prohlížeče (i ze starého klíče) a převede staré číslování komnat; při chybě začne načisto. */
function load(): ProgressData {
  epoch = read(EPOCH_KEY);
  known = read(KEY);
  const stored = readStored(known ?? read(LEGACY_KEY));
  if (!stored) return emptyProgress();
  if (stored.older) {
    // Postup ze staršího rozvržení komnat: komnaty dostaly nová čísla a hned se uloží.
    const text = JSON.stringify(stored.data);
    if (put(KEY, text)) known = text;
  }
  return stored.data;
}

/** Postup hráče (načtený při startu). Jen ke čtení: měnit ho přes funkce níže, ať se uloží. */
export const progress: ProgressData = $state(load());

/** Poslední stav, který tahle karta s úložištěm sdílela: rozdíl proti němu je její vlastní přírůstek. */
let base: ProgressData = progressSnapshot();

/** Kdo chce vědět o každé změně postupu (průběžné ukládání do souboru s postupem). */
const saveListeners = new Set<() => void>();
/** Kdo chce vědět, že postup v jiné kartě někdo smazal nebo nahradil souborem. */
const replaceListeners = new Set<() => void>();

/** Zavolá fn po každém uložení postupu, i když ho uložila jiná karta; vrací funkci, která odběr zruší. */
export function onProgressSaved(fn: () => void): () => void {
  saveListeners.add(fn);
  return () => saveListeners.delete(fn);
}

/** Zavolá fn, když postup v jiné kartě někdo smazal nebo nahradil souborem; vrací funkci, která odběr zruší. */
export function onProgressReplaced(fn: () => void): () => void {
  replaceListeners.add(fn);
  return () => replaceListeners.delete(fn);
}

/** Obyčejná kopie postupu (pro zápis do souboru). */
export function progressSnapshot(): ProgressData {
  return $state.snapshot(progress) as ProgressData;
}

/** Přepíše celý postup v paměti jiným, i s poli, která tahle verze hry nezná. */
function assign(next: ProgressData): void {
  const now = progress as unknown as Record<string, unknown>;
  for (const key of Object.keys(now)) if (!(key in next)) delete now[key];
  // Kopie, ať postup nesdílí objekty s base: podle rozdílu mezi nimi se počítá vlastní přírůstek.
  Object.assign(now, structuredClone(next));
}

/** Zapíše postup do prohlížeče. Když to nejde, vydrží do zavření stránky a zkusí se to při další změně. */
function write(): void {
  const text = JSON.stringify(progress);
  if (!put(KEY, text)) return;
  known = text;
  base = progressSnapshot();
}

/**
 * Převezme, co do úložiště od posledně zapsaly jiné karty. Vrací, co se stalo: nic, postup téhož hráče se
 * sloučil, nebo ho jiná karta smazala či nahradila souborem.
 * Čte se vždy to, co v úložišti je teď, ne obsah události: ta může přijít pozdě, až po dalším zápisu.
 */
function sync(): 'same' | 'joined' | 'replaced' {
  const text = read(KEY);
  // Nové období bez nového postupu: jiná karta právě zapisuje, postup dorazí hned po značce.
  if (text === known) return 'same';
  const mark = read(EPOCH_KEY);
  const changed = mark !== epoch;
  const stored = readStored(text);
  known = text;
  epoch = mark;
  // Vyčištěné nebo poškozené úložiště: postup v téhle kartě je jediný, který zbyl, a příště se zapíše celý.
  if (!stored) return 'same';
  const theirs = stored.data;
  // Starší verze hry období nezná a slučovat neumí: prázdný postup od ní znamená, že ho v ní někdo smazal.
  const replaced = changed || (stored.older && isBlank(theirs));
  if (replaced || theirs.layout > progress.layout) {
    // Postup z novější verze (vyšší rozvržení) už tenhle obsahuje a může mít jiná čísla komnat: jen převzít.
    assign(theirs);
    base = theirs;
    if (replaced) for (const fn of replaceListeners) fn();
    return replaced ? 'replaced' : 'joined';
  }
  const mine = progressSnapshot();
  assign(joinProgress(base, mine, theirs));
  base = joinProgress(base, base, theirs);
  return 'joined';
}

/** Změna postupu: převezme cizí zápisy, provede ji a všechno zapíše. Volá se i z efektů, proto untrack. */
function change(edit: () => void): void {
  untrack(() => {
    sync();
    edit();
    write();
    for (const fn of saveListeners) fn();
  });
}

/** Nahradí postup jiným: nové období, ať ho ostatní karty nesloučí se starým. */
function replace(next: ProgressData): void {
  untrack(() => {
    assign(next);
    // Značka jde před postupem: karta, která ji uvidí první, na postup počká (sync). Stejný postup období nemění.
    if (JSON.stringify(progress) !== read(KEY)) {
      const mark = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      if (put(EPOCH_KEY, mark)) epoch = mark;
    }
    write();
    for (const fn of saveListeners) fn();
  });
}

/** Postup změnila jiná karta: převzít ho hned, ať mapa i Kodex ukážou totéž ve všech kartách. */
function takeOver(): void {
  untrack(() => {
    if (sync() !== 'joined') return;
    // Cizí zápis přepsal něco, o čem ta karta nevěděla: vrátit to do úložiště.
    const stored = readStored(known);
    if (!stored || stored.older || !sameProgress(stored.data, progressSnapshot())) write();
    for (const fn of saveListeners) fn();
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === EPOCH_KEY) takeOver();
  });
  // Stránka vrácená z historie (tlačítko Zpět) události zmeškala.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) takeOver();
  });
}

/** Nahradí postup v prohlížeči jiným (načteným ze souboru). */
export function replaceProgress(data: ProgressData): void {
  replace({ ...emptyProgress(), ...data });
}

/** Píseň, kterou hráč napsal Srdci v poslední komnatě: zpívá ji epilog a mapa ji ukáže i později. */
export function recordSong(lines: readonly number[]): void {
  change(() => {
    progress.song = [...lines];
  });
}

/** Jméno pro přehled třídy. */
export function setName(name: string): void {
  change(() => {
    progress.name = name.trim().slice(0, 40);
  });
}

/** Hráč vstoupil do komnaty (přehled třídy pak ukáže, kde se zasekl). */
export function recordEntry(levelId: string): void {
  change(() => {
    const st = progress.stats[levelId] ?? emptyStats();
    progress.stats[levelId] = { ...st, entered: st.entered + 1 };
  });
}

/** Nápověda se zapíše hned: přehled třídy pak ukáže i nápovědy těch, kdo komnatu nedokončili. */
export function recordHint(levelId: string, step: boolean): void {
  change(() => {
    const st = progress.stats[levelId] ?? emptyStats();
    progress.stats[levelId] = { ...st, hints: st.hints + 1, stepHints: st.stepHints + (step ? 1 : 0) };
  });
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
  change(() => {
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
  });
}

/** Strážce schodů do patra `floor` (číslice patra): kolik z `total` otázek hráč trefil napoprvé. */
export function recordStairs(floor: string, clean: number, total: number): void {
  change(() => {
    const fresh: StairsResult = { clean, total, tries: 1 };
    const prev = progress.stairs?.[floor];
    progress.stairs = { ...progress.stairs, [floor]: prev ? mergeStairs(prev, fresh) : fresh };
  });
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
  change(() => {
    progress.seen.push(...fresh.filter((id) => !progress.seen.includes(id)));
  });
}

/** Smaže celý postup v prohlížeči (Nastavení). Číslování komnat zůstane aktuální. */
export function resetProgress(): void {
  replace(emptyProgress());
}
