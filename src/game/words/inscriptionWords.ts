/**
 * Nápis slovy: co se stalo při chybném čtení nebo zápisu. Typická chyba má vlastní větu, ne jen
 * „špatně“: zrcadlo, zrcadlo po čtveřicích, počet světel, jediný krystal vedle, prohozené glyfy
 * a desítkový zápis na glyfových kotoučích. K tomu hlášení plynoucího nápisu pro Echo a čtečku.
 * Čisté funkce, ať jdou vyzkoušet bez prohlížeče. Používají je ui/screens/level/inscriptionEvents.ts
 * a ui/inscription/Inscription.svelte.
 */
import { isGateRoom } from '../../content/levels';
import { charName, letterName, type NameCase } from '../../core/ascii';
import { toHex } from '../../core/bits';
import { charOnPage, isLead } from '../../core/utf8';
import { bookSpot, decimalOnDials, dialWheels, mirroredNibbles, swappedGlyphs, type InscriptionConfig, type ReadSlip, type StreamSlip } from '../../core/puzzles/inscription';
import { plural } from './text';
import { tr } from '../../i18n';

/** Dvojznak: oktáva po dvou glyfech. */
const isPair = (cfg: InscriptionConfig): boolean => cfg.radix === 16 && cfg.bits === 8;
/** Glyfy na jediném kotouči (Řeč glyfů). */
const oneGlyph = (cfg: InscriptionConfig): boolean => cfg.radix === 16 && dialWheels(cfg.bits, 16) === 1;

/** Krystal dvojznaku: ve kterém glyfu leží a kolik váží uvnitř své čtveřice (64 → levý, 4). */
function inGlyph(weight: number): { glyph: string; weight: number } {
  return weight >= 16 ? { glyph: tr('levém'), weight: weight >>> 4 } : { glyph: tr('pravém'), weight };
}

/** Kdo při zápisu žádá číslo: v bráně patra brána, jinde nápis (Velký nápis, Řeč glyfů, Dvojznak). */
export function demandLabel(roomId: string): string {
  return isGateRoom(roomId) ? tr('Brána žádá') : tr('Nápis žádá');
}

/** Proč kotouče nezapadly: věta k typické chybě čtení (guess = číslo na kotoučích). */
export function readSlipLine(cfg: InscriptionConfig, slip: ReadSlip, guess: number, value: number): string {
  switch (slip.kind) {
    case 'swap':
      // 3C a C3: prohozené glyfy, nebo zrcadlo v každé čtveřici? Věta platí pro obojí.
      return guess === mirroredNibbles(value)
        ? tr('Glyfy vyšly obráceně. Levá čtveřice patří na levý kotouč a v každé čtveřici stojí nejtěžší krystal vlevo.')
        : tr('Glyfy jsou prohozené. Levá čtveřice patří na levý kotouč.');
    case 'nibbles':
      return tr('Každou čtveřici čteš zrcadlově. I v ní stojí nejtěžší krystal vlevo.');
    case 'mirror':
      return tr('Čteš zrcadlově. Nejtěžší krystal stojí vlevo.');
    case 'count':
      // C (12 → 2) a D (13 → 3): kotouč ukazuje počet světel i konec desítkového zápisu. Věta pokryje obojí.
      if (decimalOnDials(cfg, guess, value))
        return tr`Tolik světel svítí a tak končí i desítkový zápis. Každé světlo ale váží jinak a ${oneGlyph(cfg) ? tr('kotouč chce jediný glyf') : tr('každá čtveřice je jeden glyf')}.`;
      return tr`${guess === 1 ? tr('Jedno světlo') : tr('Tolik světel')} svítí, to sedí. Každé ale váží jinak.`;
    case 'decimal':
      // Jeden kotouč: žádné další čtveřice nejsou a poslední číslice může být i špatně přečtený glyf.
      return oneGlyph(cfg) ? tr('Vypadá to na desítkový zápis. Kotouč chce jediný glyf: čtyři strany jako čtyři krystaly.') : tr('Tohle je desítkový zápis. Každá čtveřice je jeden glyf.');
    case 'one': {
      if (!isPair(cfg)) return tr`Skoro. Liší se jediný krystal: ten s váhou ${slip.weight}.`;
      // Dvojznak se čte po čtveřicích 8, 4, 2, 1: váhu krystalu říct uvnitř jeho glyfu.
      const at = inGlyph(slip.weight);
      return tr`Skoro. V ${at.glyph} glyfu se liší jediný krystal: ten s váhou ${at.weight}.`;
    }
  }
}

