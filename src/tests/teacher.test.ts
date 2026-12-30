/**
 * Podklady pro učitele a postup (docs/PLAN-OPRAV.md, D3 až D6):
 * - D3 výsledek Strážce schodů v postupu a v souboru s postupem, slučování opakovaných průchodů;
 * - D4 přehled třídy: rozehraná komnata není zaseknutá, výsledky Strážce po patrech;
 * - D5 pracovní list pro základní cestu, Hlubší síně, nebo obojí; otázky, u kterých student odpověď píše,
 *   slovníček patra a Kniha rozkazů k listu Finále (DD-11);
 * - D6 karta patra pro učitele: záznam u každé komnaty, kvíz podle skutečného kvízu, šablona pro patro V.
 * Původně v046ucitel.test.ts (verze 0.4.6, D3 až D6 v docs/PLAN-OPRAV.md).
 */
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ACTS, BASIC_PATH, LEVELS, ROOMS_PER_FLOOR, getLevel, hasBasicPath, hasDeepHalls } from '../content/levels';
import { seeded } from '../core/random';
import {
  GOALS,
  TEACHER_FLOORS,
  TEACHER_ROOMS,
  cardRows,
  deepOnlyGoals,
  drawWorksheet,
  goalsIn,
  needsCommandBook,
  quizOf,
  worksheetRooms,
  worksheetSources,
  worksheetWords,
  type TeacherRoom,
  type WorksheetQuestion,
} from '../content/teacher';
import WorksheetScreen from '../ui/screens/WorksheetScreen.svelte';
import worksheetSrc from '../ui/screens/WorksheetScreen.svelte?raw';
import { forbiddenIn, signsIn } from '../content/textRules';
import type { ActDef, LevelDef, QuizItem, QuizQuestion } from '../content/types';
import { isTroublesome, roomSummaries, stairsOf, stairsSummary, type Student } from '../game/teacher/classOverview';
import { LAYOUT, mergeStairs } from '../game/progress/migrate';
import { progressSnapshot, recordStairs, replaceProgress, resetProgress, type ProgressData } from '../game/progress/progress.svelte.ts';
import { parseProgress, serializeProgress } from '../game/progress/progressFile';
import type { RoomStats, StairsResult } from '../game/progress/roomStats';

const LEVEL_IDS = LEVELS.map((l) => l.id);
const KODEX_IDS = ['jiskra', 'svit-stin'];

const data = (p: Partial<ProgressData> = {}): ProgressData => ({
  version: 1,
  layout: LAYOUT,
  name: 'Jana',
  levels: { 'I-1': { seals: { solved: true, skill: true, pure: false } } },
  stats: { 'I-1': { entered: 1, solved: 1, extra: 0, hints: 0, stepHints: 0, quizMistakes: 0 } },
  kodex: ['jiskra'],
  seen: [],
  ...p,
});

