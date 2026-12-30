/**
 * Runy pro hráče: lumenitská jména, zákon jednou větou, moderní značka, tvar runy (SVG cesta)
 * a záznam Kodexu, který ji přeloží. Logiku run (výpočet) má core/logic.ts; tady jsou jen texty
 * a vzhled pro ui/gate/, game/words/ a obsah patra III a IV.
 */
import type { Rune } from '../core/logic';
import { lang, tr } from '../i18n';

/** Jména run, jak jim říkali Lumenité. */
export const RUNE_NAME: Record<Rune, string> = {
  id: tr('Průchod'),
  not: tr('Obraceč'),
  and: tr('Pouto'),
  or: tr('Rozcestí'),
  xor: tr('Výluka'),
  nand: tr('Zlomené pouto'),
  nor: tr('Zavřené rozcestí'),
  xnor: tr('Rovnost'),
  imp: tr('Důsledek'),
};

/**
 * Zákon runy jednou větou (ukázka kroku řekne, proč do kamene patří právě ona).
 * U run se dvěma vstupy mluví o vstupech: „světlo“ znamená ve hře hodnotu 1, ne vstup.
 */
export const RUNE_RULE: Record<Rune, string> = {
  id: tr('pustí světlo dál, jak přišlo'),
  not: tr('obrátí světlo ve stín a stín ve světlo'),
  and: tr('svítí, jen když svítí oba vstupy'),
  or: tr('svítí, když svítí aspoň jeden vstup'),
  xor: tr('svítí, jen když svítí právě jeden vstup'),
  nand: tr('mlčí, jen když svítí oba vstupy'),
  nor: tr('svítí, jen když oba vstupy mlčí'),
  xnor: tr('svítí, když jsou oba vstupy stejné'),
  imp: tr('mlčí, jen když A svítí a B ne'),
};

/** Jméno a zákon runy jako celá věta („Pouto svítí, jen když svítí oba vstupy.“); anglicky jméno potřebuje člen. */
export const runeLaw = (rune: Rune): string => `${lang === 'en' ? 'The ' : ''}${RUNE_NAME[rune]} ${RUNE_RULE[rune]}.`;

/** Moderní značka (ukáže se, až Kodex runy přeloží). */
export const RUNE_MODERN: Record<Rune, string> = {
  id: '',
  not: 'NOT',
  and: 'AND',
  or: 'OR',
  xor: 'XOR',
  nand: 'NAND',
  nor: 'NOR',
  xnor: 'XNOR',
  imp: 'IMPL',
};

/** Tahy runy na mřížce 24 × 24: znaky výrokové logiky ¬ ∧ ∨ ⊻, jak je Lumenité tesali. */
export const RUNE_PATH: Record<Rune, string> = {
  id: 'M4 12H20',
  not: 'M5 9H18V16',
  and: 'M5 18L12 6L19 18',
  or: 'M5 6L12 18L19 6',
  xor: 'M5 4L12 15L19 4 M6 20H18',
  nand: 'M5 20L12 9L19 20 M6 4H18',
  nor: 'M5 8L12 19L19 8 M6 4H18',
  xnor: 'M7 9H17 M7 15H17 M8 6L3 12L8 18 M16 6L21 12L16 18',
  imp: 'M3 9H16 M3 15H16 M14 6L20 12L14 18',
};

/**
 * Záznam Kodexu, který runu „přeloží“ (pak se pod ní ukáže i moderní značka).
 * Rovnost vzniká v Řetězech na základní cestě, a tak ji přeloží jejich záznam (K-III-12).
 */
export const RUNE_KODEX: Record<Rune, string | null> = {
  id: null,
  not: 'obracec',
  and: 'pouto',
  or: 'rozcesti',
  xor: 'vyluka',
  nand: 'retezy',
  nor: 'retezy',
  xnor: 'retezy',
  imp: 'spojky',
};
