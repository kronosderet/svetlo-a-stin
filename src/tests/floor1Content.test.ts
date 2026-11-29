/**
 * Obsah patra I (docs/PLAN-OPRAV.md, balík C): Kodex k tisku (C6), parita (C4), texty, které
 * předbíhají, a kvízy I-13 a I-14 (C8). Losované otázky se zkoušejí přes mnoho semínek.
 * Původně v045patroI.test.ts (verze 0.4.5, balík C v docs/PLAN-OPRAV.md).
 */
import { describe, expect, it } from 'vitest';
import readme from '../../README.md?raw';
import { ACT_I } from '../content/act1';
import { KODEX } from '../content/kodex';
import { partsOf } from '../content/levels';
import { qByteHex, qCombosOf, qGlyphOf, qGlyphSides, qGrayPair, qRead } from '../content/quizzes';
import { seeded } from '../core/random';
import { FORBIDDEN } from '../content/textRules';
import type { KodexEntry, PuzzleLevel, QuizQuestion } from '../content/types';

const SEEDS = 200;
const rooms: PuzzleLevel[] = ACT_I.levels.flatMap(partsOf);
const room = (id: string): PuzzleLevel => rooms.find((l) => l.id === id)!;
const entry = (id: string): KodexEntry => KODEX.find((e) => e.id === id)!;

/** Záznamy Kodexu patra I: od Krystalu po Hlubší zákony Předsíně. */
const FLOOR_I = KODEX.slice(
  KODEX.findIndex((e) => e.id === 'jiskra'),
  KODEX.findIndex((e) => e.id === 'predsin-hloub') + 1,
);
/** Co tiskne Shrnutí patra (SummaryScreen.svelte): jména, modern a formula. */
const printed = (e: KodexEntry): string => [e.ancientName, e.modernName, e.modern, e.formula ?? ''].join(' ');
const allText = (e: KodexEntry): string => [printed(e), e.ancient, e.today].join(' ');

/** Kvízy komnat patra I: pevné otázky a generátory. */
const quizItems = rooms.flatMap((l) => l.quiz ?? []);
const generators = quizItems.filter((q): q is (rng: () => number) => QuizQuestion => typeof q === 'function');
const fixed = quizItems.filter((q): q is QuizQuestion => typeof q !== 'function');
/** Všechny texty otázky (i vysvětlení u možností). */
const quizText = (q: QuizQuestion): string => [q.question, ...q.options, q.hint, q.explain, ...(q.why ?? [])].join(' ');

// Zakázané obraty (FORBIDDEN) jsou společné pro všechna patra: textRules.ts, test texts.test.ts.

const hamming = (a: number, b: number): number => (a ^ b).toString(2).replace(/0/g, '').length;
const bin4 = (v: number): string => v.toString(2).padStart(4, '0');

