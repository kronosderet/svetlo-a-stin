/**
 * Patro V, Archiv Hlasů, základní cesta V-0 až V-7 a Hlubší síně V-8 až V-15 (docs/PATRO-V.md): znak patra na glyfu, Znak na
 * dveřích (Oltář s glyfem), Šestnáct znaků a společný záznam Kodexu s I-13, Kniha znaků (Nápis
 * s knihou), Mozaika (barvy, obraz, hlas, krátký zápis), brána a Strážce schodů do Archivu.
 * Pravidla desky Mozaiky hlídá core/puzzles/mosaic.test.ts, řešitelnost content/levels.test.ts,
 * hru jen podle ukázky kroku stepHintPlaythrough.test.ts a texty texts.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Altar from '../ui/altar/Altar.svelte';
import Glyph from '../ui/Glyph.svelte';
import { ACT_V } from '../content/act5';
import {
  BOOK_WORDS,
  LAST_SIZES,
  LETTERS,
  PICTURES,
  genV1Octave,
  genV2Write,
  genV3Mix,
  genV4Shelves,
  genV5Glyphs,
  genV5Measure,
  genV7Picture,
  genV7Shelf,
  genV7Voice,
  genV8,
  genV9,
  genV10,
  genV11Read,
  genV11Write,
  genV12,
  genV13,
  genV14,
  genV15Circles,
  genV15Tree,
  ESTIMATES,
  GARBLED,
  GATE_ADDRESS,
  HOOK_WORDS,
  estimateTask,
  gateWalk,
  utfWrite,
  lastShelf,
  paintPicture,
} from '../content/generators5';
import { qDecoder, qHalfAdder, qMux } from '../content/generators4';
import { ACTS, actOf, getLevel, hasBasicPath, hasDeepHalls, partsOf } from '../content/levels';
import { KODEX } from '../content/kodex';
import { CASE_BIT, charName, charOf, codeOf } from '../core/ascii';
import { channelOf } from '../core/media';
import { bestShelf, codeStream, lettersOn, plantBest, plantCost, walkPath, type ChoiceTask, type DecodeTask, type DrawTask, type EstimateTask, type LevelsTask, type MixTask, type PlantTask, type ShelfTask, type WalkTask } from '../core/puzzles/mosaic';
import { damaged, type FindTask, type SortTask } from '../core/puzzles/healer';
import { bookSpot } from '../core/puzzles/inscription';
import { INDEX, bytesOf, charOnPage, isLead } from '../core/utf8';
import { bookHead, bookName } from '../game/words/inscriptionWords';
import { messageGlyph } from '../game/words/healerWords';
import { seeded } from '../core/random';
import { AltarGame } from '../game/archetypes/altarGame.svelte.ts';
import { LAYOUT } from '../game/progress/migrate';
import { glyphDoorStep } from '../game/words/altarWords';
import { isDeciphered } from '../game/words/text';
import { InscriptionGame } from '../game/archetypes/inscriptionGame.svelte.ts';
import Inscription from '../ui/inscription/Inscription.svelte';
import { altarNextLine } from '../ui/screens/level/altarEvents';
import type { AltarLevel, InscriptionLevel, MixedLevel, MosaicLevel, QuizQuestion } from '../content/types';

const SEEDS = Array.from({ length: 200 }, (_, k) => k + 1);
const V0 = getLevel('V-0') as AltarLevel;
const V1 = getLevel('V-1') as MixedLevel;
const [glyphPart, octavePart] = V1.parts as InscriptionLevel[];
const hasLetter = (v: number) => v >> 4 >= 10 || (v & 15) >= 10;

describe('patro V v observatoři', () => {
  it('je páté patro, jeho glyfy mají znak 64 a postup má rozvržení 6', () => {
    expect(ACTS[4]).toBe(ACT_V);
    expect(ACT_V.glyphBase).toBe(64);
    expect(actOf('V-1')).toBe(ACT_V);
    expect(LAYOUT).toBeGreaterThanOrEqual(6);
    expect(hasBasicPath(ACT_V) && hasDeepHalls(ACT_V)).toBe(true);
    expect(ACT_V.levels.map((l) => l.id)).toEqual(Array.from({ length: 16 }, (_, k) => `V-${k}`));
  });

  it('znak patra uprostřed glyfu: tři řádky zápisu, strany beze změny', () => {
    const archive = render(Glyph, { props: { value: 64 + 0b1010 } }).body;
    expect(archive).toMatch(/class="lit script\b/);
    // Svítí horní a dolní strana (1010), znak patra je navíc.
    expect(archive.match(/<path d="[^"]*" class="[^"]*\blit\b/g)).toHaveLength(2);
    // Starší patra mají svůj znak dál: Hlubina čtvereček, Zahrada kosočtverec.
    expect(render(Glyph, { props: { value: 48 + 1 } }).body).toContain('gear');
    expect(render(Glyph, { props: { value: 32 } }).body).toContain('diamond');
    expect(render(Glyph, { props: { value: 0 } }).body).not.toContain('script');
  });

  it('Strážce schodů do Archivu se ptá na základní cestu Hlubiny', () => {
    expect(ACT_V.review).toEqual([qHalfAdder, qMux, qDecoder]);
  });
});

describe('V-0 Znak na dveřích', () => {
  it('nultá komnata: Oltář s glyfem, tři znaky, bez kvízu a Kodexu', () => {
    expect(V0.kind).toBe('altar');
    expect(V0.presentation.glyphDoor).toBe(true);
    expect(V0.config.bits).toBe(4);
    expect(V0.config.goal).toEqual({ kind: 'pattern', targets: [0b1000, 0b0011, 0b1101] });
    expect(V0.quiz).toBeUndefined();
    expect(V0.kodex).toBeUndefined();
    // Váhy ani číslice komnata neukazuje: pořadí stran hráč objeví dotykem.
    expect(V0.presentation.showDigits).toBe(false);
    expect(V0.config.reveal).toBe('never');
  });

  it('deska: dveře a glyf z krystalů vedle sebe, čtečka slyší strany', () => {
    const game = new AltarGame(V0, () => {});
    let html = render(Altar, { props: { game, pulse: 0 } }).body;
    expect(html).toContain('aria-label="Glyf na dveřích: svítí horní strana"');
    expect(html).toContain('aria-label="Glyf z krystalů: nesvítí žádná strana"');
    // Levý krystal kreslí horní stranu.
    game.toggle(3);
    html = render(Altar, { props: { game, pulse: 0 } }).body;
    expect(game.state.step).toBe(1);
    expect(html).toContain('aria-label="Glyf na dveřích: svítí dolní a levá strana"');
  });

  it('ukázka kroku jmenuje stranu, kterou zvýrazněný krystal kreslí', () => {
    expect(glyphDoorStep(3, false)).toBe('Na dveřích svítí horní strana a kreslí ji zvýrazněný krystal. Zvýrazněný krystal rozsviť.');
    expect(glyphDoorStep(0, true)).toBe('Na dveřích levá strana nesvítí a kreslí ji zvýrazněný krystal. Zvýrazněný krystal zhasni.');
    const game = new AltarGame(V0, () => {});
    for (let k = 0; k < 3; k++) game.useHint();
    expect(game.hintTarget).toBe(3);
    expect(game.stepHint).toBe(glyphDoorStep(3, false));
  });

  it('po přijatém znaku čtečka uslyší další dveře slovy stran', () => {
    expect(altarNextLine(V0.config, 0b0011, false, 0b1000, true)).toBe('Přijato. Na dalších dveřích svítí dolní a levá strana.');
  });
});

describe('V-1 Šestnáct znaků', () => {
  it('dvě části: jeden glyf, pak oktáva dvěma glyfy', () => {
    expect(V1.kind).toBe('mixed');
    expect(V1.parts.map((p) => [p.kind, p.title])).toEqual([
      ['inscription', 'Jeden glyf'],
      ['inscription', 'Oktáva'],
    ]);
    expect(glyphPart.config).toMatchObject({ bits: 4, radix: 16 });
    expect(octavePart.config).toMatchObject({ bits: 8, radix: 16 });
  });

  it('jeden glyf: nejdřív číslice, pak písmena A až F; váhy svítí ve dvou prvních úlohách', () => {
    const values = glyphPart.config.tasks.map((t) => t.value);
    expect(values.slice(0, 2).every((v) => v <= 9)).toBe(true);
    expect(values.slice(2).every((v) => v >= 10)).toBe(true);
    expect(new Set(glyphPart.config.tasks.map((t) => t.dir))).toEqual(new Set(['read', 'write']));
    expect(glyphPart.presentation.fade).toEqual({ weights: 2 });
    // Replika po první úloze ukazuje na dveře komnaty se stejným glyfem.
    expect(values[0]).toBe(5);
    expect(glyphPart.echo.step?.[0]).toContain('I-5');
  });

  it('zkratka Glyfy znám jen pro hráče s přeloženým glyfem, jen v první části', () => {
    expect(glyphPart.presentation.knownBoard).toEqual({ kodex: 'glyf' });
    expect(octavePart.presentation.knownBoard).toBeUndefined();
  });

  it('společný záznam Kodexu s Řečí glyfů: přeloží i nečitelné glyfy z I-5', () => {
    expect(V1.kodex).toBe('glyf');
    expect(getLevel('I-13')!.kodex).toBe('glyf');
    // Glyf záznamu zůstává glyf I-13, kde je záznam doma.
    expect(KODEX.find((e) => e.id === 'glyf')!.glyph).toBe(13);
    const i5 = getLevel('I-5')!;
    expect(i5.kind !== 'mixed' && i5.echo.intro.join(' ')).toContain('{{glyfy|glyf}}');
  });

  it('losovaná oktáva: čtení a zápis střídavě, písmena aspoň dvakrát, aspoň jednou jen číslice', () => {
    expect(octavePart.generate).toBe(genV1Octave);
    for (const s of SEEDS) {
      const cfg = genV1Octave(seeded(s));
      expect(cfg).toMatchObject({ bits: 8, radix: 16 });
      expect(cfg.tasks.map((t) => t.dir)).toEqual(['read', 'write', 'read', 'write']);
      expect(cfg.tasks.filter((t) => hasLetter(t.value)).length).toBeGreaterThanOrEqual(2);
      expect(cfg.tasks.some((t) => !hasLetter(t.value))).toBe(true);
      expect(new Set(cfg.tasks.map((t) => t.value)).size).toBe(4);
    }
    // Pevné zadání (ukázka v datech) splňuje totéž.
    expect(octavePart.config.tasks.filter((t) => hasLetter(t.value)).length).toBeGreaterThanOrEqual(2);
  });

  it('kvíz: proč šestnáct glyfů (why u každé špatné možnosti) a oktáva dvěma glyfy', () => {
    const quiz = partsOf(V1).flatMap((p) => p.quiz ?? []);
    expect(quiz).toHaveLength(2);
    const sixteen = quiz[0] as QuizQuestion;
    expect(sixteen.options[sixteen.correct]).toContain('2⁴ = 16');
    expect(sixteen.why).toHaveLength(4);
    sixteen.why!.forEach((w, k) => (k === sixteen.correct ? expect(w).toBe('') : expect(w.length).toBeGreaterThan(20)));
  });
});

/** Část smíšené komnaty podle pořadí. */
const part = <T,>(id: string, k: number): T => (getLevel(id) as MixedLevel).parts[k] as unknown as T;
/** Slova, která úlohy s knihou dají dohromady. */
const spelled = (l: { config: InscriptionLevel['config'] }): string => l.config.tasks.map((t) => charOf(t.value)).join('');

