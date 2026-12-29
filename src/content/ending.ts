/**
 * Závěrečná karta prototypu (docs/PLAN-OPRAV.md, D2). Přijde po bráně a po velké bráně posledního
 * patra v ACTS (endsPrototype v levels.ts), takže texty berou jména z dat patra, ne z patra IV.
 * Kartu kreslí ui/altar/EndCard.svelte.
 */
import { GREAT_GATE, roomNumber } from './levels';
import type { ActDef } from './types';
import { tr } from '../i18n';

/** Nadpis karty a replika Echa: po bráně patra se Srdce poprvé pohne, po velké bráně odpovídá. */
export function endEcho(id: string): { title: string; lines: string[] } {
  if (roomNumber(id) === GREAT_GATE) {
    return {
      title: tr('Srdce tluče'),
      lines: [tr('Srdce Observatoře odpovídá. Tluče slabě, ale pravidelně.'), tr('Něco mu ještě chybí. Lumenité tomu říkali hlas.')],
    };
  }
  return {
    title: tr('Srdce se pohnulo'),
    lines: [tr('Slyšíš to? V nitru Observatoře se poprvé pohnulo Srdce.'), tr('Jeden úder, pak ticho. Na další tep zatím nemá sílu.')],
  };
}

/** Pod replikou, dokud v posledním patře zbývá Hlubší síň: kudy dál. */
export function deepLine(act: ActDef): string {
  return tr`Blíž k Srdci vedou Hlubší síně patra ${act.numeral}.`;
}

/** Další patro v prototypu ještě není: spí (Archiv Hlasů). */
export function sleepLine(act: ActDef): string {
  const next = act.nextAct;
  return next ? tr`Patro ${next.numeral}, ${next.title}, zatím spí. Tady prototyp končí.` : tr('Tady prototyp končí.');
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
}

/** Zápisy komnat z postupu (ProgressData.levels): karta potřebuje jen pečetě. */
type RoomRecords = Record<string, { seals?: { solved?: boolean; skill?: boolean; pure?: boolean } } | undefined>;

/** Souhrn patra pro závěrečnou kartu (pečetě počítá stejně jako sealCount v game/progress/progress.svelte.ts). */
export function floorTally(act: ActDef, levels: RoomRecords, kodex: readonly string[]): FloorTally {
  const recs = act.levels.flatMap((l) => levels[l.id] ?? []);
  const laws = act.levels.flatMap((l) => (l.kodex ? [l.kodex] : []));
  return {
    numeral: act.numeral,
    title: act.title,
    roomsDone: recs.length,
    rooms: act.levels.length,
    seals: recs.reduce((sum, r) => sum + Number(!!r.seals?.solved) + Number(!!r.seals?.skill) + Number(!!r.seals?.pure), 0),
    sealsMax: act.levels.length * 3,
    laws: laws.filter((k) => kodex.includes(k)).length,
    lawsMax: laws.length,
  };
}

/** Součet souhrnů všech pater. */
export function totalTally(floors: FloorTally[]): Pick<FloorTally, 'seals' | 'sealsMax' | 'laws' | 'lawsMax'> {
  const sum = (key: 'seals' | 'sealsMax' | 'laws' | 'lawsMax') => floors.reduce((s, f) => s + f[key], 0);
  return { seals: sum('seals'), sealsMax: sum('sealsMax'), laws: sum('laws'), lawsMax: sum('lawsMax') };
}
