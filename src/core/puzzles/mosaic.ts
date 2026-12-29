/**
 * Archetyp „Mozaika“ (patro V, Archiv Hlasů): záznam barvy, obrazu a zvuku čísly. Druhy úloh:
 *  - draw:   nakreslit obraz do mřížky podle glyfů nebo podle krátkého zápisu (splní se sám),
 *  - levels: nastavit výšky měření podle vlny nebo podle glyfů a potvrdit,
 *  - shelf:  vybrat jemnost a počet krystalů (u barevného obrazu bloky jasu a barvy) tak, aby se záznam vešel
 *            na polici a byl nejvěrnější,
 *  - runs:   zapsat řadu bodů krátkým zápisem (délky úseků) a potvrdit,
 *  - mix:    namíchat barvu ze tří světel na glyfových kotoučích a potvrdit,
 *  - choice: předpověď nebo rozhodnutí z několika možností,
 *  - walk:   jít po policích podle adres, které na nich leží (splní se sám),
 *  - decode: číst zprávu bez mezer podle stromu kódů (splní se sám),
 *  - plant:  rozmístit písmena na strom tak, aby byla zpráva nejkratší, a potvrdit,
 *  - estimate: vybrat, z čeho odhad vychází, a řád výsledku a potvrdit.
 * Čistě funkční: act() vrací nový stav a události, edit() jen změnu desky (volná hra).
 * Stav drží game/archetypes/mosaicGame.svelte.ts, kreslí ui/mosaic/, texty skládá game/words/mosaicWords.ts.
 */
import { PHOTO_SIZE, channelOf, nearestLevel, photoError, pictureError, runsOf, waveError, withChannel, type SceneId, type Wave } from '../media';

/** Společné texty úlohy. */
interface TaskBase {
  /** Zadání úlohy nad deskou. */
  say: string;
  /** Srdce hlas pozná a po splnění úlohy jednou udeří (V-5 a V-7). */
  beat?: true;
  /** Vlastní nápovědy (1. a 2. stisk), když část skládá různé druhy úloh; jinak platí nápovědy části. */
  hints?: readonly [string, string];
  /** Úloha, kterou brána přidala na konec části (značku dává BaseGame.addExtraTask). */
  extra?: true;
}

/** Kreslení do mřížky. Barva je číslo do palety (0 = stín); dotek barvu posune o jednu, dokola. */
export interface DrawTask extends TaskBase {
  mode: 'draw';
  width: number;
  /** Cíl po řádcích shora. */
  target: number[];
  /** Kolik barev paleta má (2 = stín a světlo, 4 = dva krystaly na bod). */
  colors: number;
  /** Podle čeho se kreslí: glyfy řádků, nebo krátký zápis (délky úseků). */
  from: 'glyphs' | 'runs';
  /** Kolik řádků shora už je nakreslených (nejdou změnit). */
  given?: number;
}

/** Výšky měření ve sloupcích. */
export interface LevelsTask extends TaskBase {
  mode: 'levels';
  /** Kolik výšek jde rozlišit (8 = tři krystaly na měření, 16 = glyf). */
  levels: number;
  target: number[];
  /** Vlna, kterou hráč měří; bez ní jsou výšky dané glyfy. */
  wave?: Wave;
}

/**
 * Co na polici leží: obraz (jemnost = body na stranu), zvuk (jemnost = počet měření), nebo barevný obraz PHOTO
 * zapsaný jako jas a barva zvlášť. Ten má místo jemnosti stranu bloku se společným jasem a místo krystalů
 * stranu bloku se společnou barvou (1 = každý bod má své).
 */
export type Shelved = { kind: 'picture'; scene: SceneId } | { kind: 'sound'; wave: Wave } | { kind: 'color' };

/** Rozpočet police: nejvěrnější záznam, který se vejde. */
export interface ShelfTask extends TaskBase {
  mode: 'shelf';
  record: Shelved;
  /** Kolik oktáv police unese. */
  capacity: number;
  /** Volby jemnosti (body na stranu mřížky, počet měření, nebo blok jasu). */
  sizes: number[];
  /** Volby krystalů na bod nebo na měření, nebo blok barvy. */
  depths: number[];
  /** Velikost se ukáže až po uložení: hráč ji musí odhadnout předem. */
  hidden?: boolean;
}