/**
 * Kniha znaků: proč kotouče nezapadly. Pozná prohozený řádek a sloupec, jinak řekne, co z dvojice
 * už sedí. Znak, na který kotouče ukazují, vidí hráč v knize sám.
 */
export function bookReadLine(guess: number, value: number): string {
  if (guess === swappedGlyphs(value)) return tr('Řádek a sloupec jsou prohozené. Řádek je levý glyf, sloupec pravý.');
  if (guess >>> 4 === value >>> 4) return tr('Řádek sedí. Přečti znovu pravou čtveřici, ta určuje sloupec.');
  if ((guess & 15) === (value & 15)) return tr('Sloupec sedí. Přečti znovu levou čtveřici, ta určuje řádek.');
  return tr('Kotouče nezapadly. Levá čtveřice je řádek knihy, pravá sloupec.');
}

/**
 * Kniha znaků: co znamená oktáva code v úloze step. V první knize znak nebo odkaz na další knihu,
 * v další knize písmeno s háčkem nebo čárkou. form = pád („nápis žádá číslici 3“).
 */
export function bookName(cfg: InscriptionConfig, step: number, code: number, form: NameCase = 'nom'): string {
  const page = bookSpot(cfg, step)?.page ?? null;
  if (page !== null) return letterName(charOnPage(page, code), form);
  return cfg.book?.utf8 && isLead(code) ? tr`odkaz na knihu ${toHex(code, 2)}` : charName(code, form);
}

/** Kde v knihách stojí znak úlohy step: začátek ukázky kroku při zápisu. */
export function bookHead(cfg: InscriptionConfig, step: number, value: number): string {
  const spot = bookSpot(cfg, step)!;
  const [row, column] = [toHex(value >>> 4), toHex(value & 15)];
  if (spot.lead) return tr`Písmeno ${spot.char} je v knize ${row}${column}. Odkaz na ni stojí v řádku ${row} a sloupci ${column}.`;
  return tr`V knize ${spot.page === null ? '' : `${toHex(spot.page, 2)} `}stojí ${letterName(spot.char)} v řádku ${row} a sloupci ${column}.`;
}

/** Kniha znaků: na který znak krystaly při zápisu právě ukazují a který má vyjít. */
export function bookWriteLine(slip: ReadSlip, mask: number, value: number, nameOf: (code: number, form?: NameCase) => string = charName): string {
  if (mask === swappedGlyphs(value)) return tr('Glyfy jsou prohozené. Řádek patří do levé čtveřice, sloupec do pravé.');
  return tr`Krystaly teď ukazují na ${nameOf(mask, 'acc')}, vyjít má ${nameOf(value)}.${slip.kind === 'one' ? tr(' Liší se jediný krystal.') : ''}`;
}

/** Plynoucí nápis: chyba bez jména. Učí postup, číslo neprozradí. */
export const STREAM_WRONG = tr('Kotouče nezapadly. Nový krystal zdvojnásobí váhu všeho vlevo od něj: zdvoj, co je na kotoučích, a přičti nový krystal.');

/**
 * Plynoucí nápis: proč kotouče nezapadly (on = nový krystal svítí). Kotouče se po chybě vrátí na
 * váhu, která zapadla naposledy, a tak věta smí mluvit o tom, „co je na kotoučích“.
 */
