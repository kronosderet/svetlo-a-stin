/**
 * Oltář slovy: ukázka kroku při hledání všech kombinací (Kolik kombinací?, Tichý krok), repliky
 * k nalezeným a odmítnutým kombinacím, deska kombinací pro čtečku a součet pod krystaly.
 * Čisté funkce nad stavem oltáře, ať jdou vyzkoušet bez prohlížeče. Používají je
 * archetypes/altarGame.svelte.ts, ui/altar/Altar.svelte a ui/screens/level/altarEvents.ts.
 */
import { combinations, flipBit } from '../../core/bits';
import { backSteps, strictStuck, type AltarConfig, type AltarState } from '../../core/puzzles/altar';
import { aidOn, type Presentation } from '../../content/types';
import { plural } from './text';
import { tr } from '../../i18n';

/**
 * Proč právě zvýrazněný krystal (bit). Ze slepé uličky tichého kroku se nic nezvýrazní (bit null):
 * text řekne, že cesta dál nevede, a o kolik kroků se vrátit tlačítkem Zpět. Bez přísného režimu
 * přizná, když zvýrazněný krystal vede přes kombinaci, kterou deska už zná.
 */
export function allStep(cfg: AltarConfig, st: AltarState, bit: number | null): string | null {
  if (cfg.strict) {
    const back = backSteps(cfg, st);
    if (back > 0) {
      const steps = back === 1 ? tr('o krok') : tr`o ${back} ${plural(back, 'krok', 'kroky', 'kroků')}`;
      return tr`Odtud už cesta bez opakování nevede. Vrať se ${steps} tlačítkem Zpět.`;
    }
  }
  if (bit === null) return null;
  if (cfg.strict) return tr('Zvýrazněný krystal vede na kombinaci, kterou deska ještě nezná, a odtud jde cesta dál bez opakování.');
  return st.found.includes(flipBit(st.mask, bit))
    ? tr('Všichni sousedé už na desce jsou. Zvýrazněný krystal vede přes známou kombinaci k té, která chybí.')
    : tr('Zvýrazněný krystal vede na kombinaci, kterou deska ještě nezná.');
}

/** Strana glyfu, kterou krystal rozsvěcuje (Oltář s glyfem): krystaly zleva horní, pravá, dolní, levá. */
export const GLYPH_DOOR_SIDE = [tr('levá'), tr('dolní'), tr('pravá'), tr('horní')] as const;

/**
 * Ukázka kroku v Oltáři s glyfem (V-0): která strana glyfu na dveřích svítí, nebo mlčí, a co
 * se zvýrazněným krystalem, který ji kreslí.
 */
export function glyphDoorStep(bit: number, on: boolean): string {
  const side = GLYPH_DOOR_SIDE[bit];
  return on
    ? tr`Na dveřích ${side} strana nesvítí a kreslí ji zvýrazněný krystal. Zvýrazněný krystal zhasni.`
    : tr`Na dveřích svítí ${side} strana a kreslí ji zvýrazněný krystal. Zvýrazněný krystal rozsviť.`;
}

/**
 * Replika po odmítnutém tahu tichého kroku (line = replika komnaty, echo.repeat). Když deska zná
 * všechny kombinace, kam odtud vede jeden dotek, jiný krystal nepomůže: replika pošle ke Zpět.
 */
export function refuseLine(cfg: AltarConfig, st: AltarState, line?: string, pattern?: number): string {
  if (strictStuck(cfg, st)) return tr('Deska už zná všechny kombinace, kam odtud vede jeden dotek. Vrať se o krok tlačítkem Zpět.');
  // Klepnutí zpátky na krystal, kterým cesta právě přišla: hráč se chce vrátit, na to je Zpět (playtest 0.4.7).
  if (pattern !== undefined && st.found.length > 1 && st.found[st.found.length - 2] === pattern) {
    return tr('Odsud cesta právě přišla. Krok zpět vrátí tlačítko Zpět.');
  }
  return line ?? tr('Tuhle kombinaci deska už zná. Dotkni se jiného krystalu.');
}

/**
 * Replika k nalezené kombinaci (line = replika komnaty pro tento počet). V polovině tichého kroku
 * přidá „Teď přijde zrcadlo.“, jen když celá první polovina nechala levý krystal, jak byl na začátku
 * (ve stínu, nebo ve velké bráně třeba rozsvícený), tedy cesta jde opravdu podle nápovědy Zrcadlo.
 * Jinak by věta na cestě hráče nedávala smysl.
 */
export function foundLine(cfg: AltarConfig, found: number[], line?: string): string | null {
  const left = 1 << (cfg.bits - 1);
  // Cesta tichého kroku začíná výchozí kombinací (found[0]).
  const start = (cfg.initial ?? 0) & left;
  const mirror = !!cfg.strict && found.length === combinations(cfg.bits) / 2 && found.every((p) => (p & left) === start);
  if (!mirror) return line ?? null;
  return line ? tr`${line} Teď přijde zrcadlo.` : tr('Teď přijde zrcadlo.');
}

/** n kombinací se správným tvarem slova. */
const combos = (n: number): string => `${n} ${plural(n, 'kombinace', 'kombinace', 'kombinací')}`;

/**
 * Deska kombinací pro čtečku (aria-label). Rostoucí deska (growBoard, Kolik kombinací?) neřekne,
 * kolik kombinací je celkem: to ukáže až rozdělená deska.
 */
export function boardLabel(pres: Presentation, found: number, total: number, split: boolean): string {
  if (!pres.growBoard) return tr`Deska kombinací: nalezeno ${found} z ${total}`;
  return split ? tr`Deska kombinací: ${combos(found)}, rozdělená podle levého krystalu` : tr`Deska kombinací: zatím ${combos(found)}`;
}

/** Hlášení čtečce po nalezené kombinaci. Rostoucí deska počet všech kombinací neprozradí. */
export function foundNews(pres: Presentation, found: number, total: number): string {
  if (!pres.growBoard) return tr`Nová kombinace. Nalezeno ${found} z ${total}.`;
  return tr`Nová kombinace. Na desce ${plural(found, 'je', 'jsou', 'je')} ${combos(found)}.`;
}

/** Svítí pod krystaly součet? Natrvalo (showSum), nebo jen v prvních cílech komnaty (fade.sum, Skryté váhy). */
export function sumShown(pres: Presentation, step: number): boolean {
  return pres.showSum || aidOn(pres, 'sum', step);
}