describe('V-2 Kniha znaků', () => {
  const [read, write, flip] = [0, 1, 2].map((k) => part<InscriptionLevel>('V-2', k));

  it('kniha je tabulka ASCII: řádek je levý glyf, sloupec pravý', () => {
    expect(charOf(0x45)).toBe('E');
    expect(codeOf('e') ^ codeOf('E')).toBe(1 << CASE_BIT);
    expect(charOf(0x07)).toBeNull();
    expect(charOf(0x7f)).toBeNull();
    expect(charName(0x20)).not.toBe(' ');
  });

  it('čte se ECHO, zapisuje slovo a číslice, mění se velikost písmen', () => {
    expect(spelled(read)).toBe('ECHO');
    expect(read.config.tasks.every((t) => t.dir === 'read')).toBe(true);
    expect(spelled(write)).toBe('TMA7');
    expect(spelled(flip)).toBe('ahojE');
    // Změna velikosti je jediný krystal, pořád tentýž.
    for (const t of flip.config.tasks) expect(t.dir === 'write' && (t.from ?? 0) ^ t.value).toBe(1 << CASE_BIT);
  });

  it('losovaný zápis: slovo z knihy a číslice, žádné dva stejné znaky za sebou', () => {
    for (const w of [...BOOK_WORDS, 'ECHO', 'ahoj', 'Zpivej']) expect(w, w).not.toMatch(/(.)\1|[^A-Za-z]/);
    for (const s of SEEDS) expect(spelled({ config: genV2Write(seeded(s)) })).toMatch(/^[A-Z]{3,4}[1-9]$/);
  });

  it('jediný dotek stačí: hra úlohu přijme a další písmeno začne v opačné velikosti', () => {
    const game = new InscriptionGame(flip, () => {});
    expect(game.mask).toBe(codeOf('A'));
    game.toggle(CASE_BIT);
    if (game.step === 0) game.confirm();
    expect(game.step).toBe(1);
    expect(game.state.mistakes).toBe(0);
    expect(game.par).toBe(flip.config.tasks.length * game.moves);
  });

  it('kolo píše znak strojovým písmem: písmo nápisů kreslí malá písmena jako velká', () => {
    const html = render(Inscription, { props: { game: new InscriptionGame(flip, () => {}), pulse: 0, onNudge: () => {} } }).body;
    expect(html).toMatch(/class="value inlaid[^"]*\bletter\b[^"]*">[\s\S]{0,40}a/);
  });

  it('deska ukáže knihu a jméno Echa přeloží i Tajná řeč, i Kniha znaků', () => {
    const html = render(Inscription, { props: { game: new InscriptionGame(read, () => {}), pulse: 0, onNudge: () => {} } }).body;
    expect(html).toContain('Kniha znaků');
    const i0 = getLevel('I-0')!;
    expect(i0.echo.intro.join(' ')).toContain('{{Echo|sifra,kniha}}');
    for (const known of ['sifra', 'kniha']) expect(isDeciphered('sifra,kniha', (id) => id === known)).toBe(true);
    expect(isDeciphered('sifra,kniha', () => false)).toBe(false);
    expect(getLevel('V-2')!.kodex).toBe('kniha');
  });
});