describe('C6: Kodex patra I k tisku', () => {
  it('K-I-27: bit ve stroji je úroveň napětí, ne proud', () => {
    expect(entry('jiskra').modern).toMatch(/napětí/);
    expect(entry('jiskra').modern).not.toMatch(/proud/);
    // Disk ukládá bit směrem magnetizace: zmagnetované jsou oba stavy (kontrola 0.4.5).
    expect(entry('jiskra').modern).toContain('zmagnetováno jedním, nebo opačným směrem');
    expect(entry('jiskra').modern).not.toMatch(/zmagnetováno, nebo ne/);
  });

  it('K-I-09: řád, váha řádu, základ soustavy a binární; vzorec s mocninami', () => {
    const e = entry('vaha');
    expect(e.modern).toMatch(/řád/);
    expect(e.modern).toMatch(/[Zz]áklad soustavy je 2/);
    expect(e.modern).toMatch(/binární/);
    expect(e.modern).toMatch(/základ 10/);
    // „Váha světla“ je ve hře hodnota čísla: Kodex obě váhy rozliší.
    expect(e.modern).toMatch(/Hodnota čísla \(celková váha světla\)/);
    const terms = [...e.formula!.matchAll(/(\d)·2([⁰¹²³])/g)].map(([, d, p]) => Number(d) * 2 ** '⁰¹²³'.indexOf(p));
    expect(terms).toEqual([4, 0, 1]);
    expect(e.formula).toMatch(/^101₂ = .* = 5$/);
  });

  it('K-I-10: dělení dvěma je v tištěné části, krok za krokem pod sebou a se správným směrem čtení', () => {
    const e = entry('prevod');
    expect(e.today).not.toMatch(/děl dvěma|odzdola|Druhý/);
    expect(e.modern).toMatch(/Zbytky čti od posledního k prvnímu/);
    // 0.4.5 (C6): kroky dělení stojí ve vzorci každý na svém řádku (white-space: pre-line).
    const lines = e.formula!.split('\n');
    const steps = lines.flatMap((l) => [...l.matchAll(/^(\d+) : 2 = (\d+) zb\. ([01])$/g)]).map((m) => m.slice(1).map(Number));
    expect(steps.length).toBe(4);
    expect(steps[0][0]).toBe(13);
    steps.forEach(([a, q, r], k) => {
      expect(a).toBe(2 * q + r);
      if (k > 0) expect(a).toBe(steps[k - 1][1]);
    });
    expect(steps.at(-1)![1]).toBe(0);
    const bits = steps.map(([, , r]) => r).reverse().join('');
    expect(parseInt(bits, 2)).toBe(13);
    expect(lines.at(-1)).toBe(`zbytky od posledního k prvnímu: ${bits}₂`);
  });

  it('K-I-22: značky b a B, kilobajt podle SI a kibibajt v tištěném textu', () => {
    const { modern, today } = entry('mocniny');
    expect(modern).toMatch(/Bit se značí b, bajt .*B\./);
    expect(modern).toMatch(/Kilobajt \(kB\) je podle předpon SI 1000 B/);
    expect(modern).toMatch(/kibibajt \(KiB\) 2¹⁰ = 1024 B/);
    // „Disk s 1 TB ukáže asi 931 GB“: 10¹² B děleno 1024³.
    expect(today).toContain('931 GB');
    expect(Math.floor(1e12 / 1024 ** 3)).toBe(931);
  });

  it('K-I-09: šestnáctková (hexadecimální) soustava se základem 16', () => {
    expect(entry('glyf').modern).toMatch(/šestnáctkové \(hexadecimální\) soustavy/);
    expect(entry('glyf').modern).toMatch(/základ 16/);
    expect(entry('glyf').formula).toMatch(/D₁₆$/);
  });

  it('D-I-22: Kodex nepředbíhá (AND až v patře III, přenos až v patře II)', () => {
    for (const e of FLOOR_I) expect(allText(e), e.id).not.toMatch(/\bAND\b|přenos/);
    expect(entry('venec').modern).toMatch(/všechny bity se změní na 0 a vlevo přibude 1/);
  });

  it('D-I-22: shrnutí základní cesty počítá jen s vahami, které základ ukazuje (do 15)', () => {
    const f = entry('predsin').formula!;
    const read = /čtení ([01]+)₂ = ([\d +]+) = (\d+)/.exec(f)!;
    const write = /zápis (\d+) = ([\d +]+) = ([01]+)₂/.exec(f)!;
    const sum = (s: string) => s.split('+').reduce((a, t) => a + Number(t), 0);
    expect(parseInt(read[1], 2)).toBe(Number(read[3]));
    expect(sum(read[2])).toBe(Number(read[3]));
    expect(sum(write[2])).toBe(Number(write[1]));
    expect(parseInt(write[3], 2)).toBe(Number(write[1]));
    for (const n of f.match(/\d+(?!₂|\d)/g)!.map(Number)) expect(n).toBeLessThanOrEqual(15);
    for (const b of f.match(/[01]+(?=₂)/g)!) expect(b.length).toBeLessThanOrEqual(4);
  });

  it('R7: Kodex patra I píše · a :, žádné × ani ÷; šestnáctkový zápis s indexem ₁₆', () => {
    for (const e of FLOOR_I) expect(allText(e), e.id).not.toMatch(/[×÷]/);
    expect(entry('dvojznak').today).toMatch(/FF₁₆ = 255, zelená 88₁₆ = 136, modrá 00₁₆ = 0/);
    // Tištěné Shrnutí patra I: rozsah bajtu také s indexem (kontrola 0.4.5).
    expect(entry('dvojznak').modern).toContain('od 00₁₆ do FF₁₆');
    for (const id of ['glyf', 'dvojznak']) expect(printed(entry(id)), id).not.toMatch(/(?<![\dA-F])(00|FF)(?![\dA-F₁])/);
  });

  it('texty Kodexu patra I neoslovují v rodě', () => {
    for (const e of FLOOR_I) expect(allText(e), e.id).not.toMatch(FORBIDDEN);
    expect(entry('predsin').ancient).toBe('Kdo projde Předsíní, umí světlem číst i psát.');
  });
});

