/**
 * Rejstřík všech komnat: skládá patra z act1.ts–act6.ts (act6 je krátké Finále), určuje pořadí (základní cesta, Hlubší
 * síně), čísla bran a kam se jde po vyřešení. instantiate připraví komnatu ke hraní (vylosuje úlohy).
 * Používá ho skoro celá hra: navigace, postup (game/progress/), mapa, schody, učitelský režim.
 */
import { ACT_I } from './act1';
import { ACT_II } from './act2';
import { ACT_III } from './act3';
import { ACT_IV } from './act4';
import { ACT_V } from './act5';
import { ACT_F } from './act6';
import { kodexById } from './kodex';
import { localize, tr } from '../i18n';
import type { Rng } from '../core/random';
import type { ActDef, LevelDef, PuzzleLevel } from './types';

/** Patra observatoře v jazyce hry (i to, co vylosují generátory a kvízy). Poslední je Finále. */
export const ACTS: ActDef[] = localize([ACT_I, ACT_II, ACT_III, ACT_IV, ACT_V, ACT_F]);

/** Všechny komnaty: po patrech, v každém patře podle čísla. */
export const LEVELS: LevelDef[] = ACTS.flatMap((a) => a.levels);

/** Brána základní cesty má v patrech I až V číslo 7, velká brána Hlubších síní 15. Finále viz ActDef.gate. */
export const GATE = 7;
/** Číslo velké brány Hlubších síní (viz GATE). */
export const GREAT_GATE = 15;
/** Kolik míst pro komnaty má patro: tolik, kolik rozliší čtyři strany glyfu (0000 až 1111). */
export const ROOMS_PER_FLOOR = 16;

/** Číslo komnaty v patře (zároveň hodnota glyfu na mapě): "II-7" → 7. */
export function roomNumber(id: string): number {
  return Number(id.slice(id.indexOf('-') + 1));
}

/** Číslo brány patra: 7, u krátkého Finále 3. */
export const gateNumber = (act: ActDef): number => act.gate ?? GATE;

/** Brána patra (7, ve Finále 3) nebo velká brána Hlubších síní (15). */
export function isGateRoom(id: string): boolean {
  const n = roomNumber(id);
  return n === GREAT_GATE || n === (ACTS.find((a) => a.numeral === id.slice(0, id.indexOf('-')))?.gate ?? GATE);
}

/** Hlubší síně (8–15) jsou nepovinné a otevírají se po bráně patra. */
export function isAdvanced(id: string): boolean {
  return roomNumber(id) > GATE;
}

/** Základní cesta celou observatoří: 0–7 v každém patře (0 = nultá komnata, 7 = brána), ve Finále 0–3. */
export const BASIC_PATH: LevelDef[] = LEVELS.filter((l) => !isAdvanced(l.id));

/** Komnata podle id (undefined, když neexistuje, třeba ze starého souboru postupu). */
export function getLevel(id: string): LevelDef | undefined {
  return LEVELS.find((l) => l.id === id);
}

/** Patro, do kterého komnata patří; neznámé id spadne na první patro. */
export function actOf(id: string): ActDef {
  return ACTS.find((a) => a.levels.some((l) => l.id === id)) ?? ACTS[0];
}

/** Komnaty základní cesty patra (0–7). */
export function basicRooms(act: ActDef): LevelDef[] {
  return act.levels.filter((l) => !isAdvanced(l.id));
}

/** Komnaty Hlubších síní patra (8–15). */
export function advancedRooms(act: ActDef): LevelDef[] {
  return act.levels.filter((l) => isAdvanced(l.id));
}

/** Je to krátké Finále? Není to další patro: jmenuje se jinak a po jeho bráně přijde epilog. */
export const isFinale = (act: { numeral: string }): boolean => act.numeral === 'F';
/** Jméno patra na začátku věty nebo popisku: „Patro IV“, závěr hry má číslo F a jmenuje se „Finále“. */
export const floorName = (act: { numeral: string }): string => (isFinale(act) ? tr('Finále') : tr`Patro ${act.numeral}`);