describe('D3 Strážce schodů v postupu', () => {
  const stairs: Record<string, StairsResult> = { II: { clean: 2, total: 3, tries: 1 }, III: { clean: 3, total: 3, tries: 2 } };

  it('výsledek po patrech se zapíše do souboru a zase načte', () => {
    const p = data({ stairs });
    expect(JSON.parse(serializeProgress(p)).postup.stairs).toEqual(stairs);
    expect(parseProgress(serializeProgress(p), LEVEL_IDS, KODEX_IDS)).toEqual({ ok: true, data: p });
  });

  it('soubor ze starší verze bez pole stairs se načte a pole nedostane', () => {
    const old = JSON.stringify({ format: 'svetlo-a-stin-postup-2', verze: 3, postup: { version: 1, layout: LAYOUT, name: 'Petr', levels: {}, stats: {}, kodex: [], seen: [] } });
    const r = parseProgress(old, LEVEL_IDS, KODEX_IDS);
    expect(r.ok && 'stairs' in r.data).toBe(false);
    // Bez výsledků zůstane soubor stejný jako ze starší verze.
    expect('stairs' in JSON.parse(serializeProgress(data({ stairs: {} }))).postup).toBe(false);
  });

  it('nesmyslné výsledky a neznámá patra vynechá', () => {
    const text = JSON.stringify({
      format: 'svetlo-a-stin-postup-2',
      postup: {
        layout: LAYOUT,
        levels: {},
        stairs: { II: { clean: 4, total: 3 }, IX: { clean: 1, total: 3, tries: 1 }, III: { clean: 2.7, total: 3, tries: 0 }, IV: 'x', I: { clean: 0, total: 0 } },
      },
    });
    const r = parseProgress(text, LEVEL_IDS, KODEX_IDS);
    expect(r.ok && r.data.stairs).toEqual({ III: { clean: 2, total: 3, tries: 1 } });
  });

  it('soubor z novější verze odmítne i s výsledky Strážce', () => {
    const text = JSON.stringify({ format: 'svetlo-a-stin-postup-2', postup: { layout: LAYOUT + 1, levels: {}, stairs } });
    expect(parseProgress(text, LEVEL_IDS, KODEX_IDS)).toMatchObject({ ok: false });
  });

  it('další průchod nechá výsledek prvního a přičte pokus', () => {
    expect(mergeStairs({ clean: 1, total: 3, tries: 1 }, { clean: 3, total: 3, tries: 1 })).toEqual({ clean: 1, total: 3, tries: 2 });
  });

  it('postup v prohlížeči výsledek zapíše, načtený soubor ho nahradí a smazání ho vymaže', () => {
    resetProgress();
    recordStairs('II', 2, 3);
    recordStairs('II', 3, 3);
    recordStairs('III', 3, 3);
    expect(progressSnapshot().stairs).toEqual({ II: { clean: 2, total: 3, tries: 2 }, III: { clean: 3, total: 3, tries: 1 } });
    replaceProgress(data());
    expect(progressSnapshot().stairs).toEqual({});
    replaceProgress(data({ stairs }));
    expect(progressSnapshot().stairs).toEqual(stairs);
    resetProgress();
    expect(progressSnapshot().stairs).toEqual({});
  });
});

describe('D4 přehled třídy', () => {
  const stats = (p: Partial<RoomStats>): RoomStats => ({ entered: 1, solved: 0, extra: 0, hints: 0, stepHints: 0, quizMistakes: 0, ...p });
  const student = (name: string, p: Partial<ProgressData>): Student => ({ name, file: `${name}.json`, data: data({ name, levels: {}, stats: {}, ...p }) });

  it('komnata, kterou třída rozehrála na konci hodiny, se nezvýrazní (K-I-07)', () => {
    const cls = Array.from({ length: 10 }, (_, k) => student(`S${k}`, { stats: { 'I-6': stats({}) } }));
    const [r] = roomSummaries(cls, [getLevel('I-6')!]);
    expect(r).toMatchObject({ reached: 10, solved: 0, unfinished: 10, stuck: 0 });
    expect(isTroublesome(r)).toBe(false);
  });

  it('zaseknutý je, kdo komnatu otevřel aspoň dvakrát a nedokončil', () => {
    const done = { 'I-6': { seals: { solved: true, skill: false, pure: false } } };
    const cls = [
      student('A', { stats: { 'I-6': stats({ entered: 2 }) } }),
      student('B', { stats: { 'I-6': stats({ entered: 3 }) } }),
      student('C', { stats: { 'I-6': stats({}) } }),
      student('D', { levels: done, stats: { 'I-6': stats({ entered: 4, solved: 1 }) } }),
    ];
    const [r] = roomSummaries(cls, [getLevel('I-6')!]);
    expect(r).toMatchObject({ reached: 4, solved: 1, unfinished: 3, stuck: 2 });
    expect(isTroublesome(r)).toBe(true);
  });

  it('ukáže výsledky Strážce po patrech a souhrn třídy', () => {
    const cls = [
      student('A', { stairs: { II: { clean: 3, total: 3, tries: 1 }, III: { clean: 1, total: 3, tries: 2 } } }),
      student('B', { stairs: { II: { clean: 1, total: 3, tries: 1 } } }),
      student('C', {}),
    ];
    expect(stairsOf(cls[0], 'III')).toEqual({ clean: 1, total: 3, tries: 2 });
    expect(stairsOf(cls[2], 'II')).toBeNull();
    expect(stairsSummary(cls, 'II')).toEqual({ students: 2, clean: 4, total: 6 });
    expect(stairsSummary(cls, 'IV')).toEqual({ students: 0, clean: 0, total: 0 });
  });
});