describe('C4: sudost a lichost místo parity (K-I-08)', () => {
  const e = entry('parita');

  it('nové moderní jméno, interní id zůstává kvůli uloženým postupům', () => {
    expect(e.modernName).toBe('Sudost a lichost, dělitelnost mocninami dvou');
    expect(room('I-9').kodex).toBe('parita');
  });

  it('jediná zmínka parity je varování, že v kódování jde o počet jedniček', () => {
    expect(e.modern).toMatch(/v kódování dat znamená parita něco jiného, totiž jestli je v zápisu sudý, nebo lichý počet jedniček/);
    const echoTexts = (l: PuzzleLevel) =>
      Object.values(l.echo).flatMap((v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v : v ? Object.values(v) : []));
    const roomTexts = rooms.flatMap((l) => [l.title, l.presentation.task, ...l.hints, ...echoTexts(l)]);
    const quizTexts = [...fixed.map(quizText), ...generators.flatMap((g) => Array.from({ length: 40 }, (_, s) => quizText(g(seeded(s + 1)))))];
    const kodexTexts = FLOOR_I.map(allText);
    const hits = [...roomTexts, ...quizTexts, ...kodexTexts].filter((t) => typeof t === 'string' && /parit/i.test(t));
    expect(hits).toEqual([allText(e)]);
    expect(allText(e).match(/parit/gi)).toHaveLength(1);
  });

  it('dělitelnost mocninami dvou: k nul vpravo, číslo 2ᵏ; vzorec odděluje středník', () => {
    expect(e.modern).toMatch(/k nulami číslem 2ᵏ/);
    expect(e.formula).toBe('1100₂ = 12; dvě nuly vpravo, proto 12 : 4 = 3');
  });
});