describe('V-3 až V-6: záznam čísly', () => {
  it('barvy: první se míchá žlutá, poslední naslepo, vždycky ze tří různých světel', () => {
    for (const s of SEEDS) {
      const tasks = genV3Mix(seeded(s)).tasks as MixTask[];
      expect(tasks.map((t) => !!t.blind)).toEqual([false, false, true]);
      expect(tasks[0].value).toBe(0xffff00);
      for (const t of tasks.slice(1)) expect(new Set([0, 1, 2].map((k) => channelOf(t.value, k))).size).toBe(3);
    }
  });

  it('obraz: písmena mají osm řádků a v dolní polovině je co kreslit', () => {
    for (const [letter, rows] of Object.entries(LETTERS)) {
      expect(rows, letter).toHaveLength(8);
      expect(rows.slice(4).some((r) => r > 0), letter).toBe(true);
    }
  });

  it('police: měkký obraz chce odstíny, kresba mřížku', () => {
    for (const s of SEEDS.slice(0, 20)) {
      const [soft, sharp, soft2] = genV4Shelves(seeded(s)).tasks as ShelfTask[];
      expect(soft.depths[bestShelf(soft).depth]).toBeGreaterThan(1);
      expect(sharp.sizes[bestShelf(sharp).size]).toBe(32);
      expect(sharp.depths[bestShelf(sharp).depth]).toBe(1);
      expect(soft2.depths[bestShelf(soft2).depth]).toBeGreaterThan(1);
      expect([soft.hidden, sharp.hidden, soft2.hidden]).toEqual([undefined, true, true]);
    }
  });

  it('hlas: osm měření, výšky se nevejdou mimo sloupec a nejsou všechny stejné', () => {
    for (const s of SEEDS) {
      for (const t of [...genV5Measure(seeded(s)).tasks, ...genV5Glyphs(seeded(s)).tasks] as LevelsTask[]) {
        expect(t.target).toHaveLength(8);
        expect(Math.min(...t.target)).toBeGreaterThanOrEqual(0);
        expect(Math.max(...t.target)).toBeLessThan(t.levels);
        expect(new Set(t.target).size).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe('V-7 Poslední zpráva', () => {
  it('čtyři části: zpráva, obraz, hlas, uložení; zpráva má velké i malá písmena', () => {
    const v7 = getLevel('V-7') as MixedLevel;
    expect(v7.parts.map((p) => p.title)).toEqual(['Zpráva', 'Obraz', 'Hlas', 'Uložení']);
    expect(spelled(part<InscriptionLevel>('V-7', 0))).toBe('Zpivej');
    expect(new Set(part<InscriptionLevel>('V-7', 0).config.tasks.map((t) => t.value >> 4))).toEqual(new Set([5, 6, 7]));
    expect(part<MosaicLevel>('V-7', 1).config.tasks.map((t) => t.mode)).toEqual(['draw', 'choice']);
  });

  it('obrazy: 8 × 8, čtyři barvy, dolní tři řádky dají práci nejvýš na 24 doteků', () => {
    for (const [name, rows] of Object.entries(PICTURES)) {
      expect(rows, name).toHaveLength(8);
      for (const r of rows) expect(r, name).toMatch(/^[0-3]{8}$/);
      const task = paintPicture(name);
      const left = task.target.slice(5 * 8);
      const taps = left.reduce((s, c) => s + c, 0);
      expect(taps, name).toBeGreaterThanOrEqual(12);
      expect(taps, name).toBeLessThanOrEqual(24);
      expect(new Set(left).size, name).toBeGreaterThanOrEqual(3);
    }
    for (const s of SEEDS) expect((genV7Picture(seeded(s)).tasks[0] as DrawTask).given).toBe(5);
  });

  it('uložení: polovina zprávy by ušetřila stejně, vejde se ale jen správná cesta, která nic neztratí', () => {
    for (const [text, image, voice] of LAST_SIZES) {
      const room = text + (image + voice) / 2;
      expect(text / 2 + image + voice).toBe(room);
      expect(text + image + voice / 2).toBeGreaterThan(room);
      const task = lastShelf([text, image, voice], 2);
      expect(task.options[task.correct].label).toBe('Obraz i hlas s polovinou krystalů');
      expect(task.say).toContain(`Police unese ${room}.`);
    }
    for (const s of SEEDS) {
      for (const t of genV7Shelf(seeded(s)).tasks as ChoiceTask[]) t.options.forEach((o, k) => expect(o.why === '').toBe(k === t.correct));
    }
  });

  it('hlas na polici: velikost se ukáže až po uložení', () => {
    for (const s of SEEDS.slice(0, 40)) expect(genV7Voice(seeded(s)).tasks.map((t) => [t.mode, 'hidden' in t && t.hidden])).toEqual([['levels', false], ['shelf', true]]);
  });

  it('první slova Echa z I-0 přeloží záznam brány', () => {
    expect(getLevel('V-7')!.kodex).toBe('archiv');
    expect(getLevel('I-0')!.echo.intro[0]).toBe('…{{ticho|archiv}}… {{věky|archiv}} ticha…');
    expect(getLevel('V-7')!.echo.solved.join(' ')).toContain('Ticho. Věky ticha.');
    expect(KODEX.find((e) => e.id === 'archiv')!.glyph).toBe(ACT_V.glyphBase + 7);
  });
});

describe('V-8 až V-10: hlídači', () => {
  it('V-8: hlídač svítí, mlčí a zase svítí; mezi oktávami je poškozená i celá', () => {
    for (const s of SEEDS) {
      const [a, b, c, ...sorts] = genV8(seeded(s)).tasks;
      expect([a, b, c].map((t) => t.mode === 'guard' && t.good[0])).toEqual([1, 0, 1]);
      for (const t of sorts as SortTask[]) expect(new Set(t.boards.map(damaged)).size).toBe(2);
    }
  });

  it('V-9 a V-10: praskne krystal, o kterém mluví repliky, poslední úloha je bez ozvání', () => {
    for (const s of SEEDS) {
      const cross = genV9(seeded(s)).tasks as FindTask[];
      expect(cross.every((t) => t.flaw < 16)).toBe(true);
      expect(cross.map((t) => !!t.silent)).toEqual([false, false, true]);
      const circles = genV10(seeded(s)).tasks;
      // Hlídači začínají ve tmě: aspoň jeden musí svítit, jinak by stačilo potvrdit.
      for (const t of circles.slice(0, 2)) expect(t.mode === 'guard' && [0, 1, 3].some((k) => t.good[k])).toBe(true);
      const flaws = (circles.slice(2) as FindTask[]).map((t) => t.flaw + 1);
      expect([3, 5, 6]).toContain(flaws[0]);
      expect([1, 2, 4]).toContain(flaws[1]);
      expect((circles[4] as FindTask).silent).toBe(true);
    }
  });
});

describe('V-11 Háčky a čárky', () => {
  it('odkaz a místo: všechna česká písmena jsou na knihách C3, C4 a C5', () => {
    expect(INDEX.map((x) => x.letters.length).reduce((a, b) => a + b)).toBe(30);
    for (const { page, letters } of INDEX) {
      for (const c of letters) {
        const [lead, place] = bytesOf(c);
        expect(lead).toBe(page);
        expect(isLead(lead) && charOnPage(lead, place) === c, c).toBe(true);
      }
    }
    expect(charOnPage(0xc4, 0x41)).toBeNull();
  });

  it('losování: čte se obyčejné písmeno a dvě s odkazem, píšou se dvě písmena z různých knih', () => {
    for (const w of HOOK_WORDS) expect([...w].map((c) => bytesOf(c).length), w).toEqual([1, 2, 2]);
    for (const s of SEEDS) {
      expect(genV11Read(seeded(s)).tasks).toHaveLength(5);
      const write = genV11Write(seeded(s));
      expect(write.tasks).toHaveLength(4);
      expect(write.tasks[0].value).not.toBe(write.tasks[2].value);
    }
  });

  it('deska a hlášky vědí, ve které knize se hledá', () => {
    const cfg = utfWrite('č', 'ř');
    expect([0, 1, 2, 3].map((k) => bookSpot(cfg, k))).toEqual([
      { char: 'č', index: 0, page: null, lead: true },
      { char: 'č', index: 0, page: 0xc4, lead: false },
      { char: 'ř', index: 1, page: null, lead: true },
      { char: 'ř', index: 1, page: 0xc5, lead: false },
    ]);
    expect(bookName(cfg, 0, 0xc4)).toBe('odkaz na knihu C4');
    expect(bookName(cfg, 1, 0x8d)).toBe('malé č');
    expect(bookName(cfg, 1, 0x41)).toBe('žádný znak');
    expect(bookHead(cfg, 0, 0xc4)).toBe('Písmeno č je v knize C4. Odkaz na ni stojí v řádku C a sloupci 4.');
    expect(bookHead(cfg, 1, 0x8d)).toBe('V knize C4 stojí malé č v řádku 8 a sloupci D.');
  });

  it('rozsypaný text je opravdu tentýž text čtený po jedné oktávě', () => {
    const old = new TextDecoder('windows-1252');
    for (const [right, garbled] of GARBLED) expect(old.decode(new Uint8Array(bytesOf(right)))).toBe(garbled);
  });
});

describe('V-12 až V-14: strom, odhad a adresy', () => {
  it('strom: zpráva bez mezer má jediné čtení a rozmístění jde zkrátit', () => {
    for (const s of SEEDS) {
      const [a, b, c, d] = genV12(seeded(s)).tasks as [DecodeTask, DecodeTask, PlantTask, PlantTask];
      for (const t of [a, b]) {
        let rest = codeStream(t);
        let text = '';
        while (rest) {
          const hits = t.codes.filter((x) => rest.startsWith(x.code));
          expect(hits).toHaveLength(1);
          text += hits[0].char;
          rest = rest.slice(hits[0].code.length);
        }
        expect(text).toBe(t.text);
      }
      for (const t of [c, d]) {
        // Nejlepší rozmístění hrubou silou přes všechna pořadí písmen.
        const all = (list: number[]): number[][] => (list.length < 2 ? [list] : list.flatMap((x, k) => all(list.filter((_, i) => i !== k)).map((r) => [x, ...r])));
        expect(plantBest(t)).toBe(Math.min(...all(t.order).map((o) => plantCost(t, o))));
        expect(plantCost(t, t.order)).toBeGreaterThan(plantBest(t));
      }
      expect([!!c.hidden, !!d.hidden]).toEqual([false, true]);
    }
  });

  it('odhad: výsledek sedí s výpočtem ze zadaného disku a základu', () => {
    const at = (id: string, gb: number) => {
      const t = estimateTask(id, gb, 0, 1);
      return t.values[t.value];
    };
    expect(at('fotky', 512)).toBe('130 000');
    expect(at('hudba', 32)).toBe('530');
    expect(at('text', 1)).toBe('500 000');
    expect(at('film', 128)).toBe('43');
    for (const item of Object.values(ESTIMATES)) expect(item.wrong).toHaveLength(2);
    for (const s of SEEDS) expect(new Set((genV13(seeded(s)).tasks as EstimateTask[]).map((t) => t.say.split(' ')[2])).size).toBe(3);
  });

  it('police: cesta dá celé slovo, ve druhé úloze i přes police bez písmene; konců je víc', () => {
    for (const s of SEEDS) {
      const [a, b, insert] = genV14(seeded(s)).tasks as [WalkTask, WalkTask, ChoiceTask];
      for (const t of [a, b]) {
        expect(t.shelves).toHaveLength(16);
        expect(t.shelves.filter((x) => x.next === undefined).length).toBeGreaterThan(1);
      }
      expect(walkPath(a)).toHaveLength(lettersOn(a, walkPath(a)).length);
      expect(walkPath(b)).toHaveLength(lettersOn(b, walkPath(b)).length + 2);
      expect(insert.options.filter((o) => o.why === '')).toHaveLength(1);
    }
  });
});

describe('V-15 Velká brána Archivu', () => {
  it('opravené kruhy dají adresu, na které začíná cesta ke slovu HLAS', () => {
    for (const s of SEEDS) {
      const circles = genV15Circles(seeded(s)).tasks as FindTask[];
      expect(circles.every((t) => t.silent)).toBe(true);
      expect(circles.reduce((v, t) => v * 16 + messageGlyph(t.good), 0)).toBe(GATE_ADDRESS);
      const [walk] = gateWalk(seeded(s)).tasks as [WalkTask];
      expect(walk.start).toBe(GATE_ADDRESS);
      expect(lettersOn(walk, walkPath(walk))).toBe('HLAS');
      expect(walkPath(walk)).toHaveLength(7);
    }
  });

  it('jméno má háček i čárku, poslední slovo je JSEM a záznam shrne Hlubší síně', () => {
    expect(part<InscriptionLevel>('V-15', 2).config.book).toEqual({ words: ['Zář'], utf8: true });
    for (const s of SEEDS) expect((genV15Tree(seeded(s)).tasks[1] as DecodeTask).text).toBe('JSEM');
    expect(getLevel('V-15')!.kodex).toBe('archiv-hloub');
    expect(ACT_V.levels.filter((l) => l.kodex).map((l) => KODEX.find((e) => e.id === l.kodex)!.glyph).slice(1)).toEqual(Array.from({ length: 14 }, (_, k) => 66 + k));
  });
});
