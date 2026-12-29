/**
 * Mozaika slovy (patro V): ukázka kroku s důvodem, proč záznam neprošel, jména bodů a barev pro čtečku
 * a popisky tlačítek. Čisté funkce nad úlohou a stavem. Používají je archetypes/mosaicGame.svelte.ts,
 * ui/screens/level/mosaicEvents.ts a desky v ui/mosaic/.
 */
import { CHANNELS, LIGHT_LEVELS, PALETTE, SCENES, channelOf, nearestLevel, runsOf } from '../../core/media';
import {
  bestShelf,
  colorOctaves,
  octavesOf,
  recordBits,
  rowGlyphs,
  runLengths,
  codeStream,
  decoded,
  offChannel,
  plantBest,
  plantCost,
  shelfAt,
  type DrawTask,
  type LevelsTask,
  type MixTask,
  type MosaicHint,
  type MosaicState,
  type MosaicTask,
  type RunsTask,
  type AddressShelf,
  type DecodeTask,
  type EstimateTask,
  type PlantTask,
  type ShelfTask,
  type WalkTask,
} from '../../core/puzzles/mosaic';
import { toBinaryString, toHex } from '../../core/bits';
import { plural, upFirst } from './text';
import { TIMES, tr } from '../../i18n';

const oktavy = (n: number): string => `${n} ${plural(n, 'oktáva', 'oktávy', 'oktáv')}`;
const krystaly = (n: number): string => `${n} ${plural(n, 'krystal', 'krystaly', 'krystalů')}`;

/** Jméno barvy bodu: stín a světlo, u palety čtyř barev i modrá a oranžová. */
export const cellColor = (task: DrawTask, color: number): string => (task.colors === 2 ? (color ? tr('světlo') : tr('stín')) : PALETTE[color].name);

/** Bod mřížky pro čtečku: „řádek 3, bod 5“ (shora a zleva). */
export const cellName = (task: DrawTask, cell: number): string => tr`řádek ${Math.floor(cell / task.width) + 1}, bod ${(cell % task.width) + 1}`;

/** Úseky řady slovy: „3 stíny, 2 světla“. */
export const runWords = (cells: readonly number[]): string =>
  runsOf(cells)
    .map((r) => `${r.length} ${r.color ? plural(r.length, 'světlo', 'světla', 'světel') : plural(r.length, 'stín', 'stíny', 'stínů')}`)
    .join(', ');

/** Předloha řádku slovy: glyfy, nebo krátký zápis. */
export function rowWords(task: DrawTask, row: number): string {
  if (task.from === 'runs') return runWords(task.target.slice(row * task.width, (row + 1) * task.width));
  return rowGlyphs(task, row)
    .map((g) => toHex(g))
    .join(' ');
}

/** Síla kanálu slovy; hra míchá jen z těchhle pěti. */
const STRENGTH_NAMES = [tr('nic'), tr('trochu'), tr('půl'), tr('hodně'), tr('naplno')];
export const STRENGTHS: readonly { value: number; name: string }[] = LIGHT_LEVELS.map((value, k) => ({ value, name: STRENGTH_NAMES[k] }));
/** Jméno síly; hodnota mezi silami platí za tu nejbližší, stejně jako v úloze (isRight). */
export const strengthName = (v: number): string => STRENGTHS.find((s) => s.value === nearestLevel(v))!.name;
/** Barva slovy: „červená naplno, zelená půl, modrá nic“. */
export const colorWords = (color: number): string => CHANNELS.map((c, k) => `${c.name} ${strengthName(channelOf(color, k))}`).join(', ');
/** Míchání okem: první nápověda, postup. */
export const MIX_LOOK = tr('Měň jedno světlo po druhém a sleduj, jestli se tvoje barva dlaždici blíží. Tabulka pod kotouči ukazuje pět sil.');
/** Míchání okem: druhá nápověda, barva dlaždice slovy. Totéž řekne tlačítko Popsat slovy, bez nápovědy. */
export const mixHint = (task: MixTask): string => tr`Barva slovy: ${colorWords(task.value)}. Tabulka pod kotouči řekne, který kód ke které síle patří.`;
/** Zadání úlohy pro čtečku: dlaždici s barvou nevidí, a tak ji slyší slovy (barva nesmí být jediný nosič informace). */
export const spokenSay = (task: MosaicTask): string => (task.mode === 'mix' ? spokenTile(task.say, task) : task.say);
/** Text say a za ním barva dlaždice slovy; poslepu dlaždice není a slova má už zadání. */
export const spokenTile = (say: string, task: MixTask): string => (task.blind ? say : tr`${say} Barva dlaždice: ${colorWords(task.value)}.`);

