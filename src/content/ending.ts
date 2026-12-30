/**
 * Konec hry a souhrny (docs/FINALE.md, kap. 3 a 7): co řekne Echo, až hráčova píseň rozezní Srdce, věty pro
 * ty, kdo v Hlubších síních našli nitky příběhu, a co má hráč v kterém patře. Přijde po poslední komnatě
 * (endsGame v levels.ts) a znovu z mapy Finále, kreslí ho ui/song/Epilogue.svelte. Zlatá patra ukazuje i mapa.
 */
import { advancedRooms, basicRooms } from './levels';
import type { ActDef } from './types';
import { tr } from '../i18n';

/** Epilog po obrazovkách: Srdce a věž, slova Lumenitů s dnešními jmény, poslední věta Echa. */
export const EPILOGUE = {
  title: tr('Srdce zpívá'),
  heart: [tr('Srdce tluče tvou píseň a Observatoř se rozsvěcuje, patro po patru.'), tr('Nic víc v té písni není: jen světlo, stín a dohoda, jak je číst.')],
  /** Jen pro píseň o dvou řádcích, kratší opravdu není (ověřeno výpočtem v core/puzzles/song.test.ts). */
  shortest: tr('Dva řádky. Kratší píseň, která střídá světlo a stín, neexistuje.'),
  wordsTitle: tr('Slova Lumenitů'),
  vanished: tr('Lumenité nezmizeli. Jejich věda jen změnila jména.'),
  pocket: tr('Jedno Srdce nosíš nejspíš v kapse. Stačí mu světlo, stín a píseň, kterou někdo napsal.'),
  // Malým písmenem: „Oktáva“ je ve slovníku jméno komnaty I-10 a má v angličtině člen.
  words: [
    [tr('krystal'), tr('bit')],
    [tr('oktáva'), tr('bajt')],
    [tr('runa'), tr('hradlo')],
    [tr('píseň'), tr('program')],
    [tr('Srdce'), tr('procesor')],
  ] as [string, string][],
  echoTitle: tr('Hlas Echa'),
  closing: tr('A já? Zůstávám ozvěna. Jen už mám zase čemu odpovídat.'),
};

/** Nitky příběhu z Hlubších síní: kdo komnatu dohrál, dostane v epilogu vlastní větu. */
export const THREADS = {
  /** III-13 Tajná řeč: rozluštěná zpráva EXIL. */
  exile: { room: 'III-13', line: tr('EXIL nebyl konec. Odešli a vzali si světlo a stín s sebou.') },
  /** V-15 Velká brána Archivu: Echo je hlas poslední archivářky. */
  archivist: { room: 'V-15', line: tr('Zář by řekla: konečně.') },
};

/** Komnaty jedné cesty patra: kolik jich hráč otevřel a kolik má pečetí. */
export interface PathTally {
  done: number;
  rooms: number;
  seals: number;
  sealsMax: number;
}

/** Co hráč v patře má: základní cestu a Hlubší síně zvlášť a zákony, které Kodex přeložil. */
export interface FloorTally {
  numeral: string;
  title: string;
  main: PathTally;
  /** null: Finále Hlubší síně nemá. */
  deep: PathTally | null;
  laws: number;
  lawsMax: number;
  /** Záznamy Kodexu, které komnaty patra překládají (kvůli součtu: společný záznam mívá dvě patra). */
  lawIds: string[];
}

/** Zápisy komnat z postupu (ProgressData.levels): souhrn potřebuje jen pečetě. */
type RoomRecords = Record<string, { seals?: { solved?: boolean; skill?: boolean; pure?: boolean } } | undefined>;

/** Souhrn jedné cesty (pečetě počítá stejně jako sealCount v game/progress/progress.svelte.ts). */
function pathTally(ids: string[], levels: RoomRecords): PathTally {
  const recs = ids.flatMap((id) => levels[id] ?? []);
  return {
    done: recs.length,
    rooms: ids.length,
    seals: recs.reduce((sum, r) => sum + Number(!!r.seals?.solved) + Number(!!r.seals?.skill) + Number(!!r.seals?.pure), 0),
    sealsMax: ids.length * 3,
  };
}

/** Souhrn patra pro epilog a mapu. */
export function floorTally(act: ActDef, levels: RoomRecords, kodex: readonly string[]): FloorTally {
  const laws = [...new Set(act.levels.flatMap((l) => (l.kodex ? [l.kodex] : [])))];
  const deep = advancedRooms(act).map((l) => l.id);
  return {
    numeral: act.numeral,
    title: act.title,
    main: pathTally(basicRooms(act).map((l) => l.id), levels),
    deep: deep.length ? pathTally(deep, levels) : null,
    laws: laws.filter((k) => kodex.includes(k)).length,
    lawsMax: laws.length,
    lawIds: laws,
  };
}

/** Součet souhrnů všech pater. Záznam, který překládají komnaty dvou pater (Řeč glyfů), se počítá jednou. */
export function totalTally(floors: FloorTally[], kodex: readonly string[]): Pick<FloorTally, 'laws' | 'lawsMax'> & { main: PathTally; deep: PathTally } {
  const add = (paths: (PathTally | null)[]): PathTally =>
    paths.reduce<PathTally>((s, p) => (p ? { done: s.done + p.done, rooms: s.rooms + p.rooms, seals: s.seals + p.seals, sealsMax: s.sealsMax + p.sealsMax } : s), { done: 0, rooms: 0, seals: 0, sealsMax: 0 });
  const laws = [...new Set(floors.flatMap((f) => f.lawIds))];
  return { main: add(floors.map((f) => f.main)), deep: add(floors.map((f) => f.deep)), laws: laws.filter((k) => kodex.includes(k)).length, lawsMax: laws.length };
}

/** Zlaté patro: všechny pečetě základní cesty, nebo celého patra i s Hlubšími síněmi. */
export function goldOf(t: FloorTally): 'main' | 'all' | null {
  const full = (p: PathTally) => p.seals === p.sealsMax;
  if (!full(t.main)) return null;
  return !t.deep || full(t.deep) ? 'all' : 'main';
}
/** Co ke zlatému patru řekne Echo (na mapě). */
export const GOLD_LINES: Record<'main' | 'all', string> = {
  main: tr('Na základní cestě nechybí jediná pečeť. Takhle pečlivě pracovali Lumenité.'),
  all: tr('Všechny pečetě září. Tady už by Lumenité neměli co dodat.'),
};