/** Komnata jen s kvízem: pro šablonu a pro losování listu stačí id a otázky. */
const room = (id: string, quiz: QuizItem[] = []): LevelDef => ({ id, title: id, kind: 'altar', quiz }) as unknown as LevelDef;
const fixed = (question: string): QuizQuestion => ({ question, options: ['a', 'b'], correct: 0, hint: '', why: ['', 'ne'], explain: '' });

describe('D5 pracovní list s přepínačem', () => {
  const act: ActDef = {
    numeral: 'V',
    title: 'Zkušební patro',
    theme: 'kódy',
    glyphBase: 0,
    levels: [
      room('V-0'),
      room('V-1', [fixed('Z1'), fixed('Z2'), fixed('Z3')]),
      room('V-2', [fixed('Z4'), fixed('Z5'), fixed('Z6')]),
      room('V-8', [fixed('H1'), fixed('H2'), fixed('H3')]),
      room('V-9', [fixed('H4'), fixed('H5'), fixed('H6')]),
    ],
  };
  const texts = (qs: QuizQuestion[]) => qs.map((q) => q.question);

  it('přepínač vybere komnaty základní cesty, Hlubších síní, nebo celého patra', () => {
    expect(worksheetRooms(act, 'basic').map((l) => l.id)).toEqual(['V-0', 'V-1', 'V-2']);
    expect(worksheetRooms(act, 'deep').map((l) => l.id)).toEqual(['V-8', 'V-9']);
    expect(worksheetRooms(act, 'all')).toHaveLength(5);
    expect(worksheetSources(act, 'basic')).toEqual(['V-1', 'V-2']);
  });

  it('otázky jsou jen ze zvolené části, u Vše půl na půl', () => {
    const rng = seeded(7);
    expect(texts(drawWorksheet(act, 'basic', 8, rng)).sort()).toEqual(['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6']);
    expect(texts(drawWorksheet(act, 'deep', 8, rng)).sort()).toEqual(['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
    const all = texts(drawWorksheet(act, 'all', 8, rng));
    expect(all.filter((t) => t.startsWith('Z'))).toHaveLength(4);
    expect(all.filter((t) => t.startsWith('H'))).toHaveLength(4);
    // Když základ nestačí, doplní ho Hlubší síně (a naopak).
    const short: ActDef = { ...act, levels: [room('V-1', [fixed('Z1')]), ...act.levels.slice(3)] };
    const mixed = texts(drawWorksheet(short, 'all', 8, rng));
    expect(mixed.sort()).toEqual(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'Z1']);
  });

  it('když má část patra málo otázek, losované přijdou znovu s jinými čísly (základ patra I)', () => {
    for (let s = 1; s <= 20; s++) {
      const qs = drawWorksheet(ACTS[0], 'basic', 8, seeded(s));
      expect(qs).toHaveLength(8);
      expect(new Set(texts(qs)).size).toBe(8);
    }
  });

  it('každé patro dá list pro všechny tři volby, bez opakování a se správnou odpovědí', () => {
    for (const a of ACTS) {
      for (const scope of ['basic', 'deep', 'all'] as const) {
        // Patro bez Hlubších síní (rozestavěné): list pro ně je prázdný.
        if (scope === 'deep' && !hasDeepHalls(a)) {
          expect(drawWorksheet(a, scope, 8, seeded(3))).toEqual([]);
          continue;
        }
        const qs = drawWorksheet(a, scope, 8, seeded(3));
        expect(qs.length, `${a.numeral} ${scope}`).toBeGreaterThan(0);
        expect(new Set(texts(qs)).size).toBe(qs.length);
        for (const q of qs) expect(q.options[q.correct]).toBeDefined();
      }
    }
  });
});

describe('DD-11 pracovní list: co student píše sám', () => {
  const floor = (numeral: string) => ACTS.findIndex((a) => a.numeral === numeral);
  const scopesOf = (a: ActDef) => (hasDeepHalls(a) ? (['basic', 'deep', 'all'] as const) : (['basic'] as const));
  /** Listy všech pater a rozsahů přes mnoho losů. */
  const sheets = (seeds: number, run: (a: ActDef, scope: 'basic' | 'deep' | 'all', qs: WorksheetQuestion[]) => void) => {
    for (const a of ACTS) for (const scope of scopesOf(a)) for (let s = 1; s <= seeds; s++) run(a, scope, drawWorksheet(a, scope, 8, seeded(s)));
  };
  const written = (qs: WorksheetQuestion[]) => qs.filter((q) => q.written).map((q) => q.question);

  it('bez možností jde jen otázka, která se na ně neodvolává a má jednoznačnou odpověď', () => {
    sheets(60, (a, scope, qs) => {
      for (const q of qs.filter((x) => x.written)) {
        const at = `${a.numeral} ${scope}: ${q.question}`;
        expect(q.question, at).not.toMatch(/z těchto|Kter[éáý] (dvě|číslo|z |je )/u);
        // Odpověď je číslo nebo zápis, ne věta: sedí podle ní i klíč pro učitele.
        expect(q.options[q.correct], at).toMatch(/^(asi )?[\dA-Z₂₁₆ →(),.]+$/u);
      }
    });
  });

  it('list Archivu vždy chce převod na glyfy, velikost obrazu a krátký zápis, Finále výsledek programu', () => {
    for (let s = 1; s <= 100; s++) {
      const v = written(drawWorksheet(ACTS[floor('V')], 'basic', 8, seeded(s)));
      expect(v.some((q) => q.includes('dvěma glyfy')), v.join()).toBe(true);
      expect(v.some((q) => q.includes('Kolik oktáv zabere')), v.join()).toBe(true);
      expect(v.some((q) => q.startsWith('Jak krátce zapíšeš')), v.join()).toBe(true);
      expect(written(drawWorksheet(ACTS[floor('F')], 'basic', 8, seeded(s))).some((q) => q.startsWith('Píseň má řádky'))).toBe(true);
    }
  });

  it('velikost obrazu a krátký zápis chce list i tehdy, když se na ně kvíz komnaty neptá', () => {
    // Komnaty V-4 a V-6 je učí úlohami, v kvízu je opakovat nemusí. Učitel je na papíře potřebuje dál.
    const act: ActDef = { ...ACTS[floor('V')], levels: [room('V-1', [fixed('Z1')]), room('V-4', [fixed('Z4')]), room('V-6', [fixed('Z6')]), room('V-8', [fixed('H8')])] };
    for (let s = 1; s <= 20; s++) {
      const v = written(drawWorksheet(act, 'basic', 8, seeded(s)));
      expect(v.some((q) => q.includes('Kolik oktáv zabere')), v.join()).toBe(true);
      expect(v.some((q) => q.startsWith('Jak krátce zapíšeš')), v.join()).toBe(true);
    }
    // Do Hlubších síní nepatří.
    expect(written(drawWorksheet(act, 'deep', 8, seeded(1)))).toEqual([]);
  });

  it('otázky, které se píšou, nevytlačí ty s možnostmi, když jich má patro dost', () => {
    for (let s = 1; s <= 60; s++) {
      const qs = drawWorksheet(ACTS[floor('V')], 'basic', 8, seeded(s));
      expect(qs).toHaveLength(8);
      expect(qs.filter((q) => !q.written).length).toBeGreaterThanOrEqual(4);
    }
  });

  it('slovníček má každé patro a neprozradí jméno, na které se list ptá', () => {
    expect(worksheetWords(ACTS[floor('V')], 'basic', [])).toEqual(expect.arrayContaining(['krystal = bit', 'oktáva = bajt (osm bitů)', 'mřížka = rozlišení']));
    sheets(60, (a, scope, qs) => {
      const words = worksheetWords(a, scope, qs);
      expect(words.length, a.numeral).toBeGreaterThan(3);
      expect(new Set(words).size).toBe(words.length);
      for (const w of words) expect(w).toMatch(/^[^=]+ = .+$/u);
      for (const q of qs.filter((x) => /Jak se dnes říká/u.test(x.question))) {
        const answer = q.options[q.correct].toLowerCase();
        expect(words.some((w) => w.toLowerCase().includes(answer)), `${q.question} ${words.join()}`).toBe(false);
        // Ani vylučováním: aspoň dvě špatné možnosti slovníček taky nevysvětluje.
        const open = q.options.filter((o) => !words.some((w) => w.split(' = ')[1].toLowerCase().includes(o.toLowerCase())));
        expect(open.length, `${q.options.join()} ${words.join()}`).toBeGreaterThanOrEqual(3);
      }
    });
    // Oktávu list vysvětluje dál, i když se ptá na ukazatel a jedna z možností je bajt.
    const pointer = drawWorksheet(ACTS[floor('V')], 'deep', 40, seeded(1)).filter((q) => q.options.includes('ukazatel'));
    expect(pointer).toHaveLength(1);
    expect(worksheetWords(ACTS[floor('V')], 'deep', pointer)).toContain('oktáva = bajt (osm bitů)');
    // Bez té otázky dvojice na listu je.
    expect(worksheetWords(ACTS[floor('IV')], 'basic', [])).toContain('výhybka = multiplexor');
    for (const a of ACTS) for (const w of worksheetWords(a, 'all', [])) expect(forbiddenIn(w), w).toEqual([]);
  });

  it('slovníček se vejde do rámečku i na telefonu: dvojice drží pohromadě, jen delší než řádek se smí zalomit', () => {
    const pair = /\.pair \{([^}]*)\}/.exec(worksheetSrc)![1];
    expect(pair).toContain('display: inline-block;');
    expect(pair).not.toContain('white-space');
    for (const a of ACTS) {
      const html = render(WorksheetScreen, { props: { act: ACTS.indexOf(a) } }).body.replace(/<!--[\s\S]*?-->/g, '');
      const words = /<p class="words[^>]*>([\s\S]*?)<\/p>/.exec(html)![1];
      const pairs = [...words.matchAll(/<span class="pair[^>]*>([^<]*)<\/span>(\s?)/g)];
      expect(pairs.length, a.numeral).toBeGreaterThan(1);
      // Mezera za tečkou stojí mimo dvojici: tam se řádek láme.
      pairs.forEach(([, w, space], k) => {
        expect(w, a.numeral).toMatch(k + 1 < pairs.length ? / = .+ ·$/ : / = .*[^·]$/);
        expect(space, w).toBe(' ');
      });
    }
  });

  it('vytištěný list: linky místo možností, klíč s odpovědí a Kniha rozkazů jen u Finále', () => {
    for (const a of ACTS) {
      const html = render(WorksheetScreen, { props: { act: ACTS.indexOf(a) } }).body;
      const [sheet, key] = html.split('class="key');
      const lists = (sheet.match(/class="options/g) ?? []).length;
      const lines = (sheet.match(/class="write/g) ?? []).length;
      expect(lists + lines, a.numeral).toBe(8);
      expect(lines, a.numeral).toBeGreaterThan(0);
      expect((key.match(/<li/g) ?? []).length, a.numeral).toBe(8);
      // Mezi odpovědí a vysvětlením nesmí stát tečka násobení („16 · 8 · 8 = 64 bodů“).
      expect((key.match(/class="because/g) ?? []).length, a.numeral).toBe(8);
      expect(key.replace(/<[^>]*>/g, '|'), a.numeral).not.toMatch(/\|\s*·\s*\|/);
      expect(html, a.numeral).toContain('Slovníček:');
      expect(html.includes('Kniha rozkazů</h3>'), a.numeral).toBe(a.numeral === 'F');
      expect(needsCommandBook(a, 'basic')).toBe(a.numeral === 'F');
    }
  });

  afterEach(() => {
    delete (globalThis as { __LANG__?: string }).__LANG__;
    vi.resetModules();
  });
  it('anglický list se ptá stejně: tytéž otázky se píšou a tytéž mají možnosti', async () => {
    (globalThis as { __LANG__?: string }).__LANG__ = 'en';
    vi.resetModules();
    const en = await import('../content/teacher');
    const acts = (await import('../content/levels')).ACTS;
    for (const [k, a] of ACTS.entries()) {
      for (const scope of scopesOf(a)) {
        for (let s = 1; s <= 20; s++) {
          const cs = drawWorksheet(a, scope, 8, seeded(s)).map((q) => q.written);
          expect(en.drawWorksheet(acts[k], scope, 8, seeded(s)).map((q) => q.written), `${a.numeral} ${scope} ${s}`).toEqual(cs);
        }
        const words = en.worksheetWords(acts[k], scope, []);
        expect(words).toHaveLength(worksheetWords(a, scope, []).length);
        for (const w of words) expect(w).toMatch(/^[^=]+ = .+$/u);
      }
    }
  });
});

describe('D6 karta patra pro učitele', () => {
  it('každá komnata 0 až 15 všech pater má záznam s novým pojmem', () => {
    for (const act of ACTS) {
      for (let n = 0; n < ROOMS_PER_FLOOR; n++) {
        const id = `${act.numeral}-${n}`;
        // Rozestavěné patro (docs/PATRO-V.md, kap. 9): záznam mají komnaty, které už stojí.
        if (!hasBasicPath(act) || !hasDeepHalls(act)) {
          if (getLevel(id)) expect(TEACHER_ROOMS[id]?.concept, id).toBeTruthy();
          continue;
        }
        expect(getLevel(id), id).toBeDefined();
        expect(TEACHER_ROOMS[id]?.concept, id).toBeTruthy();
      }
    }
    expect(Object.keys(TEACHER_ROOMS).filter((id) => !getLevel(id))).toEqual([]);
  });

  it('kvíz v datech odpovídá skutečnému kvízu komnaty', () => {
    for (const level of LEVELS) {
      const quiz = TEACHER_ROOMS[level.id]?.quiz ?? [];
      expect(quiz.length, level.id).toBe(quizOf(level).length);
      for (const q of quiz) expect(q.trim(), level.id).not.toBe('');
    }
    // Losované otázky karta označí sama.
    const [i3] = cardRows([getLevel('I-3')!]);
    expect(i3.quiz.map((q) => q.drawn)).toEqual([true, true]);
    const [i14] = cardRows([getLevel('I-14')!]);
    expect(i14.quiz.map((q) => q.drawn)).toEqual([true, false]);
  });

  it('popis losované otázky platí pro všechna vylosovaná čísla (II-7, II-14, III-5)', () => {
    /** Co se v otázce komnaty mění: první skupina výrazu přes 60 losování. */
    const drawn = (id: string, k: number, re: RegExp) => {
      const item = quizOf(getLevel(id)!)[k];
      if (typeof item !== 'function') throw new Error(`${id}: otázka ${k} není losovaná`);
      return new Set(Array.from({ length: 60 }, (_, s) => item(seeded(s + 1)).question.match(re)?.slice(1).join(' ')));
    };
    const note = (id: string, k: number) => TEACHER_ROOMS[id].quiz![k];
    // Posun vlevo o dvě i o tři místa, ne jen o dvě.
    expect(drawn('II-7', 1, /o (\d) místa vlevo/u)).toEqual(new Set(['2', '3']));
    expect(note('II-7', 1)).toBe('posun vlevo o dvě nebo tři místa');
    // Násobí se dvěma, čtyřmi i osmi: mocnina dvojky, ne jen dvojka.
    expect(drawn('II-14', 1, / · (\d+)\?$/u)).toEqual(new Set(['2', '4', '8']));
    expect(note('II-14', 1)).toBe('násobení mocninou dvojky posunem vlevo');
    // Pouto i Rozcestí, se třemi i čtyřmi vstupy.
    expect(drawn('III-5', 0, /^(Pouto|Rozcestí) se? (\d) vstupy/u)).toEqual(new Set(['Pouto 3', 'Pouto 4', 'Rozcestí 3', 'Rozcestí 4']));
    expect(note('III-5', 0)).toBe('v kolika řádcích platí AND, nebo OR se třemi či čtyřmi vstupy');
  });

  it('každé patro má odhad času základní cesty i Hlubších síní', () => {
    for (const act of ACTS) {
      expect(TEACHER_FLOORS[act.numeral]?.basic, act.numeral).toBeTruthy();
      expect(TEACHER_FLOORS[act.numeral]?.deep, act.numeral).toBeTruthy();
    }
  });

  it('texty karty dodržují pravidla textů (zakázané obraty, školní · a :)', () => {
    const all = [
      ...Object.entries(TEACHER_ROOMS).flatMap(([id, r]) => [r.concept, r.notation ?? '', ...(r.quiz ?? [])].map((t) => [id, t])),
      ...Object.entries(TEACHER_FLOORS).flatMap(([id, f]) => [f.basic, f.deep].map((t) => [id, t])),
      ...GOALS.map((g) => [g.id, `${g.area}: ${g.label}`]),
    ];
    for (const [id, t] of all) {
      expect(forbiddenIn(t), `${id}: ${t}`).toEqual([]);
      expect(signsIn(t), `${id}: ${t}`).toEqual([]);
      expect(t, `${id}: ${t}`).not.toMatch(/spodní číslic/u);
    }
  });

  it('základní cesta pokrývá cíle ze sloupce Základní cesta v PLAN 1.1', () => {
    expect(goalsIn(BASIC_PATH).map((g) => g.id)).toEqual([
      'bit',
      'kombinace',
      'bajt',
      'dvojkova',
      'sestnactkova',
      'scitani',
      'preteceni',
      'posun',
      'hradla',
      'tabulka',
      'scitacka',
      'porovnavac',
      'multiplexor',
      'dekoder',
      'ascii',
      'obrazZvuk',
      'komprese',
      'velikost',
      'soucastky',
      'program',
    ]);
  });

  it('jen v Hlubších síních jsou cíle, které PLAN 1.1 řadí do Hlubších síní', () => {
    const ids = (act: ActDef) => deepOnlyGoals(act).map((g) => g.id);
    // Bajt a šestnáctkovou soustavu má od patra V i základní cesta (V-1), Hlubší síně I je už nemají jen pro sebe.
    expect(ids(ACTS[0])).toEqual([]);
    expect(ids(ACTS[1])).toEqual(['odcitani', 'doplnek']);
    // ASCII má od V-2 i základní cesta.
    expect(ids(ACTS[2])).toEqual(['demorgan']);
    expect(ids(ACTS[3])).toEqual(['zpetnaVazba', 'klopnyObvod', 'citac', 'doplnek']);
    expect(goalsIn([getLevel('V-1')!]).map((g) => g.id)).toEqual(['bajt', 'sestnactkova']);
  });

  it('šablona poslouží patru V: šestnáctková ve V-1 pro základní cestu ji z Hlubších síní I vyřadí', () => {
    const v1 = room('V-1', [fixed('Kolik váží glyf?')]);
    const v9 = room('V-9');
    const actV: ActDef = { numeral: 'V', title: 'Archiv Hlasů', theme: 'kódy', glyphBase: 0, levels: [room('V-0'), v1, v9] };
    const notes: Record<string, TeacherRoom> = {
      ...TEACHER_ROOMS,
      'V-0': { concept: 'Úvod' },
      'V-1': { concept: 'Šestnáctková soustava pro základní cestu', quiz: ['čtení glyfu'], goals: ['sestnactkova'] },
      'V-9': { concept: 'Parita', goals: ['parita'] },
    };
    const basicPath = [...BASIC_PATH, room('V-0'), v1];
    expect(deepOnlyGoals(actV, notes, basicPath).map((g) => g.id)).toEqual(['parita']);
    expect(deepOnlyGoals(ACTS[0], notes, basicPath).map((g) => g.id)).toEqual(['bajt']);
    expect(cardRows([v1], notes)[0].quiz).toEqual([{ text: 'čtení glyfu', drawn: false }]);
  });
});
