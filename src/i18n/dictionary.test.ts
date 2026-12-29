/**
 * Slovník anglické verze (docs/PREKLAD.md): každý text ze zdrojů má překlad, v kódu nezůstal text mimo
 * tr(), slovník nemá klíče navíc a překlady drží místa šablon, nečitelná slova i mezery na kraji.
 * Co chybí, vypíše i npm run i18n. Že je anglicky opravdu celá hra, hlídá src/tests/english.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { EN } from './en';
import { fill, lang, localize, templateKey, tr } from './index';
import { CZECH_ONLY, scan, scanned } from './scan';

const SOURCES = Object.entries(import.meta.glob<string>('../**/*.{ts,svelte}', { query: '?raw', import: 'default', eager: true }))
  .map(([file, src]) => [file.replace(/^\.\.\//, 'src/').replace(/^\.\//, 'src/i18n/'), src] as const)
  .filter(([file]) => scanned(file));
const SCANS = SOURCES.map(([file, src]) => ({ file, ...scan(file, src) }));
const ENTRIES = Object.entries(EN);

describe('slovník anglické verze', () => {
  it('každý text ze zdrojů má překlad', () => {
    expect(SCANS.length).toBeGreaterThan(80);
    const lost = SCANS.flatMap((s) => s.keys.filter((k) => !Object.hasOwn(EN, k)).map((k) => `${s.file}: ${k}`));
    expect([...new Set(lost)]).toEqual([]);
  });

  it('v kódu není český text mimo tr()', () => {
    const loose = SCANS.flatMap((s) => s.loose.filter((k) => !CZECH_ONLY.has(k)).map((k) => `${s.file}: ${k}`));
    expect(loose).toEqual([]);
  });

  it('slovník nemá překlady, které hra nepoužívá', () => {
    const used = new Set(SCANS.flatMap((s) => s.keys));
    expect(Object.keys(EN).filter((k) => !used.has(k))).toEqual([]);
  });

  it('překlady jsou anglicky: žádná česká písmena ani uvozovky', () => {
    // Rejstřík písmen s diakritikou (V-11) má anglicky É, protože je i v angličtině běžné.
    const index = 'ÁÉÍÓÚÝáéíóúýČĎĚčďěŇŘŠŤŮŽňřšťůž';
    expect(ENTRIES.filter(([cs, en]) => cs !== index && /[áčďéěíňóřšťúůýž„]/i.test(en)).map(([, en]) => en)).toEqual([]);
  });

  it('místa šablon, nečitelná slova, řádky a mezery na kraji sedí s češtinou', () => {
    const slots = (s: string) => new Set([...s.matchAll(/(?<!\{)\{(\d+)/g)].map((m) => m[1]));
    const garbled = (s: string) => [...s.matchAll(/\{\{[^|}]+(\|[^}]+)?\}\}/g)].map((m) => m[1] ?? '').join();
    const edges = (s: string) => [/^\s*/.exec(s)![0], /\s*$/.exec(s)![0], s.split('\n').length].join('|');
    const bad = ENTRIES.filter(([cs, en]) => [...slots(en)].some((n) => !slots(cs).has(n)) || garbled(cs) !== garbled(en) || edges(cs) !== edges(en));
    expect(bad).toEqual([]);
  });
});

describe('dosazení do šablon', () => {
  it('klíč šablony čísluje místa, česky se hodnoty jen dosadí', () => {
    expect(lang).toBe('cs');
    const n = 3;
    expect(tr`Žádáno ${n}.`).toBe('Žádáno 3.');
    expect(tr('Potvrdit')).toBe('Potvrdit');
    expect(templateKey(['Žádáno ', ' z ', '.'])).toBe('Žádáno {0} z {1}.');
  });

  it('překlad smí místa přeházet, vybrat tvar podle čísla a začít velkým písmenem', () => {
    expect(fill('{1} of {0}', [8, 'crystal'])).toBe('crystal of 8');
    expect([0, 1, 2].map((n) => fill('{0} {0|rune|runes}', [n]))).toEqual(['0 runes', '1 rune', '2 runes']);
    expect(fill('{0^} the crystal.', ['light'])).toBe('Light the crystal.');
  });

  it('česky se data nemění a zůstanou tatáž', () => {
    const data = { title: 'Ticho', deep: [{ say: 'Krystal' }] };
    expect(localize(data)).toBe(data);
  });
});
