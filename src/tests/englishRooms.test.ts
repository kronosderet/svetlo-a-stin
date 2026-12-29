/**
 * Komnaty v angličtině: slova, se kterými úlohy hrají (Kniha znaků, UTF-8, stromy, police), má každý jazyk
 * vlastní, a tak musí i ta anglická držet pravidla úloh. Pustí s jazykem en znovu celou kontrolu dat
 * a řešitelnosti (content/levels.test.ts) a přidá podmínky slov patra V. České hlídá floor5Content.test.ts.
 */
import { describe, expect, it, vi } from 'vitest';
// Jazyk se určuje při načtení modulů, proto dřív než importy hry.
vi.hoisted(() => {
  (globalThis as { __LANG__?: string }).__LANG__ = 'en';
});
import '../content/levels.test';
import { BIG_TREES, BOOK_WORDS, GARBLED, HOOK_WORDS, INSERTS, SMALL_TREES, WALK_WORDS } from '../content/generators5';
import { INDEX, bytesOf } from '../core/utf8';
import { lang } from '../i18n';

describe('anglická slova v úlohách patra V', () => {
  it('Kniha znaků: krátká slova z ASCII bez dvou stejných písmen za sebou', () => {
    expect(lang).toBe('en');
    for (const w of BOOK_WORDS) expect(w).toMatch(/^(?!.*(.)\1)[A-Z]{3,4}$/);
  });

  it('písmena s diakritikou: pět oktáv, odkaz hned za prvním písmenem a všechna jsou v rejstříku', () => {
    const index = INDEX.map((x) => x.letters).join('');
    for (const w of HOOK_WORDS) {
      expect([...w].map((c) => bytesOf(c).length), w).toEqual([1, 2, 1, 1]);
      expect(index).toContain([...w][1]);
    }
    const old = new TextDecoder('windows-1252');
    for (const [right, garbled] of GARBLED) expect(old.decode(new Uint8Array(bytesOf(right)))).toBe(garbled);
  });

  it('stromy, cesty a vkládání: slova jdou složit ze zadaných písmen', () => {
    for (const [letters, words] of [...SMALL_TREES, ...BIG_TREES]) for (const w of words) expect([...w].every((c) => letters.includes(c)), w).toBe(true);
    for (const w of WALK_WORDS) expect(w).toMatch(/^[A-Z]{4,6}$/);
    for (const [from, to] of INSERTS) expect(from[0] + to[1] + from.slice(1), from).toBe(to);
  });
});
