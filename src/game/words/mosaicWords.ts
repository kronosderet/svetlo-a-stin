/**
 * Mozaika slovy (patro V): ukázka kroku s důvodem, proč záznam neprošel, jména bodů a barev pro čtečku
 * a popisky tlačítek. Čisté funkce nad úlohou a stavem. Používají je archetypes/mosaicGame.svelte.ts,
 * ui/screens/level/mosaicEvents.ts a desky v ui/mosaic/.
 */
import { CHANNELS, PALETTE, SCENES, channelOf, runsOf } from '../../core/media';
import {
  bestShelf,
  octavesOf,
  recordBits,
  rowGlyphs,
  runLengths,
  codeStream,
  decoded,
  plantBest,
  plantCost,
  shelfAt,
  type DrawTask,
  type LevelsTask,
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

const oktavy = (n: number): string => `${n} ${plural(n, 'oktáva', 'oktávy', 'oktáv')}`;
const krystaly = (n: number): string => `${n} ${plural(n, 'krystal', 'krystaly', 'krystalů')}`;

/** Jméno barvy bodu: stín a světlo, u palety čtyř barev i modrá a oranžová. */
export const cellColor = (task: DrawTask, color: number): string => (task.colors === 2 ? (color ? 'světlo' : 'stín') : PALETTE[color].name);

/** Bod mřížky pro čtečku: „řádek 3, bod 5“ (shora a zleva). */
export const cellName = (task: DrawTask, cell: number): string => `řádek ${Math.floor(cell / task.width) + 1}, bod ${(cell % task.width) + 1}`;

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
export const STRENGTHS: readonly { value: number; name: string }[] = [
  { value: 0x00, name: 'nic' },
  { value: 0x44, name: 'trochu' },
  { value: 0x88, name: 'půl' },
  { value: 0xcc, name: 'hodně' },
  { value: 0xff, name: 'naplno' },
];
const strength = (v: number): string => STRENGTHS.find((s) => s.value === v)?.name ?? toHex(v, 2);
/** Barva slovy: „červená naplno, zelená půl, modrá nic“. */
export const colorWords = (color: number): string => CHANNELS.map((c, k) => `${c.name} ${strength(channelOf(color, k))}`).join(', ');

/** Jemnost záznamu slovy: „16 × 16 bodů“, „32 měření“. */
export const sizeWords = (task: ShelfTask, size: number): string => (task.record.kind === 'picture' ? `${size} × ${size} bodů` : `${size} měření`);
/** Krystaly na bod nebo na měření a kolik hodnot rozliší. */
export const depthWords = (task: ShelfTask, depth: number): string => {
  const n = 2 ** depth;
  const what = task.record.kind === 'picture' ? plural(n, 'odstín', 'odstíny', 'odstínů') : plural(n, 'výška', 'výšky', 'výšek');
  return `${krystaly(depth)}, ${n} ${what}`;
};
/** Výpočet velikosti: „16 × 16 bodů po 1 krystalu je 256 krystalů, tedy 32 oktáv.“ */
export function sizeSum(task: ShelfTask, size: number, depth: number): string {
  const bits = recordBits(task.record, size, depth);
  return `${upFirst(sizeWords(task, size))} po ${depth} ${plural(depth, 'krystalu', 'krystalech', 'krystalech')} je ${krystaly(bits)}, tedy ${oktavy(octavesOf(task.record, size, depth))}.`;
}

/** Potřebuje záznam hlavně jemnost (tenké čáry, rychlá vlna), nebo hodnoty (přechody, pomalá vlna)? */
const needsSize = (task: ShelfTask): boolean => {
  const best = bestShelf(task);
  return best.size > best.depth || (best.size === task.sizes.length - 1 && best.depth < task.depths.length - 1);
};
/** Proč záznam potřebuje právě tohle. */
function needWords(task: ShelfTask): string {
  if (task.record.kind === 'picture') {
    return needsSize(task) ? 'Kresba má tenké čáry a chce hlavně jemnou mřížku.' : 'Obraz je samý přechod a chce hlavně odstíny.';
  }
  return needsSize(task) ? 'Vlna kmitá rychle a chce hlavně hodně měření.' : 'Vlna je pomalá a chce hlavně jemné výšky.';
}

/** Co na polici s adresou leží, slovy: „písmeno K, dál 2C“, „jen odkaz na 2C“, „písmeno A, konec“. */
export function shelfWords(s: AddressShelf): string {
  if (s.next === undefined) return `písmeno ${s.char}, konec`;
  return s.char ? `písmeno ${s.char}, dál ${toHex(s.next, 2)}` : `jen odkaz na ${toHex(s.next, 2)}`;
}
/** Proč je ukázaná police na řadě. */
function walkStep(task: WalkTask, st: MosaicState): string {
  const here = shelfAt(task, st.trail[st.trail.length - 1]);
  const next = toHex(here.next!, 2);
  const what = here.char ? `leží písmeno ${here.char} a číslo další police, ${next}` : `žádné písmeno není, jen číslo další police, ${next}`;
  return `Na polici ${toHex(here.at, 2)} ${what}. Dotkni se zvýrazněné police.`;
}
/** Proč police, kterou hráč zkusil, na řadě není. */
export function walkWrong(task: WalkTask, st: MosaicState, shelf: number): string {
  const here = shelfAt(task, st.trail[st.trail.length - 1]);
  return `Tohle je police ${toHex(task.shelves[shelf].at, 2)}. Která adresa leží na polici ${toHex(here.at, 2)}?`;
}

/** Cesta stromem slovy: „vpravo, vpravo, vlevo“. */
export const pathWords = (code: string): string => [...code].map((c) => (c === '1' ? 'vpravo' : 'vlevo')).join(', ');
function decodeStep(task: DecodeTask, st: MosaicState): string {
  const at = codeStream(task, decoded(task, st.trail)).length;
  const { char, code } = task.codes.find((x) => x.char === task.text[st.trail.length])!;
  return `${at ? 'Znovu od kořene' : 'Od kořene'}: ${codeStream(task).slice(at, at + code.length)} vede ${pathWords(code)} a tam je písmeno ${char}. Dotkni se zvýrazněného písmene.`;
}
/** Proč písmeno, které hráč zkusil, na řadě není. */
export function decodeWrong(task: DecodeTask, st: MosaicState, leaf: number): string {
  const { char, code } = task.codes[leaf];
  const rest = codeStream(task).slice(codeStream(task, decoded(task, st.trail)).length);
  const k = [...code].findIndex((c, i) => c !== rest[i]);
  return `K písmenu ${char} vede ${pathWords(code)}. ${k + 1}. krystal ale ${rest[k] === '1' ? 'svítí, vede vpravo' : 'mlčí, vede vlevo'}.`;
}
/** Písmeno na stromu pro čtečku: „písmeno E, ve zprávě 9krát, cesta dlouhá 2“. */
export const leafWords = (task: PlantTask, order: readonly number[], leaf: number): string => {
  const { char, count } = task.letters[order[leaf]];
  return `písmeno ${char}, ve zprávě ${plural(count, 'jednou', `${count}krát`, `${count}krát`)}, kód ${task.codes[leaf]}`;
};
function plantStep(task: PlantTask, st: MosaicState, leaf: number): string {
  const [up, low] = [task.letters[st.trail[leaf - 1]], task.letters[st.trail[leaf]]];
  return `${low.char} je ve zprávě častěji (${low.count}) než ${up.char} (${up.count}), a přitom nemá kratší kód. Posuň zvýrazněné písmeno blíž ke kořeni.`;
}
/** Kolik krystalů by strom ještě ušetřil. */
const plantWrong = (task: PlantTask, st: MosaicState): string =>
  `Zpráva má ${krystaly(plantCost(task, st.trail))}, jde to o ${plantCost(task, st.trail) - plantBest(task)} kratší. Které časté písmeno má zbytečně dlouhou cestu?`;
/** Proč odhad neprošel: nejdřív základ, pak řád výsledku. */
function estimateWrong(task: EstimateTask, st: MosaicState): string {
  if (st.size !== task.base) return `Základ nesedí. ${task.bases[st.size]?.why ?? ''}`.trim();
  return `Základ sedí, výsledek má být ${st.depth < task.value ? 'větší' : 'menší'}. Počítej po tisících: 1 GB je 1000 MB.`;
}

/** Popisek potvrzovacího tlačítka. */
export function confirmLabel(task: MosaicTask): string {
  if (task.mode === 'levels') return 'Pustit Srdci';
  return task.mode === 'shelf' ? 'Uložit na polici' : 'Potvrdit';
}

/** Deska sedí a zbývá potvrdit. */
export function mosaicSettled(task: MosaicTask): string {
  if (task.mode === 'levels') return 'Všechny výšky sedí. Stačí zápis pustit Srdci.';
  if (task.mode === 'shelf') return 'Věrnější záznam se na polici nevejde. Stačí uložit.';
  if (task.mode === 'plant') return 'Kratší zprávu tenhle strom nedá. Stačí potvrdit.';
  if (task.mode === 'estimate') return 'Základ i výsledek sedí. Stačí potvrdit.';
  return 'Všechno sedí. Stačí potvrdit.';
}

/** Ukázka kroku s důvodem: co se zvýrazněným prvkem a proč. */
export function mosaicStep(task: MosaicTask, st: MosaicState, h: MosaicHint): string | null {
  if (task.mode === 'draw' && 'cell' in h) {
    const row = Math.floor(h.cell / task.width);
    const bits = task.target.slice(row * task.width, (row + 1) * task.width);
    const model =
      task.from === 'runs' ? `Řádek ${row + 1} je ${runWords(bits)}.`
      : `Řádek ${row + 1} má ${plural(rowGlyphs(task, row).length, 'glyf', 'glyfy', 'glyfů')} ${rowWords(task, row)}, tedy ${rowGlyphs(task, row).map((g) => toBinaryString(g, 4)).join(' ')}.`;
    if (task.colors === 2) return `${model} Zvýrazněný bod ${h.color ? 'rozsviť' : 'zhasni'}.`;
    return `${model} Zvýrazněný bod je ${toBinaryString(h.color, 2)}, ${PALETTE[h.color].name}. Dotýkej se zvýrazněného bodu, dokud nebude ${PALETTE[h.color].adj}.`;
  }
  if (task.mode === 'levels' && 'index' in h) {
    return task.wave
      ? `Vlna prochází zvýrazněným měřením ve výšce ${h.value}. Nastav zvýrazněné měření na ${h.value}.`
      : `${h.index + 1}. glyf zleva je ${toHex(h.value)}${h.value > 9 ? `, tedy ${h.value}` : ''}. Nastav zvýrazněné měření na ${h.value}.`;
  }
  if (task.mode === 'runs' && 'index' in h) {
    const run = runsOf(task.cells)[h.index];
    return `${h.index + 1}. úsek zleva ${plural(run.length, 'je', 'jsou', 'je')} ${runWords(Array.from({ length: run.length }, () => run.color))}. Nastav zvýrazněný úsek na ${h.value}.`;
  }
  if (task.mode === 'shelf' && 'param' in h) {
    const best = bestShelf(task);
    const [size, depth] = [task.sizes[best.size], task.depths[best.depth]];
    const pick = h.param === 'size' ? sizeWords(task, size) : krystaly(depth);
    return `${needWords(task)} ${sizeSum(task, size, depth)} To police unese. Zvol ${pick}.`;
  }
  if (task.mode === 'mix' && 'channel' in h) {
    const c = CHANNELS[h.channel];
    return `${upFirst(c.name)} má být ${strength(h.value)}, to je ${toHex(h.value, 2)}. Nastav na kotoučích ${c.genitive} ${toHex(h.value, 2)}.`;
  }
  if (task.mode === 'decode' && 'leaf' in h) return decodeStep(task, st);
  if (task.mode === 'plant' && 'leaf' in h) return plantStep(task, st, h.leaf);
  if (task.mode === 'estimate' && 'param' in h) {
    return h.param === 'size' ? `Srovnej velikosti: strana textu má kilobajty, písnička a fotka megabajty, film gigabajty. Zvol: ${task.bases[task.base].label}.` : `${task.sum} Zvol: asi ${task.values[task.value]}.`;
  }
  if (task.mode === 'walk' && 'shelf' in h) return walkStep(task, st);
  if (task.mode === 'choice' && 'option' in h) return `${task.because} Dotkni se zvýrazněné možnosti.`;
  return null;
}

/** Měření: první výška, která nesedí, a kterým směrem. */
function levelsWrong(task: LevelsTask, st: MosaicState): string {
  const k = task.target.findIndex((v, i) => st.values[i] !== v);
  return `${k + 1}. měření zleva má být ${st.values[k] < task.target[k] ? 'výš' : 'níž'}.`;
}

function runsWrong(task: RunsTask, st: MosaicState): string {
  const want = runLengths(task.cells);
  const k = want.findIndex((v, i) => st.values[i] !== v);
  return `${k + 1}. úsek zleva má být ${st.values[k] < want[k] ? 'delší' : 'kratší'}.`;
}

/** Police: nevejde se, nebo se vejde i věrnější záznam. */
function shelfWrong(task: ShelfTask, st: MosaicState): string {
  const [size, depth] = [task.sizes[st.size], task.depths[st.depth]];
  const octaves = octavesOf(task.record, size, depth);
  if (octaves > task.capacity) return `Nevejde se. ${sizeSum(task, size, depth)} Police unese ${oktavy(task.capacity)}.`;
  // Jedna volba už sedí a druhá má rezervu: na polici zbývá místo, na druhou volbu se neptá.
  const best = bestShelf(task);
  const picture = task.record.kind === 'picture';
  if (st.depth === best.depth && st.size < best.size) return `Vejde se a na polici ještě zbývá místo. ${picture ? 'Mřížka může být jemnější' : 'Měření může být víc'}.`;
  if (st.size === best.size && st.depth < best.depth) return `Vejde se a na polici ještě zbývá místo. Krystalů na ${picture ? 'bod' : 'měření'} může být víc.`;
  return `Vejde se, ale jde to věrněji. ${needWords(task)}`;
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
      const k = [0, 1, 2].findIndex((i) => channelOf(st.color, i) !== channelOf(task.value, i));
      return `${upFirst(CHANNELS[k].genitive)} má být ${channelOf(st.color, k) < channelOf(task.value, k) ? 'víc' : 'míň'}.`;
    }
    default:
      return '';
  }
}

/** Předloha slovy pro čtečku. */
export const recordName = (task: ShelfTask): string =>
  task.record.kind === 'picture' ? SCENES[task.record.scene].name : `vlna s ${task.record.wave.cycles} kmity`;
