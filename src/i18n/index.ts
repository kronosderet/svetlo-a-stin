/**
 * Jazyk hry (čeština, angličtina) a překlad textů. Čeština je zdroj: texty se v kódu i v datech píšou
 * česky a angličtina je ve slovníku src/i18n/en/ podle české věty.
 *
 * - tr('Potvrdit') a tr`Žádáno ${n}.` přeloží text v kódu. Šablona má ve slovníku klíč s čísly míst
 *   („Žádáno {0}.“), takže překlad smí místa přeházet, vynechat, nebo podle čísla vybrat tvar
 *   („{0} {0|move|moves}“) a velké písmeno („{0^}“).
 * - localize(data) přeloží celá data obsahu (ACTS, KODEX…) i to, co vrátí jejich generátory. V datech
 *   se proto obalují jen šablony s ${…}, obyčejné věty ne.
 *
 * Jazyk se určí jednou při startu a platí do načtení stránky (setLang stránku načte znovu), takže
 * přeložené smí být i konstanty modulů. Chybějící překlad zůstane česky a najdou ho testy v src/i18n/.
 * Modul nic dalšího ze hry nezná, smí ho používat všechny vrstvy včetně core/.
 */
import { EN } from './en/index.ts';
import { CZECH, isText } from './texts.ts';

export type Lang = 'cs' | 'en';

/** Jazyky v přepínači: jméno ve vlastním jazyce, jak ho hledá ten, kdo češtině nerozumí. */
export const LANGS: readonly { id: Lang; name: string }[] = [
  { id: 'cs', name: 'Čeština' },
  { id: 'en', name: 'English' },
];

const KEY = 'svetlo-stin.lang';
/** Klíče, podle kterých se pozná hráč z doby před přepínačem: hrál česky, čeština mu zůstane. */
const PLAYED_KEYS = ['svetlo-stin.progress.v1', 'svetlo-stin.settings.v1', 'lumen-umbra.progress.v1', 'lumen-umbra.settings.v1'];

const isLang = (v: unknown): v is Lang => v === 'cs' || v === 'en';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // úložiště nedostupné
  }
}

/** Uloží volbu; vrátí false, když to nejde (pak jazyk ponese adresa stránky). */
function store(lang: Lang): boolean {
  try {
    localStorage.setItem(KEY, lang);
    return localStorage.getItem(KEY) === lang;
  } catch {
    return false;
  }
}

/**
 * Jazyk při startu: ?lang=en v adrese (odkaz na anglickou verzi), uložená volba, čeština pro toho,
 * kdo už hrál, a u nového hráče jazyk prohlížeče (čeština a slovenština česky, ostatní anglicky).
 * Mimo prohlížeč (testy) čeština, dokud test nenastaví globalThis.__LANG__.
 */
function detect(): Lang {
  const forced = (globalThis as { __LANG__?: unknown }).__LANG__;
  if (isLang(forced)) return forced;
  if (typeof document === 'undefined') return 'cs';
  const asked = new URLSearchParams(location.search).get('lang');
  const saved = read(KEY);
  const own = navigator.languages?.length ? navigator.languages : [navigator.language ?? 'cs'];
  const found = isLang(asked) ? asked
    : isLang(saved) ? saved
    : PLAYED_KEYS.some((k) => read(k) !== null) || own.some((l) => /^(cs|sk)\b/i.test(l)) ? 'cs'
    : 'en';
  // Uložit i odhad: jinak by se z nového anglického hráče po první komnatě stal „kdo už hrál“.
  if (found !== saved) store(found);
  return found;
}

/** Jazyk hry, platný do dalšího načtení stránky. */
export const lang: Lang = detect();

/** Značka násobení skládaná v kódu: česky školní tečka (R7), anglicky křížek. */
export const TIMES = lang === 'cs' ? '·' : '×';

/** Přepne jazyk: uloží volbu a načte hru znovu. */
export function setLang(next: Lang): void {
  if (next === lang) return;
  const url = new URL(location.href);
  if (store(next)) url.searchParams.delete('lang');
  else url.searchParams.set('lang', next);
  if (url.href === location.href) location.reload();
  else location.replace(url);
}

/** České texty, které v anglické verzi neměly překlad (hlídají testy). */
export const missing = new Set<string>();

/** Klíč šablony ve slovníku: místa ${…} nahradí čísla {0}, {1}… */
export const templateKey = (parts: readonly string[]): string => parts.reduce((out, part, k) => `${out}{${k - 1}}${part}`);

/** Místo v překladu: {0}, {0^} s velkým písmenem, {0|jeden|víc} podle čísla. */
const SLOT = /\{(\d+)(\^)?(?:\|([^|}]*)\|([^|}]*))?\}/g;

/** Dosadí hodnoty do vzoru ze slovníku. */
export function fill(pattern: string, values: readonly unknown[]): string {
  return pattern.replace(SLOT, (_, index: string, up?: string, one?: string, many?: string) => {
    const value = String(values[Number(index)]);
    if (one !== undefined) return (Math.abs(Number(value)) === 1 ? one : many) ?? '';
    return up ? value.charAt(0).toUpperCase() + value.slice(1) : value;
  });
}

const lookup = (key: string): string | undefined => (Object.hasOwn(EN, key) ? EN[key] : undefined);

/** Text v jazyce hry: tr('věta') nebo tr`šablona s ${hodnotou}`. */
export function tr(text: string): string;
export function tr(parts: TemplateStringsArray, ...values: unknown[]): string;
export function tr(text: string | TemplateStringsArray, ...values: unknown[]): string {
  if (typeof text === 'string') {
    if (lang === 'cs') return text;
    const found = lookup(text);
    if (found === undefined) missing.add(text);
    return found ?? text;
  }
  if (lang === 'cs') return text.reduce((out, part, k) => out + String(values[k - 1]) + part);
  const key = templateKey(text);
  const found = lookup(key);
  if (found === undefined) missing.add(key);
  return fill(found ?? key, values);
}

/** Už přeložená data (stejný objekt dá vždy stejný překlad) a obalené generátory. */
const done = new WeakMap<object, unknown>();

/** field: nejbližší jméno pole nad hodnotou, rozhodne, jestli je slovo bez háčků text, nebo id. */
function walk(value: unknown, field = ''): unknown {
  if (typeof value === 'string') {
    if (!isText(value, field)) return value;
    const found = lookup(value);
    if (found === undefined && CZECH.test(value)) missing.add(value);
    return found ?? value;
  }
  if (typeof value === 'function') {
    if (!done.has(value)) done.set(value, (...args: unknown[]) => walk((value as (...a: unknown[]) => unknown)(...args)));
    return done.get(value);
  }
  if (value === null || typeof value !== 'object') return value;
  if (!done.has(value)) {
    const list = Array.isArray(value);
    const entries = Object.entries(value).map(([k, v]) => [k, walk(v, list ? field : k)] as const);
    // Beze změny zůstane původní objekt: na totožnosti některých zadání (stroje Dílny) hra staví.
    const same = entries.every(([k, v]) => (value as Record<string, unknown>)[k] === v);
    done.set(value, same ? value : list ? entries.map(([, v]) => v) : Object.fromEntries(entries));
  }
  return done.get(value);
}

/** Data obsahu v jazyce hry, do hloubky i s generátory. Česky vrátí tatáž data. */
export function localize<T>(data: T): T {
  return lang === 'cs' ? data : (walk(data) as T);
}