/** Jemnost záznamu slovy: „16 × 16 bodů“, „32 měření“, u barevného obrazu „jas po blocích 2 × 2“. */
export function sizeWords(task: ShelfTask, size: number): string {
  if (task.record.kind === 'color') return size === 1 ? tr('jas pro každý bod') : tr`jas po blocích ${size} × ${size}`;
  return task.record.kind === 'picture' ? tr`${size} × ${size} bodů` : tr`${size} měření`;
}
/** Krystaly na bod nebo na měření a kolik hodnot rozliší, u barevného obrazu „barva po blocích 2 × 2“. */
export const depthWords = (task: ShelfTask, depth: number): string => {
  if (task.record.kind === 'color') return depth === 1 ? tr('barva pro každý bod') : tr`barva po blocích ${depth} × ${depth}`;
  const n = 2 ** depth;
  const what = task.record.kind === 'picture' ? plural(n, 'odstín', 'odstíny', 'odstínů') : plural(n, 'výška', 'výšky', 'výšek');
  return `${krystaly(depth)}, ${n} ${what}`;
};
/** Kolik hodnot zvolený počet krystalů rozliší, s výpočtem pro oko: „4 krystaly na bod: 2 · 2 · 2 · 2 = 16 odstínů“ (DD-15). */
export function depthSum(task: ShelfTask, depth: number): string {
  const n = 2 ** depth;
  const picture = task.record.kind === 'picture';
  const values = `${n} ${picture ? plural(n, 'odstín', 'odstíny', 'odstínů') : plural(n, 'výška', 'výšky', 'výšek')}`;
  const sum = depth === 1 ? values : `${Array.from({ length: depth }, () => 2).join(` ${TIMES} `)} = ${values}`;
  return picture ? tr`${krystaly(depth)} na bod: ${sum}` : tr`${krystaly(depth)} na měření: ${sum}`;
}
/** Na kolik bodů platí jedno číslo bloku n × n. */
const PER_BLOCK: Readonly<Record<number, string>> = { 1: tr('na každý bod'), 2: tr('na čtyři body'), 4: tr('na šestnáct bodů') };
/** Barevný obraz: kolik zabere jas po blocích n × n, „Jedna oktáva na každý bod: 256 oktáv“. */
export const lightSum = (n: number): string => tr`Jedna oktáva ${PER_BLOCK[n]}: ${oktavy(colorOctaves(n, 1).light)}`;
/** Barevný obraz: kolik zabere barva po blocích n × n, „Dvě oktávy na čtyři body: 2 · 64 = 128 oktáv“ (DD-17). */
export const colorSum = (n: number): string => {
  const { color } = colorOctaves(1, n);
  return tr`Dvě oktávy ${PER_BLOCK[n]}: 2 ${TIMES} ${color / 2} = ${oktavy(color)}`;
};
/** Velikost záznamu na polici: „32 oktáv“, u barevného obrazu jako součet „jas 256 + barva 128 = 384 oktáv“. */
export function loadWords(task: ShelfTask, size: number, depth: number): string {
  const all = oktavy(octavesOf(task.record, size, depth));
  if (task.record.kind !== 'color') return all;
  const { light, color } = colorOctaves(size, depth);
  return tr`jas ${light} + barva ${color} = ${all}`;
}
/** Barevný záznam proti předloze slovy pro čtečku: co vidící hráč vidí na obrázku. */
export function lookWords(size: number, depth: number): string {
  if (size > 1) return tr('Hrany se rozpadly.');
  if (depth === 1) return tr('Od předlohy se neliší.');
  return depth === 2 ? tr('Hrany zůstaly, barva kolem nich trochu přetéká.') : tr('Hrany zůstaly, barva přetéká daleko přes ně.');
}

/** Výpočet velikosti: „16 × 16 bodů po 1 krystalu je 256 krystalů, tedy 32 oktáv.“ */
export function sizeSum(task: ShelfTask, size: number, depth: number): string {
  if (task.record.kind === 'color') return `${upFirst(loadWords(task, size, depth))}.`;
  const bits = recordBits(task.record, size, depth);
  return tr`${upFirst(sizeWords(task, size))} po ${depth} ${plural(depth, 'krystalu', 'krystalech', 'krystalech')} je ${krystaly(bits)}, tedy ${oktavy(octavesOf(task.record, size, depth))}.`;
}