/** Má patro celou základní cestu i s bránou? Rozestavěné patro ji mít nemusí. */
export function hasBasicPath(act: ActDef): boolean {
  return basicRooms(act).length === gateNumber(act) + 1;
}

/** Má patro všechny Hlubší síně 8–15? Finále je nemá. */
export function hasDeepHalls(act: ActDef): boolean {
  return advancedRooms(act).length === ROOMS_PER_FLOOR - GATE - 1;
}

/** Id brány patra (komnata 7, ve Finále 3). */
export function gateOf(act: ActDef): string {
  return `${act.numeral}-${gateNumber(act)}`;
}

/**
 * Kam vede tlačítko „Další komnata“: po základní cestě dál (brána otevře další patro),
 * v Hlubších síních na další pokročilou komnatu téhož patra. Na konci vrací null.
 */
export function nextLevelId(id: string): string | null {
  if (isAdvanced(id)) {
    const rooms = advancedRooms(actOf(id));
    const i = rooms.findIndex((l) => l.id === id);
    return rooms[i + 1]?.id ?? null;
  }
  const i = BASIC_PATH.findIndex((l) => l.id === id);
  return i >= 0 ? (BASIC_PATH[i + 1]?.id ?? null) : null;
}

/**
 * Kam pošle vítězná deska vyřešené komnaty: jako nextLevelId, jen velká brána (15) vrací hráče
 * na základní cestu, k první komnatě, kterou ještě neotevřel (napříč patry). Hlubší síně patra
 * jsou po ní celé. Null, když je celá základní cesta hotová.
 */
export function nextAfterSolved(id: string, done: (id: string) => boolean): string | null {
  if (roomNumber(id) !== GREAT_GATE) return nextLevelId(id);
  return BASIC_PATH.find((l) => !done(l.id))?.id ?? null;
}

/** Do nulté komnaty patra se vstupuje po schodech (karta patra a Strážce schodů), kromě úplně první. */
export function entersByStairs(id: string): boolean {
  return roomNumber(id) === 0 && ACTS.indexOf(actOf(id)) > 0;
}

/** Leží komnata to v pozdějším patře než from? Deska pak místo Další komnaty nabídne Další patro. */
export function isLaterFloor(from: string, to: string): boolean {
  return ACTS.indexOf(actOf(to)) > ACTS.indexOf(actOf(from));
}

/** Poslední komnata hry (brána Finále): po ní přijde epilog. */
export function endsGame(id: string): boolean {
  return id === gateOf(ACTS[ACTS.length - 1]);
}

/**
 * Vylosuje config hádanky, má-li komnata generate. Větve se opakují schválně: TypeScript tak u každého
 * archetypu ví, že generate vrací config stejného typu.
 */
function instantiatePuzzle(level: PuzzleLevel, rng: Rng): PuzzleLevel {
  switch (level.kind) {
    case 'altar':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'inscription':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'cascade':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'tide':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'gate':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'table':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'mask':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'healer':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'mosaic':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'song':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
    case 'machine':
      return level.generate ? { ...level, config: level.generate(rng) } : level;
  }
}

/** Komnata připravená ke hraní: u komnat na procvičování s nově vylosovanými úlohami. */
export function instantiate(level: LevelDef, rng: Rng = Math.random): LevelDef {
  if (level.kind === 'mixed') {
    // Kvíz části nese jméno celé komnaty (záznam Kodexu), ne obecnou „Zkoušku“.
    const quizTitle = (level.kodex && kodexById(level.kodex)?.ancientName) || level.title;
    return { ...level, parts: level.parts.map((p, k) => ({ ...instantiatePuzzle(p, rng), quizTitle: p.quizTitle ?? quizTitle, more: k + 1 < level.parts.length })) };
  }
  return instantiatePuzzle(level, rng);
}

/** Hádanky komnaty: u smíšené její části, jinak komnata sama. */
export function partsOf(level: LevelDef): PuzzleLevel[] {
  return level.kind === 'mixed' ? level.parts : [level];
}
