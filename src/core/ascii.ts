/**
 * Znaky a jejich čísla podle ASCII (Kniha znaků, V-2): řádek knihy je levý glyf oktávy, sloupec pravý.
 * Kniha ukazuje tisknutelné znaky, řádky 2 až 7. Používá ji jádro Nápisu, deska i hlášky.
 */

/** Řádky knihy (levý glyf), ve kterých jsou tisknutelné znaky. */
export const BOOK_ROWS = [2, 3, 4, 5, 6, 7] as const;

/** Znak s tímto číslem, nebo null (řídicí znaky, 127 a čísla mimo knihu). */
export const charOf = (code: number): string | null => (code >= 32 && code < 127 ? String.fromCharCode(code) : null);

/** Číslo znaku. */
export const codeOf = (char: string): number => char.charCodeAt(0);

/** Krystal (bit), který dělí velké a malé písmeno: váha 32, tedy třetí zleva. */
export const CASE_BIT = 5;

/** Jméno znaku pro čtečku a hlášky: velké E, malé e, číslice 7, mezera, znak !. */
export const charName = (code: number): string => letterName(charOf(code));

/** Jméno znaku, i s háčkem nebo čárkou. */
export function letterName(c: string | null): string {
  if (c === null) return 'žádný znak';
  if (c === ' ') return 'mezera';
  if (/\p{Lu}/u.test(c)) return `velké ${c}`;
  if (/\p{Ll}/u.test(c)) return `malé ${c}`;
  if (/\d/.test(c)) return `číslice ${c}`;
  return `znak ${c}`;
}