/** Krátký zápis: délky úseků řady. */
export interface RunsTask extends TaskBase {
  mode: 'runs';
  cells: number[];
}

/**
 * Míchání barvy ze tří světel. Hráč míchá podle dlaždice s barvou, slova si může vyžádat; blind = jen podle
 * slov a výsledná barva se ukáže až po potvrzení. Kanály cíle jsou z LIGHT_LEVELS a hráčova síla platí za tu
 * nejbližší, takže je cíl dosažitelný právě jedním způsobem a oko na něj stačí.
 */
export interface MixTask extends TaskBase {
  mode: 'mix';
  value: number;
  blind?: boolean;
}

/** Co karta možnosti ukazuje vedle popisku. */
export type ChoiceView =
  | { kind: 'color'; value: number }
  /** Řada bodů. */
  | { kind: 'cells'; width: number; cells: number[] }
  | { kind: 'wave'; wave: Wave; count?: number }
  | { kind: 'shelves'; shelves: AddressShelf[] };

export interface ChoiceOption {
  label: string;
  /** Druhý řádek karty (velikost, popis barvy slovy). */
  note?: string;
  view?: ChoiceView;
  /** Proč je možnost špatně (u správné prázdné). */
  why: string;
}

/** Předpověď nebo rozhodnutí. */
export interface ChoiceTask extends TaskBase {
  mode: 'choice';
  options: ChoiceOption[];
  correct: number;
  /** Obrázek k otázce (kód barvy, předloha…). */
  show?: ChoiceView | { kind: 'code'; text: string };
  /** Ukázka kroku: proč právě ta možnost. */
  because: string;
  /** Rozhodnutí, které by šlo proklikat: po chybné volbě přidá brána patra podobnou úlohu s jinými čísly (DD-09). */
  retry?: true;
}

/** Police s adresou at: leží na ní písmeno, číslo další police, nebo obojí. Bez next cesta končí. */
export interface AddressShelf {
  at: number;
  char?: string;
  next?: number;
}
/** Cesta po policích od start, dokud nějaká police neposílá dál. */
export interface WalkTask extends TaskBase {
  mode: 'walk';
  shelves: AddressShelf[];
  start: number;
}

/** Čtení zprávy bez mezer: písmena na listech stromu, kód je cesta od kořene (0 vlevo, 1 vpravo). */
export interface DecodeTask extends TaskBase {
  mode: 'decode';
  codes: { char: string; code: string }[];
  text: string;
}
/** Písmena na stromu: codes jsou listy od nejkratší cesty, order říká, které písmeno na nich na začátku sedí. */
export interface PlantTask extends TaskBase {
  mode: 'plant';
  codes: string[];
  letters: { char: string; count: number }[];
  order: number[];
  /** Délka zprávy se ukáže až po potvrzení. */
  hidden?: boolean;
}
/** Odhad: základ (z čeho vyjít) a řád výsledku. */
export interface EstimateTask extends TaskBase {
  mode: 'estimate';
  bases: { label: string; why: string }[];
  base: number;
  /** Výsledky vzestupně, každý desetkrát větší. */
  values: string[];
  value: number;
  /** Výpočet, který se ukáže po uložení a v ukázce kroku. */
  sum: string;
}

export type MosaicTask = WalkTask | DecodeTask | PlantTask | EstimateTask | DrawTask | LevelsTask | ShelfTask | RunsTask | MixTask | ChoiceTask;

export interface MosaicConfig {
  tasks: MosaicTask[];
  /** Zásoba pro zkoušku navíc v bráně tam, kde by los dal pokaždé totéž (V-7: obraz je vždy srdce). */
  spare?: MosaicTask[];
}

/** Rozehraná Mozaika (neměnná). Pole patří k druhu rozpracované úlohy, ostatní čekají prázdná. */
export interface MosaicState {
  step: number;
  /** draw: barvy bodů po řádcích. */
  cells: number[];
  /** levels: výšky sloupců; runs: délky úseků. */
  values: number[];
  /** shelf: pořadí zvolené jemnosti a počtu krystalů; estimate: základ a výsledek (−1 = zatím nic). */
  size: number;
  depth: number;
  /** mix: nastavená barva RRGGBB. */
  color: number;
  /**
   * walk: adresy polic, přes které hráč prošel (první je start); decode: přečtená písmena (pořadí listů);
   * plant: které písmeno sedí na kterém listu.
   */
  trail: number[];
  /** choice: možnosti, které hráč už zkusil špatně; walk: police, které nejsou na řadě. */
  tried: number[];
  moves: number;
  mistakes: number;
  /** draw: doteky, které pokazily bod, co už seděl. */
  strays: number;
  complete: boolean;
}