/** Potřebuje záznam hlavně jemnost (tenké čáry, rychlá vlna), nebo hodnoty (přechody, pomalá vlna)? */
const needsSize = (task: ShelfTask): boolean => {
  const best = bestShelf(task);
  return best.size > best.depth || (best.size === task.sizes.length - 1 && best.depth < task.depths.length - 1);
};
/** Proč záznam potřebuje právě tohle. */
function needWords(task: ShelfTask): string {
  if (task.record.kind === 'picture') {
    return needsSize(task) ? tr('Kresba má tenké čáry a chce hlavně jemnou mřížku.') : tr('Obraz je samý přechod a chce hlavně odstíny.');
  }
  if (task.record.kind === 'color') return tr('Oko pozná hlavně jas, a proto má mít každý bod svůj.');
  // Totéž pravidlo jako Kodex a kvíz komnaty: víc než dvě měření na kmit, teprve pak jemnost (DD-01).
  const { cycles } = task.record.wave;
  return needsSize(task)
    ? tr`Vlna kmitne ${cycles}krát, takže chce víc než ${2 * cycles} měření (vzorků). Až pak se ptej na jemné výšky.`
    : tr`Vlna kmitne jen ${cycles}krát a měření (vzorků) jí stačí málo. Zbytek police patří jemným výškám.`;
}

/** Co na polici s adresou leží, slovy: „písmeno K, dál 2C“, „jen odkaz na 2C“, „písmeno A, konec“. */
export function shelfWords(s: AddressShelf): string {
  if (s.next === undefined) return tr`písmeno ${s.char}, konec`;
  return s.char ? tr`písmeno ${s.char}, dál ${toHex(s.next, 2)}` : tr`jen odkaz na ${toHex(s.next, 2)}`;
}
/** Proč je ukázaná police na řadě. */
function walkStep(task: WalkTask, st: MosaicState): string {
  const here = shelfAt(task, st.trail[st.trail.length - 1]);
  const next = toHex(here.next!, 2);
  const what = here.char ? tr`leží písmeno ${here.char} a číslo další police, ${next}` : tr`žádné písmeno není, jen číslo další police, ${next}`;
  return tr`Na polici ${toHex(here.at, 2)} ${what}. Dotkni se zvýrazněné police.`;
}
/** Proč police, kterou hráč zkusil, na řadě není. */
export function walkWrong(task: WalkTask, st: MosaicState, shelf: number): string {
  const here = shelfAt(task, st.trail[st.trail.length - 1]);
  return tr`Tohle je police ${toHex(task.shelves[shelf].at, 2)}. Která adresa leží na polici ${toHex(here.at, 2)}?`;
}

/** Cesta stromem slovy: „doprava, doprava, doleva“. */
export const pathWords = (code: string): string => [...code].map((c) => (c === '1' ? tr('doprava') : tr('doleva'))).join(', ');
function decodeStep(task: DecodeTask, st: MosaicState): string {
  const at = codeStream(task, decoded(task, st.trail)).length;
  const { char, code } = task.codes.find((x) => x.char === task.text[st.trail.length])!;
  return tr`${at ? tr('Znovu od kořene') : tr('Od kořene')}: ${codeStream(task).slice(at, at + code.length)} vede ${pathWords(code)} a tam je písmeno ${char}. Dotkni se zvýrazněného písmene.`;
}
/** Proč písmeno, které hráč zkusil, na řadě není. */
export function decodeWrong(task: DecodeTask, st: MosaicState, leaf: number): string {
  const { char, code } = task.codes[leaf];
  const rest = codeStream(task).slice(codeStream(task, decoded(task, st.trail)).length);
  const k = [...code].findIndex((c, i) => c !== rest[i]);
  return tr`K písmenu ${char} vede cesta ${pathWords(code)}. ${k + 1}. krystal ale ${rest[k] === '1' ? tr('svítí, vede doprava') : tr('mlčí, vede doleva')}.`;
}
/** Písmeno na stromu pro čtečku: „písmeno E, ve zprávě 9krát, cesta dlouhá 2“. */
export const leafWords = (task: PlantTask, order: readonly number[], leaf: number): string => {
  const { char, count } = task.letters[order[leaf]];
  return tr`písmeno ${char}, ve zprávě ${count === 1 ? tr('jednou') : tr`${count}krát`}, kód ${task.codes[leaf]}`;
};
function plantStep(task: PlantTask, st: MosaicState, leaf: number): string {
  const [up, low] = [task.letters[st.trail[leaf - 1]], task.letters[st.trail[leaf]]];
  return tr`${low.char} je ve zprávě častěji (${low.count}) než ${up.char} (${up.count}), a přitom nemá kratší kód. Posuň zvýrazněné písmeno blíž ke kořeni.`;
}
/** Kolik krystalů by strom ještě ušetřil. */
const plantWrong = (task: PlantTask, st: MosaicState): string =>
  tr`Zpráva má ${krystaly(plantCost(task, st.trail))}, může být o ${plantCost(task, st.trail) - plantBest(task)} kratší. Které časté písmeno má zbytečně dlouhou cestu?`;