describe('C6: texty, které předbíhají', () => {
  it('H-I-26, D-I-22: kvíz I-3 nemluví o oktávě, kterou zavede až I-10', () => {
    for (let seed = 1; seed <= SEEDS; seed++) expect(quizText(qCombosOf(seeded(seed)))).not.toMatch(/oktáv/i);
  });

  it('D-I-16: kvíz I-11 neříká Grayův kód před vyřešením; špatné dvojice mají why s počtem změn', () => {
    const count: Record<number, string> = { 2: 'dvou', 3: 'třech', 4: 'čtyřech' };
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = qGrayPair(seeded(seed));
      expect(quizText(q)).not.toMatch(/Gray/);
      expect(q.question).toMatch(/při tichém kroku/);
      q.options.forEach((opt, k) => {
        const [a, b] = opt.split(' a ').map((s) => parseInt(s, 2));
        if (k === q.correct) {
          expect(hamming(a, b)).toBe(1);
          expect(q.why![k]).toBe('');
        } else {
          const d = hamming(a, b);
          expect(d).toBeGreaterThanOrEqual(2);
          expect(q.why![k]).toContain(`liší ve ${count[d]} krystalech`);
        }
      });
    }
  });

  it('D-I-24: nápověda 1 v I-5 neprozradí váhu, kterou má hráč odhadnout', () => {
    const hint = room('I-5').hints[0];
    expect(hint).not.toMatch(/\d|osm/i);
    expect(hint).toMatch(/[Oo]dhadni/);
    // „Rozsviť ho samotný“ by šlo číst jako oslovení v mužském rodě (kontrola 0.4.5).
    expect(hint).not.toMatch(/samotn|(?<!\p{L})ho(?!\p{L})/u);
    expect(hint).toContain('rozsviť jen ten krystal');
  });

  it('K-I-03: README v odstavci Stav popisuje Hlubší síně patra I bez přenosu', () => {
    const line = /Akt I, Předsíň[\s\S]*?(?=\nAkt II)/.exec(readme)![0];
    expect(line).not.toMatch(/přenos/);
    expect(line).toMatch(/mocniny dvojky/);
    expect(line).toMatch(/sudost a lichost/);
  });
});

