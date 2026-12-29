/**
 * Závěrečná karta prototypu (docs/PLAN-OPRAV.md, D2). Přijde po bráně a po velké bráně posledního
 * patra v ACTS (endsPrototype v levels.ts), takže texty berou jména z dat patra, ne z patra IV.
 * Kartu kreslí ui/altar/EndCard.svelte.
 */
import { GREAT_GATE, floorName, roomNumber } from './levels';
import type { ActDef } from './types';
import { tr } from '../i18n';

/** Nadpis karty a replika Echa: po bráně patra Srdce čeká na píseň (program), po velké bráně už tluče. */
export function endEcho(id: string): { title: string; lines: string[] } {
  if (roomNumber(id) === GREAT_GATE) {
    return {
      title: tr('Srdce tluče'),
      lines: [tr('Srdce Observatoře odpovídá. Tluče slabě, ale pravidelně.'), tr('Hlas už má. Chybí mu jen píseň.')],
    };
  }
  return {
    title: tr('Srdce čeká na píseň'),
    lines: [tr('Archiv promluvil. Srdce Observatoře má zprávu, obraz i hlas.'), tr('Píseň mu ale musí někdo zapsat, úder po úderu.')],
  };
}

/** Pod replikou, dokud v posledním patře zbývá Hlubší síň: kudy dál. */
export function deepLine(act: ActDef): string {
  return tr`Blíž k Srdci vedou Hlubší síně patra ${act.numeral}.`;
}

/** Další patro v prototypu ještě není: spí (Srdce Observatoře). */
export function sleepLine(act: ActDef): string {
  const next = act.nextAct;
  return next ? tr`${floorName(next)}, ${next.title}, zatím spí. Tady prototyp končí.` : tr('Tady prototyp končí.');
}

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

/** Souhrn patra pro závěrečnou kartu (pečetě počítá stejně jako sealCount v game/progress/progress.svelte.ts). */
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
export function totalTally(floors: FloorTally[], kodex: readonly string[]): Pick<FloorTally, 'seals' | 'sealsMax' | 'laws' | 'lawsMax'> {
  const sum = (key: 'seals' | 'sealsMax') => floors.reduce((s, f) => s + f[key], 0);
  const laws = [...new Set(floors.flatMap((f) => f.lawIds))];
  return { seals: sum('seals'), sealsMax: sum('sealsMax'), laws: laws.filter((k) => kodex.includes(k)).length, lawsMax: laws.length };
}