/** Proč odhad neprošel: nejdřív základ, pak řád výsledku. */
function estimateWrong(task: EstimateTask, st: MosaicState): string {
  if (st.size !== task.base) return tr`Základ nesedí. ${task.bases[st.size]?.why ?? ''}`.trim();
  return tr`Základ sedí, výsledek má být ${st.depth < task.value ? tr('větší') : tr('menší')}. Počítej po tisících: 1 GB je 1000 MB.`;
}

/** Popisek potvrzovacího tlačítka. */
export function confirmLabel(task: MosaicTask): string {
  if (task.mode === 'levels') return tr('Pustit Srdci');
  return task.mode === 'shelf' ? tr('Uložit na polici') : tr('Potvrdit');
}

/** Deska sedí a zbývá potvrdit. */
export function mosaicSettled(task: MosaicTask): string {
  if (task.mode === 'levels') return tr('Všechny výšky sedí. Stačí zápis pustit Srdci.');
  if (task.mode === 'shelf') return tr('Věrnější záznam se na polici nevejde. Stačí uložit.');
  if (task.mode === 'plant') return tr('Kratší zprávu tenhle strom nedá. Stačí potvrdit.');
  if (task.mode === 'estimate') return tr('Základ i výsledek sedí. Stačí potvrdit.');
  return tr('Všechno sedí. Stačí potvrdit.');
}

/** Ukázka kroku s důvodem: co se zvýrazněným prvkem a proč. */
export function mosaicStep(task: MosaicTask, st: MosaicState, h: MosaicHint): string | null {
  if (task.mode === 'draw' && 'cell' in h) {
    const row = Math.floor(h.cell / task.width);
    const bits = task.target.slice(row * task.width, (row + 1) * task.width);
    const model =
      task.from === 'runs' ? tr`Řádek ${row + 1} je ${runWords(bits)}.`
      : tr`Řádek ${row + 1} má ${plural(rowGlyphs(task, row).length, 'glyf', 'glyfy', 'glyfů')} ${rowWords(task, row)}, tedy ${rowGlyphs(task, row).map((g) => toBinaryString(g, 4)).join(' ')}.`;
    if (task.colors === 2) return tr`${model} Zvýrazněný bod ${h.color ? tr('rozsviť') : tr('zhasni')}.`;
    return tr`${model} Zvýrazněný bod je ${toBinaryString(h.color, 2)}, ${PALETTE[h.color].name}. Dotýkej se zvýrazněného bodu, dokud nebude ${PALETTE[h.color].adj}.`;
  }
  if (task.mode === 'levels' && 'index' in h) {
    return task.wave
      ? tr`Vlna prochází zvýrazněným měřením ve výšce ${h.value}. Nastav zvýrazněné měření na ${h.value}.`
      : tr`${h.index + 1}. glyf zleva je ${toHex(h.value)}${h.value > 9 ? tr`, tedy ${h.value}` : ''}. Nastav zvýrazněné měření na ${h.value}.`;
  }
  if (task.mode === 'runs' && 'index' in h) {
    const run = runsOf(task.cells)[h.index];
    return tr`${h.index + 1}. úsek zleva ${plural(run.length, 'je', 'jsou', 'je')} ${runWords(Array.from({ length: run.length }, () => run.color))}. Nastav zvýrazněný úsek na ${h.value}.`;
  }
  if (task.mode === 'shelf' && 'param' in h) {
    const best = bestShelf(task);
    const [size, depth] = [task.sizes[best.size], task.depths[best.depth]];
    const pick = h.param === 'size' ? sizeWords(task, size) : task.record.kind === 'color' ? tr`barvu po blocích ${depth} × ${depth}` : krystaly(depth);
    return tr`${needWords(task)} ${sizeSum(task, size, depth)} To police unese. Zvol ${pick}.`;
  }
  if (task.mode === 'mix' && 'channel' in h) {
    const c = CHANNELS[h.channel];
    return tr`${upFirst(c.name)} má být ${strengthName(h.value)}, to je ${toHex(h.value, 2)}. Nastav na kotoučích ${c.genitive} ${toHex(h.value, 2)}.`;
  }
  if (task.mode === 'decode' && 'leaf' in h) return decodeStep(task, st);
  if (task.mode === 'plant' && 'leaf' in h) return plantStep(task, st, h.leaf);
  if (task.mode === 'estimate' && 'param' in h) {
    return h.param === 'size' ? tr`Srovnej velikosti: strana textu má kilobajty, písnička a fotka megabajty, film gigabajty. Zvol: ${task.bases[task.base].label}.` : tr`${task.sum} Zvol: asi ${task.values[task.value]}.`;
  }
  if (task.mode === 'walk' && 'shelf' in h) return walkStep(task, st);
  if (task.mode === 'choice' && 'option' in h) return tr`${task.because} Dotkni se zvýrazněné možnosti.`;
  return null;
}