/** Co hráč na desce udělal. */
export type MosaicAction =
  | { do: 'paint'; cell: number }
  | { do: 'set'; index: number; value: number }
  | { do: 'choose'; param: 'size' | 'depth'; index: number }
  | { do: 'color'; value: number }
  | { do: 'pick'; option: number }
  | { do: 'go'; shelf: number }
  /** decode: písmeno na listu; plant: posunout písmeno listu o místo blíž ke kořeni. */
  | { do: 'leaf'; leaf: number }
  | { do: 'confirm' };

/** Události. step u doteků = úloha, které se dotek týkal: po tom posledním už stav ukazuje další (KS-14). */
export type MosaicEvent =
  | { type: 'paint'; step: number; cell: number; color: number }
  | { type: 'set'; index: number; value: number }
  | { type: 'choose'; param: 'size' | 'depth'; index: number }
  | { type: 'color'; value: number }
  /** Kreslení: druhý a další dotek, který pokazil bod, co seděl (rozzáří Nápovědu). */
  | { type: 'slip'; cell: number }
  | { type: 'pick'; step: number; option: number; correct: boolean }
  | { type: 'go'; step: number; shelf: number; correct: boolean }
  | { type: 'leaf'; step: number; leaf: number; correct: boolean }
  | { type: 'lift'; leaf: number }
  | { type: 'wrong' }
  | { type: 'step'; index: number }
  | { type: 'complete' };

type Result = { state: MosaicState; events: MosaicEvent[] };

/** Krok, který ukázka kroku doporučí; null = zbývá jen potvrdit. */
export type MosaicHint =
  | { cell: number; color: number }
  | { index: number; value: number }
  | { param: 'size' | 'depth'; choice: number }
  | { channel: number; value: number }
  | { option: number }
  | { shelf: number }
  | { leaf: number };

/** Police s touto adresou. */
export const shelfAt = (task: WalkTask, at: number): AddressShelf => task.shelves.find((s) => s.at === at)!;
/** Celá cesta: adresy od startu po polici, která už dál neposílá. */
export function walkPath(task: WalkTask): number[] {
  const path = [task.start];
  for (let next = shelfAt(task, task.start).next; next !== undefined && !path.includes(next); next = shelfAt(task, next).next) path.push(next);
  return path;
}
/** Písmena, která leží na policích cesty. */
export const lettersOn = (task: WalkTask, trail: readonly number[]): string => trail.map((at) => shelfAt(task, at).char ?? '').join('');

/** Zpráva jako řada krystalů bez mezer. */
export const codeStream = (task: DecodeTask, text = task.text): string => [...text].map((c) => task.codes.find((x) => x.char === c)!.code).join('');
/** Přečtená písmena. */
export const decoded = (task: DecodeTask, trail: readonly number[]): string => trail.map((k) => task.codes[k].char).join('');
/** Délka zprávy v krystalech při rozmístění order. */
export const plantCost = (task: PlantTask, order: readonly number[]): number => order.reduce((n, l, k) => n + task.letters[l].count * task.codes[k].length, 0);
/** Nejčastější písmena na nejkratší cesty. */
const plantOrder = (task: PlantTask): number[] => task.letters.map((_, k) => k).sort((a, b) => task.letters[b].count - task.letters[a].count);
export const plantBest = (task: PlantTask): number => plantCost(task, plantOrder(task));
/**
 * Nejkratší zpráva, jakou by dal strom jakéhokoli tvaru (Huffmanův postup: spojuj dva nejméně časté uzly).
 * Tvar stromu na desce je daný, generátor proto losuje jen počty, pro které je i nejlepší možný (DD-19).
 */