export function streamWrongLine(slip: StreamSlip | null, on: boolean): string {
  switch (slip) {
    case 'double':
      return on
        ? tr('Kotouče nezapadly. Starší krystaly se posunuly o místo doleva a jejich váha se zdvojila. Zdvoj, co je na kotoučích, a pak přičti nový krystal.')
        : tr('Kotouče nezapadly. Nový krystal je stín a nic nepřidá, starší krystaly se ale posunuly o místo doleva. Zdvoj, co je na kotoučích.');
    case 'add':
      return tr('Skoro. Zdvojit bylo správně, jen nový krystal svítí: přičti i jeho jedničku.');
    case 'mirror':
      return tr('Čteš zrcadlově. Nový krystal stojí vpravo, nejtěžší je ten, který přišel první.');
    case 'ahead':
      return tr('Kolik krystalů ještě přijde, nevíš. Nastav váhu všeho, co už prošlo, jako by nápis končil teď: nejnovější krystal je nejpravější.');
    default:
      return STREAM_WRONG;
  }
}

/** Plynoucí nápis po prvním zhasnutí: kotouče jsou teď jediná paměť nápisu. */
export const STREAM_FIRST_DARK = tr('První krystal zhasl. Co vážil, drží teď kotouče.');

/** Plynoucí nápis pro čtečku: kolik krystalů zhaslo a co ukazuje nejnovější. */
export function streamRowWords(passed: number, on: boolean): string {
  const light = on ? tr('světlo') : tr('stín');
  if (passed === 0) return tr`Plynoucí nápis, zatím jediný krystal: ${light}`;
  return tr`Plynoucí nápis, ${passed} ${plural(passed, 'zhaslý krystal', 'zhaslé krystaly', 'zhaslých krystalů')} a nový krystal: ${light}`;
}

/** Plynoucí nápis: hlášení čtečce, když kotouče zapadly a přišel další krystal (index od nuly). */
export function streamArriveWords(index: number, on: boolean): string {
  return tr`Kotouče zapadly. ${index === 1 ? tr('První krystal zhasl') : tr('Starší krystaly zhasly')}. Nový krystal: ${on ? tr('světlo') : tr('stín')}.`;
}

/**
 * Proč zápis ještě nesedí: věta k typické chybě (mask = rozsvícené krystaly). Jediný krystal
 * vedle hra nejmenuje, řekne jen, kolik světlo váží: kterým krystalem to spravit, dopočítá hráč.
 */
export function writeSlipLine(cfg: InscriptionConfig, slip: ReadSlip, mask: number, value: number): string {
  switch (slip.kind) {
    case 'swap':
      return mask === mirroredNibbles(value)
        ? tr('Glyfy vyšly obráceně. Levý glyf patří do levé čtveřice a v každé čtveřici stojí nejtěžší krystal vlevo.')
        : tr('Glyfy jsou prohozené. Levý glyf patří do levé čtveřice.');
    case 'nibbles':
      return tr('Každou čtveřici zapisuješ zrcadlově. I v ní stojí nejtěžší krystal vlevo.');
    case 'mirror':
      return tr('Zapisuješ zrcadlově. Nejtěžší krystal stojí vlevo.');
    case 'one':
      if (isPair(cfg)) return tr`Skoro. V ${inGlyph(slip.weight).glyph} glyfu se liší jediný krystal.`;
      if (cfg.radix === 16) return tr('Skoro. Liší se jediný krystal. Projdi strany glyfu jednu po druhé.');
      return tr`Skoro. Světlo váží ${mask}, ne ${value}. Liší se jediný krystal.`;
    case 'count':
    case 'decimal':
      // Při zápisu počet světel ani kotouče nic neznamenají (writeSlip je nevrací).
      return tr`Světlo váží ${mask}, ne ${value}.`;
  }
}