/** Měření: první výška, která nesedí, a kterým směrem. */
function levelsWrong(task: LevelsTask, st: MosaicState): string {
  const k = task.target.findIndex((v, i) => st.values[i] !== v);
  return tr`${k + 1}. měření zleva má být ${st.values[k] < task.target[k] ? tr('výš') : tr('níž')}.`;
}

function runsWrong(task: RunsTask, st: MosaicState): string {
  const want = runLengths(task.cells);
  const k = want.findIndex((v, i) => st.values[i] !== v);
  return tr`${k + 1}. úsek zleva má být ${st.values[k] < want[k] ? tr('delší') : tr('kratší')}.`;
}

/** Police: nevejde se, nebo se vejde i věrnější záznam. */
function shelfWrong(task: ShelfTask, st: MosaicState): string {
  const [size, depth] = [task.sizes[st.size], task.depths[st.depth]];
  const octaves = octavesOf(task.record, size, depth);
  if (octaves > task.capacity) return tr`Nevejde se. ${sizeSum(task, size, depth)} Police unese ${oktavy(task.capacity)}.`;
  // Jedna volba už sedí a druhá má rezervu: na polici zbývá místo, na druhou volbu se neptá.
  const best = bestShelf(task);
  if (task.record.kind === 'color') {
    if (st.size === best.size) return tr`Vejde se a na polici ještě zbývá místo. ${tr('Barva může být jemnější')}.`;
    return tr('Vejde se, ale hrany se rozpadly. Porovnej věž a slunce s předlohou. Drží hrany jas, nebo barva?');
  }
  const picture = task.record.kind === 'picture';
  if (st.depth === best.depth && st.size < best.size) return tr`Vejde se a na polici ještě zbývá místo. ${picture ? tr('Mřížka může být jemnější') : tr('Měření může být víc')}.`;
  if (st.size === best.size && st.depth < best.depth) return tr`Vejde se a na polici ještě zbývá místo. Krystalů na ${picture ? tr('bod') : tr('měření')} může být víc.`;
  return tr`Vejde se, ale jde to věrněji. ${needWords(task)}`;
}

/** Proč Archiv záznam nepřijal (po potvrzení). */
export function mosaicWrong(task: MosaicTask, st: MosaicState): string {
  switch (task.mode) {
    case 'levels':
      return levelsWrong(task, st);
    case 'runs':
      return runsWrong(task, st);
    case 'shelf':
      return shelfWrong(task, st);
    case 'plant':
      return plantWrong(task, st);
    case 'estimate':
      return estimateWrong(task, st);
    case 'mix': {
      const k = offChannel(task, st.color);
      return tr`${upFirst(CHANNELS[k].genitive)} má být ${channelOf(st.color, k) < channelOf(task.value, k) ? tr('víc') : tr('míň')}.`;
    }
    default:
      return '';
  }
}

/** Předloha slovy pro čtečku. */
export function recordName(task: ShelfTask): string {
  if (task.record.kind === 'color') return tr('barevná krajina s věží a sluncem');
  return task.record.kind === 'picture' ? SCENES[task.record.scene].name : tr`vlna s ${task.record.wave.cycles} kmity`;
}
