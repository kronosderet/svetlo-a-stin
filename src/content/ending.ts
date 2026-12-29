/**
 * Epilog a souhrny (docs/FINALE.md, kap. 3): co řekne Echo, až hráčova píseň rozezní Srdce, a co má hráč
 * v kterém patře. Přijde po poslední komnatě (endsGame v levels.ts), kreslí ho ui/song/Epilogue.svelte.
 */
import type { ActDef } from './types';
import { tr } from '../i18n';

/** Epilog: nadpis, repliky Echa a slova Lumenitů s dnešními jmény. */
export const EPILOGUE: { title: string; lines: string[]; words: [string, string][]; closing: string } = {
  title: tr('Srdce zpívá'),
  lines: [
    tr('Srdce tluče tvou píseň a Observatoř se rozsvěcuje, patro po patru.'),
    tr('Lumenité nezmizeli. Jejich věda jen změnila jména.'),
    tr('Jedno Srdce nosíš nejspíš v kapse. Stačí mu světlo, stín a píseň, kterou někdo napsal.'),
  ],
  words: [
    [tr('Krystal'), tr('bit')],
    [tr('Oktáva'), tr('bajt')],
    [tr('Runa'), tr('hradlo')],
    [tr('Píseň'), tr('program')],
    [tr('Srdce'), tr('procesor')],
  ],
  closing: tr('A já? Zůstávám ozvěna. Jen už mám zase čemu odpovídat.'),
};

/** Co hráč v patře má: hotové komnaty, pečetě a zákony, které Kodex přeložil. */
export interface FloorTally {
  numeral: string;
  title: string;
  roomsDone: number;
  rooms: number;
  seals: number;
  sealsMax: number;
  laws: number;
  lawsMax: number;
  /** Záznamy Kodexu, které komnaty patra překládají (kvůli součtu: společný záznam mívá dvě patra). */
  lawIds: string[];
}

/** Zápisy komnat z postupu (ProgressData.levels): karta potřebuje jen pečetě. */
type RoomRecords = Record<string, { seals?: { solved?: boolean; skill?: boolean; pure?: boolean } } | undefined>;

/** Souhrn patra pro epilog (pečetě počítá stejně jako sealCount v game/progress/progress.svelte.ts). */
export function floorTally(act: ActDef, levels: RoomRecords, kodex: readonly string[]): FloorTally {
  const recs = act.levels.flatMap((l) => levels[l.id] ?? []);
  const laws = [...new Set(act.levels.flatMap((l) => (l.kodex ? [l.kodex] : [])))];
  return {
    numeral: act.numeral,
    title: act.title,
    roomsDone: recs.length,
    rooms: act.levels.length,
    seals: recs.reduce((sum, r) => sum + Number(!!r.seals?.solved) + Number(!!r.seals?.skill) + Number(!!r.seals?.pure), 0),
    sealsMax: act.levels.length * 3,
    laws: laws.filter((k) => kodex.includes(k)).length,
    lawsMax: laws.length,
    lawIds: laws,
  };
}

/** Součet souhrnů všech pater. Záznam, který překládají komnaty dvou pater (Řeč glyfů), se počítá jednou. */
export function totalTally(floors: FloorTally[], kodex: readonly string[]): Pick<FloorTally, 'roomsDone' | 'rooms' | 'seals' | 'sealsMax' | 'laws' | 'lawsMax'> {
  const sum = (key: 'seals' | 'sealsMax' | 'rooms' | 'roomsDone') => floors.reduce((s, f) => s + f[key], 0);
  const laws = [...new Set(floors.flatMap((f) => f.lawIds))];
  return { roomsDone: sum('roomsDone'), rooms: sum('rooms'), seals: sum('seals'), sealsMax: sum('sealsMax'), laws: laws.filter((k) => kodex.includes(k)).length, lawsMax: laws.length };
}
