/**
 * Písmena mimo ASCII podle UTF-8 (Háčky a čárky, V-11): české písmeno s háčkem nebo čárkou má dvě oktávy.
 * První (C3, C4 nebo C5) je odkaz na další knihu, druhá je místo v ní, řádky 8 až B. Používá je jádro
 * Nápisu, deska s knihou (ui/inscription/Book.svelte), hlášky a generátory patra V.
 */
import { tr } from '../i18n';

/** Oktávy textu v UTF-8. */
export const bytesOf = (text: string): number[] => [...new TextEncoder().encode(text)];
/** Knihy, na které v téhle hře vede odkaz: v nich jsou všechna česká písmena. */
export const PAGES = [0xc3, 0xc4, 0xc5] as const;
/** Je oktáva odkaz na jinou knihu? */
export const isLead = (byte: number): boolean => (PAGES as readonly number[]).includes(byte);
/** Řádky, ve kterých stojí písmena dalších knih (druhá oktáva začíná krystaly 10). */
export const PAGE_ROWS = [8, 9, 10, 11] as const;
/** Písmeno v knize page na místě byte; null, když tam žádné nestojí. */
export const charOnPage = (page: number, byte: number): string | null =>
  byte >>> 6 === 2 ? String.fromCodePoint(((page & 0x1f) << 6) | (byte & 0x3f)) : null;

/** Písmena s háčkem a čárkou, která jazyk hry potřebuje, v pořadí knih (rejstřík na desce). */
const LETTERS = tr('ÁÉÍÓÚÝáéíóúýČĎĚčďěŇŘŠŤŮŽňřšťůž');
export const INDEX: readonly { page: number; letters: string }[] = PAGES.map((page) => ({ page, letters: [...LETTERS].filter((c) => bytesOf(c)[0] === page).join('') }));

/** Znaky slov po jednom s oktávami, které je zapisují. */
export const spell = (words: readonly string[]): { char: string; bytes: number[] }[] => words.flatMap((w) => [...w].map((char) => ({ char, bytes: bytesOf(char) })));
