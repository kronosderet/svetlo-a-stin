/**
 * Komnaty v angličtině: slova, se kterými úlohy hrají (Kniha znaků, UTF-8, stromy, police), má každý jazyk
 * vlastní, a tak musí i ta anglická držet pravidla úloh. Pustí s jazykem en znovu celou kontrolu dat
 * a řešitelnosti (content/levels.test.ts) a přidá podmínky slov patra V a délky odpovědí. České hlídá
 * floor5Content.test.ts a texts.test.ts.
 */
import { describe, expect, it, vi } from 'vitest';
// Jazyk se určuje při načtení modulů, proto dřív než importy hry.
vi.hoisted(() => {
  (globalThis as { __LANG__?: string }).__LANG__ = 'en';
});
import '../content/levels.test';
import { BIG_TREES, GARBLED, HOOK_WORDS, INSERTS, SMALL_TREES, WALK_WORDS } from '../content/generators5';
import { ACTS, getLevel, partsOf } from '../content/levels';
import type { InscriptionLevel, MixedLevel } from '../content/types';
import { charOf } from '../core/ascii';
import { seeded } from '../core/random';
import { INDEX, bytesOf } from '../core/utf8';
import { lang } from '../i18n';
import { MEASURED, lengthLeaks } from './answerLength';

describe('anglická slova v úlohách patra V', () => {
  it('Poslední zpráva: hráč čte čtyři znaky, i když je anglické slovo celé kratší (HD-04)', () => {
    expect(lang).toBe('en');
    const { tasks, book } = ((getLevel('V-7') as MixedLevel).parts[0] as InscriptionLevel).config;
    expect(tasks.map((t) => charOf(t.value)).join('')).toBe('Sing');
    expect(book).toEqual({ words: ['Sing'], given: 0 });
  });

  it('kvízy patra V násobí anglickým křížkem, ne školní tečkou', () => {
    const quiz = ACTS[4].levels.flatMap((l) => partsOf(l).flatMap((p) => p.quiz ?? [])).map((q) => (typeof q === 'function' ? q(seeded(1)) : q));
    expect(quiz.flatMap((q) => [q.question, ...q.options, q.explain, q.hint ?? '', ...(q.why ?? [])]).filter((t) => t.includes('·'))).toEqual([]);
  });

  it('správnou odpověď neprozradí délka ani v překladu (DD-03)', () => {
    for (const act of MEASURED) {
      const { wordy, leaks, where } = lengthLeaks(act);
      expect(leaks, `${act.numeral}: ${where.join(' | ')}`).toBeLessThanOrEqual(wordy / 3);
    }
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