describe('C8: I-13 čte glyf po stranách (D-I-21)', () => {
  const WEIGHT: Record<string, number> = { horní: 8, pravá: 4, dolní: 2, levá: 1 };
  /** Typická čtení: strany v pořadí, ve kterém dostanou váhy 8, 4, 2, 1. */
  const SLIPS: [RegExp, string[]][] = [
    [/proti směru/, ['horní', 'levá', 'dolní', 'pravá']],
    [/zrcadlově/, ['levá', 'dolní', 'pravá', 'horní']],
    [/u levé strany/, ['levá', 'horní', 'pravá', 'dolní']],
    [/u pravé strany/, ['pravá', 'dolní', 'levá', 'horní']],
    [/u dolní strany/, ['dolní', 'levá', 'horní', 'pravá']],
  ];
  const sidesOf = (q: QuizQuestion): string[] => /svítí (.+) strana\./.exec(q.question)![1].split(/, | a /);
  const read = (sides: string[], order: string[]): number => order.reduce((acc, s, k) => acc + (sides.includes(s) ? 8 >> k : 0), 0);

  it('kvíz I-13 má čtení po stranách místo druhé otázky na písmena', () => {
    expect(room('I-13').quiz).toEqual([qGlyphOf, qGlyphSides]);
  });

  it('správná čtveřice sedí, špatné jsou typická čtení s vlastním vysvětlením', () => {
    const glyphs = new Set<string>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = qGlyphSides(seeded(seed));
      const sides = sidesOf(q);
      expect(sides.length).toBeGreaterThanOrEqual(2);
      expect(sides.length).toBeLessThanOrEqual(3);
      const value = sides.reduce((a, s) => a + WEIGHT[s], 0);
      expect(q.options[q.correct]).toBe(bin4(value));
      expect(new Set(q.options).size).toBe(4);
      expect(q.explain).toContain(`= ${value} = ${bin4(value)}₂`);
      glyphs.add(q.options[q.correct]);
      q.options.forEach((opt, k) => {
        if (k === q.correct) return;
        const why = q.why![k];
        const slip = SLIPS.find(([re]) => re.test(why));
        expect(slip, why).toBeDefined();
        expect(opt).toBe(bin4(read(sides, slip![1])));
        expect(opt).not.toBe(q.options[q.correct]);
      });
    }
    expect(glyphs.size).toBeGreaterThanOrEqual(6);
  });

  it('why a nápověda jsou celé věty ve spisovné češtině (kontrola 0.4.5)', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = qGlyphSides(seeded(seed));
      const mirror = q.why!.find((w) => /zrcadlově/.test(w));
      if (mirror) expect(mirror).toMatch(/^Čtveřice je přečtená zrcadlově\./);
      expect(q.hint).toContain('Krystaly zleva také 8, 4, 2, 1.');
    }
    // Strážci schodů a I-6: chyba v nejlehčím krystalu dostane celou větu, ne „Přičti i jeho.“
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = qRead(seeded(seed));
      const v = Number(q.options[q.correct]);
      const k = q.options.indexOf(String(v ^ 1));
      if (k > 0 && v & 1) expect(q.why![k]).toBe('Pravý krystal svítí a váží 1. Přičti i jeho váhu.');
      for (const w of q.why!) expect(w).not.toMatch(/jeho\.$/);
    }
  });

  it('glyf ke čtveřici: desítkový zápis a zrcadlo jsou typické chyby s vysvětlením', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = qGlyphOf(seeded(seed));
      const v = parseInt(/čtveřici ([01]{4})/.exec(q.question)![1], 2);
      expect(q.options[q.correct]).toBe(v.toString(16).toUpperCase());
      q.options.forEach((opt, k) => {
        const why = q.why?.[k] ?? '';
        if (/desítkový/.test(why)) expect(opt).toBe(String(v));
        if (/zrcadlově/.test(why)) expect(parseInt(opt, 16)).toBe(parseInt([...bin4(v)].reverse().join(''), 2));
        if (/písmeno vedle/.test(why)) expect(Math.abs(parseInt(opt, 16) - v)).toBe(1);
      });
      expect(q.why!.filter(Boolean).length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('C8: I-14 převod dvojznaku (D-I-20)', () => {
  const color = fixed.find((q) => q.question.includes('#FF8800'))!;

  it('Echo před kvízem řekne váhu levého glyfu a neprozradí odpověď', () => {
    const complete = room('I-14').echo.complete!;
    expect(complete).toMatch(/[Ll]evý glyf váží šestnáctkrát víc než pravý/);
    expect(complete).not.toMatch(/88|136/);
    expect(complete).not.toMatch(FORBIDDEN);
  });

  it('otázka #FF8800 má why u každé špatné možnosti a správnou odpověď 0x88', () => {
    expect(Number(color.options[color.correct])).toBe(0x88);
    expect(color.why).toHaveLength(color.options.length);
    color.options.forEach((_, k) => (k === color.correct ? expect(color.why![k]).toBe('') : expect(color.why![k]).not.toBe('')));
    expect(color.explain).toContain('FF₁₆ = 255');
  });

  it('qByteHex píše dvojková čísla ve vysvětlení s indexem ₂', () => {
    for (let seed = 1; seed <= SEEDS; seed++) expect(qByteHex(seeded(seed)).explain).toMatch(/^[01]{4}₂ = [0-9A-F] a [01]{4}₂ = [0-9A-F], tedy/);
  });
});

describe('Kvízy patra I jako celek', () => {
  it('každá pevná otázka má why u každé špatné možnosti', () => {
    expect(fixed.length).toBeGreaterThan(0);
    for (const q of fixed) {
      expect(q.why, q.question).toHaveLength(q.options.length);
      q.options.forEach((_, k) => expect(Boolean(q.why![k]), `${q.question} #${k}`).toBe(k !== q.correct));
    }
  });

  it('losované otázky: čtyři různé možnosti, why ve stejném pořadí, · a : místo × a ÷', () => {
    for (const gen of generators) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = gen(seeded(seed));
        expect(new Set(q.options).size, q.question).toBe(4);
        if (q.why) {
          expect(q.why).toHaveLength(4);
          expect(q.why[q.correct]).toBe('');
        }
        expect(quizText(q), q.question).not.toMatch(/[×÷]/);
        expect(quizText(q), q.question).not.toMatch(FORBIDDEN);
      }
    }
  });
});