export function huffmanCost(counts: readonly number[]): number {
  const nodes = [...counts];
  let cost = 0;
  while (nodes.length > 1) {
    nodes.sort((a, b) => b - a);
    const joined = nodes.pop()! + nodes.pop()!;
    cost += joined;
    nodes.push(joined);
  }
  return cost;
}
/** Prohodí písmeno listu s tím o místo blíž ke kořeni. */
const lift = (order: readonly number[], leaf: number): number[] => order.map((l, k) => (k === leaf ? order[leaf - 1] : k === leaf - 1 ? order[leaf] : l));

/** Krystalů na bod podle počtu barev palety. */
export const bitsPerCell = (colors: number): number => Math.ceil(Math.log2(colors));

/** Glyfy jednoho řádku kresby: body po bitsPerCell krystalech, čtveřice za čtveřicí. */
export function rowGlyphs(task: DrawTask, row: number): number[] {
  const bits = bitsPerCell(task.colors);
  const per = 4 / bits;
  const cells = task.target.slice(row * task.width, (row + 1) * task.width);
  return Array.from({ length: Math.ceil(cells.length / per) }, (_, g) =>
    Array.from({ length: per }, (_, k) => cells[g * per + k] ?? 0).reduce((v, c) => (v << bits) | c, 0),
  );
}

/** Oktávy barevného obrazu: jas má jednu na blok light × light, barva dvě na blok color × color. */
export const colorOctaves = (light: number, color: number): { light: number; color: number } => ({
  light: (PHOTO_SIZE / light) ** 2,
  color: 2 * (PHOTO_SIZE / color) ** 2,
});
/** Velikost záznamu v krystalech: obraz má size × size bodů, zvuk size měření, barevný obraz jas a barvu zvlášť. */
export function recordBits(record: Shelved, size: number, depth: number): number {
  if (record.kind === 'color') {
    const { light, color } = colorOctaves(size, depth);
    return 8 * (light + color);
  }
  return (record.kind === 'picture' ? size * size : size) * depth;
}
/** Velikost záznamu v oktávách. */
export const octavesOf = (record: Shelved, size: number, depth: number): number => recordBits(record, size, depth) / 8;
/** Odchylka záznamu od předlohy. */
export function errorOf(record: Shelved, size: number, depth: number): number {
  if (record.kind === 'color') return photoError(size, depth);
  return record.kind === 'picture' ? pictureError(record.scene, size, depth) : waveError(record.wave, size, depth);
}

const BEST = new WeakMap<ShelfTask, { size: number; depth: number }>();
/** Nejvěrnější záznam, který se na polici vejde (pořadí voleb); při shodě ten menší. */
export function bestShelf(task: ShelfTask): { size: number; depth: number } {
  let best = BEST.get(task);
  if (!best) {
    const fits = task.sizes.flatMap((s, size) =>
      task.depths.flatMap((d, depth) => (octavesOf(task.record, s, d) <= task.capacity ? [{ size, depth, error: errorOf(task.record, s, d), bits: recordBits(task.record, s, d) }] : [])),
    );
    fits.sort((a, b) => a.error - b.error || a.bits - b.bits);
    best = { size: fits[0].size, depth: fits[0].depth };
    BEST.set(task, best);
  }
  return best;
}

/** Úloha, která se právě řeší (po dokončení null). */
export const currentTask = (cfg: MosaicConfig, st: MosaicState): MosaicTask | null => (st.complete ? null : (cfg.tasks[st.step] ?? null));
/** Úloha na desce: po dokončení zůstává poslední. */
export const shownTask = (cfg: MosaicConfig, st: MosaicState): MosaicTask => cfg.tasks[Math.min(st.step, cfg.tasks.length - 1)];

/** Délky úseků řady (krátký zápis). */
export const runLengths = (cells: number[]): number[] => runsOf(cells).map((r) => r.length);

/** Prázdná deska úlohy: tma, výšky na nule, první volby (nejmenší, u barevného obrazu nic nezahozeno). */
function blank(task: MosaicTask | undefined): Pick<MosaicState, 'cells' | 'values' | 'size' | 'depth' | 'color' | 'trail' | 'tried' | 'strays'> {
  const base = { cells: [], values: [], size: 0, depth: 0, color: 0, trail: [], tried: [], strays: 0 };
  if (task?.mode === 'walk') return { ...base, trail: [task.start] };
  if (task?.mode === 'plant') return { ...base, trail: [...task.order] };
  if (task?.mode === 'estimate') return { ...base, size: -1, depth: -1 };
  if (task?.mode === 'draw') return { ...base, cells: task.target.map((c, k) => (k < (task.given ?? 0) * task.width ? c : 0)) };
  if (task?.mode === 'levels') return { ...base, values: task.target.map(() => 0) };
  if (task?.mode === 'runs') return { ...base, values: runLengths(task.cells).map(() => 1) };
  return base;
}

