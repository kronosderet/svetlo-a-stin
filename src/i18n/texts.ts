/**
 * Co je v datech hry text pro člověka a co id. Id bývají česká slova bez háčků („tep“, „posun“, kámen
 * „na“) a slovník je zná i jako texty. Postup hráče se jimi ale ukládá a obvody se jimi propojují, takže
 * v obou jazycích musí zůstat stejná. Stejné pravidlo používá překlad dat (index.ts) i výpis textů (scan.ts).
 */

export const CZECH = /[áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/;

/** Pole dat, jejichž hodnota je text, i když je to jediné slovo bez háčků („Krystal“, „Bit“). */
const TEXT_FIELDS = new Set(['title', 'theme', 'ancientName', 'modernName', 'label', 'options', 'task', 'say', 'today', 'solved', 'intro', 'area', 'concept', 'quiz']);
/** Vzorce se překládají, jen když nesou české značky (· a :) nebo zkratky slov (Z jako zpráva). */
const FORMULA_FIELDS = new Set(['formula', 'notation']);
const CZECH_FORMULA = /·| : |Z ⊻/;

/** Značky, čísla a jména krystalů se nepřekládají. */
const isSign = (s: string): boolean => (!/\p{L}{2}/u.test(s) && !/ [aiouvzks] /.test(s)) || /^[A-Z\d₀-₉ ]+$/.test(s);

/** Je to text podle vzhledu: má české písmeno, nebo aspoň dvě slova? */
const looksLikeText = (s: string): boolean => CZECH.test(s) || (/\p{L}{2,}\s|\s\p{L}{2,}/u.test(s) && !isSign(s));

/** Je řetězec v poli field (nejbližší jméno pole nad ním) text k překladu? */
export const isText = (s: string, field = ''): boolean =>
  looksLikeText(s) || (TEXT_FIELDS.has(field) && !isSign(s)) || (FORMULA_FIELDS.has(field) && CZECH_FORMULA.test(s));