/** Vyřešená deska úlohy. */
export function solvedBoard(task: MosaicTask): Partial<MosaicState> {
  switch (task.mode) {
    case 'draw':
      return { cells: [...task.target] };
    case 'levels':
      return { values: [...task.target] };
    case 'runs':
      return { values: runLengths(task.cells) };
    case 'shelf':
      return bestShelf(task);
    case 'mix':
      return { color: task.value };
    case 'walk':
      return { trail: walkPath(task), tried: [] };
    case 'decode':
      return { trail: [...task.text].map((c) => task.codes.findIndex((x) => x.char === c)), tried: [] };
    case 'plant':
      return { trail: plantOrder(task) };
    case 'estimate':
      return { size: task.base, depth: task.value };
    case 'choice':
      return { tried: [] };
  }
}

export function initMosaic(cfg: MosaicConfig): MosaicState {
  return { step: 0, ...blank(cfg.tasks[0]), moves: 0, mistakes: 0, complete: false };
}

/** Sedí deska se zadáním? */
export function isRight(task: MosaicTask, st: MosaicState): boolean {
  switch (task.mode) {
    case 'draw':
      return task.target.every((c, k) => st.cells[k] === c);
    case 'levels':
      return task.target.every((v, k) => st.values[k] === v);
    case 'runs':
      return runLengths(task.cells).every((v, k) => st.values[k] === v);
    case 'shelf': {
      const best = bestShelf(task);
      return st.size === best.size && st.depth === best.depth;
    }
    case 'mix':
      return offChannel(task, st.color) < 0;
    case 'plant':
      return plantCost(task, st.trail) === plantBest(task);
    case 'estimate':
      return st.size === task.base && st.depth === task.value;
    case 'walk':
    case 'decode':
    case 'choice':
      return false;
  }
}

/** První světlo, které svítí jinak silně, než má; −1 = barva sedí. */
export const offChannel = (task: MixTask, color: number): number => [0, 1, 2].findIndex((k) => nearestLevel(channelOf(color, k)) !== channelOf(task.value, k));

/** Úloha se splní sama, potvrzení nemá. */
export const selfDone = (task: MosaicTask): boolean => task.mode === 'draw' || task.mode === 'choice' || task.mode === 'walk' || task.mode === 'decode';
/** Jde úlohu potvrdit? Odhad chce napřed základ i výsledek. */
export const canConfirm = (task: MosaicTask, st: MosaicState): boolean => !selfDone(task) && !(task.mode === 'estimate' && (st.size < 0 || st.depth < 0));

/** Největší délka úseku: víc jeden glyf nezapíše. */
export const MAX_RUN = 15;

/** Změna desky bez počítání (i ve volné hře); null = tah tady nejde nebo nic nemění. */
export function edit(task: MosaicTask, st: MosaicState, a: MosaicAction): { state: MosaicState; event: MosaicEvent } | null {
  if (a.do === 'paint' && task.mode === 'draw') {
    if (a.cell < (task.given ?? 0) * task.width || a.cell >= task.target.length) return null;
    const color = (st.cells[a.cell] + 1) % task.colors;
    return { state: { ...st, cells: st.cells.map((c, k) => (k === a.cell ? color : c)) }, event: { type: 'paint', step: st.step, cell: a.cell, color } };
  }
  if (a.do === 'set' && (task.mode === 'levels' || task.mode === 'runs')) {
    if (a.index < 0 || a.index >= st.values.length) return null;
    const [min, max] = task.mode === 'levels' ? [0, task.levels - 1] : [1, MAX_RUN];
    const value = Math.max(min, Math.min(max, Math.round(a.value)));
    if (st.values[a.index] === value) return null;
    return { state: { ...st, values: st.values.map((v, k) => (k === a.index ? value : v)) }, event: { type: 'set', index: a.index, value } };
  }
  if (a.do === 'leaf' && task.mode === 'plant') {
    if (a.leaf < 1 || a.leaf >= task.codes.length) return null;
    return { state: { ...st, trail: lift(st.trail, a.leaf) }, event: { type: 'lift', leaf: a.leaf } };
  }
  if (a.do === 'choose' && (task.mode === 'shelf' || task.mode === 'estimate')) {
    const list = task.mode === 'estimate' ? (a.param === 'size' ? task.bases : task.values) : a.param === 'size' ? task.sizes : task.depths;
    if (a.index < 0 || a.index >= list.length || st[a.param] === a.index) return null;
    return { state: { ...st, [a.param]: a.index }, event: { type: 'choose', param: a.param, index: a.index } };
  }
  if (a.do === 'go' && task.mode === 'walk') {
    // Volná hra: kdo jde po adresách, pokračuje v cestě; jiná police začne cestu novou.
    const at = task.shelves[a.shelf]?.at;
    if (at === undefined) return null;
    const onward = shelfAt(task, st.trail[st.trail.length - 1]).next === at && !st.trail.includes(at);
    return { state: { ...st, trail: onward ? [...st.trail, at] : [at] }, event: { type: 'go', step: st.step, shelf: a.shelf, correct: true } };
  }
  if (a.do === 'color' && task.mode === 'mix') {
    const value = a.value & 0xffffff;
    return value === st.color ? null : { state: { ...st, color: value }, event: { type: 'color', value } };
  }
  return null;
}

/** Úloha splněná: další začíná prázdná; po poslední zůstane vidět vyřešená deska. */
function advance(cfg: MosaicConfig, st: MosaicState, events: MosaicEvent[]): Result {
  events.push({ type: 'step', index: st.step });
  const step = st.step + 1;
  if (step < cfg.tasks.length) return { state: { ...st, ...blank(cfg.tasks[step]), step }, events };
  events.push({ type: 'complete' });
  return { state: { ...st, step, complete: true }, events };
}

/**
 * Tah hráče. Kreslení počítá každý dotek a splní se samo; měření, police, krátký zápis a barva se
 * nastavují zdarma a tah je potvrzení; u volby je tah každá zkoušená možnost.
 */
export function act(cfg: MosaicConfig, st: MosaicState, a: MosaicAction): Result {
  const task = currentTask(cfg, st);
  if (!task) return { state: st, events: [] };
  if (a.do === 'pick') {
    if (task.mode !== 'choice' || a.option < 0 || a.option >= task.options.length || st.tried.includes(a.option)) return { state: st, events: [] };
    const correct = a.option === task.correct;
    const events: MosaicEvent[] = [{ type: 'pick', step: st.step, option: a.option, correct }];
    if (correct) return advance(cfg, { ...st, moves: st.moves + 1 }, events);
    return { state: { ...st, moves: st.moves + 1, mistakes: st.mistakes + 1, tried: [...st.tried, a.option] }, events };
  }
  if (a.do === 'go') {
    const at = task.mode === 'walk' ? task.shelves[a.shelf]?.at : undefined;
    if (task.mode !== 'walk' || at === undefined || at === st.trail[st.trail.length - 1] || st.tried.includes(a.shelf)) return { state: st, events: [] };
    const correct = shelfAt(task, st.trail[st.trail.length - 1]).next === at;
    const events: MosaicEvent[] = [{ type: 'go', step: st.step, shelf: a.shelf, correct }];
    if (!correct) return { state: { ...st, moves: st.moves + 1, mistakes: st.mistakes + 1, tried: [...st.tried, a.shelf] }, events };
    const next = { ...st, moves: st.moves + 1, trail: [...st.trail, at], tried: [] };
    return shelfAt(task, at).next === undefined ? advance(cfg, next, events) : { state: next, events };
  }
  if (a.do === 'leaf' && task.mode === 'decode') {
    if (a.leaf < 0 || a.leaf >= task.codes.length || st.tried.includes(a.leaf)) return { state: st, events: [] };
    const correct = task.codes[a.leaf].char === task.text[st.trail.length];
    const events: MosaicEvent[] = [{ type: 'leaf', step: st.step, leaf: a.leaf, correct }];
    if (!correct) return { state: { ...st, moves: st.moves + 1, mistakes: st.mistakes + 1, tried: [...st.tried, a.leaf] }, events };
    const next = { ...st, moves: st.moves + 1, trail: [...st.trail, a.leaf], tried: [] };
    return next.trail.length === task.text.length ? advance(cfg, next, events) : { state: next, events };
  }
  if (a.do === 'confirm') {
    if (!canConfirm(task, st)) return { state: st, events: [] };
    const next = { ...st, moves: st.moves + 1 };
    return isRight(task, st) ? advance(cfg, next, []) : { state: { ...next, mistakes: st.mistakes + 1 }, events: [{ type: 'wrong' }] };
  }
  const done = edit(task, st, a);
  if (!done) return { state: st, events: [] };
  if (task.mode !== 'draw' || a.do !== 'paint') return { state: done.state, events: [done.event] };
  const strays = st.strays + (st.cells[a.cell] === task.target[a.cell] ? 1 : 0);
  const events: MosaicEvent[] = [done.event];
  if (strays > 1 && strays > st.strays) events.push({ type: 'slip', cell: a.cell });
  const next = { ...done.state, strays, moves: st.moves + 1 };
  return isRight(task, next) ? advance(cfg, next, events) : { state: next, events };
}

/** Nejmenší možný počet tahů. */
export function par(cfg: MosaicConfig): number {
  return cfg.tasks.reduce((sum, t) => {
    if (t.mode === 'walk') return sum + walkPath(t).length - 1;
    if (t.mode === 'decode') return sum + t.text.length;
    if (t.mode !== 'draw') return sum + 1;
    return sum + t.target.slice((t.given ?? 0) * t.width).reduce((s, c) => s + c, 0);
  }, 0);
}

/** První věc, která nesedí; null = všechno sedí a zbývá potvrdit. */
export function hint(cfg: MosaicConfig, st: MosaicState): MosaicHint | null {
  const task = currentTask(cfg, st);
  if (!task) return null;
  switch (task.mode) {
    case 'draw': {
      const cell = task.target.findIndex((c, k) => st.cells[k] !== c);
      return cell < 0 ? null : { cell, color: task.target[cell] };
    }
    case 'levels':
    case 'runs': {
      const want = task.mode === 'levels' ? task.target : runLengths(task.cells);
      const index = want.findIndex((v, k) => st.values[k] !== v);
      return index < 0 ? null : { index, value: want[index] };
    }
    case 'shelf': {
      const best = bestShelf(task);
      if (st.size !== best.size) return { param: 'size', choice: best.size };
      return st.depth !== best.depth ? { param: 'depth', choice: best.depth } : null;
    }
    case 'mix': {
      const channel = offChannel(task, st.color);
      return channel < 0 ? null : { channel, value: channelOf(task.value, channel) };
    }
    case 'walk': {
      const next = shelfAt(task, st.trail[st.trail.length - 1]).next;
      return { shelf: task.shelves.findIndex((s) => s.at === next) };
    }
    case 'decode':
      return { leaf: task.codes.findIndex((x) => x.char === task.text[st.trail.length]) };
    case 'plant': {
      if (isRight(task, st)) return null;
      const count = (k: number): number => task.letters[st.trail[k]].count;
      return { leaf: st.trail.findIndex((_, k) => k > 0 && count(k) > count(k - 1)) };
    }
    case 'estimate':
      if (st.size !== task.base) return { param: 'size', choice: task.base };
      return st.depth !== task.value ? { param: 'depth', choice: task.value } : null;
    case 'choice':
      return { option: task.correct };
  }
}

/** Tah, který provede ukázaný krok. */
export function hintAction(st: MosaicState, h: MosaicHint): MosaicAction {
  if ('cell' in h) return { do: 'paint', cell: h.cell };
  if ('param' in h) return { do: 'choose', param: h.param, index: h.choice };
  if ('channel' in h) return { do: 'color', value: withChannel(st.color, h.channel, h.value) };
  if ('option' in h) return { do: 'pick', option: h.option };
  if ('shelf' in h) return { do: 'go', shelf: h.shelf };
  if ('leaf' in h) return { do: 'leaf', leaf: h.leaf };
  return { do: 'set', index: h.index, value: h.value };
}
